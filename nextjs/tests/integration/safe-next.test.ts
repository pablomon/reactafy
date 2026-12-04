import { describe, expect, it } from "vitest";

import { DEFAULT_AFTER_LOGIN, safeNext } from "@/utils/safeNext";

// Adónde lleva de verdad el navegador una ruta relativa de nuestra web
function resolvesTo(path: string) {
    return new URL(path, "https://aguafy.com").host;
}

describe("safeNext (open redirect tras el login)", () => {
    it.each(["/carrito/", "/zona-de-usuario/pedidos/?page=2", "/producto/a/b/#tabs"])(
        "acepta rutas de esta web: %s",
        (path) => {
            expect(safeNext(path)).toBe(path);
        }
    );

    it.each([undefined, null, 42, ["/carrito/"], ""])("valor no válido (%j) → zona de usuario", (value) => {
        expect(safeNext(value)).toBe(DEFAULT_AFTER_LOGIN);
    });

    it.each(["/login/", "/login/?next=/x/", "/registro/"])("no vuelve al login ni al registro: %s", (path) => {
        expect(safeNext(path)).toBe(DEFAULT_AFTER_LOGIN);
    });

    // Cualquier cosa que safeNext deje pasar debe quedarse en esta web
    // cuando el navegador la resuelve. Los navegadores QUITAN tabuladores
    // y saltos de línea de las URLs: "/\t/otra-web.com" acaba siendo
    // "//otra-web.com".
    it.each([
        "https://otra-web.com/",
        "//otra-web.com/",
        "/\\otra-web.com/",
        "javascript:alert(1)",
        "/\t/otra-web.com/",
        "/\n/otra-web.com/",
        "/\r/otra-web.com/",
        "\t//otra-web.com/",
    ])("nunca lleva a otra web: %j", (value) => {
        const result = safeNext(value);

        expect(resolvesTo(result)).toBe("aguafy.com");
    });
});
