import { describe, expect, it, vi } from "vitest";

import { CartError, getCart, addItem, OFFLINE_CODE } from "@/services/cartService";
import { toSafeCartMessage } from "@/utils/security/toSafeCartMessage";

// Sin conexión, fetch no devuelve respuesta: lanza un TypeError
function goOffline() {
    vi.stubGlobal("fetch", vi.fn(async () => {
        throw new TypeError("Failed to fetch");
    }));
}

describe("carrito sin conexión (bloque 9, decisión 7)", () => {
    it("convierte el fallo de red en un CartError con código propio", async () => {
        goOffline();

        const error = await getCart().catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(CartError);
        expect((error as CartError).status).toBe(0);
        expect((error as CartError).code).toBe(OFFLINE_CODE);
    });

    it("también al añadir", async () => {
        goOffline();

        await expect(addItem(685, 1)).rejects.toMatchObject({ code: OFFLINE_CODE });
    });

    it("el aviso dice que no hay conexión, no el mensaje genérico", () => {
        expect(toSafeCartMessage(OFFLINE_CODE)).toBe(
            "Sin conexión. Revisa tu internet y vuelve a intentarlo."
        );
    });

    it("otros errores que no son de red siguen su camino", async () => {
        vi.stubGlobal("fetch", vi.fn(async () => {
            throw new Error("otra cosa");
        }));

        await expect(getCart()).rejects.not.toBeInstanceOf(CartError);
    });
});
