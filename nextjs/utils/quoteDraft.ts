import type { Cart, CartLine } from "@/types/cart";
import type { QuoteDraft, QuoteLine } from "@/types/quote";
import { cartLineFormat } from "@/utils/productFormat";

// Carrito (tal como lo ve el empleado) → borrador de cotización para
// WordPress. Función pura: no llama a nada, así se puede probar sola
// (tests/unit/quote-draft.test.ts).
//
// Devuelve null si no hay nada que cotizar (carrito vacío o sin
// totales).

// Mismo texto de formato que la línea del carrito ("24 latas de 500 ml")
function describe(line: CartLine): string {
    return cartLineFormat(line) || line.variation.map((v) => v.value).join(" · ");
}

// Importes en unidades mínimas: enteros, así que sumar y dividir es
// exacto salvo el redondeo final del precio unitario.
function lineTotalWithTax(line: CartLine): number {
    return Number(line.totals.line_total.amount) + Number(line.totals.line_total_tax.amount);
}

function toQuoteLine(line: CartLine): QuoteLine {
    const total = lineTotalWithTax(line);

    return {
        productId: line.id,
        name: line.name,
        format: describe(line),
        quantity: line.quantity,
        isGift: line.isGift,
        // Precio efectivo por unidad con el tramo de ADP aplicado: el
        // total de la línea entre las unidades. Es lo que el cliente paga
        // de verdad por cada caja a esa cantidad.
        unitPrice: String(Math.round(total / line.quantity)),
        lineTotal: String(total),
        image: line.images[0]?.thumbnail ?? "",
    };
}

export function buildQuoteDraft(cart: Cart | null, customerName: string): QuoteDraft | null {
    if (!cart || !cart.totals || cart.items.length === 0) {
        return null;
    }

    const { totals } = cart;

    return {
        customerName,
        currency: totals.total_price.currency,
        minorUnit: totals.total_price.minorUnit,
        lines: cart.items.map(toQuoteLine),
        totals: {
            subtotal: totals.total_items.amount,
            tax: totals.total_tax.amount,
            total: totals.total_price.amount,
        },
    };
}
