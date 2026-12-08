// Texto del resultado de "Repetir pedido" (RepeatOrderButton).
// Función pura aparte para poder testearla sin navegador.
//
// Si se añadió algo, va arriba del carrito (especificación, pantalla 25):
// "✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov. Revisa
// las cantidades antes de pagar."
// Si no se añadió nada, el carrito no se abre y el texto sale bajo el
// botón.
//
// `orderDate` es opcional ("12 nov"): sin fecha dice "tu último pedido".
// El "?" de `orderDate?` es como un parámetro opcional de C#
// (string? orderDate = null).
export function repeatOrderMessage(added: number, total: number, orderDate?: string): string {
    const order = orderDate ? `tu pedido del ${orderDate}` : "tu último pedido";

    if (added === 0) {
        return `No se pudo añadir ningún producto de ${order}.`;
    }

    let what: string;

    if (added === total) {
        what = total === 1 ? "el producto" : `los ${total} productos`;
    } else {
        what = `${added} de los ${total} productos`;
    }

    return `✓ Hemos añadido ${what} de ${order}. Revisa las cantidades antes de pagar.`;
}
