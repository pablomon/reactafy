// Lógica pura de "Repetir pedido" (pantalla 25): sin React ni red, así
// se puede testear sola (tests/integration/repeat-order.test.ts).

import type { OrderDetailItem } from "@/types/account";
import type { Money } from "@/types/money";
import type { ProductPrice } from "@/types/productPrice";
import type { PriceChange, RepeatLine } from "@/types/repeatOrder";
import { moneyToNumber } from "@/utils/money";
import { tierForQuantity } from "@/utils/productCardData";
import { productFormat } from "@/utils/productFormat";

// Diferencia mínima para avisar de un precio cambiado. Por debajo es
// redondeo (el precio pagado sale de dividir el subtotal de la línea).
const MIN_PRICE_CHANGE = 1;

// Líneas del pedido → lo que necesita el botón Repetir. Lo usan la home,
// Mis pedidos, el detalle de pedido y el carrito vacío: un solo sitio
// para que no se desincronicen.
//
// Solo lo necesario viaja al navegador: ni direcciones ni totales.
// Con el plugin antiguo (sin available/unitPrice) se comporta como
// antes: disponible si el producto existe, sin avisos de precio.
export function toRepeatLines(items: OrderDetailItem[]): RepeatLine[] {
    return items.map((item) => {
        const paid = item.unitPrice && moneyToNumber(item.unitPrice) > 0
            ? item.unitPrice
            : null;

        const alternative = item.alternative
            ? {
                id: item.alternative.id,
                name: fullName(item.alternative.title, productFormat(item.alternative)),
                image: item.alternative.image || null,
            }
            : null;

        return {
            id: item.id,
            quantity: item.quantity,
            name: item.name,
            image: item.image,
            // "??": si el plugin no lo manda, se decide como antes
            available: (item.available ?? true) && item.id > 0,
            paidUnitPrice: paid,
            alternative,
        };
    });
}

function fullName(title: string, format: string): string {
    return format ? `${title} ${format}` : title;
}

// Precio por caja de hoy para una cantidad, con los tramos de ADP; sin
// tramos, el precio de 1 caja. "?." y "??": si no hay tramo, el precio
// normal (como tier?.Price ?? price.Price en C#).
// Reutiliza tierForQuantity, la misma que usan las tarjetas y la ficha.
export function priceForQuantity(price: ProductPrice, quantity: number): Money {
    return tierForQuantity(price.tiers, quantity)?.price ?? price.price;
}

// Precios que han cambiado desde el pedido (pantalla 25: "$369 → $389").
//
// LA TRAMPA DE LOS TRAMOS: no se compara con la línea del carrito. Si
// repites 10 cajas y ya tenías 5, la línea queda en 15 y el precio por
// caja baja por tramo, no porque haya cambiado. Se compara el precio
// pagado con el de HOY para la MISMA cantidad del pedido.
export function findPriceChanges(
    lines: RepeatLine[],
    prices: Record<number, ProductPrice>
): PriceChange[] {
    const changes: PriceChange[] = [];

    for (const line of lines) {
        const price = prices[line.id];

        // Sin precio pagado (regalo, plugin antiguo) o sin precio de hoy
        if (!line.paidUnitPrice || !price) {
            continue;
        }

        const now = priceForQuantity(price, line.quantity);
        const difference = Math.abs(moneyToNumber(now) - moneyToNumber(line.paidUnitPrice));

        if (difference >= MIN_PRICE_CHANGE) {
            changes.push({ name: line.name, before: line.paidUnitPrice, after: now });
        }
    }

    return changes;
}
