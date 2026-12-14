import type { CategoryPathItem } from "@/types/category";

// La URL pública de una categoría a partir de su ruta:
//   []                  → /tienda/
//   [Bebidas]           → /tienda/bebidas/
//   [Bebidas, Agua]     → /tienda/bebidas/agua/
// Único sitio donde se construye (página, migas de pan, chips, canonical…).
export function categoryPath(path: CategoryPathItem[]): string {
    return ["/tienda", ...path.map((item) => item.slug)].join("/") + "/";
}

// La navegación empieza en el departamento aunque la URL incluya /tienda/.
export function shopBreadcrumbs(path: CategoryPathItem[]) {
    return path.map((category, index) => ({
        name: category.name,
        href: categoryPath(path.slice(0, index + 1)),
    }));
}
