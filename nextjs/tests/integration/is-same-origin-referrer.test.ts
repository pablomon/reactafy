import { describe, expect, it } from "vitest";

import { isSameOriginReferrer } from "@/utils/security/isSameOriginReferrer";

const origin = "https://aguafy.mx";

describe("isSameOriginReferrer", () => {
    it("acepta una página de la propia web", () => {
        expect(isSameOriginReferrer("https://aguafy.mx/tienda/bebidas/?envase=lata", origin)).toBe(true);
    });

    it("rechaza otras webs", () => {
        expect(isSameOriginReferrer("https://www.google.com/", origin)).toBe(false);
    });

    it("rechaza dominios que solo EMPIEZAN igual", () => {
        expect(isSameOriginReferrer("https://aguafy.mx.evil.com/", origin)).toBe(false);
    });

    it("rechaza otro protocolo", () => {
        expect(isSameOriginReferrer("http://aguafy.mx/", origin)).toBe(false);
    });

    it("rechaza vacío o mal formado", () => {
        expect(isSameOriginReferrer("", origin)).toBe(false);
        expect(isSameOriginReferrer("no es una url", origin)).toBe(false);
    });
});
