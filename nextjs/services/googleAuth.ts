import { isQuotePortal } from "@/config/mode";
import { siteConfig } from "@/config/site";
import { readJson } from "@/services/wordpressAuth";
import { sessionCookieOptions } from "@/utils/security/sessionCookieOptions";
import { pkceChallenge, randomToken } from "@/utils/security/oauthChecks";


// Flujo del acceso con Google (OpenID Connect, "authorization code" con
// PKCE). Lo usan las dos rutas:
//   1. /api/auth/google/          → prepara el intento y manda a Google
//   2. /api/auth/google/callback/ → Google vuelve con un código, se canjea
//      y WordPress abre la sesión
// Las comprobaciones de seguridad están en utils/security/oauthChecks.ts.

const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

// Barra final porque next.config.ts tiene trailingSlash: true. Sin ella,
// Next redirigiría a la versión con barra y la URI dejaría de coincidir
// con la registrada en Google Cloud (Google exige la URI exacta).
export const CALLBACK_PATH = "/api/auth/google/callback/";

// ---------- Configuración ----------

export type GoogleConfig = {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
};

// null si faltan las variables: el botón lleva a un aviso en vez de
// romper. Sin NEXT_PUBLIC_: ni el secreto ni el id llegan al navegador.
//
// La redirect_uri sale de NEXT_PUBLIC_SITE_URL, una variable fija, y
// NUNCA de la cabecera Host de la petición: esa la escribe el cliente y
// un atacante podría hacer que Google devolviera el código a su web.
export function googleConfig(): GoogleConfig | null {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        return null;
    }

    return {
        clientId,
        clientSecret,
        redirectUri: `${siteConfig.SITE_URL}${CALLBACK_PATH}`,
    };
}

// ---------- El intento (cookie temporal) ----------

// Lo que hay que recordar entre la ida a Google y la vuelta
export type GoogleAttempt = {
    state: string;
    nonce: string;
    codeVerifier: string;
    // Adónde ir al terminar (ya pasado por safeNext)
    next: string;
};

// 10 minutos: de sobra para elegir cuenta en Google; si tarda más, se
// empieza de nuevo.
const ATTEMPT_MAX_AGE = 10 * 60;

// Las mismas opciones que las cookies de sesión (httpOnly, Secure en
// producción, sameSite lax, path "/"). El nombre está en
// utils/security/cookieNames.ts (GOOGLE_ATTEMPT_COOKIE).
//   - path "/" y no "/api/auth/google/": el prefijo __Host- exige
//     Path=/. Viaja a cada página durante esos 10 minutos, pero son
//     unos cientos de bytes y es httpOnly.
//   - sameSite "lax" y no "strict": la vuelta es una navegación que
//     viene de accounts.google.com (otro sitio). Con "strict" el
//     navegador no mandaría la cookie y el state nunca coincidiría.
export function attemptCookieOptions() {
    return sessionCookieOptions(ATTEMPT_MAX_AGE);
}

export function createAttempt(next: string): GoogleAttempt {
    return {
        state: randomToken(),
        nonce: randomToken(),
        codeVerifier: randomToken(),
        next,
    };
}

// JSON en base64url: una cookie no admite comas ni comillas sin escapar
export function serializeAttempt(attempt: GoogleAttempt): string {
    return Buffer.from(JSON.stringify(attempt)).toString("base64url");
}

export function parseAttempt(value: string | undefined): GoogleAttempt | null {
    if (!value) {
        return null;
    }

    try {
        const data = JSON.parse(Buffer.from(value, "base64url").toString());

        const valid =
            typeof data?.state === "string" &&
            typeof data?.nonce === "string" &&
            typeof data?.codeVerifier === "string" &&
            typeof data?.next === "string";

        return valid ? data : null;
    } catch {
        return null;
    }
}

// ---------- Ida a Google ----------

export function authorizationUrl(config: GoogleConfig, attempt: GoogleAttempt): string {
    const url = new URL(AUTHORIZATION_URL);

    url.searchParams.set("client_id", config.clientId);
    url.searchParams.set("redirect_uri", config.redirectUri);
    url.searchParams.set("response_type", "code");
    // Solo identidad: nombre, correo y foto. Nada de Gmail ni Drive.
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", attempt.state);
    url.searchParams.set("nonce", attempt.nonce);
    url.searchParams.set("code_challenge", pkceChallenge(attempt.codeVerifier));
    url.searchParams.set("code_challenge_method", "S256");
    // Deja elegir cuenta aunque haya una sola abierta (ordenadores compartidos)
    url.searchParams.set("prompt", "select_account");

    return url.toString();
}

// ---------- Vuelta: canjear el código ----------

export class GoogleExchangeError extends Error {}

// Servidor a servidor: el navegador nunca ve el Client Secret ni el
// id_token. Devuelve el id_token.
export async function exchangeCode(
    config: GoogleConfig,
    code: string,
    codeVerifier: string
): Promise<string> {
    const response = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            code,
            client_id: config.clientId,
            client_secret: config.clientSecret,
            // Tiene que ser idéntica a la de la ida
            redirect_uri: config.redirectUri,
            grant_type: "authorization_code",
            code_verifier: codeVerifier,
        }),
        cache: "no-store",
    });

    const data = await readJson(response);

    if (!response.ok || typeof data.id_token !== "string") {
        // `error` es un código de Google (invalid_grant…); nunca trae secretos
        throw new GoogleExchangeError(`Google token ${response.status}: ${String(data.error ?? "sin id_token")}`);
    }

    return data.id_token;
}

// ---------- Errores que ve el cliente ----------

// Código corto en la URL (?google=…) → texto en la página de login.
// Nunca se pone el texto en la URL: cualquiera podría fabricar un link
// con un mensaje falso ("llama a este número…").
export type GoogleLoginError = "cancelled" | "failed" | "not_allowed" | "unavailable" | "too_many";

const MESSAGES: Record<GoogleLoginError, string> = {
    cancelled: "No se completó el acceso con Google. Puedes volver a intentarlo.",
    failed: "No pudimos entrar con Google. Vuelve a intentarlo o usa tu correo y contraseña.",
    not_allowed: "Esta cuenta no puede entrar con Google. Usa tu correo y contraseña.",
    unavailable: "El acceso con Google no está disponible ahora mismo. Usa tu correo y contraseña.",
    too_many: "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.",
};

// En el portal no hay contraseña: los textos no pueden mandar a "usa tu
// correo y contraseña".
const STAFF_MESSAGES: Record<GoogleLoginError, string> = {
    cancelled: "No se completó el acceso con Google. Puedes volver a intentarlo.",
    failed: "No pudimos entrar con Google. Vuelve a intentarlo.",
    not_allowed: "Esta cuenta no tiene acceso al portal de cotizaciones. Entra con tu cuenta de Aguafy o pide acceso a un administrador.",
    unavailable: "El acceso con Google no está disponible ahora mismo. Inténtalo más tarde.",
    too_many: "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.",
};

export function googleErrorMessage(code: unknown): string | null {
    const messages = isQuotePortal ? STAFF_MESSAGES : MESSAGES;

    // Object.hasOwn y no `in`: "toString" in MESSAGES es true (viene
    // del prototipo) y devolvería una función en vez de un texto.
    return typeof code === "string" && Object.hasOwn(messages, code)
        ? messages[code as GoogleLoginError]
        : null;
}

// /login/?google=failed&next=… Ruta relativa: no hace falta saber el
// dominio (y así no se lee la cabecera Host).
export function loginErrorLocation(error: GoogleLoginError, next: string): string {
    const params = new URLSearchParams({ google: error, next });

    return `/login/?${params.toString()}`;
}
