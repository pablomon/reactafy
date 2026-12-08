import { describe, expect, it } from "vitest";

import { cartPromoText } from "@/utils/cartPromoText";

const pay4take5 = { buy: 4, get: 1 };

describe("cartPromoText", () => {
    it("lo que falta (texto de la especificación)", () => {
        expect(cartPromoText(pay4take5, 2)).toBe(
            "Paga 4, llévate 5: añade 2 cajas más y te llevas 1 gratis"
        );
        expect(cartPromoText(pay4take5, 3)).toBe(
            "Paga 4, llévate 5: añade 1 caja más y te llevas 1 gratis"
        );
    });

    it("aplicada", () => {
        expect(cartPromoText(pay4take5, 4)).toBe("Paga 4, llévate 5: te llevas 1 gratis");
        expect(cartPromoText(pay4take5, 8)).toBe("Paga 4, llévate 5: te llevas 2 gratis");
    });

    it("aplicada y camino del siguiente regalo", () => {
        expect(cartPromoText(pay4take5, 5)).toBe(
            "Paga 4, llévate 5: te llevas 1 gratis. Añade 3 cajas más y te llevas otra"
        );
    });

    it("regalos de más de una caja", () => {
        expect(cartPromoText({ buy: 3, get: 2 }, 3)).toBe("Paga 3, llévate 5: te llevas 2 gratis");
        expect(cartPromoText({ buy: 3, get: 2 }, 4)).toBe(
            "Paga 3, llévate 5: te llevas 2 gratis. Añade 2 cajas más y te llevas 2 más"
        );
    });
});
