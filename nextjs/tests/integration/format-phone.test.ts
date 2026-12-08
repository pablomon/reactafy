import { describe, expect, it } from "vitest";

import { formatPhone } from "@/utils/formatPhone";

describe("formatPhone", () => {
    it("agrupa 2-4-4 las ladas de 2 cifras (CDMX)", () => {
        expect(formatPhone("5555379880")).toBe("55 5537 9880");
    });

    it("agrupa 3-3-4 las ladas de 3 cifras", () => {
        expect(formatPhone("2221234567")).toBe("222 123 4567");
    });

    it("ignora espacios y guiones que ya traiga", () => {
        expect(formatPhone("55-5537-9880")).toBe("55 5537 9880");
    });

    it("deja igual lo que no tiene 10 dígitos", () => {
        expect(formatPhone("12345")).toBe("12345");
    });
});
