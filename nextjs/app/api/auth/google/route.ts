import { cookies } from "next/headers";

import {
    attemptCookieOptions,
    authorizationUrl,
    createAttempt,
    googleConfig,
    loginErrorLocation,
    serializeAttempt,
} from "@/services/googleAuth";
import { safeNext } from "@/utils/safeNext";
import { GOOGLE_ATTEMPT_COOKIE } from "@/utils/security/cookieNames";

// Paso 1 del acceso con Google: el botón "Continuar con Google" es un
// link a /api/auth/google/?next=… Aquí se prepara el intento (state,
// nonce, PKCE), se guarda en una cookie temporal y se manda al cliente
// a la pantalla de Google.
//
// Es GET (un link) y no POST: empezar el acceso no cambia nada. Si una
// web ajena lo abriera, el cliente solo vería la pantalla de Google y
// entraría, en todo caso, con su propia cuenta.

const NO_STORE = { "Cache-Control": "private, no-store" };

function redirect(location: string) {
    return new Response(null, {
        status: 303,
        headers: { ...NO_STORE, Location: location },
    });
}

export async function GET(request: Request) {
    // Primera barrera del open redirect: lo que se guarda ya es una ruta
    // de esta web. Al volver se comprueba otra vez.
    const next = safeNext(new URL(request.url).searchParams.get("next"));

    const config = googleConfig();

    if (!config) {
        console.error("google: faltan GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET (ver .env.example)");
        return redirect(loginErrorLocation("unavailable", next));
    }

    const attempt = createAttempt(next);

    // Un intento nuevo pisa al anterior (dos pestañas: gana la última)
    (await cookies()).set(GOOGLE_ATTEMPT_COOKIE, serializeAttempt(attempt), attemptCookieOptions());

    return redirect(authorizationUrl(config, attempt));
}
