import { cookies } from "next/headers";

import { siteConfig } from "@/config/site";
import { readJson } from "@/services/wordpressAuth";
import { AUTH_COOKIE, CART_COOKIE } from "@/utils/security/cookieNames";
import { deleteSessionCookie } from "@/utils/security/sessionCookieOptions";

const WORDPRESS_URL = siteConfig.WORDPRESS_URL;

// Id del usuario que va dentro del propio JWT. No valida la firma
// (eso lo hace WordPress); solo sirve para comprobar que la respuesta
// de /me corresponde a este token.
function getTokenUserId(token: string): number | null {
    try {
        const payload = JSON.parse(
            Buffer.from(token.split(".")[1], "base64url").toString()
        );

        const id = Number(payload?.data?.user?.id);

        return Number.isFinite(id) ? id : null;
    } catch {
        return null;
    }
}

const NO_STORE = { "Cache-Control": "private, no-store" };

// "No hay nadie conectado" se responde con 200 y null, NO con 401.
// Motivo: la web va detrás de una contraseña Basic Auth (proxy.ts) y el
// navegador, si ve un 401 justo después de enviar esa contraseña, cree
// que ha dejado de valer, la olvida y la vuelve a pedir en cada página.
// Además, no tener sesión no es un error: es una respuesta normal.
// AuthContext ya trata null como "sin sesión".
function noSession(): Response {
    return Response.json(null, { headers: NO_STORE });
}

export async function GET() {
    const cookieStore = await cookies();

    const token = cookieStore.get(AUTH_COOKIE)?.value;

    if (!token) {
        return noSession();
    }

    const response = await fetch(
        `${WORDPRESS_URL}/wp-json/reactafy/v1/me`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data = await readJson(response);

    // 401/403 de WordPress: token caducado o no válido → sin sesión.
    if (response.status === 401 || response.status === 403) {
        return noSession();
    }

    // Otros fallos (WordPress caído, 500…) sí son errores de verdad.
    if (!response.ok) {
        return Response.json(data, { status: response.status, headers: NO_STORE });
    }

    /*
     * Segunda defensa: si WordPress devuelve un usuario distinto al del
     * token (por ejemplo, una respuesta cacheada por error en LiteSpeed),
     * no se muestra nada y se cierra la sesión. Nunca se enseñan los
     * datos de otra persona.
     */
    const tokenUserId = getTokenUserId(token);

    if (tokenUserId === null || Number(data.id) !== tokenUserId) {
        console.error(
            "auth/me: el usuario de la respuesta no coincide con el del token",
            { tokenUserId, responseUserId: data.id }
        );

        deleteSessionCookie(cookieStore, AUTH_COOKIE);
        deleteSessionCookie(cookieStore, CART_COOKIE);

        return noSession();
    }

    return Response.json(data, { headers: NO_STORE });
}
