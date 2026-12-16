import { NextResponse, type NextRequest } from "next/server";

import { isQuotePortal } from "@/config/mode";
import { isQuoterToken } from "@/services/staffSession";
import { constantTimeEquals } from "@/utils/security/constantTimeEquals";
import { AUTH_COOKIE } from "@/utils/security/cookieNames";
import { sessionCookieOptions } from "@/utils/security/sessionCookieOptions";

// Proxy (antes "middleware"): se ejecuta ANTES de las rutas que indica
// `matcher`, al final del fichero. Hace dos cosas, por este orden:
//   1. Contraseña de acceso a toda la web (Basic Auth).
//   2. Tienda: la zona de usuario exige la cookie de sesión.
//      Portal de cotizaciones (config/mode.ts): TODA la web exige la
//      sesión de un cotizador (ver la sección 3).

// ---------- 1. Contraseña de acceso (Basic Auth) ----------
// Mientras aguafy.mx sea un entorno de revisión, nadie entra sin
// contraseña. El navegador muestra su propia ventana de usuario y
// contraseña y, una vez aceptada, la reenvía sola en cada petición al
// mismo dominio (también en los fetch("/api/…") y las Server Actions).
//
// Las credenciales viven en variables de entorno (panel de Hostinger),
// nunca en el código. Si DEMO_PASSWORD no está definida, la web queda
// abierta: así en local no molesta y, para quitar la protección, basta
// con borrar la variable y reiniciar la app.
//
// Ojo: Base64 NO cifra. Esto solo es seguro con HTTPS.

const REALM = "Aguafy (entorno de pruebas)";

// La cabecera llega así:  Authorization: Basic dXN1YXJpbzpjbGF2ZQ==
// y lo de después de "Basic " es Base64 de "usuario:contraseña".
function hasValidCredentials(request: NextRequest, expectedPassword: string): boolean {
    const expectedUser = process.env.DEMO_USER ?? "aguafy";
    const header = request.headers.get("authorization") ?? "";

    if (!header.startsWith("Basic ")) {
        return false;
    }

    const decoded = Buffer.from(header.slice("Basic ".length), "base64").toString("utf8");

    // Se corta por el PRIMER ":"; la contraseña sí puede contener ":".
    const separator = decoded.indexOf(":");
    if (separator === -1) {
        return false;
    }

    const user = decoded.slice(0, separator);
    const password = decoded.slice(separator + 1);

    // Se calculan los dos ANTES de combinarlos: con `a() && b()` la
    // segunda comparación se saltaría si el usuario falla, y el tiempo
    // de respuesta revelaría si el usuario era correcto.
    const userOk = constantTimeEquals(user, expectedUser);
    const passwordOk = constantTimeEquals(password, expectedPassword);

    return userOk && passwordOk;
}

function askForPassword(): NextResponse {
    return new NextResponse("Se necesita contraseña.", {
        status: 401,
        headers: {
            // Esta cabecera es la que hace que el navegador muestre la ventana.
            "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
            // Que ninguna caché intermedia guarde esta respuesta.
            "Cache-Control": "private, no-store",
        },
    });
}

// ---------- 2. Zona de usuario ----------
// 1. Sin cookie de sesión → al login directamente, con ?next= para
//    volver aquí después. (Si la cookie existe pero ha caducado, eso
//    lo descubre el layout al preguntar a WordPress.)
// 2. Deja la ruta en la cabecera x-pathname, porque los layouts y las
//    Server Actions no saben en qué URL están. loginUrl() la usa para
//    construir el ?next= cuando el token ha caducado.
function protectUserZone(request: NextRequest): NextResponse {
    const { pathname, search } = request.nextUrl;
    const path = pathname + search;

    if (!request.cookies.has(AUTH_COOKIE)) {
        const url = new URL("/login/", request.url);
        url.searchParams.set("next", path);

        return NextResponse.redirect(url);
    }

    const headers = new Headers(request.headers);
    headers.set("x-pathname", path);

    return NextResponse.next({ request: { headers } });
}

// ---------- 3. Portal de cotizaciones ----------
// En el portal todo es privado: catálogo, precios (los del rol
// cotizador) y carrito. Reglas, por este orden:
//   a) Rutas de la tienda que no existen en el portal → 404. No basta
//      con esconder los botones: si la ruta existe, se puede llamar a
//      mano (el pago, la vuelta del pago, registro, contraseñas, cuenta
//      de cliente).
//   b) Rutas para entrar (login con Google) → libres.
//   c) Todo lo demás → sesión de cotizador. Quien decide es WordPress
//      (services/staffSession.ts); aquí no se lee el rol del token.
//
// Y a todas las respuestas, X-Robots-Tag: noindex. El portal no debe
// aparecer en Google ni aunque alguien publique un link.

// Coinciden con la ruta exacta y con todo lo que cuelga de ella
const PORTAL_BLOCKED_PREFIXES = [
    "/registro",
    "/recuperar-contrasena",
    "/nueva-contrasena",
    "/zona-de-usuario",
    "/pedido",
    "/api/checkout",
    "/api/auth/order-auth",
];

const PORTAL_PUBLIC_PREFIXES = [
    "/login",
    "/api/auth/google",
    "/api/auth/logout",
    "/robots.txt",
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
    return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function withNoIndex(response: NextResponse): NextResponse {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
}

// Sin sesión válida de cotizador. A una API se le responde 401 (un fetch
// no sigue bien una redirección a una página); a una página, al login.
// Si había cookie (caducada, o de alguien a quien le quitaron el rol),
// se borra: si no, el login vería "hay sesión" y devolvería aquí, en
// bucle. Se borra con las mismas opciones con que se creó (ver
// sessionCookieOptions.ts: __Host- exige Secure también al borrar).
function denyPortal(request: NextRequest, hadCookie: boolean): NextResponse {
    const { pathname, search } = request.nextUrl;

    let response: NextResponse;

    if (pathname.startsWith("/api/")) {
        response = NextResponse.json({ code: "unauthorized" }, { status: 401 });
    } else {
        const url = new URL("/login/", request.url);
        url.searchParams.set("next", pathname + search);

        if (hadCookie) {
            url.searchParams.set("google", "not_allowed");
        }

        response = NextResponse.redirect(url);
    }

    if (hadCookie) {
        response.cookies.set(AUTH_COOKIE, "", sessionCookieOptions(0));
    }

    response.headers.set("Cache-Control", "private, no-store");

    return response;
}

async function protectQuotePortal(request: NextRequest): Promise<NextResponse> {
    const { pathname, search } = request.nextUrl;

    if (matchesPrefix(pathname, PORTAL_BLOCKED_PREFIXES)) {
        return new NextResponse("No encontrado.", { status: 404 });
    }

    if (matchesPrefix(pathname, PORTAL_PUBLIC_PREFIXES)) {
        return NextResponse.next();
    }

    const token = request.cookies.get(AUTH_COOKIE)?.value;

    if (!token || !(await isQuoterToken(token))) {
        return denyPortal(request, Boolean(token));
    }

    // Igual que en la zona de usuario: las páginas saben en qué URL están
    const headers = new Headers(request.headers);
    headers.set("x-pathname", pathname + search);

    return NextResponse.next({ request: { headers } });
}

function isUserZone(pathname: string): boolean {
    return pathname === "/zona-de-usuario" || pathname.startsWith("/zona-de-usuario/");
}

export async function proxy(request: NextRequest) {
    const demoPassword = process.env.DEMO_PASSWORD;

    if (demoPassword && !hasValidCredentials(request, demoPassword)) {
        return askForPassword();
    }

    if (isQuotePortal) {
        return withNoIndex(await protectQuotePortal(request));
    }

    if (isUserZone(request.nextUrl.pathname)) {
        return protectUserZone(request);
    }

    return NextResponse.next();
}

export const config = {
    // Todo pasa por aquí MENOS (?! … ):
    // - _next/static y _next/image: JS, CSS e imágenes optimizadas.
    // - favicon.ico.
    // - api/revalidate: WordPress avisa ahí de servidor a servidor, sin
    //   contraseña; esa ruta ya se protege con su propio secreto.
    matcher: ["/((?!_next/static|_next/image|favicon.ico|api/revalidate).*)"],
};
