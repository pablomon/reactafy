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
    // Hijas de la actual que manda /products: dicen qué chips salen y en
    // qué orden. Su count (que sigue los filtros) NO se usa.
    subcategories: Subcategory[];
    // Todas las categorías (/categories): los números de los chips y las
    // hermanas cuando la actual no tiene hijas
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
// Los números son fijos, sin filtros (Pablo, 2026-12-09): el link de un
// chip no conserva los filtros, así que el número dice lo que vas a ver
// al pulsar. Con el número de /products (que sí sigue los filtros) podía
// salir "Agua gasificada 0" y al pulsar aparecer 35 productos.
//
// Función pura (sin fetch ni React): fácil de probar con un test.
export function buildCategoryTabs({
    currentPath,
    subcategories,
    allCategories,
}: BuildCategoryTabsInput): CategoryTab[] | null {
    // Número sin filtros de una categoría por su URL. Map: un diccionario
    // href → count, como un Dictionary<string, int> en C#
    const countByHref = new Map(
        allCategories.map((category) => [categoryPath(category.path), category.count])
    );

    if (subcategories.length > 0) {
        const items = subcategories.map((sub) => {
            const href = categoryPath([...currentPath, sub]);
            return {
                href,
                label: sub.name,
                // "??": si la lista no la trae (no debería), el de /products
                count: countByHref.get(href) ?? sub.count,
                active: false,
            };
        });

        // "Todas": el total de la categoría actual. En /tienda/ no hay
        // categoría: la suma de los departamentos.
        const currentHref = categoryPath(currentPath);
        const allCount = currentPath.length > 0
            ? countByHref.get(currentHref)
            : items.reduce((sum, item) => sum + item.count, 0);

        return [
            { href: currentHref, label: "Todas", count: allCount, active: true },
            ...items,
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
