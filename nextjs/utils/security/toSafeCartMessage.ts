// ---------- Seguridad: qué error del carrito ve el usuario ----------
//
// QUÉ PROTEGE: que se filtren al navegador textos que escribe el
// servidor para otra cosa. El `message` de la Store API de WooCommerce
// está pensado para la tienda de WordPress:
//   - viene con HTML y entidades ("&quot;HEINZ…&quot; no está
//     disponible"): pintarlo con dangerouslySetInnerHTML abriría la
//     puerta a XSS si algún día un nombre de producto trae HTML, y
//     pintarlo como texto enseña "&amp;quot;" al cliente;
//   - lo pueden cambiar plugins (ADP, stock…) y una actualización de
//     Woo, y algunos errores llevan detalles internos (rutas, nombres de
//     tablas, IDs) que dan pistas a un atacante.
//
// CÓMO: lista blanca. Solo confiamos en el `code`, que es un
// identificador estable ("woocommerce_rest_product_out_of_stock"), y
// el texto lo escribimos nosotros. Cualquier código que no esté en la
// lista recibe un mensaje genérico. Es el mismo criterio que
// UseExceptionHandler en ASP.NET Core: al cliente un mensaje genérico,
// el detalle solo en el log del servidor (app/api/cart/route.ts ya
// escribe ahí el error completo de Woo).
//
// POR QUÉ UN Map Y NO UN OBJETO {}: un objeto literal hereda claves de
// Object.prototype. messages["constructor"] devolvería una función en
// vez de undefined. Map.get() solo encuentra lo que hemos metido, como
// un Dictionary<string, string> de C#.
const CART_MESSAGES = new Map<string, string>([
    [
        "woocommerce_rest_product_not_purchasable",
        "Este producto no se puede comprar ahora mismo.",
    ],
    [
        "woocommerce_rest_product_out_of_stock",
        "Este producto está agotado.",
    ],
    [
        "woocommerce_rest_product_partially_out_of_stock",
        "No quedan tantas unidades de este producto.",
    ],
    [
        "woocommerce_rest_cart_product_sold_individually",
        "Solo se puede comprar una unidad de este producto.",
    ],
    // Este no es de Woo: lo pone cartService cuando no hubo respuesta
    // (sin conexión). Ver OFFLINE_CODE.
    [
        "aguafy_offline",
        "Sin conexión. Revisa tu internet y vuelve a intentarlo.",
    ],
]);

const GENERIC_MESSAGE =
    "No se ha podido actualizar el carrito. Inténtalo de nuevo.";

export function toSafeCartMessage(code: string | null): string {
    if (code === null) {
        return GENERIC_MESSAGE;
    }

    return CART_MESSAGES.get(code) ?? GENERIC_MESSAGE;
}
