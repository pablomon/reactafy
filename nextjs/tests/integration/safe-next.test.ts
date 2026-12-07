import { describe, expect, it } from "vitest";

import { DEFAULT_AFTER_LOGIN, safeNext } from "@/utils/safeNext";

// Reglas de flujo tras el login. Los ataques de open redirect se
// prueban en to-local-path.test.ts; aquí basta uno para comprobar que
// safeNext usa esa protección.
describe("safeNext (adónde volver tras el login)", () => {
    it.each(["/carrito/", "/zona-de-usuario/pedidos/?page=2", "/producto/a/b/#tabs"])(
        "vuelve a la ruta pedida: %s",
        (path) => {
            expect(safeNext(path)).toBe(path);
        }
    );

    it.each([undefined, null, 42, ["/carrito/"], ""])("sin ruta válida (%j) → zona de usuario", (value) => {
        expect(safeNext(value)).toBe(DEFAULT_AFTER_LOGIN);
    });

    it.each(["/login/", "/login/?next=/x/", "/registro/", "/\tlogin/"])(
        "no vuelve al login ni al registro: %j",
        (path) => {
            expect(safeNext(path)).toBe(DEFAULT_AFTER_LOGIN);
        }
    );

    it("una ruta a otra web → zona de usuario", () => {
        expect(safeNext("/\t/otra-web.com/")).toBe(DEFAULT_AFTER_LOGIN);
    });
});
