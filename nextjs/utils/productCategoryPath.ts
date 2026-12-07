import type { CategoryPathItem, CategorySummary } from "@/types/category";
import type { ProductCategory } from "@/types/product";

// Ruta de categorías de un producto para la ficha: [Bebidas, Agua natural].
//
// La especificación pide que la ruta de la ficha sea la CATEGORÍA del
// producto (nunca la marca). Un producto suele estar en la categoría
// padre y en la hija a la vez; nos quedamos con la más profunda.
//
// La ruta completa sale de la lista de categorías (/categories), no de
// los parentId del producto: así la URL coincide siempre con la de la
// tienda aunque al producto le falte la categoría padre en Woo.
//
// Función pura: mismos datos → mismo resultado (test en
// tests/integration/product-category-path.test.ts).
export function productCategoryPath(
    productCategories: ProductCategory[],
    allCategories: CategorySummary[]
): CategoryPathItem[] {
    let deepest: CategorySummary | null = null;

    for (const productCategory of productCategories) {
        const summary = allCategories.find((item) => item.id === productCategory.id);

        if (!summary) continue;

        if (deepest === null || summary.path.length > deepest.path.length) {
            deepest = summary;
        }
    }

    return deepest ? deepest.path : [];
}
