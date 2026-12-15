import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    createCookieStore,
    fakeJwt,
    jsonResponse,
    mockFetch,
    type FakeCookieStore,
} from "./helpers";

const state = vi.hoisted(() => ({
    cookies: null as unknown as FakeCookieStore,
    ip: "203.0.113.1",
}));

vi.mock("next/headers", () => ({
    cookies: async () => state.cookies,
    headers: async () => new Headers({ "x-forwarded-for": state.ip }),
}));

import { GET as start } from "@/app/api/auth/google/route";
import { GET as callback } from "@/app/api/auth/google/callback/route";
import { parseAttempt, serializeAttempt, type GoogleAttempt } from "@/services/googleAuth";
import { GOOGLE_ATTEMPT_COOKIE as ATTEMPT_COOKIE } from "@/utils/security/cookieNames";

const CLIENT_ID = "cliente.apps.googleusercontent.com";

let ipCounter = 0;

beforeEach(() => {
    state.cookies = createCookieStore();
    // IP distinta en cada test: el límite de intentos no se arrastra
    state.ip = `203.0.113.${++ipCounter}`;
    vi.stubEnv("GOOGLE_CLIENT_ID", CLIENT_ID);
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "secreto-google");
    vi.spyOn(console, "error").mockImplementation(() => {});
});

function googleIdToken(nonce: string, overrides: Record<string, unknown> = {}) {
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);

    return `${encode({ alg: "RS256" })}.${encode({
        iss: "https://accounts.google.com",
        aud: CLIENT_ID,
        sub: "1234567890",
        email: "cliente@gmail.com",
        email_verified: true,
        given_name: "Ana",
        family_name: "López",
        iat: now,
        exp: now + 3600,
        nonce,
        ...overrides,
    })}.firma`;
}

const ATTEMPT: GoogleAttempt = {
    state: "state-guardado",
    nonce: "nonce-guardado",
    codeVerifier: "verifier-guardado",
    next: "/carrito/",
};

function withAttempt(attempt: GoogleAttempt = ATTEMPT, extra: Record<string, string> = {}) {
    state.cookies = createCookieStore({ [ATTEMPT_COOKIE]: serializeAttempt(attempt), ...extra });
}

function callbackRequest(query: string) {
    return new Request(`https://shop.test/api/auth/google/callback/?${query}`);
}

// Simula Google (token) y WordPress (google-login)
function mockGoogleAndWordPress(options: {
    idToken?: string;
    wordpress?: Response;
} = {}) {
    return mockFetch((url) => {
        if (url === "https://oauth2.googleapis.com/token") {
            return jsonResponse({ id_token: options.idToken ?? googleIdToken(ATTEMPT.nonce) });
        }

        if (url === "https://wp.test/wp-json/reactafy/v1/google-login") {
            return options.wordpress ?? jsonResponse({ token: fakeJwt(42), created: false });
        }

        throw new Error(`fetch inesperado: ${url}`);
    });
}

describe("GET /api/auth/google/ (ida a Google)", () => {
    it("guarda el intento en una cookie httpOnly de 10 minutos y manda a Google con PKCE S256", async () => {
        const response = await start(new Request("https://shop.test/api/auth/google/?next=/carrito/"));

        expect(response.status).toBe(303);

        const attempt = parseAttempt(state.cookies.values.get(ATTEMPT_COOKIE))!;
        expect(attempt.next).toBe("/carrito/");

        const options = state.cookies.options.get(ATTEMPT_COOKIE)!;
        expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });

        const google = new URL(response.headers.get("Location")!);
        expect(google.origin + google.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
        expect(google.searchParams.get("client_id")).toBe(CLIENT_ID);
        // De NEXT_PUBLIC_SITE_URL, con la barra final de trailingSlash
        expect(google.searchParams.get("redirect_uri")).toBe("https://shop.test/api/auth/google/callback/");
        expect(google.searchParams.get("state")).toBe(attempt.state);
        expect(google.searchParams.get("nonce")).toBe(attempt.nonce);
        expect(google.searchParams.get("code_challenge_method")).toBe("S256");
        // El secreto PKCE nunca sale hacia Google
        expect(response.headers.get("Location")).not.toContain(attempt.codeVerifier);
    });

    it("redirect_uri no depende de la cabecera Host", async () => {
        const response = await start(new Request("https://evil.example/api/auth/google/"));
        const google = new URL(response.headers.get("Location")!);

        expect(google.searchParams.get("redirect_uri")).toBe("https://shop.test/api/auth/google/callback/");
    });

    it("next hacia otra web → se guarda la zona de usuario (open redirect)", async () => {
        await start(new Request("https://shop.test/api/auth/google/?next=https://evil.example/"));

        expect(parseAttempt(state.cookies.values.get(ATTEMPT_COOKIE))!.next).toBe("/zona-de-usuario/pedidos/");
    });

    it("sin variables de Google → al login con aviso, sin cookie", async () => {
        vi.stubEnv("GOOGLE_CLIENT_SECRET", "");

        const response = await start(new Request("https://shop.test/api/auth/google/"));

        expect(response.headers.get("Location")).toMatch(/^\/login\/\?google=unavailable/);
        expect(state.cookies.values.has(ATTEMPT_COOKIE)).toBe(false);
    });
});

describe("GET /api/auth/google/callback/ (vuelta de Google)", () => {
    it("todo correcto: sesión abierta, carrito de invitado descartado y a `next`", async () => {
        withAttempt(ATTEMPT, { cartToken: "invitado" });
        const fetchMock = mockGoogleAndWordPress();

        const response = await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(response.status).toBe(303);
        expect(response.headers.get("Location")).toBe("/carrito/");
        expect(state.cookies.values.has("authToken")).toBe(true);
        expect(state.cookies.values.has("cartToken")).toBe(false);

        // Canje con el secreto PKCE y la misma redirect_uri
        const [, tokenInit] = fetchMock.mock.calls[0];
        const body = new URLSearchParams(String(tokenInit?.body));
        expect(body.get("code")).toBe("codigo");
        expect(body.get("code_verifier")).toBe("verifier-guardado");
        expect(body.get("redirect_uri")).toBe("https://shop.test/api/auth/google/callback/");

        // A WordPress, con el secreto compartido
        const [wpUrl, wpInit] = fetchMock.mock.calls[1];
        expect(wpUrl).toBe("https://wp.test/wp-json/reactafy/v1/google-login");
        expect((wpInit?.headers as Record<string, string>)["X-Reactafy-Secret"]).toBe("test-secret");
        expect(JSON.parse(String(wpInit?.body))).toMatchObject({
            sub: "1234567890",
            email: "cliente@gmail.com",
            email_verified: true,
        });
    });

    it("cuenta nueva: conserva el carrito de invitado", async () => {
        withAttempt(ATTEMPT, { cartToken: "invitado" });
        mockGoogleAndWordPress({ wordpress: jsonResponse({ token: fakeJwt(7), created: true }) });

        await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(state.cookies.values.get("cartToken")).toBe("invitado");
    });

    it("la cookie del intento se borra siempre (un solo uso)", async () => {
        withAttempt();
        mockGoogleAndWordPress();

        await callback(callbackRequest("state=otro&code=codigo"));

        expect(state.cookies.values.has(ATTEMPT_COOKIE)).toBe(false);
        expect(state.cookies.options.get(ATTEMPT_COOKIE)).toMatchObject({ maxAge: 0, path: "/" });
    });

    it("state distinto (CSRF de login): no canjea nada", async () => {
        withAttempt();
        const fetchMock = mockGoogleAndWordPress();

        const response = await callback(callbackRequest("state=del-atacante&code=codigo-del-atacante"));

        expect(response.headers.get("Location")).toMatch(/^\/login\/\?google=failed/);
        expect(fetchMock).not.toHaveBeenCalled();
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("sin cookie de intento (link de vuelta abierto en otro navegador): falla", async () => {
        const fetchMock = mockGoogleAndWordPress();

        const response = await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(response.headers.get("Location")).toMatch(/^\/login\/\?google=failed/);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("el cliente canceló en Google → aviso de cancelado, vuelve con su next", async () => {
        withAttempt();
        mockGoogleAndWordPress();

        const response = await callback(callbackRequest("error=access_denied&state=state-guardado"));
        const location = new URL(response.headers.get("Location")!, "https://shop.test");

        expect(location.pathname).toBe("/login/");
        expect(location.searchParams.get("google")).toBe("cancelled");
        expect(location.searchParams.get("next")).toBe("/carrito/");
    });

    it("nonce de otra vuelta (token reinyectado): no llega a WordPress", async () => {
        withAttempt();
        const fetchMock = mockGoogleAndWordPress({ idToken: googleIdToken("nonce-viejo") });

        const response = await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(response.headers.get("Location")).toMatch(/google=failed/);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("correo sin verificar: no llega a WordPress", async () => {
        withAttempt();
        const fetchMock = mockGoogleAndWordPress({
            idToken: googleIdToken(ATTEMPT.nonce, { email_verified: false }),
        });

        await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("WordPress no deja entrar con Google (cuenta de administrador) → aviso propio", async () => {
        withAttempt();
        mockGoogleAndWordPress({
            wordpress: jsonResponse({ code: "google_not_allowed", message: "…" }, { status: 403 }),
        });

        const response = await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(response.headers.get("Location")).toMatch(/google=not_allowed/);
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("next manipulado en la cookie → zona de usuario (segunda barrera)", async () => {
        withAttempt({ ...ATTEMPT, next: "//evil.example/" });
        mockGoogleAndWordPress();

        const response = await callback(callbackRequest("state=state-guardado&code=codigo"));

        expect(response.headers.get("Location")).toBe("/zona-de-usuario/pedidos/");
    });
});
