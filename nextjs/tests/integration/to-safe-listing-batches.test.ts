import { describe, expect, it } from "vitest";

import {
    SAVED_LISTING_MAX_AGE_MS,
    toSafeListingBatches,
} from "@/utils/security/toSafeListingBatches";

const WP = "https://shop.aguafy.mx";
const NOW = 1_800_000_000_000;
const OPTIONS = { now: NOW, wordpressUrl: WP };

function product(overrides: Record<string, unknown> = {}) {
    return {
        id: 101,
        slug: "24-lata-355-ml",
        sku: "PER-24",
        title: "Perrier 24 latas",
        image: `${WP}/wp-content/uploads/2025/03/perrier.webp`,
        isActive: true,
        hasVolumeDiscount: true,
        group: { id: 7, slug: "perrier", name: "Perrier", products: [101] },
        categories: [{ id: 3, slug: "agua-mineral", name: "Agua mineral", parentId: 0 }],
        brand: { id: 9, slug: "perrier", name: "Perrier" },
        tags: [],
        editorial: { isFeatured: false, isNew: false, isLowStock: false, isTopSeller: true },
        attributes: [{ slug: "pa_envase", name: "Envase", value: "lata" }],
        unitNoun: { one: "lata", many: "latas" },
        stock: { status: "instock" },
        ...overrides,
    };
}

function saved(overrides: Record<string, unknown> = {}) {
    return JSON.stringify({
        savedAt: NOW - 1000,
        scrollY: 2400,
        batches: [
            { page: 1, products: [product()] },
            { page: 2, products: [product({ id: 102 })] },
        ],
        ...overrides,
    });
}

describe("toSafeListingBatches", () => {
    it("acepta lo que guarda la web", () => {
        const result = toSafeListingBatches(saved(), OPTIONS);

        expect(result?.scrollY).toBe(2400);
        expect(result?.batches.map((batch) => batch.page)).toEqual([1, 2]);
        expect(result?.batches[1].products[0].id).toBe(102);
    });

    it("descarta texto vacío o que no es JSON", () => {
        expect(toSafeListingBatches(null, OPTIONS)).toBeNull();
        expect(toSafeListingBatches("{roto", OPTIONS)).toBeNull();
        expect(toSafeListingBatches("null", OPTIONS)).toBeNull();
        expect(toSafeListingBatches("[]", OPTIONS)).toBeNull();
    });

    it("caduca a los 30 minutos y no acepta fechas del futuro", () => {
        expect(toSafeListingBatches(saved({ savedAt: NOW - SAVED_LISTING_MAX_AGE_MS - 1 }), OPTIONS)).toBeNull();
        expect(toSafeListingBatches(saved({ savedAt: NOW + 60_000 }), OPTIONS)).toBeNull();
    });

    it("descarta un scroll que no es un número razonable", () => {
        expect(toSafeListingBatches(saved({ scrollY: -5 }), OPTIONS)).toBeNull();
        expect(toSafeListingBatches(saved({ scrollY: "2400" }), OPTIONS)).toBeNull();
    });

    it("exige páginas seguidas", () => {
        const batches = [
            { page: 1, products: [product()] },
            { page: 3, products: [product({ id: 103 })] },
        ];

        expect(toSafeListingBatches(saved({ batches }), OPTIONS)).toBeNull();
    });

    it("rechaza imágenes de otro dominio (next/image tumbaría la página)", () => {
        const batches = [{ page: 1, products: [product({ image: "https://evil.example/x.webp" })] }];
        const lookalike = [{ page: 1, products: [product({ image: `${WP}.evil.example/wp-content/uploads/x.webp` })] }];

        expect(toSafeListingBatches(saved({ batches }), OPTIONS)).toBeNull();
        expect(toSafeListingBatches(saved({ batches: lookalike }), OPTIONS)).toBeNull();
    });

    it("acepta un producto sin imagen", () => {
        const batches = [{ page: 1, products: [product({ image: "" })] }];

        expect(toSafeListingBatches(saved({ batches }), OPTIONS)).not.toBeNull();
    });

    it("rechaza slugs que podrían cambiar el href", () => {
        for (const slug of ["../../admin", "javascript:alert(1)", "a/b", ""]) {
            const batches = [{ page: 1, products: [product({ slug })] }];
            expect(toSafeListingBatches(saved({ batches }), OPTIONS)).toBeNull();
        }

        const badGroup = [{ page: 1, products: [product({ group: { id: 7, slug: "x?y", name: "X", products: [] } })] }];
        expect(toSafeListingBatches(saved({ batches: badGroup }), OPTIONS)).toBeNull();
    });

    it("acepta slugs con acentos codificados y producto sin slug propio", () => {
        const batches = [{ page: 1, products: [product({ slug: null, group: { id: 7, slug: "pe%c3%b1afiel", name: "Peñafiel", products: [] } })] }];

        expect(toSafeListingBatches(saved({ batches }), OPTIONS)).not.toBeNull();
    });

    it("rechaza un producto al que le falta un campo que pinta la tarjeta", () => {
        const withoutStock = product();
        delete (withoutStock as Record<string, unknown>).stock;

        expect(toSafeListingBatches(saved({ batches: [{ page: 1, products: [withoutStock] }] }), OPTIONS)).toBeNull();
        expect(toSafeListingBatches(saved({ batches: [{ page: 1, products: [product({ id: "101" })] }] }), OPTIONS)).toBeNull();
        expect(toSafeListingBatches(saved({ batches: [{ page: 1, products: [product({ title: 42 })] }] }), OPTIONS)).toBeNull();
    });
});
