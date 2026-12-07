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
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export function sessionCookieOptions(maxAgeSeconds: number) {
    return {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: "lax" as const,
        path: "/",
        maxAge: maxAgeSeconds,
    };
}
