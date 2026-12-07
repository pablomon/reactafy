import type { BrandSummary } from "@/types/brand";

export type BrandGroup = {
    slug: string;
    name: string | null;         // null = grupo único sin título
    order?: number;              // orden de la categoría en Woo, si llega
    brands: BrandSummary[];
};

// Agrupa las marcas por el tipo de producto que venden (Agua, Cerveza,
// Alimentos…). Una marca que vende de varios tipos sale en todos.
//
//   - Dentro de cada grupo, marcas de la A a la Z.
//   - Grupos en el orden de las categorías de Woo (el campo order que
//     manda la API). Si no llega (plugin antiguo), de más a menos marcas
//     y, si empatan, por nombre.
//   - Si ninguna marca trae tipos (plugin sin actualizar), un solo grupo
//     sin título con todas.
//
// Función pura: mismo resultado para los mismos datos y sin efectos
// secundarios. Por eso se puede probar sola
// (tests/integration/group-brands-by-type.test.ts).
export function groupBrandsByType(brands: BrandSummary[]): BrandGroup[] {
    const byName = (a: { name: string }, b: { name: string }) =>
        a.name.localeCompare(b.name, "es");   // reglas del español: á, ñ…

    const sortedBrands = [...brands].sort(byName);

    // Map<clave, valor> es como un Dictionary<TKey, TValue> de C#,
    // y conserva el orden en que se añaden las claves.
    const groups = new Map<string, BrandGroup>();

    for (const brand of sortedBrands) {
        for (const type of brand.types ?? []) {
            let group = groups.get(type.slug);

            if (group === undefined) {
                group = { slug: type.slug, name: type.name, order: type.order, brands: [] };
                groups.set(type.slug, group);
            }

            group.brands.push(brand);
        }
    }

    if (groups.size === 0) {
        return [{ slug: "todas", name: null, brands: sortedBrands }];
    }

    // Marcas sin ningún tipo (no debería pasar): al final, en "Otras"
    const withoutType = sortedBrands.filter((brand) => (brand.types ?? []).length === 0);

    const result = [...groups.values()].sort((a, b) => {
        // Orden de Woo, si los dos lo traen
        if (a.order !== undefined && b.order !== undefined) {
            return a.order - b.order;
        }

        if (a.brands.length !== b.brands.length) {
            return b.brands.length - a.brands.length;
        }
        return byName({ name: a.name ?? "" }, { name: b.name ?? "" });
    });

    if (withoutType.length > 0) {
        result.push({ slug: "otras", name: "Otras", brands: withoutType });
    }

    return result;
}
