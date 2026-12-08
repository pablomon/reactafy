import { describe, expect, it } from "vitest";

import { repeatOrderMessage } from "@/utils/repeatOrderMessage";

describe("repeatOrderMessage", () => {
    it("todo añadido", () => {
        expect(repeatOrderMessage(6, 6, "12 nov")).toBe(
            "✓ Hemos añadido los 6 productos de tu pedido del 12 nov. Revisa las cantidades antes de pagar."
        );
        expect(repeatOrderMessage(1, 1, "12 nov")).toBe(
            "✓ Hemos añadido el producto de tu pedido del 12 nov. Revisa las cantidades antes de pagar."
        );
    });

    it("con productos que ya no están (texto de la especificación)", () => {
        expect(repeatOrderMessage(5, 6, "12 nov")).toBe(
            "✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov. Revisa las cantidades antes de pagar."
        );
    });

    it("sin fecha", () => {
        expect(repeatOrderMessage(2, 3)).toBe(
            "✓ Hemos añadido 2 de los 3 productos de tu último pedido. Revisa las cantidades antes de pagar."
        );
    });

    it("nada añadido", () => {
        expect(repeatOrderMessage(0, 2, "12 nov")).toBe(
            "No se pudo añadir ningún producto de tu pedido del 12 nov."
        );
    });
});
