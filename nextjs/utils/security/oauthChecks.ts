import { createHash, randomBytes } from "node:crypto";

import { constantTimeEquals } from "@/utils/security/constantTimeEquals";

// ---------- Seguridad: comprobaciones del acceso con Google (OAuth) ----------
//
// SOLO SERVIDOR: usa node:crypto.
//
// El flujo (ir a Google, volver, canjear el código) está en
// services/googleAuth.ts y en app/api/auth/google/. Aquí solo van las
// piezas que lo hacen seguro, cada una con lo que protege.
//
// En ASP.NET Core todo esto lo hace por dentro AddOpenIdConnect():
// la "correlation cookie" es nuestro state, UsePkce = true es nuestro
// PKCE, y el OpenIdConnectProtocolValidator comprueba el nonce y los
// campos del id_token como checkIdTokenClaims.

// ---------- Valores aleatorios ----------

// 32 bytes del generador criptográfico del sistema (como
// RandomNumberGenerator.GetBytes en C#), en base64url: se puede poner en
// una URL sin escapar. Math.random() NO vale: es predecible.
export function randomToken(): string {
    return randomBytes(32).toString("base64url");
}

// ---------- PKCE ----------
//
// QUÉ PROTEGE: que alguien que intercepte el `code` de la vuelta (en el
// historial, en un log de un proxy, en una extensión del navegador) lo
// canjee por los datos del cliente. Nosotros guardamos un secreto
// (code_verifier) y a Google solo le enseñamos su hash (code_challenge).
// Para canjear el código hay que presentar el secreto original, que
// nunca ha salido de nuestro servidor.
//
// "S256" = SHA-256 en base64url (RFC 7636). Google también acepta
// "plain", pero entonces el reto ES el secreto y no protege nada.
export function pkceChallenge(codeVerifier: string): string {
    return createHash("sha256").update(codeVerifier).digest("base64url");
}

// ---------- state ----------
//
// QUÉ PROTEGE: el CSRF de login. Sin él, un atacante empieza el acceso
// con SU cuenta de Google, se guarda el link de vuelta (?code=…) y se
// lo hace abrir a la víctima. La víctima quedaría dentro de la cuenta
// del atacante sin darse cuenta, y lo que guardara (direcciones, datos
// de facturación) acabaría en esa cuenta.
//
// Con state, la vuelta solo vale en el navegador que empezó el acceso:
// el valor que trae Google tiene que coincidir con el de nuestra cookie.
// Se compara en tiempo constante, como cualquier secreto.
export function statesMatch(returned: string | null, expected: string): boolean {
    if (!returned || !expected) {
        return false;
    }

    return constantTimeEquals(returned, expected);
}

// ---------- id_token ----------

// Lo que nos interesa del id_token de Google
export type GoogleIdentity = {
    // Id de la cuenta de Google: no cambia nunca, aunque cambie el correo
    sub: string;
    email: string;
    givenName: string;
    familyName: string;
    // `hd` (hosted domain): solo lo traen las cuentas de Google Workspace
    // y dice de qué empresa es la cuenta ("aguafy.com"). "" en un Gmail
    // personal. Lo usa el portal de cotizaciones: se pasa a WordPress
    // (staff.php), que decide si es de la empresa.
    hostedDomain: string;
};

export type IdTokenCheck =
    | { ok: true; identity: GoogleIdentity }
    | { ok: false; reason: string };

// Los dos valores de `iss` que documenta Google
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

// Margen para relojes un poco desajustados entre servidores
const CLOCK_SKEW_SECONDS = 60;

// Lee el payload (la parte del medio) de un JWT. NO comprueba la firma:
// ver el comentario de checkIdTokenClaims.
export function decodeJwtPayload(token: string): Record<string, unknown> | null {
    const parts = token.split(".");

    if (parts.length !== 3) {
        return null;
    }

    try {
        const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());

        return payload && typeof payload === "object" ? payload : null;
    } catch {
        return null;
    }
}

// Comprueba que el id_token es para nosotros, reciente, de esta vuelta
// y con el correo verificado.
//
// POR QUÉ NO SE VERIFICA LA FIRMA: el token lo pedimos nosotros
// directamente al servidor de Google (oauth2.googleapis.com) por https,
// con nuestro Client Secret. Nadie ha podido tocarlo por el camino, y la
// especificación de OpenID Connect (Core 3.1.3.7) permite fiarse de él
// en ese caso. Si algún día el token llegara por el navegador, habría que
// verificar la firma con las claves públicas de Google.
//
// QUÉ PROTEGE CADA CAMPO:
//   - iss: lo emite Google y no otro.
//   - aud: es para NUESTRA app. Un token que otra web obtuvo para sí
//     misma no sirve para entrar aquí.
//   - exp / iat: no es un token viejo.
//   - nonce: es de ESTA vuelta. Evita que nos reinyecten un token
//     antiguo (ataque de repetición).
//   - email_verified: sin esto, alguien podría poner en su cuenta de
//     Google un correo ajeno sin verificar y entrar en la cuenta de Woo
//     con ese correo.
//
// `now` en segundos, solo para los tests.
export function checkIdTokenClaims(
    idToken: string,
    expected: { clientId: string; nonce: string },
    now: number = Math.floor(Date.now() / 1000)
): IdTokenCheck {
    const claims = decodeJwtPayload(idToken);

    if (!claims) {
        return { ok: false, reason: "id_token ilegible" };
    }

    if (typeof claims.iss !== "string" || !GOOGLE_ISSUERS.includes(claims.iss)) {
        return { ok: false, reason: "iss no es Google" };
    }

    // `aud` puede ser un texto o una lista (estándar JWT). Con Google es
    // un texto, pero se aceptan las dos formas.
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];

    if (!audiences.includes(expected.clientId)) {
        return { ok: false, reason: "aud no es nuestro Client ID" };
    }

    if (typeof claims.exp !== "number" || claims.exp + CLOCK_SKEW_SECONDS < now) {
        return { ok: false, reason: "id_token caducado" };
    }

    if (typeof claims.iat !== "number" || claims.iat - CLOCK_SKEW_SECONDS > now) {
        return { ok: false, reason: "id_token emitido en el futuro" };
    }

    if (typeof claims.nonce !== "string" || !constantTimeEquals(claims.nonce, expected.nonce)) {
        return { ok: false, reason: "nonce no coincide" };
    }

    if (typeof claims.sub !== "string" || !claims.sub) {
        return { ok: false, reason: "falta sub" };
    }

    if (typeof claims.email !== "string" || !claims.email) {
        return { ok: false, reason: "falta email" };
    }

    // Google lo manda como booleano; se exige `true` exacto, no "true"
    if (claims.email_verified !== true) {
        return { ok: false, reason: "correo sin verificar" };
    }

    return {
        ok: true,
        identity: {
            sub: claims.sub,
            email: claims.email,
            givenName: typeof claims.given_name === "string" ? claims.given_name : "",
            familyName: typeof claims.family_name === "string" ? claims.family_name : "",
            hostedDomain: typeof claims.hd === "string" ? claims.hd : "",
        },
    };
}

