import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Proxy (antes "middleware"): se ejecuta ANTES de las rutas que indica
// `matcher`, al final del fichero. Hace dos cosas, por este orden:
//   1. Contraseña de acceso a toda la web (Basic Auth).
//   2. Zona de usuario: exige la cookie de sesión.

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

// SHA-256 de ambos lados: siempre 32 bytes, que es lo que exige
// timingSafeEqual (con longitudes distintas lanza una excepción).
// Comparar en tiempo constante evita adivinar la contraseña midiendo
// cuánto tarda en responder. (Lo mismo que hace /api/revalidate/.)
function sameText(given: string, expected: string): boolean {
    const a = createHash("sha256").update(given).digest();
    const b = createHash("sha256").update(expected).digest();

    return timingSafeEqual(a, b);
}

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
    const userOk = sameText(user, expectedUser);
    const passwordOk = sameText(password, expectedPassword);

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

    if (!request.cookies.has("authToken")) {
        const url = new URL("/login/", request.url);
        url.searchParams.set("next", path);

        return NextResponse.redirect(url);
    }

    const headers = new Headers(request.headers);
    headers.set("x-pathname", path);

    return NextResponse.next({ request: { headers } });
}

function isUserZone(pathname: string): boolean {
    return pathname === "/zona-de-usuario" || pathname.startsWith("/zona-de-usuario/");
}

export function proxy(request: NextRequest) {
    const demoPassword = process.env.DEMO_PASSWORD;

    if (demoPassword && !hasValidCredentials(request, demoPassword)) {
        return askForPassword();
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
