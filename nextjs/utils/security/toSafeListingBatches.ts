import type { Product } from "@/types/product";
import { isWordPressAsset } from "@/utils/security/isWordPressAsset";

// ---------- Seguridad: las tandas de "Cargar más" guardadas ----------
//
// QUÉ PROTEGE: el listado de la tienda o de una marca al volver desde la
// ficha. Se pinta con productos que leemos de sessionStorage (los de las
// tandas que el usuario había cargado con "Cargar más").
//
// POR QUÉ DESCONFIAR DE ALGO QUE ESCRIBIMOS NOSOTROS: sessionStorage es
// del navegador. Lo puede cambiar el propio usuario desde las
// herramientas de desarrollo, una extensión o un script ajeno. Es como
// leer una cookie en ASP.NET: se valida igual que lo que llega de un
// formulario. Lo que más nos importa aquí no es un atacante (quien puede
// escribir en nuestro sessionStorage ya tiene peores opciones), sino que
// un dato roto o viejo NO tumbe la página:
//   - una imagen de otro dominio hace que next/image lance un error y
//     se caiga el listado entero;
//   - un campo que falta rompe la tarjeta al leerlo;
//   - un slug raro acabaría en el href del producto.
//
// CÓMO:
//   - JSON.parse dentro de try;
//   - caduca a los 30 minutos (stock y productos pueden cambiar; los
//     precios no se guardan, se piden siempre de nuevo);
//   - límites de tamaño (tandas, productos, textos);
//   - de cada producto se comprueban los campos que pinta la tarjeta,
//     con el mismo criterio para la imagen que next.config.ts
//     (isWordPressAsset) y slugs solo con letras, números, "-", "_" y "%".
//
// Devuelve null ante cualquier cosa rara: entonces se ve el listado
// normal, solo con la primera tanda. Nunca se "arregla" un dato a medias.

export type SavedBatch = {
    page: number;
    products: Product[];
};

export type SavedListing = {
    // Date.now() al guardar, para la caducidad
    savedAt: number;
    // Posición vertical del scroll al salir del listado
    scrollY: number;
    batches: SavedBatch[];
};

export const SAVED_LISTING_MAX_AGE_MS = 30 * 60 * 1000;
export const MAX_SAVED_BATCHES = 20;
const MAX_PRODUCTS_PER_BATCH = 100;
const MAX_SCROLL_Y = 1_000_000;
const MAX_TEXT_LENGTH = 300;

// ^…$: todo el texto. [\w%-]: letras, números, "_", "%" y "-".
// "%" porque WordPress guarda los slugs con acentos codificados (%c3%b1).
const SLUG_PATTERN = /^[\w%-]{1,200}$/;

type Options = {
    now: number;
    // NEXT_PUBLIC_WP_URL: el único dominio de imágenes que se acepta
    wordpressUrl: string | undefined;
};

export function toSafeListingBatches(raw: string | null, { now, wordpressUrl }: Options): SavedListing | null {
    if (!raw) return null;

    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return null;
    }

    if (!isRecord(data)) return null;

    const { savedAt, scrollY, batches } = data;

    if (typeof savedAt !== "number" || !Number.isFinite(savedAt)) return null;
    // Ni del futuro ni más viejo que la caducidad
    const age = now - savedAt;
    if (age < 0 || age > SAVED_LISTING_MAX_AGE_MS) return null;

    if (typeof scrollY !== "number" || !Number.isFinite(scrollY)) return null;
    if (scrollY < 0 || scrollY > MAX_SCROLL_Y) return null;

    if (!Array.isArray(batches)) return null;
    if (batches.length === 0 || batches.length > MAX_SAVED_BATCHES) return null;

    const safeBatches: SavedBatch[] = [];

    for (const batch of batches) {
        if (!isRecord(batch)) return null;

        const { page, products } = batch;

        if (!isPositiveInteger(page)) return null;

        // Páginas seguidas: 1, 2, 3… (o 3, 4, 5 si se entró por ?page=3)
        const previous = safeBatches[safeBatches.length - 1];
        if (previous && page !== previous.page + 1) return null;

        if (!Array.isArray(products) || products.length > MAX_PRODUCTS_PER_BATCH) return null;

        // every(): true si TODOS cumplen, como All() de LINQ
        if (!products.every((product) => isSafeProduct(product, wordpressUrl))) return null;

        safeBatches.push({ page, products: products as Product[] });
    }

    return { savedAt, scrollY, batches: safeBatches };
}

// Los campos que leen la tarjeta (productCardData, productFormat,
// productPath) y el carrito (id). Si alguno falta o no tiene el tipo
// esperado, el producto no vale.
function isSafeProduct(value: unknown, wordpressUrl: string | undefined): boolean {
    if (!isRecord(value)) return false;

    const product = value;

    if (!isPositiveInteger(product.id)) return false;
    if (!isShortText(product.title)) return false;
    if (typeof product.sku !== "string") return false;
    if (typeof product.isActive !== "boolean") return false;

    // Sin imagen ("") o una de nuestro WordPress, como exige next/image
    if (typeof product.image !== "string") return false;
    if (product.image !== "" && !isWordPressAsset(product.image, wordpressUrl)) return false;

    // El slug y el del grupo van al href: /producto/{grupo}/{producto}/
    if (product.slug !== null && !isSlug(product.slug)) return false;

    const group = product.group;
    if (!isRecord(group) || !isSlug(group.slug) || !isShortText(group.name)) return false;
    if (!isPositiveInteger(group.id) || !Array.isArray(group.products)) return false;

    if (product.brand !== null && !isNamedTerm(product.brand)) return false;
    if (!isArrayOf(product.categories, isNamedTerm)) return false;
    if (!isArrayOf(product.tags, isNamedTerm)) return false;
    if (!isArrayOf(product.attributes, isAttribute)) return false;

    const editorial = product.editorial;
    if (!isRecord(editorial)) return false;
    if (typeof editorial.isFeatured !== "boolean") return false;
    if (typeof editorial.isNew !== "boolean") return false;
    if (typeof editorial.isLowStock !== "boolean") return false;
    if (!isOptional(editorial.isTopSeller, isBoolean)) return false;

    const stock = product.stock;
    if (!isRecord(stock) || typeof stock.status !== "string") return false;

    if (!isOptional(product.hasVolumeDiscount, isBoolean)) return false;

    // undefined (respuesta vieja), null (sin ACF) o { one, many }
    const unitNoun = product.unitNoun;
    if (unitNoun !== undefined && unitNoun !== null) {
        if (!isRecord(unitNoun) || !isShortText(unitNoun.one) || !isShortText(unitNoun.many)) return false;
    }

    return true;
}

// ---------- Ayudantes ----------
//
// "value is Record<string, unknown>" es un type guard: si devuelve true,
// TypeScript trata value como ese tipo en el if que lo llamó. Es lo que
// en C# haría "if (value is Dictionary<string, object> dict)".

function isRecord(value: unknown): value is Record<string, unknown> {
    // typeof null también es "object"; y un array también lo es
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isBoolean(value: unknown): value is boolean {
    return typeof value === "boolean";
}

function isShortText(value: unknown): value is string {
    return typeof value === "string" && value.length <= MAX_TEXT_LENGTH;
}

function isSlug(value: unknown): value is string {
    return typeof value === "string" && SLUG_PATTERN.test(value);
}

function isOptional(value: unknown, check: (value: unknown) => boolean): boolean {
    return value === undefined || check(value);
}

function isArrayOf(value: unknown, check: (item: unknown) => boolean): boolean {
    return Array.isArray(value) && value.length <= MAX_PRODUCTS_PER_BATCH && value.every(check);
}

// Categoría, etiqueta o marca: { id, slug, name, … }
function isNamedTerm(value: unknown): boolean {
    return isRecord(value)
        && isPositiveInteger(value.id)
        && typeof value.slug === "string"
        && isShortText(value.name);
}

function isAttribute(value: unknown): boolean {
    return isRecord(value)
        && typeof value.slug === "string"
        && isShortText(value.name)
        && (isShortText(value.value) || (typeof value.value === "number" && Number.isFinite(value.value)));
}
