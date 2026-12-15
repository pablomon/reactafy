import type { cookies } from "next/headers";

// ---------- Seguridad: opciones de las cookies de sesión ----------
//
// Las dos cookies que identifican al cliente (authToken del login y
// cartToken del carrito) se crean aquí con las mismas opciones, así no
// pueden desalinearse.
//
// QUÉ PROTEGE CADA OPCIÓN:
//   - httpOnly: el JavaScript de la página no puede leerla. Si algún día
//     se cuela un script (XSS), no puede robar la sesión.
//   - secure: el navegador solo la envía por https. Por http viajaría
//     sin cifrar y cualquiera en la misma red (un wifi público) podría
//     copiarla y hacerse pasar por el cliente.
//   - sameSite "lax": no se envía en peticiones POST que vengan de otras
//     webs, lo que corta la mayoría de ataques CSRF.
//   - path "/": vale para toda la web.
//
// POR QUÉ secure SOLO EN PRODUCCIÓN: el navegador descarta en silencio
// una cookie Secure que llega por http. Chrome hace una excepción con
// http://localhost, pero no al probar en el móvil con la IP del Mac
// (http://192.168.1.x), ni Safari. Allí cada petición abría un carrito
// nuevo y cambiar unidades fallaba con 400 (la línea era de otro
// carrito). `npm run build` / `npm start` ponen NODE_ENV="production",
// así que en Hostinger (staging y aguafy.mx, siempre https) la cookie
// es Secure; solo `npm run dev` la deja sin Secure.
//
// Equivale a configurar CookieOptions en ASP.NET Core con
// CookieSecurePolicy.SameAsRequest en desarrollo y Always en producción.
//
// Exportada porque cookieNames.ts decide con ella si los nombres llevan
// el prefijo __Host- (que exige Secure).
export const IS_PRODUCTION = process.env.NODE_ENV === "production";

export function sessionCookieOptions(maxAgeSeconds: number) {
    return {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: "lax" as const,
        path: "/",
        maxAge: maxAgeSeconds,
    };
}

// ---------- Borrar una cookie de sesión ----------
//
// POR QUÉ NO cookies().delete(nombre): Next manda la cookie caducada
// solo con Path=/, sin Secure ni HttpOnly. Para una cookie __Host- el
// navegador exige Secure también al borrarla; si no lo lleva, ignora la
// orden en silencio y la sesión sigue viva (el logout "funcionaría" en
// pantalla pero no de verdad). Por eso se borra con las MISMAS opciones
// con que se creó y maxAge 0.
//
// `Awaited<ReturnType<typeof cookies>>`: el tipo de lo que devuelve
// `await cookies()`, sacado de la propia función. Next no exporta ese
// tipo con un nombre público. En C# sería como declarar la variable con
// el tipo de retorno de un método sin poder escribir su nombre (lo que
// `var` resuelve dentro de un método, pero aquí hace falta en un
// parámetro).
type CookieStore = Awaited<ReturnType<typeof cookies>>;

export function deleteSessionCookie(cookieStore: CookieStore, name: string) {
    cookieStore.set(name, "", sessionCookieOptions(0));
}
