import { describe, expect, it } from "vitest";

import type { BrandSummary } from "@/types/brand";
import { groupBrandsByType } from "@/utils/groupBrandsByType";

const agua = { slug: "agua", name: "Agua" };
const cerveza = { slug: "cerveza", name: "Cerveza" };
const alimentos = { slug: "alimentos", name: "Alimentos" };

function brand(id: number, name: string, types?: BrandSummary["types"]): BrandSummary {
    return { id, slug: name.toLowerCase(), name, image: null, types };
}

describe("groupBrandsByType", () => {
    it("agrupa por tipo, de más a menos marcas, y las marcas de la A a la Z", () => {
        const groups = groupBrandsByType([
            brand(1, "Perrier", [agua]),
            brand(2, "Heinz", [alimentos]),
            brand(3, "Ciel", [agua]),
            brand(4, "Corona", [cerveza]),
            brand(5, "Épura", [agua]),
        ]);

        expect(groups.map((group) => group.name)).toEqual(["Agua", "Alimentos", "Cerveza"]);
        // "Épura" va entre Ciel y Perrier (reglas del español, no de los bytes)
        expect(groups[0].brands.map((b) => b.name)).toEqual(["Ciel", "Épura", "Perrier"]);
    });

    it("con order (plugin nuevo) sigue el orden de Woo, no el número de marcas", () => {
        const groups = groupBrandsByType([
            brand(1, "Heinz", [{ ...alimentos, order: 5 }]),
            brand(2, "Del Valle", [{ ...alimentos, order: 5 }]),
            brand(3, "Corona", [{ ...cerveza, order: 2 }]),
            brand(4, "Ciel", [{ ...agua, order: 1 }]),
        ]);

        expect(groups.map((group) => group.name)).toEqual(["Agua", "Cerveza", "Alimentos"]);
    });

    it("una marca con varios tipos sale en todos", () => {
        const groups = groupBrandsByType([
            brand(1, "Sta. María", [agua, cerveza]),
            brand(2, "Corona", [cerveza]),
        ]);

        const names = (slug: string) =>
            groups.find((group) => group.slug === slug)?.brands.map((b) => b.name);

        expect(names("agua")).toEqual(["Sta. María"]);
        expect(names("cerveza")).toEqual(["Corona", "Sta. María"]);
    });

    it("sin tipos (plugin antiguo) devuelve un solo grupo sin título", () => {
        const groups = groupBrandsByType([brand(1, "Perrier"), brand(2, "Ciel")]);

        expect(groups).toHaveLength(1);
        expect(groups[0].name).toBeNull();
        expect(groups[0].brands.map((b) => b.name)).toEqual(["Ciel", "Perrier"]);
    });

    it("las marcas sin tipo van al final, en Otras", () => {
        const groups = groupBrandsByType([brand(1, "Perrier", [agua]), brand(2, "Nueva", [])]);

        expect(groups.map((group) => group.name)).toEqual(["Agua", "Otras"]);
    });
});
