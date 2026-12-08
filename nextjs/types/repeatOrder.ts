import type { Money } from "./money";

// Una línea del pedido que se va a repetir. Las prepara el servidor
// (toRepeatLines) a partir del pedido del propio usuario.
export type RepeatLine = {
    id: number;          // producto (variación); 0 si ya no existe en Woo
    quantity: number;
    name: string;
    image: string | null;

    // false: hoy ya no se puede pedir. No se intenta añadir y sale en
    // "No disponible" (pantalla 25).
    available: boolean;
    // Precio por caja que se pagó; null si no se sabe (plugin antiguo)
    // o es una línea regalo (precio 0)
    paidUnitPrice: Money | null;
    // Lo que se propone en su lugar, ya listo para pintar
    alternative: RepeatAlternative | null;
};

export type RepeatAlternative = {
    id: number;
    name: string;        // nombre + formato: "Bui 12 botellas vidrio 290 ml"
    image: string | null;
};

// Lo que pinta el aviso de arriba del carrito tras "Repetir pedido"
export type RepeatNoticeData = {
    // "✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov…"
    text: string;
    unavailable: { name: string; alternative: RepeatAlternative | null; quantity: number }[];
    priceChanges: PriceChange[];
    // Precio de hoy de cada alternativa, por id (para "· $215")
    alternativePrices: Record<number, Money>;
};

export type PriceChange = {
    name: string;
    before: Money;
    after: Money;
};
