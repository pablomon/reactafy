import { describe, expect, it } from "vitest";

import { pageKey } from "@/utils/pageKey";

describe("pageKey", () => {
    it("en la ficha, la página es el grupo (otra presentación = misma página)", () => {
        expect(pageKey("/producto/agua-x/12-botellas/"))
            .toBe(pageKey("/producto/agua-x/24-botellas/"));
    });

    it("dos productos distintos son páginas distintas", () => {
        expect(pageKey("/producto/agua-x/12-botellas/"))
            .not.toBe(pageKey("/producto/agua-y/12-botellas/"));
    });

    it("en un listado, los filtros forman parte de la página", () => {
        expect(pageKey("/tienda/bebidas/", "?envase=lata"))
            .not.toBe(pageKey("/tienda/bebidas/"));
    });
});
