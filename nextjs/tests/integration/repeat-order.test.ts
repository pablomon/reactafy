import { describe, expect, it } from "vitest";

import type { OrderDetailItem } from "@/types/account";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import type { RepeatLine } from "@/types/repeatOrder";
import { findPriceChanges, priceForQuantity, toRepeatLines } from "@/utils/repeatOrder";

// Importes en centavos, como los manda Woo: 389 → "38900"
function mxn(pesos: number) {
    return { amount: String(Math.round(pesos * 100)), currency: "MXN", minorUnit: 2 };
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

function line(overrides: Partial<RepeatLine> = {}): RepeatLine {
    return {
        id: 780,
        quantity: 10,
        name: "Sta. María 24 botellas vidrio 355 ml",
        image: null,
        available: true,
        paidUnitPrice: mxn(389),
        alternative: null,
        ...overrides,
    };
}

describe("priceForQuantity", () => {
    it("usa el tramo de esa cantidad", () => {
        expect(priceForQuantity(tiered, 10)).toEqual(mxn(389));
        expect(priceForQuantity(tiered, 15)).toEqual(mxn(356.34));
        expect(priceForQuantity(tiered, 100)).toEqual(mxn(328.87));
    });

    it("sin tramos, el precio de 1 caja", () => {
        expect(priceForQuantity({ price: mxn(89), fromPrice: null, tiers: [] }, 40)).toEqual(mxn(89));
    });
});

describe("findPriceChanges (pantalla 25)", () => {
    it("avisa si el precio de hoy para la misma cantidad es distinto", () => {
        const changes = findPriceChanges([line({ paidUnitPrice: mxn(369) })], { 780: tiered });

        expect(changes).toEqual([
            { name: "Sta. María 24 botellas vidrio 355 ml", before: mxn(369), after: mxn(389) },
        ]);
    });

    it("la trampa de los tramos: compara con la cantidad del pedido, no con la del carrito", () => {
        // Pagó 10 cajas a $389. Si ya tenía 5 en el carrito, la línea queda
        // en 15 y bajaría a $356.34 por tramo: eso NO es un cambio de precio.
        const changes = findPriceChanges([line({ quantity: 10, paidUnitPrice: mxn(389) })], { 780: tiered });

        expect(changes).toEqual([]);
    });

    it("no avisa por redondeos de menos de $1", () => {
        expect(findPriceChanges([line({ paidUnitPrice: mxn(388.5) })], { 780: tiered })).toEqual([]);
    });

    it("no compara líneas regalo, sin precio pagado o sin precio de hoy", () => {
        expect(findPriceChanges([line({ paidUnitPrice: null })], { 780: tiered })).toEqual([]);
        expect(findPriceChanges([line({ paidUnitPrice: mxn(300) })], {})).toEqual([]);
    });
});

describe("toRepeatLines", () => {
    const item: OrderDetailItem = {
        id: 780,
        name: "Sta. María",
        quantity: 2,
        total: mxn(778),
        image: null,
    };

    it("con el plugin antiguo (sin datos nuevos) funciona como antes", () => {
        expect(toRepeatLines([item])[0]).toMatchObject({
            available: true,
            paidUnitPrice: null,
            alternative: null,
        });
        expect(toRepeatLines([{ ...item, id: 0 }])[0].available).toBe(false);
    });

    it("una línea regalo (precio 0) no lleva precio pagado", () => {
        expect(toRepeatLines([{ ...item, unitPrice: mxn(0) }])[0].paidUnitPrice).toBeNull();
    });

    it("prepara el nombre de la alternativa con su formato", () => {
        const [repeat] = toRepeatLines([{
            ...item,
            available: false,
            alternative: {
                id: 781,
                title: "Bui",
                image: "https://wp.test/bui.jpg",
                attributes: [
                    { slug: "cantidad", name: "Cantidad", value: 12 },
                    { slug: "envase", name: "Envase", value: "Vidrio" },
                    { slug: "volumen", name: "Volumen", value: "290 ml" },
                ],
            } as unknown as Product,
        }]);

        expect(repeat.available).toBe(false);
        expect(repeat.alternative?.id).toBe(781);
        expect(repeat.alternative?.name.startsWith("Bui ")).toBe(true);
        expect(repeat.alternative?.image).toBe("https://wp.test/bui.jpg");
    });
});
