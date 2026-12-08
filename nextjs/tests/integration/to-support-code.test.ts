import { describe, expect, it } from "vitest";

import { toSupportCode } from "@/utils/security/toSupportCode";

describe("toSupportCode (qué se enseña de un error)", () => {
    it("enseña el digest de Next", () => {
        expect(toSupportCode("2847561930")).toBe("2847561930");
    });

    it("lo corta a 12 caracteres para leerlo por teléfono", () => {
        expect(toSupportCode("3f9a2c1b7e6d5c4b3a29")).toBe("3f9a2c1b7e6d");
    });

    it.each([
        ["sin digest", undefined],
        ["vacío", ""],
        ["con espacios (parece un mensaje)", "Error de conexión"],
        ["con HTML", "<img src=x onerror=alert(1)>"],
        ["con ruta de fichero", "/var/www/wp-config.php"],
        ["no es texto", 12345],
    ])("descarta lo que no es un código: %s", (_name, digest) => {
        expect(toSupportCode(digest)).toBeNull();
    });
});
