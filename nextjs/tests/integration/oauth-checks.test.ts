import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
    checkIdTokenClaims,
    pkceChallenge,
    randomToken,
    statesMatch,
} from "@/utils/security/oauthChecks";

const NOW = 1_800_000_000;
const CLIENT_ID = "cliente.apps.googleusercontent.com";
const NONCE = "nonce-de-esta-vuelta";

// id_token falso: aquí solo importa el payload (la firma no se comprueba,
// ver el comentario de checkIdTokenClaims)
function idToken(overrides: Record<string, unknown> = {}) {
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

    const payload = {
        iss: "https://accounts.google.com",
        aud: CLIENT_ID,
        sub: "110169484474386276334",
        email: "cliente@gmail.com",
        email_verified: true,
        given_name: "Ana",
        family_name: "López",
        iat: NOW - 10,
        exp: NOW + 3600,
        nonce: NONCE,
        ...overrides,
    };

    return `${encode({ alg: "RS256" })}.${encode(payload)}.firma`;
}

const expected = { clientId: CLIENT_ID, nonce: NONCE };

describe("randomToken", () => {
    it("43 caracteres base64url (32 bytes) y distinto cada vez", () => {
        const a = randomToken();

        expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
        expect(randomToken()).not.toBe(a);
    });
});

describe("pkceChallenge (S256)", () => {
    // Ejemplo oficial del RFC 7636, apéndice B
    it("coincide con el ejemplo del RFC", () => {
        expect(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))
            .toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
    });

    it("es el SHA-256 en base64url, nunca el propio secreto", () => {
        const verifier = randomToken();

        expect(pkceChallenge(verifier)).toBe(createHash("sha256").update(verifier).digest("base64url"));
        expect(pkceChallenge(verifier)).not.toBe(verifier);
    });
});

describe("statesMatch (CSRF de login)", () => {
    it("igual → true", () => {
        expect(statesMatch("abc", "abc")).toBe(true);
    });

    it.each([null, "", "abd", "abcd"])("distinto o vacío (%j) → false", (returned) => {
        expect(statesMatch(returned, "abc")).toBe(false);
    });

    it("sin state guardado → false aunque llegue vacío", () => {
        expect(statesMatch("", "")).toBe(false);
    });
});

describe("checkIdTokenClaims", () => {
    it("token correcto → identidad", () => {
        expect(checkIdTokenClaims(idToken(), expected, NOW)).toEqual({
            ok: true,
            identity: {
                sub: "110169484474386276334",
                email: "cliente@gmail.com",
                givenName: "Ana",
                familyName: "López",
                // Gmail personal: Google no manda `hd`
                hostedDomain: "",
            },
        });
    });

    it("cuenta de Google Workspace → hostedDomain con el hd del token", () => {
        const token = idToken({ hd: "aguafy.com", email: "ana@aguafy.com" });
        const check = checkIdTokenClaims(token, expected, NOW);

        expect(check.ok && check.identity.hostedDomain).toBe("aguafy.com");
    });

    it("acepta el iss sin https y aud en lista", () => {
        const token = idToken({ iss: "accounts.google.com", aud: ["otro", CLIENT_ID] });

        expect(checkIdTokenClaims(token, expected, NOW).ok).toBe(true);
    });

    it.each([
        ["iss de otro emisor", { iss: "https://evil.example" }],
        ["aud de otra app", { aud: "otra-app.apps.googleusercontent.com" }],
        ["caducado", { exp: NOW - 120 }],
        ["emitido en el futuro", { iat: NOW + 600 }],
        ["nonce de otra vuelta", { nonce: "otro" }],
        ["sin nonce", { nonce: undefined }],
        ["correo sin verificar", { email_verified: false }],
        ["email_verified como texto", { email_verified: "true" }],
        ["sin sub", { sub: "" }],
        ["sin email", { email: undefined }],
    ])("%s → rechazado", (_name, overrides) => {
        expect(checkIdTokenClaims(idToken(overrides), expected, NOW).ok).toBe(false);
    });

    it("dentro del margen de reloj (caducó hace 30 s) → aceptado", () => {
        expect(checkIdTokenClaims(idToken({ exp: NOW - 30 }), expected, NOW).ok).toBe(true);
    });

    it.each(["", "no-es-un-jwt", "a.b.c", "a.%%%.c"])("ilegible (%j) → rechazado sin excepción", (token) => {
        expect(checkIdTokenClaims(token, expected, NOW).ok).toBe(false);
    });
});
