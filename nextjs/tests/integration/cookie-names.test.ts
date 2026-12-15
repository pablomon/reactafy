import { afterEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "./helpers";

// cookieNames.ts y sessionCookieOptions.ts leen NODE_ENV al cargarse.
// Para probar "producción" hay que cambiar la variable, vaciar la caché
// de módulos y volver a importarlos.
async function loadAs(nodeEnv: string) {
    vi.stubEnv("NODE_ENV", nodeEnv);
    vi.resetModules();

    const names = await import("@/utils/security/cookieNames");
    const options = await import("@/utils/security/sessionCookieOptions");

    return { ...names, ...options };
}

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

describe("cookies de sesión en producción (cookie tossing)", () => {
    it("los tres nombres llevan el prefijo __Host-", async () => {
        const { AUTH_COOKIE, CART_COOKIE, GOOGLE_ATTEMPT_COOKIE } = await loadAs("production");

        expect(AUTH_COOKIE).toBe("__Host-authToken");
        expect(CART_COOKIE).toBe("__Host-cartToken");
        expect(GOOGLE_ATTEMPT_COOKIE).toBe("__Host-googleAuthAttempt");
    });

    it("las opciones cumplen lo que exige __Host-: Secure, Path=/ y sin Domain", async () => {
        const { sessionCookieOptions } = await loadAs("production");
        const options = sessionCookieOptions(60);

        expect(options).toMatchObject({ secure: true, path: "/", httpOnly: true });
        expect(options).not.toHaveProperty("domain");
    });

    it("el borrado también lleva Secure (sin él, el navegador lo ignora)", async () => {
        const { AUTH_COOKIE, deleteSessionCookie } = await loadAs("production");
        const store = createCookieStore({ [AUTH_COOKIE]: "token" });

        deleteSessionCookie(store as never, AUTH_COOKIE);

        expect(store.values.has(AUTH_COOKIE)).toBe(false);
        expect(store.options.get(AUTH_COOKIE)).toMatchObject({ secure: true, path: "/", maxAge: 0 });
    });
});

describe("cookies de sesión en desarrollo", () => {
    it("sin prefijo: en dev no son Secure y el navegador rechazaría __Host-", async () => {
        const { AUTH_COOKIE, sessionCookieOptions } = await loadAs("development");

        expect(AUTH_COOKIE).toBe("authToken");
        expect(sessionCookieOptions(60).secure).toBe(false);
    });
});
