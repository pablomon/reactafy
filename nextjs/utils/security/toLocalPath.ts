// ---------- Seguridad: rutas que no salen de nuestra web ----------
//
// QUÉ PROTEGE: el "open redirect". Pasa cuando una página redirige a
// donde diga un parámetro de la URL, por ejemplo /login/?next=…
// Un atacante envía un enlace que empieza por nuestro dominio (la
// víctima lo ve y se fía) pero cuyo `next` lleva a otra web: una copia
// de nuestro login que dice "contraseña incorrecta, inténtalo otra
// vez" y se queda con ella. Es una técnica clásica de phishing.
//
// POR QUÉ NO BASTA CON COMPARAR TEXTO: el navegador no lee la URL tal
// cual. Según el estándar (WHATWG URL), antes de interpretarla:
//   - quita tabuladores y saltos de línea: "/\t/otra-web.com" → "//otra-web.com"
//   - trata "\" como "/":                  "/\otra-web.com"   → "//otra-web.com"
// Y "//otra-web.com" es una URL "relativa al protocolo": otro dominio
// con el mismo https. Una lista de textos prohibidos ("//", "/\"…)
// siempre se queda corta, así que preguntamos al MISMO parser que usa
// el navegador: new URL().
//
// CÓMO: resolvemos la ruta contra un dominio ficticio y comprobamos que
// el resultado sigue en ese dominio. ".invalid" está reservado (RFC
// 2606) y nunca existirá, así que no depende de dónde esté publicada la
// web. Se parece a Url.IsLocalUrl() / LocalRedirect() de ASP.NET Core.
//
// Devuelve la ruta YA NORMALIZADA (sin los caracteres usados para
// engañar), o null si no es una ruta de esta web.
const FAKE_ORIGIN = "https://aguafy.invalid";

export function toLocalPath(value: unknown): string | null {
    // Solo rutas absolutas de esta web ("/algo"). Ni URLs completas
    // ("https://…") ni esquemas peligrosos ("javascript:…").
    if (typeof value !== "string" || !value.startsWith("/")) {
        return null;
    }

    let url: URL;
    try {
        url = new URL(value, FAKE_ORIGIN);
    } catch {
        // No es una URL válida (como un Uri.TryCreate que devuelve false)
        return null;
    }

    if (url.origin !== FAKE_ORIGIN) {
        return null;
    }

    return url.pathname + url.search + url.hash;
}
