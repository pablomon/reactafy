// Cotización guardada en WordPress (quotes.php de aguafy-core). Es una
// "foto": los importes son los del momento de generarla y no cambian
// aunque cambien los precios.
//
// Importes en unidades mínimas y como texto, igual que la Store API de
// Woo: "217700" con minorUnit 2 = 2 177,00. Así no hay decimales de coma
// flotante por el camino (en C# usarías decimal, no double).

export type QuoteLine = {
    productId: number;
    name: string;
    // Formato del producto ("Caja 12 × 1 L"); "" si no tiene
    format: string;
    quantity: number;
    // Unidad de regalo de ADP (precio 0)
    isGift: boolean;
    // Precio por unidad = lineTotal / quantity, con tasas
    unitPrice: string;
    // Total de la línea, con tasas
    lineTotal: string;
    // Foto del producto (https) o ""
    image: string;
};

export type QuoteTotals = {
    // Productos sin tasas
    subtotal: string;
    tax: string;
    total: string;
};

// Lo que manda Next a WordPress al crearla
export type QuoteDraft = {
    customerName: string;
    currency: string;
    minorUnit: number;
    lines: QuoteLine[];
    totals: QuoteTotals;
};

// Lo que devuelve WordPress: el borrador + lo que pone el servidor
export type Quote = QuoteDraft & {
    id: number;
    // "COT-2026-0001"
    number: string;
    // ISO 8601 con la zona de la tienda
    createdAt: string;
    employee: {
        id: number;
        name: string;
        email: string;
    };
};

export type QuoteSummary = Pick<Quote, "id" | "number" | "customerName" | "createdAt" | "currency" | "minorUnit"> & {
    total: string;
};

export type QuotesPage = {
    items: QuoteSummary[];
    totalPages: number;
};
