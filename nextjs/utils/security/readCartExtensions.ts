import type { CartLine, CartPromo } from "@/types/cart";
import type { Product, UnitNoun } from "@/types/product";

// Lee lo que el plugin aguafy-core añade al carrito de la Store API
// (`extensions.aguafy`, ver includes/backend/API/cart-extension.php).
//
// QUÉ PROTEGE: normalizeCart (app/api/cart/route.ts) es una lista
// blanca: solo pasa al navegador los campos que conocemos. Esto la
// extiende a los datos del plugin, comprobando el TIPO de cada valor.
// Si una actualización de ADP o del plugin manda otra cosa (un string,
// un número negativo, HTML…), aquí se descarta y el carrito sale sin
// promo en vez de romperse o pintar algo inesperado.
//
// POR QUÉ ASÍ: el JSON que llega de fuera es `unknown`: TypeScript no
// comprueba nada en tiempo de ejecución (los tipos se borran al
// compilar). En C# deserializar a una clase ya falla si el JSON no
// encaja; en TypeScript hay que comprobarlo a mano, como aquí.

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0;
}

// isGift, promo y unitNoun de una línea. Si falta o no encaja: sin
// regalo, sin promo y sin palabra (Next usa la de reserva).
export function readCartItemExtension(value: unknown): Pick<CartLine, "isGift" | "promo" | "unitNoun"> {
    // Pick<CartLine, …>: un tipo con solo esos campos de CartLine (como
    // una interfaz "recortada")
    if (!isRecord(value)) {
        return { isGift: false, promo: null, unitNoun: null };
    }

    return {
        isGift: value.isGift === true,
        promo: readPromo(value.promo),
        unitNoun: readUnitNoun(value.unitNoun),
    };
}

// Longitud máxima razonable de la palabra ("botella", "tetra paks"…).
// Lo escribe el equipo en un campo ACF: si alguien pega un texto
// enorme, no se pinta. React ya escapa el HTML, así que el riesgo no es
// de inyección sino de romper el diseño.
const MAX_NOUN_LENGTH = 30;

function isShortText(value: unknown): value is string {
    return typeof value === "string" && value.trim() !== "" && value.length <= MAX_NOUN_LENGTH;
}

function readUnitNoun(value: unknown): UnitNoun | null {
    if (!isRecord(value) || !isShortText(value.one) || !isShortText(value.many)) {
        return null;
    }

    return { one: value.one.trim(), many: value.many.trim() };
}

function readPromo(value: unknown): CartPromo | null {
    if (!isRecord(value)) {
        return null;
    }

    if (!isPositiveInteger(value.buy) || !isPositiveInteger(value.get)) {
        return null;
    }

    // Objeto nuevo con solo buy y get: cualquier otro campo se queda fuera
    return { buy: value.buy, get: value.get };
}

// "Suelen pedirse juntos": tarjetas de producto de nuestra propia API
// (mismo formato que las de la tienda). Se descarta lo que no tenga al
// menos un id válido y un título.
export function readCrossSells(value: unknown): Product[] {
    if (!isRecord(value) || !Array.isArray(value.crossSells)) {
        return [];
    }

    return value.crossSells.filter(
        (item): item is Product =>
            isRecord(item) &&
            isPositiveInteger(item.id) &&
            typeof item.title === "string"
    );
}
