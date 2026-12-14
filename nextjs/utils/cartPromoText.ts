import type { CartPromo } from "@/types/cart";

// Texto de la promoción de regalo en una línea del carrito
// (especificación: "Promociones: aplicada, o lo que falta").
//
//   Falta:    "Paga 4, llévate 5: añade 2 cajas más y te llevas 1 gratis"
//   Aplicada: "Paga 4, llévate 5: te llevas 1 gratis"
//   Las dos:  "Paga 4, llévate 5: te llevas 1 gratis. Añade 2 cajas más y te llevas otra"
//
// Función pura (sin React ni Woo) para poder testearla. Se calcula con
// la cantidad que se ve, así cambia al momento al pulsar + o −, sin
// esperar a Woo. El regalo de verdad lo añade ADP en el carrito.
export function cartPromoText(promo: CartPromo, quantity: number): string {
    const { buy, get } = promo;
    // ↑ Destructuring: saca buy y get del objeto, como
    // var (buy, get) = promo; con un record de C#.

    const title = promoTitle(promo);

    // Regalos que ya tienes y cajas que faltan para el siguiente
    const freeNow = Math.floor(quantity / buy) * get;
    const missing = (buy - (quantity % buy)) % buy;

    const boxes = (n: number) => (n === 1 ? "1 caja" : `${n} cajas`);

    if (freeNow === 0) {
        return `${title}: añade ${boxes(missing)} más y te llevas ${get} gratis`;
    }

    if (missing === 0) {
        return `${title}: te llevas ${freeNow} gratis`;
    }

    return `${title}: te llevas ${freeNow} gratis. Añade ${boxes(missing)} más y te llevas ${get === 1 ? "otra" : `${get} más`}`;
}

// Nombre de la promoción: "Paga 4, llévate 5". Lo usan el aviso de la
// línea pagada y la línea regalo ("Promoción paga 4, llévate 5").
export function promoTitle(promo: CartPromo): string {
    return `Paga ${promo.buy}, llévate ${promo.buy + promo.get}`;
}
