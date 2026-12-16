import { cookies, headers } from "next/headers";

import { isQuotePortal } from "@/config/mode";
import {
    exchangeCode,
    googleConfig,
    loginErrorLocation,
    parseAttempt,
    type GoogleLoginError,
} from "@/services/googleAuth";
import { setAuthCookie } from "@/services/authCookie";
import { ServerSecretMissingError, wordpressServerFetch } from "@/services/wordpressAuth";
import { safeNext } from "@/utils/safeNext";
import { checkAuthAttempt } from "@/utils/security/authAttempts";
import { checkIdTokenClaims, statesMatch } from "@/utils/security/oauthChecks";
import { clientIp } from "@/utils/security/rateLimit";
import { CART_COOKIE, GOOGLE_ATTEMPT_COOKIE } from "@/utils/security/cookieNames";
import { deleteSessionCookie } from "@/utils/security/sessionCookieOptions";

// Paso 2 del acceso con Google: Google devuelve al cliente aquí con
// ?code=…&state=… (o ?error=… si canceló).
//
// Orden de las comprobaciones (cada una en utils/security/oauthChecks.ts):
//   1. La cookie del intento existe y se borra (un solo uso).
//   2. state coincide → la vuelta es de este navegador (CSRF de login).
//   3. Se canjea el código con PKCE → nadie más pudo canjearlo.
//   4. id_token: iss, aud, exp, nonce, correo verificado.
//   5. WordPress busca, vincula o crea el cliente y firma la sesión.
//
// En el portal de cotizaciones (config/mode.ts) cambia el paso 5: se
// llama a staff/google-login (staff.php en aguafy-core), que deja entrar
// a la gente del Workspace de la empresa y a quien tenga el rol
// cotizador. Quién entra lo decide WordPress con el `hd` del id_token;
// Next solo se lo pasa.
//
// Cualquier fallo lleva al login con un código corto (?google=failed) y
// el detalle se queda en el log del servidor.

const NO_STORE = { "Cache-Control": "private, no-store" };

function redirect(location: string) {
    return new Response(null, {
        status: 303,
        headers: { ...NO_STORE, Location: location },
    });
}

function fail(error: GoogleLoginError, next: string, detail?: unknown) {
    if (detail !== undefined) {
        console.error("google callback:", detail);
    }

    return redirect(loginErrorLocation(error, next));
}

// Códigos de WordPress (google-login.php) que tienen mensaje propio
const WORDPRESS_ERRORS: Record<string, GoogleLoginError> = {
    google_not_allowed: "not_allowed",
    google_account_mismatch: "not_allowed",
    registration_disabled: "unavailable",
    // staff.php (portal de cotizaciones)
    staff_not_allowed: "not_allowed",
};

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const cookieStore = await cookies();

    const attempt = parseAttempt(cookieStore.get(GOOGLE_ATTEMPT_COOKIE)?.value);

    // 1. Un solo uso: se borra antes de mirar nada más. Si alguien recarga
    //    esta URL o la abre otra vez, ya no hay intento con el que cuadrar.
    //    (deleteSessionCookie y no delete(): ver sessionCookieOptions.ts.)
    deleteSessionCookie(cookieStore, GOOGLE_ATTEMPT_COOKIE);

    // Segunda barrera del open redirect (la primera, en /api/auth/google/)
    const next = safeNext(attempt?.next);

    if (!attempt) {
        // Caducó (más de 10 minutos), cookies bloqueadas, o alguien abre
        // un link de vuelta que no empezó en este navegador
        return fail("failed", next, "sin cookie de intento");
    }

    // El cliente pulsó "Cancelar" en Google (error=access_denied)
    if (params.get("error")) {
        return fail("cancelled", next);
    }

    // 2. CSRF de login
    if (!statesMatch(params.get("state"), attempt.state)) {
        return fail("failed", next, "state no coincide");
    }

    const code = params.get("code");

    if (!code) {
        return fail("failed", next, "falta code");
    }

    // Límite por IP, como el login con contraseña: cada vuelta llama a
    // Google y a WordPress
    const limited = checkAuthAttempt("google", clientIp(await headers()));

    if (limited) {
        return fail("too_many", next);
    }

    const config = googleConfig();

    if (!config) {
        return fail("unavailable", next, "faltan GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET");
    }

    // 3. Canje con PKCE
    let idToken: string;

    try {
        idToken = await exchangeCode(config, code, attempt.codeVerifier);
    } catch (error) {
        return fail("failed", next, error);
    }

    // 4. id_token
    const check = checkIdTokenClaims(idToken, {
        clientId: config.clientId,
        nonce: attempt.nonce,
    });

    if (!check.ok) {
        return fail("failed", next, check.reason);
    }

    // 5. WordPress: buscar, vincular o crear, y firmar la sesión.
    //    En el portal, otro endpoint con otras reglas (staff.php).
    let result;

    try {
        result = await wordpressServerFetch(isQuotePortal ? "staff/google-login" : "google-login", {
            sub: check.identity.sub,
            email: check.identity.email,
            email_verified: true,
            given_name: check.identity.givenName,
            family_name: check.identity.familyName,
            hd: check.identity.hostedDomain,
        });
    } catch (error) {
        if (error instanceof ServerSecretMissingError) {
            return fail("unavailable", next, error.message);
        }

        return fail("failed", next, error);
    }

    const { response, data } = result;

    if (!response.ok || typeof data.token !== "string") {
        const known = typeof data.code === "string" ? WORDPRESS_ERRORS[data.code] : undefined;

        return fail(known ?? "failed", next, { status: response.status, code: data.code });
    }

    await setAuthCookie(data.token);

    // Igual que el login y el registro con contraseña: si la cuenta ya
    // existía, su carrito está guardado en Woo y el de invitado se
    // descarta para que no se mezclen; si es nueva, se conserva.
    // En el portal no hay carritos de invitado (todo exige sesión): el
    // del empleado está guardado en Woo con su cuenta.
    if (isQuotePortal || data.created !== true) {
        deleteSessionCookie(cookieStore, CART_COOKIE);
    }

    return redirect(next);
}
