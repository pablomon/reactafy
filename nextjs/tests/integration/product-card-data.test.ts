import { describe, expect, it } from "vitest";

import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import { nextTier, nextTierNotice, tierForQuantity, toCardData } from "@/utils/productCardData";

// Importes en centavos, como los manda Woo: 389 → "38900"
function mxn(pesos: number) {
    return { amount: String(Math.round(pesos * 100)), currency: "MXN", minorUnit: 2 };
}

function product(overrides: Partial<Product> = {}): Product {
    return {
        id: 780,
        slug: "24-vidrio-355-ml",
        sku: "SM-24",
        title: "Sta. María",
        image: "",
        isActive: true,
        group: { id: 1, slug: "santa-maria", name: "Sta. María", products: [780] },
        categories: [],
        brand: null,
        tags: [],
        editorial: { isFeatured: false, isNew: false, isLowStock: false },
        attributes: [
            { slug: "cantidad", name: "Cantidad", value: 24 },
            { slug: "envase", name: "Envase", value: "Vidrio" },
            { slug: "volumen", name: "Volumen", value: "355 ml" },
        ],
        stock: { status: "instock" },
        ...overrides,
    };
}

// 1–14 cajas a $389, 15–29 a $356.34, 30 o más a $328.87
const tiered: ProductPrice = {
    price: mxn(389),
    fromPrice: mxn(328.87),
    tiers: [
        { from: 1, to: 14, price: mxn(389) },
        { from: 15, to: 29, price: mxn(356.34) },
        { from: 30, to: null, price: mxn(328.87) },
    ],
};

const flat: ProductPrice = { price: mxn(89), fromPrice: null, tiers: [] };

describe("tierForQuantity / nextTier", () => {
    it("encuentra el tramo de una cantidad y el siguiente", () => {
        expect(tierForQuantity(tiered.tiers, 16)?.from).toBe(15);
        expect(nextTier(tiered.tiers, 16)?.from).toBe(30);
        expect(nextTier(tiered.tiers, 30)).toBeNull();
    });
});

describe("toCardData", () => {
    it("reserva el aviso durante la carga según el indicador del catálogo", () => {
        expect(toCardData(product({ hasVolumeDiscount: true }), undefined, 0).reserveNotice).toBe(true);
        expect(toCardData(product({ hasVolumeDiscount: false }), undefined, 0).reserveNotice).toBe(false);
        expect(toCardData(product(), undefined, 0).reserveNotice).toBe(true);
    });

    it("los precios recibidos prevalecen sobre un indicador desactualizado", () => {
        const card = toCardData(product({ hasVolumeDiscount: false }), tiered, 0);
        expect(card.notice).toBe("$356.34 añadiendo 15 más");

        const withoutTiers = toCardData(product({ hasVolumeDiscount: true }), flat, 0);
        expect(withoutTiers.notice).toBeUndefined();
        expect(withoutTiers.reserveNotice).toBeFalsy();
    });

    it("libera el espacio al alcanzar el último tramo", () => {
        const card = toCardData(product({ hasVolumeDiscount: true }), tiered, 30);
        expect(card.notice).toBeUndefined();
        expect(card.reserveNotice).toBeFalsy();
    });

    it("fuera del carrito: 'desde', precio por botella del último tramo y aviso del siguiente", () => {
        const card = toCardData(product(), tiered, 0);

        expect(card.showFrom).toBe(true);
        expect(card.price).toBe("$328.87");
        expect(card.unitPrice).toBe("($13.70 por botella)");
        expect(card.notice).toBe("$356.34 añadiendo 15 más");
        expect(card.format).toBe("24 botellas de 355 ml");
        expect(card.href).toBe("/producto/santa-maria/24-vidrio-355-ml/");
    });

    it("en el carrito: el precio que se paga con esa cantidad, sin 'desde'", () => {
        const card = toCardData(product(), tiered, 2);

        expect(card.showFrom).toBeFalsy();
        expect(card.price).toBe("$389");
        expect(card.unitPrice).toBe("($16.21 por botella)");
        expect(card.notice).toBe("$356.34 añadiendo 13 más");
    });

    it("en el último tramo ya no hay aviso", () => {
        const card = toCardData(product(), tiered, 30);

        expect(card.price).toBe("$328.87");
        expect(card.notice).toBeUndefined();
    });

    it("sin tramos: solo el precio", () => {
        const card = toCardData(product(), flat, 0);

        expect(card.showFrom).toBeFalsy();
        expect(card.price).toBe("$89");
        expect(card.notice).toBeUndefined();
    });

    it("sin precio (falló la API): la tarjeta sale sin bloque de precio", () => {
        expect(toCardData(product(), undefined, 0).price).toBe("");
    });

    it("agotado y nuevo salen de los datos del producto", () => {
        const card = toCardData(
            product({
                stock: { status: "out_of_stock" },
                editorial: { isFeatured: false, isNew: true, isLowStock: false },
            }),
            flat,
            0
        );

        expect(card.soldOut).toBe(true);
        expect(card.badges).toEqual([{ label: "Nuevo", variant: "outline" }]);
    });
});

// Aviso de tramo de las líneas del carrito (y de las tarjetas)
describe("nextTierNotice", () => {
    it("cuenta lo que falta desde las cajas que ya hay", () => {
        expect(nextTierNotice(tiered.tiers, 2)).toBe("$356.34 añadiendo 13 más");
    });

    it("con 0 cajas busca el tramo como si hubiera 1", () => {
        expect(nextTierNotice(tiered.tiers, 0)).toBe("$356.34 añadiendo 15 más");
    });

    it("en el último tramo no hay aviso", () => {
        expect(nextTierNotice(tiered.tiers, 30)).toBeNull();
    });

    it("sin tramos no hay aviso", () => {
        expect(nextTierNotice([], 3)).toBeNull();
    });
});
