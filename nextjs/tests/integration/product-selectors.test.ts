import { describe, expect, it } from "vitest";

import type { GroupProduct } from "@/types/product";
import { productSelectors } from "@/utils/productSelectors";
import { tierLabel } from "@/utils/priceTiers";

// Grupo de ejemplo: 355 ml en cajas de 12 y 24, y 1 L solo en caja de 12
function item(id: number, volumen: string, cantidad: string, outOfStock = false): GroupProduct {
    return {
        id,
        slug: `${cantidad}-pet-${volumen}`,
        attributes: [
            { slug: "volumen", name: "Volumen", value: volumen },
            { slug: "cantidad", name: "Cantidad", value: cantidad },
        ],
        stock: { status: outOfStock ? "out_of_stock" : "in_stock" },
    };
}

const group = [
    item(1, "355 ml", "24"),
    item(2, "355 ml", "12"),
    item(3, "1 L", "12", true),
];

describe("productSelectors", () => {
    it("usa los nombres de la especificación, Presentación primero", () => {
        const selectors = productSelectors(group[0], group);

        expect(selectors.map((selector) => selector.name))
            .toEqual(["Presentación", "Unidades por caja"]);
    });

    it("cambiar de presentación no exige la misma cantidad", () => {
        const [presentation] = productSelectors(group[0], group);
        const oneLiter = presentation.options.find((option) => option.value === "1 L");

        // 1 L solo existe en caja de 12: lleva ahí, y está agotado
        expect(oneLiter).toEqual({ value: "1 L", productSlug: "12-pet-1 L", state: "out" });
    });

    it("las unidades ofrecen todas las cantidades del grupo y cambian de presentación si no existen en la actual", () => {
        // En 1 L solo hay caja de 12, pero el grupo también tiene caja de 24 (en 355 ml)
        const selectors = productSelectors(group[2], group);

        expect(selectors.map((selector) => selector.slug)).toEqual(["volumen", "cantidad"]);
        expect(selectors[1].options).toEqual([
            { value: "24", productSlug: "24-pet-355 ml", state: "other" },
            { value: "12", productSlug: "12-pet-1 L", state: "active" },
        ]);
    });

    it("omite Unidades por caja si todo el grupo tiene una sola cantidad", () => {
        const singleQtyGroup = [
            item(1, "355 ml", "24"),
            item(2, "500 ml", "24"),
        ];

        const selectors = productSelectors(singleQtyGroup[0], singleQtyGroup);
        expect(selectors.map((selector) => selector.slug)).toEqual(["volumen"]);
    });

    it("prefiere una presentación con stock si la cantidad elegida no existe en la actual", () => {
        const mixedStockGroup = [
            item(1, "355 ml", "24", true),
            item(2, "500 ml", "24", false),
            item(3, "1 L", "12", false),
        ];

        const units = productSelectors(mixedStockGroup[2], mixedStockGroup)[1];
        expect(units.options[0]).toEqual({
            value: "24",
            productSlug: "24-pet-500 ml",
            state: "other",
        });
    });

    it("marca la opción actual y las disponibles", () => {
        const units = productSelectors(group[0], group)[1];

        expect(units.options.map((option) => [option.value, option.state]))
            .toEqual([["24", "active"], ["12", "available"]]);
    });
});

describe("tierLabel", () => {
    it("escribe los tramos como el diseño", () => {
        expect(tierLabel({ from: 1, to: 14, price: { amount: "13100", currency: "MXN", minorUnit: 2 } })).toBe("1–14");
        expect(tierLabel({ from: 40, to: null, price: { amount: "11075", currency: "MXN", minorUnit: 2 } })).toBe("40+");
        expect(tierLabel({ from: 6, to: 6, price: { amount: "100", currency: "MXN", minorUnit: 2 } })).toBe("6");
    });
});
