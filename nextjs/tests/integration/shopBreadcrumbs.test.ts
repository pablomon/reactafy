import { expect, it } from "vitest";
import { shopBreadcrumbs } from "@/utils/categoryPath";

it("omite los niveles de categoría cuando el producto no tiene departamento", () => {
    expect(shopBreadcrumbs([])).toEqual([]);
});

it("enlaza cada nivel del catálogo con su ruta completa", () => {
    const path = [
        { name: "Bebidas", slug: "bebidas" },
        { name: "Agua natural", slug: "agua-natural" },
    ];

    expect(shopBreadcrumbs(path)).toEqual([
        { name: "Bebidas", href: "/tienda/bebidas/" },
        { name: "Agua natural", href: "/tienda/bebidas/agua-natural/" },
    ]);
});
