// ---------- Seguridad: HTML que llega de WordPress ----------
//
// QUÉ PROTEGE: pintar HTML de otro sistema con dangerouslySetInnerHTML
// es la puerta clásica del XSS: si ese HTML trae un <script> o un
// onerror="…", se ejecuta en el navegador del cliente con su sesión.
//
// POR QUÉ AQUÍ SE CONFÍA: la API de aguafy-core limpia el HTML con
// wp_kses_post antes de mandarlo (descripción del producto en
// reactafy_get_product_description y de la marca en
// reactafy_resolve_product). wp_kses_post deja solo las etiquetas de un
// post normal (p, strong, a, img…) y quita scripts y atributos on*.
// Además, solo los editores de wp-admin escriben esos textos.
//
// SI ESO CAMBIA (texto que escriban los clientes, otra fuente, un
// endpoint que no limpie), NO basta con esto: habría que sanear también
// aquí (por ejemplo con DOMPurify) antes de pintar.
//
// Tenerlo en una función con nombre hace que cada uso sea fácil de
// buscar y revisar, en lugar de un dangerouslySetInnerHTML suelto.
export function toTrustedWpHtml(html: string): { __html: string } {
    return { __html: html };
}
