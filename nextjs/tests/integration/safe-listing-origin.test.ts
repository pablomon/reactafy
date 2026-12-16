import { describe, expect, it } from "vitest";

import { toSafeListingOrigin } from "@/utils/security/toSafeListingOrigin";

function stored(value: unknown) {
    return JSON.stringify(value);
}

describe("toSafeListingOrigin", () => {
    it("acepta un listado de la web", () => {
        expect(toSafeListingOrigin(stored({ url: "/tienda/bebidas/?envase=lata", label: "Bebidas" })))
            .toEqual({ url: "/tienda/bebidas/?envase=lata", label: "Bebidas" });
    });

    it("rechaza URLs de otra web o con esquemas peligrosos", () => {
        expect(toSafeListingOrigin(stored({ url: "https://evil.com/", label: "X" }))).toBeNull();
        expect(toSafeListingOrigin(stored({ url: "//evil.com/", label: "X" }))).toBeNull();
        expect(toSafeListingOrigin(stored({ url: "/\\evil.com/", label: "X" }))).toBeNull();
        expect(toSafeListingOrigin(stored({ url: "javascript:alert(1)", label: "X" }))).toBeNull();
    });

    it("rechaza nombres vacíos, larguísimos o que no son texto", () => {
        expect(toSafeListingOrigin(stored({ url: "/tienda/", label: "  " }))).toBeNull();
        expect(toSafeListingOrigin(stored({ url: "/tienda/", label: "x".repeat(81) }))).toBeNull();
        expect(toSafeListingOrigin(stored({ url: "/tienda/", label: 3 }))).toBeNull();
    });

    it("no rompe con datos rotos", () => {
        expect(toSafeListingOrigin(null)).toBeNull();
        expect(toSafeListingOrigin("{no es json")).toBeNull();
        expect(toSafeListingOrigin("null")).toBeNull();
    });
});
