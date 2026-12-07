import { describe, expect, it } from "vitest";

import { SEARCH_MAX_LENGTH, toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";

describe("toSafeSearchQuery", () => {
    it.each([
        ["perrier", "perrier"],
        ["  Topo   Chico ", "topo chico"],
        ["AGUA 330ml", "agua 330ml"],
        ["ñu", "ñu"],
    ])("limpia y acepta %j → %j", (value, expected) => {
        expect(toSafeSearchQuery(value)).toBe(expected);
    });

    it.each([undefined, null, 42, ["perrier"], {}])("no es texto (%j) → null", (value) => {
        expect(toSafeSearchQuery(value)).toBeNull();
    });

    it.each(["", " ", "a", "%%", "--", " a "])("sin 2 letras o números (%j) → null", (value) => {
        expect(toSafeSearchQuery(value)).toBeNull();
    });

    it("rechaza textos más largos que el máximo", () => {
        expect(toSafeSearchQuery("a".repeat(SEARCH_MAX_LENGTH))).not.toBeNull();
        expect(toSafeSearchQuery("a".repeat(SEARCH_MAX_LENGTH + 1))).toBeNull();
        expect(toSafeSearchQuery("a ".repeat(10_000))).toBeNull();
    });

    it("quita caracteres de control e invisibles", () => {
        expect(toSafeSearchQuery("per\u0000rier")).toBe("per rier");
        expect(toSafeSearchQuery("agua​natural")).toBe("agua natural");
        expect(toSafeSearchQuery("agua\n\tnatural")).toBe("agua natural");
    });

    it("unifica las dos formas de escribir una tilde (NFC)", () => {
        const composed = "café";       // é en un solo carácter
        const decomposed = "café";    // e + tilde suelta
        expect(toSafeSearchQuery(decomposed)).toBe(toSafeSearchQuery(composed));
    });

    it("no escapa HTML: eso lo hace React al pintar", () => {
        expect(toSafeSearchQuery("<script>alert(1)</script>")).toBe("<script>alert(1)</script>");
    });
});
