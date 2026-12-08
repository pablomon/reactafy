import type { Product, UnitNoun } from "@/types/product";
import type { CartLine } from "@/types/cart";

// "24 latas de 500 ml" a partir de los atributos del producto.
//
// Versión inicial: sustituye a la función PHP que generaba este texto
// en aguafy.com. Se mejorará cuando revisemos sus reglas.

type FormatParts = {
    quantity?: string | number | null;   // atributo "cantidad": 24
    container?: string | null;           // atributo "envase": "Lata", "Vidrio"…
    volume?: string | null;              // atributo "volumen": "500 ml"
    // Palabra de la API (ACF del envase). Si llega, manda sobre la lista.
    noun?: UnitNoun | null;
};

// Palabra de cada envase, en singular y plural.
//
// Ahora la palabra buena viene de la API (campos ACF unidad_singular y
// unidad_plural del término de envase en Woo). Esta lista queda solo
// como RESERVA: para los envases que aún no tengan esos campos y para
// las líneas del carrito, que vienen de la Store API de Woo y no traen
// la palabra. Lo que no aparece aquí sale como "unidad/unidades", así
// que un envase nuevo nunca rompe el texto.
type Noun = UnitNoun;

const CONTAINER_NOUN: Record<string, Noun> = {
    lata: { one: "lata", many: "latas" },
    vidrio: { one: "botella", many: "botellas" },
    pet: { one: "botella", many: "botellas" },
    "tetra-pak": { one: "tetra pak", many: "tetra paks" },
};

const DEFAULT_NOUN: Noun = { one: "unidad", many: "unidades" };

// "Tetra pak" → "tetra-pak", "Vídrio" → "vidrio"
function normalize(value: string) {
    return value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/\s+/g, "-");
}

function pluralize(noun: Noun, count: number) {
    return count === 1 ? noun.one : noun.many;
}

// Palabra de la lista de reserva para un envase ("Vidrio" → botella)
function fallbackNoun(container?: string | null): Noun {
    return (container && CONTAINER_NOUN[normalize(container)]) || DEFAULT_NOUN;
}

export function formatParts(parts: FormatParts): string {
    const count = Number(parts.quantity);
    const hasCount = Number.isFinite(count) && count > 0;
    const volume = parts.volume ? String(parts.volume) : "";

    const noun = parts.noun ?? fallbackNoun(parts.container);

    if (hasCount && volume) {
        return `${count} ${pluralize(noun, count)} de ${volume}`;
    }

    if (hasCount) {
        return `${count} ${pluralize(noun, count)}`;
    }

    return volume;
}

// Productos de la API de Reactafy (tienda, ficha).
export function productFormat(product: Product): string {
    const get = (slug: string) =>
        product.attributes.find((attribute) => attribute.slug === slug)?.value;

    return formatParts({
        quantity: get("cantidad"),
        container: get("envase") as string | undefined,
        volume: get("volumen") as string | undefined,
        noun: product.unitNoun,
    });
}

// Solo las unidades, sin volumen: "24 latas". Para la píldora de la
// ficha "La caja contiene 24 latas". "" si no hay cantidad.
export function productUnits(product: Product): string {
    const get = (slug: string) =>
        product.attributes.find((attribute) => attribute.slug === slug)?.value;

    const quantity = get("cantidad");

    if (!quantity) return "";

    return formatParts({
        quantity,
        container: get("envase") as string | undefined,
        noun: product.unitNoun,
    });
}

// Nombre de UNA unidad de la caja: "botella", "lata"… Para el precio
// por unidad de las tarjetas ("($16.21 por botella)").
export function productUnitNoun(product: Product): string {
    if (product.unitNoun) {
        return product.unitNoun.one;
    }

    const container = product.attributes.find(
        (attribute) => attribute.slug === "envase"
    )?.value;

    return fallbackNoun(container === undefined ? null : String(container)).one;
}

// Solo el número de unidades de la caja (24), para la insignia de la
// tarjeta. null si el producto no tiene cantidad.
export function productQuantity(product: Product): number | null {
    const quantity = Number(
        product.attributes.find((attribute) => attribute.slug === "cantidad")
            ?.value
    );

    return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
}

// Valor de un atributo de una línea del carrito (Store API de Woo: los
// atributos llegan como "attribute_pa_cantidad" / "pa_cantidad").
function cartLineAttribute(line: CartLine, slug: string) {
    return line.variation.find((v) => v.raw_attribute.endsWith(slug))?.value;
}

// Líneas del carrito. La palabra del envase llega del plugin
// (line.unitNoun); si no, la de la lista de reserva.
export function cartLineFormat(line: CartLine): string {
    return formatParts({
        quantity: cartLineAttribute(line, "cantidad"),
        container: cartLineAttribute(line, "envase"),
        volume: cartLineAttribute(line, "volumen"),
        noun: line.unitNoun,
    });
}

// Unidades de la caja de una línea (24). null si no tiene cantidad.
export function cartLineQuantity(line: CartLine): number | null {
    const quantity = Number(cartLineAttribute(line, "cantidad"));
    return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
}

// Nombre de UNA unidad de la caja de una línea: "botella"…
export function cartLineUnitNoun(line: CartLine): string {
    return line.unitNoun?.one ?? fallbackNoun(cartLineAttribute(line, "envase")).one;
}
