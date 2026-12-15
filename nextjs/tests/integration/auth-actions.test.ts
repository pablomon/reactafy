import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    createCookieStore,
    fakeJwt,
    formData,
    jsonResponse,
    mockFetch,
    type FakeCookieStore,
} from "./helpers";

const state = vi.hoisted(() => ({
    cookies: null as unknown as FakeCookieStore,
    // Mensaje del límite de intentos; null = deja pasar
    limited: null as string | null,
}));

vi.mock("next/headers", () => ({
    cookies: async () => state.cookies,
    headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));

// El límite real se prueba en auth-attempts.test.ts. Aquí se controla a
// mano para que los tests no se bloqueen entre sí (comparten la IP).
vi.mock("@/utils/security/authAttempts", () => ({
    checkAuthAttempt: () => state.limited,
}));

import { forgotPassword, login, register } from "@/services/authActions";
import { DEFAULT_AFTER_LOGIN } from "@/utils/safeNext";

const IDLE = { status: "idle" } as const;
const TOKEN_URL = "https://wp.test/wp-json/jwt-auth/v1/token";

// WordPress que acepta el login y devuelve un JWT del usuario 42
function wordpressLoginOk(url: string) {
    if (url === TOKEN_URL) {
        return jsonResponse({
            token: fakeJwt(42),
            user_email: "cliente@example.com",
            user_display_name: "Cliente",
        });
    }

    throw new Error(`Petición inesperada: ${url}`);
}

beforeEach(() => {
    state.cookies = createCookieStore();
    state.limited = null;
});

describe("login", () => {
    it("con demasiados intentos no llama a WordPress", async () => {
        state.limited = "Demasiados intentos seguidos. Espera 30 segundos y vuelve a probar.";
        const fetchMock = mockFetch(() => {
            throw new Error("No debería llamar a WordPress");
        });

        const result = await login(IDLE, formData({ username: "a@b.com", password: "clave1234" }));

        expect(result).toEqual({
            status: "error",
            message: state.limited,
            values: { username: "a@b.com" },
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("pide email y contraseña sin llamar a WordPress", async () => {
        const fetchMock = mockFetch(() => jsonResponse({}));

        const result = await login(IDLE, formData({ username: "  ", password: "" }));

        expect(result.status).toBe("error");
        expect(result.fields).toEqual({
            username: "Escribe tu correo.",
            password: "Escribe tu contraseña.",
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("con credenciales correctas guarda la sesión y descarta el carrito de invitado", async () => {
        state.cookies = createCookieStore({ cartToken: "carrito-invitado" });
        const fetchMock = mockFetch(wordpressLoginOk);

        const result = await login(
            IDLE,
            formData({
                username: " cliente@example.com ",
                password: " clave con espacios ",
                next: "/carrito/",
            })
        );

        expect(result).toEqual({ status: "session", next: "/carrito/" });

        // El email se recorta; la contraseña se manda tal cual
        const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
        expect(body).toEqual({
            username: "cliente@example.com",
            password: " clave con espacios ",
        });

        expect(state.cookies.values.get("authToken")).toBeDefined();
        expect(state.cookies.options.get("authToken")).toMatchObject({
            httpOnly: true,
            // Secure solo en producción (ver sessionCookieOptions)
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
        });
        expect(state.cookies.values.has("cartToken")).toBe(false);
    });

    // WordPress solo acepta el login JWT con el secreto de servidor
    // (jwt-token-guard.php en aguafy-core)
    it("manda el secreto de servidor a WordPress", async () => {
        const fetchMock = mockFetch(wordpressLoginOk);

        await login(IDLE, formData({ username: "a@b.com", password: "x" }));

        const headers = new Headers(fetchMock.mock.calls[0][1]?.headers);
        expect(headers.get("x-reactafy-secret")).toBe("test-secret");
    });

    it("si WordPress rechaza el secreto, da un mensaje genérico", async () => {
        mockFetch(() =>
            jsonResponse(
                { code: "forbidden", message: "No autorizado.", data: { status: 403 } },
                { status: 403 }
            )
        );
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

        const result = await login(IDLE, formData({ username: "a@b.com", password: "x" }));

        expect(result).toMatchObject({ status: "error", message: "No se pudo iniciar sesión." });
        expect(consoleError).toHaveBeenCalled();
        expect(state.cookies.values.has("authToken")).toBe(false);
        consoleError.mockRestore();
    });

    it("la cookie dura lo que le queda al token (no es de sesión)", async () => {
        mockFetch(() => jsonResponse({ token: fakeJwt(42, 3600) }));

        await login(IDLE, formData({ username: "a@b.com", password: "x" }));

        const maxAge = state.cookies.options.get("authToken")?.maxAge as number;
        expect(maxAge).toBeGreaterThan(3500);
        expect(maxAge).toBeLessThanOrEqual(3600);
    });

    it.each(["incorrect_password", "invalid_username", "invalid_email"])(
        "no revela si el email existe (%s)",
        async (code) => {
            mockFetch(() =>
                jsonResponse(
                    { code: `[jwt_auth] ${code}`, message: "<strong>Error:</strong> detalle interno" },
                    { status: 403 }
                )
            );

            const result = await login(IDLE, formData({ username: "a@b.com", password: "x" }));

            expect(result).toEqual({
                status: "error",
                message: "El correo o la contraseña no son correctos.",
                values: { username: "a@b.com" },
            });
            expect(state.cookies.values.has("authToken")).toBe(false);
        }
    );

    it("nunca devuelve la contraseña al formulario", async () => {
        mockFetch(() => jsonResponse({ code: "incorrect_password" }, { status: 403 }));

        const result = await login(IDLE, formData({ username: "a@b.com", password: "secreta" }));

        expect(JSON.stringify(result)).not.toContain("secreta");
    });

    it("si WordPress responde 200 sin token, no abre sesión", async () => {
        mockFetch(() => jsonResponse({ message: "algo raro" }));

        const result = await login(IDLE, formData({ username: "a@b.com", password: "x" }));

        expect(result.status).toBe("error");
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it.each([
        ["https://otra-web.com/", "web externa"],
        ["//otra-web.com/", "protocolo relativo"],
        ["/\\otra-web.com/", "barra invertida"],
        ["/login/", "vuelta al login"],
    ])("ignora un next peligroso: %s (%s)", async (next) => {
        mockFetch(wordpressLoginOk);

        const result = await login(IDLE, formData({ username: "a@b.com", password: "x", next }));

        expect(result).toEqual({ status: "session", next: DEFAULT_AFTER_LOGIN });
    });
});

describe("register", () => {
    it("valida antes de llamar a WordPress", async () => {
        const fetchMock = mockFetch(() => jsonResponse({}));

        const result = await register(
            IDLE,
            formData({ email: "a@b.com", password: "uno", confirm: "dos" })
        );

        expect(result.fields).toEqual({ confirm: "Las contraseñas no coinciden." });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("manda el secreto del servidor a /register", async () => {
        const fetchMock = mockFetch((url) =>
            url === TOKEN_URL ? jsonResponse({ token: fakeJwt(7) }) : jsonResponse({ id: 7 })
        );

        await register(IDLE, formData({ email: "a@b.com", password: "clave1234", confirm: "clave1234" }));

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe("https://wp.test/wp-json/reactafy/v1/register");
        expect((init?.headers as Record<string, string>)["X-Reactafy-Secret"]).toBe("test-secret");
    });

    it("cuenta nueva: abre sesión y CONSERVA el carrito de invitado", async () => {
        state.cookies = createCookieStore({ cartToken: "carrito-invitado" });
        mockFetch((url) =>
            url === TOKEN_URL ? jsonResponse({ token: fakeJwt(7) }) : jsonResponse({ id: 7 })
        );

        const result = await register(
            IDLE,
            formData({ email: "a@b.com", password: "clave1234", confirm: "clave1234", next: "/carrito/" })
        );

        expect(result).toEqual({ status: "session", next: "/carrito/" });
        expect(state.cookies.values.has("authToken")).toBe(true);
        expect(state.cookies.values.get("cartToken")).toBe("carrito-invitado");
    });

    it("email ya registrado: el error va en el campo email", async () => {
        mockFetch(() =>
            jsonResponse({ code: "email_exists", message: "Ya existe una cuenta con este email." }, { status: 400 })
        );

        const result = await register(
            IDLE,
            formData({ email: "a@b.com", password: "clave1234", confirm: "clave1234" })
        );

        expect(result.fields).toEqual({ email: "Ya existe una cuenta con este email." });
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("contraseña rechazada por WordPress: el error va en el campo contraseña", async () => {
        mockFetch(() =>
            jsonResponse({ code: "weak_password", message: "Mínimo 8 caracteres." }, { status: 400 })
        );

        const result = await register(
            IDLE,
            formData({ email: "a@b.com", password: "corta", confirm: "corta" })
        );

        expect(result.fields).toEqual({ password: "Mínimo 8 caracteres." });
    });

    it("cuenta creada pero sin poder abrir sesión: lo dice y no deja cookie", async () => {
        mockFetch((url) =>
            url === TOKEN_URL ? jsonResponse({}, { status: 500 }) : jsonResponse({ id: 7 })
        );

        const result = await register(
            IDLE,
            formData({ email: "a@b.com", password: "clave1234", confirm: "clave1234" })
        );

        expect(result.status).toBe("done");
        expect(state.cookies.values.has("authToken")).toBe(false);
    });
});

describe("forgotPassword", () => {
    it.each([200, 404, 500])(
        "mismo mensaje exista o no la cuenta (WordPress responde %i)",
        async (status) => {
            vi.spyOn(console, "error").mockImplementation(() => {});
            mockFetch(() => jsonResponse({}, { status }));

            const result = await forgotPassword(IDLE, formData({ email: "a@b.com" }));

            expect(result.status).toBe("done");
            expect(result.message).toMatch(/^Si existe una cuenta con ese correo/);
        }
    );

    it("email mal escrito: error en el campo", async () => {
        mockFetch(() => jsonResponse({ message: "El email no es válido." }, { status: 400 }));

        const result = await forgotPassword(IDLE, formData({ email: "nope" }));

        expect(result.fields).toEqual({ email: "El email no es válido." });
    });
});
