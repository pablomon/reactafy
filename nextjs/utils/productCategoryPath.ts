import type { CategoryPathItem, CategorySummary } from "@/types/category";
import type { ProductCategory } from "@/types/product";

// Ruta de categorías de un producto para la ficha: [Bebidas, Agua natural].
//
// La especificación pide que la ruta de la ficha sea la CATEGORÍA del
// producto (nunca la marca, aunque se llegue desde la página de la
// marca), sacada de las categorías de Woo sin listas a mano:
//   1. la principal, si en Yoast hay una marcada y el producto sigue en ella;
//   2. si no, la más profunda (un producto suele estar en la categoría
//      padre y en la hija a la vez).
//
// La ruta completa sale de la lista de categorías (/categories), no de
// los parentId del producto: así la URL coincide siempre con la de la
// tienda aunque al producto le falte la categoría padre en Woo.
//
// Función pura: mismos datos → mismo resultado (test en
// tests/integration/product-category-path.test.ts).
export function productCategoryPath(
    productCategories: ProductCategory[],
    allCategories: CategorySummary[],
    // "= null": parámetro opcional con valor por defecto, como en C#
    primaryCategoryId: number | null = null
): CategoryPathItem[] {
    // Solo cuentan las categorías del producto que están en la lista
    // (las vacías u ocultas no tienen página en la tienda).
    const candidates: CategorySummary[] = [];

    for (const productCategory of productCategories) {
        const summary = allCategories.find((item) => item.id === productCategory.id);

        if (summary) {
            candidates.push(summary);
        }
    }

    // 1. La principal. Se exige que esté entre las del producto: Yoast no
    //    borra el meta si luego le quitas esa categoría al producto.
    const primary = candidates.find((item) => item.id === primaryCategoryId);

    if (primary) {
        return primary.path;
    }

    // 2. La más profunda (si empatan, la primera que manda Woo)
    let deepest: CategorySummary | null = null;

    for (const candidate of candidates) {
        if (deepest === null || candidate.path.length > deepest.path.length) {
            deepest = candidate;
        }
    }

    return deepest ? deepest.path : [];
}
