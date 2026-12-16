import { describe, expect, it } from "vitest";

import type { CategorySummary } from "@/types/category";
import type { ProductCategory } from "@/types/product";
import { productCategoryPath } from "@/utils/productCategoryPath";

const bebidas = { slug: "bebidas", name: "Bebidas" };
const aguaNatural = { slug: "agua-natural", name: "Agua natural" };

const allCategories: CategorySummary[] = [
    { id: 1, slug: "bebidas", name: "Bebidas", path: [bebidas], count: 10, noindex: false },
    { id: 2, slug: "agua-natural", name: "Agua natural", path: [bebidas, aguaNatural], count: 4, noindex: false },
];

function category(id: number, parentId = 0): ProductCategory {
    return { id, slug: `c${id}`, name: `C${id}`, parentId };
}

describe("productCategoryPath", () => {
    it("usa la categoría más profunda del producto", () => {
        expect(productCategoryPath([category(1), category(2, 1)], allCategories))
            .toEqual([bebidas, aguaNatural]);
    });

    it("saca la ruta completa aunque al producto le falte la categoría padre", () => {
        expect(productCategoryPath([category(2, 1)], allCategories))
            .toEqual([bebidas, aguaNatural]);
    });

    it("ignora categorías que no están en la lista (sin productos, ocultas)", () => {
        expect(productCategoryPath([category(99)], allCategories)).toEqual([]);
    });

    it("usa la categoría principal de Yoast aunque no sea la más profunda", () => {
        expect(productCategoryPath([category(1), category(2, 1)], allCategories, 1))
            .toEqual([bebidas]);
    });

    it("ignora la principal si el producto ya no está en ella", () => {
        expect(productCategoryPath([category(2, 1)], allCategories, 1))
            .toEqual([bebidas, aguaNatural]);
    });
});
