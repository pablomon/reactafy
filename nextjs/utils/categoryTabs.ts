import type { CategoryPathItem, CategorySummary } from "@/types/category";
import type { Subcategory } from "@/types/product";
import { categoryPath } from "@/utils/categoryPath";

export type CategoryTab = {
    href: string;
    label: string;
    count?: number;
    active: boolean;
};

type BuildCategoryTabsInput = {
    // Ruta de la categoría actual ([] en /tienda/)
    currentPath: CategoryPathItem[];
    // Hijas de la actual que manda /products (count según los filtros)
    subcategories: Subcategory[];
    // Productos de la página actual (con sus filtros): el número de "Todas"
    total: number;
    // Todas las categorías (/categories). Solo hace falta cuando la
    // actual no tiene hijas, para sacar sus hermanas.
    allCategories: CategorySummary[];
};

// Pestañas de tipo de la tienda (Pablo, 2026-12-09): "Todas" + las
// subcategorías, con la actual subrayada.
//
//  - Categoría con hijas (Bebidas): Todas (activa) · Agua natural · …
//  - Categoría sin hijas (Agua natural): las de su madre, con ella
//    activa, para poder saltar entre hermanas o volver a "Todas".
//  - Nada que enseñar: null (no se pinta la fila).
//
// Función pura (sin fetch ni React): fácil de probar con un test.
export function buildCategoryTabs({
    currentPath,
    subcategories,
    total,
    allCategories,
}: BuildCategoryTabsInput): CategoryTab[] | null {
    if (subcategories.length > 0) {
        return [
            { href: categoryPath(currentPath), label: "Todas", count: total, active: true },
            ...subcategories.map((sub) => ({
                href: categoryPath([...currentPath, sub]),
                label: sub.name,
                count: sub.count,
                active: false,
            })),
        ];
    }

    // Sin hijas: hacen falta la madre y sus otras hijas. Un departamento
    // sin hijas (o /tienda/) no tiene a dónde subir.
    if (currentPath.length < 2) {
        return null;
    }

    const parentPath = currentPath.slice(0, -1);
    const parentHref = categoryPath(parentPath);
    const parent = allCategories.find((category) => categoryPath(category.path) === parentHref);

    // Hermanas = un nivel por debajo de la madre y con productos (como
    // los chips de /products, que esconden las vacías). Aquí el número
    // es el total sin filtros: al cambiar de pestaña los filtros no se
    // conservan, así que es lo que vas a ver al pulsar.
    const siblings = allCategories.filter(
        (category) =>
            category.count > 0 &&
            category.path.length === currentPath.length &&
            categoryPath(category.path.slice(0, -1)) === parentHref
    );

    if (siblings.length === 0) {
        return null;
    }

    const currentHref = categoryPath(currentPath);

    return [
        { href: parentHref, label: "Todas", count: parent?.count, active: false },
        ...siblings.map((category) => {
            const href = categoryPath(category.path);
            return {
                href,
                label: category.name,
                count: category.count,
                active: href === currentHref,
            };
        }),
    ];
}
