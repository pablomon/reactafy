import { IS_PRODUCTION } from "@/utils/security/sessionCookieOptions";

// ---------- Seguridad: nombres de las cookies (prefijo __Host-) ----------
//
// EL RIESGO (cookie tossing): WordPress vive en shop.aguafy.mx, un
// subdominio de aguafy.mx. Cualquier subdominio puede crear cookies para
// el dominio padre (Domain=.aguafy.mx), y el navegador las manda también
// a aguafy.mx. Un XSS en un plugin de WordPress bastaría para plantar,
// por ejemplo, un `authToken` con el JWT del atacante.
//
// POR QUÉ NO BASTA CON QUE NUESTRAS COOKIES SEAN HOST-ONLY: eso impide
// que la nuestra llegue a shop.aguafy.mx, pero no que exista otra con el
// mismo nombre. El servidor solo recibe "nombre=valor": no sabe cuál es
// cuál. Y Next (parseCookie, Next 16) se queda con la ÚLTIMA repetida,
// que suele ser la más nueva, es decir, la plantada.
//
// LA DEFENSA: el navegador solo acepta una cookie cuyo nombre empieza
// por "__Host-" si lleva Secure, Path=/ y NINGÚN Domain. Por tanto un
// subdominio no puede crear una "__Host-authToken" que llegue aquí: si
// lo intenta con Domain=.aguafy.mx, el navegador la rechaza.
//
// POR QUÉ SOLO EN PRODUCCIÓN: __Host- exige Secure, y en `npm run dev`
// las cookies no son Secure (ver sessionCookieOptions.ts: pruebas en el
// móvil con http://192.168.1.x). Allí el navegador rechazaría la cookie.
// En dev no hay subdominio que la plante, así que no se pierde nada.
//
// En ASP.NET Core es lo mismo que poner
// options.Cookie.Name = "__Host-..." en CookieAuthenticationOptions.
const PREFIX = IS_PRODUCTION ? "__Host-" : "";

// JWT de WordPress: quién es el cliente
export const AUTH_COOKIE = `${PREFIX}authToken`;

// Cart-Token de la Store API de WooCommerce: qué carrito es el suyo
export const CART_COOKIE = `${PREFIX}cartToken`;

// state + nonce + PKCE mientras el cliente está en Google (10 minutos)
export const GOOGLE_ATTEMPT_COOKIE = `${PREFIX}googleAuthAttempt`;
