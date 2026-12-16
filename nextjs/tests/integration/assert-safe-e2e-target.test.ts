import { describe, expect, it } from "vitest";

import { assertSafeE2eTarget } from "@/utils/security/assertSafeE2eTarget";

describe("assertSafeE2eTarget", () => {
    it("deja pasar el entorno de pruebas", () => {
        expect(assertSafeE2eTarget("https://aguafy.mx")).toBe("https://aguafy.mx");
    });

    it("exige la URL", () => {
        expect(() => assertSafeE2eTarget(undefined)).toThrow(/Falta E2E_BASE_URL/);
        expect(() => assertSafeE2eTarget("")).toThrow(/Falta E2E_BASE_URL/);
    });

    it.each([
        "https://aguafy.com",
        "https://www.aguafy.com/",
        "https://AGUAFY.COM",
        "https://aguafy.com.",
        "https://aguafy.com:443/tienda/",
    ])("bloquea la tienda real (%s)", (url) => {
        expect(() => assertSafeE2eTarget(url)).toThrow(/tienda real/);
    });

    it("rechaza lo que no es una URL", () => {
        expect(() => assertSafeE2eTarget("aguafy.mx")).toThrow(/no es una URL/);
    });
});
