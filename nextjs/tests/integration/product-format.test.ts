import { describe, expect, it } from "vitest";

import type { Product } from "@/types/product";
import { productFormat, productUnitNoun, productUnits } from "@/utils/productFormat";

function product(overrides: Partial<Product> = {}): Product {
    return {
        id: 1,
        slug: "6-jumbo-4-l",
        sku: "",
        title: "Agua",
        image: "",
        isActive: true,
        group: { id: 1, slug: "agua", name: "Agua", products: [1] },
        categories: [],
        brand: null,
        tags: [],
        editorial: { isFeatured: false, isNew: false, isLowStock: false },
        attributes: [
            { slug: "cantidad", name: "Cantidad", value: 6 },
            { slug: "envase", name: "Envase", value: "Jumbo" },
            { slug: "volumen", name: "Volumen", value: "4 L" },
        ],
        stock: { status: "in_stock" },
        ...overrides,
    };
}

describe("productFormat con la palabra del envase de la API (ACF)", () => {
    it("usa la palabra de la API cuando llega", () => {
        const item = product({ unitNoun: { one: "garrafa", many: "garrafas" } });

        expect(productFormat(item)).toBe("6 garrafas de 4 L");
        expect(productUnits(item)).toBe("6 garrafas");
        expect(productUnitNoun(item)).toBe("garrafa");
    });

    it("sin palabra de la API, usa la lista de reserva o 'unidad'", () => {
        expect(productFormat(product({ unitNoun: null }))).toBe("6 unidades de 4 L");

        const glass = product({
            attributes: [
                { slug: "cantidad", name: "Cantidad", value: 24 },
                { slug: "envase", name: "Envase", value: "Vidrio" },
            ],
        });
        expect(productUnits(glass)).toBe("24 botellas");
    });
});
