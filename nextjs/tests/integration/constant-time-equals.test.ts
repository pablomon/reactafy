import { describe, expect, it } from "vitest";

import { constantTimeEquals } from "@/utils/security/constantTimeEquals";

describe("constantTimeEquals (comparar secretos sin timing attack)", () => {
    it("textos iguales → true", () => {
        expect(constantTimeEquals("clave-secreta", "clave-secreta")).toBe(true);
    });

    it("textos distintos de la misma longitud → false", () => {
        expect(constantTimeEquals("clave-secretA", "clave-secreta")).toBe(false);
    });

    // timingSafeEqual a secas lanzaría una excepción aquí; con el hash
    // previo los dos lados miden siempre 32 bytes
    it.each(["", "c", "clave-secreta-mas-larga"])("longitud distinta (%j) → false, sin excepción", (given) => {
        expect(constantTimeEquals(given, "clave-secreta")).toBe(false);
    });

    it("distingue mayúsculas y caracteres no ASCII", () => {
        expect(constantTimeEquals("Contraseña", "contraseña")).toBe(false);
        expect(constantTimeEquals("contraseña", "contraseña")).toBe(true);
    });
});
