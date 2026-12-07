import type { GroupProduct, ProductAttribute } from "@/types/product";

// Selectores de la ficha: "Presentación: [330 ml] [500 ml]" y
// "Unidades por caja: [12] [24]".
//
// Función pura (datos → datos): decide QUÉ selectores hay y a DÓNDE
// lleva cada opción. El componente solo los pinta.

export type SelectorOptionState =
    | "active"      // el producto actual
    | "available"   // misma combinación, cambiando solo este atributo
    | "other"       // no existe esa combinación: cambia también otro atributo
    | "out";        // el producto al que lleva no tiene stock

export type SelectorOption = {
    value: string;
    // Slug del producto al que lleva (dentro del mismo grupo)
    productSlug: string;
    state: SelectorOptionState;
};

export type Selector = {
    slug: string;   // "volumen"
    name: string;   // "Presentación" (texto de la especificación)
    options: SelectorOption[];
};

// Atributos DEPENDIENTES: "cantidad" casi siempre va ligada al volumen
// (12 × 1 L, 24 × 600 ml…). Por eso:
//  - al elegir otro volumen no se exige la misma cantidad (si no, casi
//    todo saldría como "cambia también otras opciones");
//  - su selector solo ofrece las cantidades que existen para la
//    presentación actual ("las unidades disponibles dependen de la
//    presentación", dice la especificación) y se pinta el último.
const DEPENDENT_ATTRIBUTES = new Set(["cantidad"]);

// Nombres de la especificación ("Presentación", no "Tamaño" ni
// "Volumen"). Los demás atributos usan su nombre de Woo.
const SELECTOR_NAMES: Record<string, string> = {
    volumen: "Presentación",
    cantidad: "Unidades por caja",
};

function valueOf(attributes: ProductAttribute[], slug: string) {
    const value = attributes.find((attribute) => attribute.slug === slug)?.value;
    return value === undefined ? undefined : String(value);
}

export function productSelectors(
    current: { attributes: ProductAttribute[] },
    groupProducts: GroupProduct[]
): Selector[] {
    const selectors: Selector[] = [];

    // Primero los normales y al final los dependientes
    const attributes = [
        ...current.attributes.filter((attribute) => !DEPENDENT_ATTRIBUTES.has(attribute.slug)),
        ...current.attributes.filter((attribute) => DEPENDENT_ATTRIBUTES.has(attribute.slug)),
    ];

    for (const attribute of attributes) {
        const isDependent = DEPENDENT_ATTRIBUTES.has(attribute.slug);
        const currentValue = String(attribute.value);

        // Para un dependiente, solo los productos con la misma
        // presentación (mismos atributos normales) que el actual
        const candidates = isDependent
            ? groupProducts.filter((item) => matchesOthers(item, current, attribute.slug))
            : groupProducts;

        // Valores distintos de este atributo, en orden de aparición
        const values = [
            ...new Set(
                candidates
                    .map((item) => valueOf(item.attributes, attribute.slug))
                    .filter((value): value is string => value !== undefined)
            ),
        ];

        // Solo los atributos que cambian dentro del grupo
        if (values.length < 2) continue;

        const options = values.map((value): SelectorOption => {
            const withValue = candidates.filter(
                (item) => valueOf(item.attributes, attribute.slug) === value
            );

            // Mismo valor que el actual en todos los demás atributos
            const exact = withValue.find((item) => matchesOthers(item, current, attribute.slug));

            const target = exact ?? withValue[0];

            let state: SelectorOptionState;

            if (value === currentValue) state = "active";
            else if (target.stock.status === "out_of_stock") state = "out";
            else if (exact) state = "available";
            else state = "other";

            return { value, productSlug: target.slug, state };
        });

        selectors.push({
            slug: attribute.slug,
            // "??": si no está en la tabla, el nombre de Woo
            name: SELECTOR_NAMES[attribute.slug] ?? attribute.name,
            options,
        });
    }

    return selectors;
}

// ¿`item` coincide con `current` en todos los atributos menos `except`?
// Los dependientes no cuentan (no se eligen a la vez: se derivan).
function matchesOthers(
    item: { attributes: ProductAttribute[] },
    current: { attributes: ProductAttribute[] },
    except: string
): boolean {
    return current.attributes.every(
        (other) =>
            other.slug === except ||
            DEPENDENT_ATTRIBUTES.has(other.slug) ||
            valueOf(item.attributes, other.slug) === String(other.value)
    );
}
