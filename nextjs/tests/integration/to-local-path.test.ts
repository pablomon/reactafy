import { describe, expect, it } from "vitest";

import { toLocalPath } from "@/utils/security/toLocalPath";

// Adónde lleva de verdad el navegador una ruta relativa de nuestra web
function resolvesTo(path: string) {
    return new URL(path, "https://aguafy.com").host;
}

describe("toLocalPath (open redirect)", () => {
    it.each(["/carrito/", "/zona-de-usuario/pedidos/?page=2", "/producto/a/b/#tabs"])(
        "acepta rutas de esta web: %s",
        (path) => {
            expect(toLocalPath(path)).toBe(path);
        }
    );

    it.each([undefined, null, 42, ["/carrito/"], ""])("valor no válido (%j) → null", (value) => {
        expect(toLocalPath(value)).toBeNull();
    });

    // Los navegadores QUITAN tabuladores y saltos de línea de las URLs
    // y tratan "\" como "/": "/\t/otra-web.com" acaba siendo
    // "//otra-web.com", que es otra web.
    it.each([
        "https://otra-web.com/",
        "//otra-web.com/",
        "/\\otra-web.com/",
        "javascript:alert(1)",
        "/\t/otra-web.com/",
        "/\n/otra-web.com/",
        "/\r/otra-web.com/",
        "\t//otra-web.com/",
    ])("rechaza lo que lleva a otra web: %j", (value) => {
        expect(toLocalPath(value)).toBeNull();
    });

    it("devuelve la ruta normalizada, sin los caracteres invisibles", () => {
        expect(toLocalPath("/carr\tito/")).toBe("/carrito/");
    });

    it("lo que devuelve siempre se queda en esta web", () => {
        const result = toLocalPath("/zona-de-usuario/");

        expect(result).not.toBeNull();
        expect(resolvesTo(result as string)).toBe("aguafy.com");
    });
});
