import { describe, expect, it } from "vitest";

import { repeatOrderMessage } from "@/utils/repeatOrderMessage";

describe("repeatOrderMessage", () => {
    it("todo añadido", () => {
        expect(repeatOrderMessage(6, 0)).toBe("Añadimos 6 productos.");
        expect(repeatOrderMessage(1, 0)).toBe("Añadimos 1 producto.");
    });

    it("con productos que ya no están", () => {
        expect(repeatOrderMessage(5, 1)).toBe("Añadimos 5 productos. 1 ya no está disponible.");
        expect(repeatOrderMessage(3, 2)).toBe("Añadimos 3 productos. 2 ya no están disponibles.");
    });

    it("nada añadido", () => {
        expect(repeatOrderMessage(0, 2)).toBe("No se pudo añadir ningún producto. 2 ya no están disponibles.");
    });
});
