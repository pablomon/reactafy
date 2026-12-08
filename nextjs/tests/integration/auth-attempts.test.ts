import { describe, expect, it } from "vitest";

import { checkAuthAttempt, tooManyAttemptsMessage } from "@/utils/security/authAttempts";

// Cada test usa una IP distinta: los limitadores viven en el módulo y
// se comparten entre tests.
describe("checkAuthAttempt", () => {
    it("login: 10 intentos por minuto y por IP", () => {
        const ip = "198.51.100.1";

        for (let attempt = 0; attempt < 10; attempt++) {
            expect(checkAuthAttempt("login", ip, attempt * 1_000)).toBeNull();
        }

        // El 11.º en el mismo minuto se rechaza; el primero caduca en 60 s
        expect(checkAuthAttempt("login", ip, 10_000)).toBe(
            "Demasiados intentos seguidos. Espera 50 segundos y vuelve a probar."
        );

        // Pasado un minuto desde el primero, vuelve a poder
        expect(checkAuthAttempt("login", ip, 60_001)).toBeNull();
    });

    it("cada IP cuenta por su lado", () => {
        for (let attempt = 0; attempt < 10; attempt++) {
            checkAuthAttempt("login", "198.51.100.2", attempt);
        }

        expect(checkAuthAttempt("login", "198.51.100.2", 20)).not.toBeNull();
        expect(checkAuthAttempt("login", "198.51.100.3", 20)).toBeNull();
    });

    it("recuperar contraseña: 5 cada 10 minutos (cada uno manda un correo)", () => {
        const ip = "198.51.100.4";

        for (let attempt = 0; attempt < 5; attempt++) {
            expect(checkAuthAttempt("forgot", ip, attempt)).toBeNull();
        }

        expect(checkAuthAttempt("forgot", ip, 5)).toBe(
            "Demasiados intentos seguidos. Espera 10 minutos y vuelve a probar."
        );
    });

    it("los contadores de login y registro son independientes", () => {
        const ip = "198.51.100.5";

        for (let attempt = 0; attempt < 10; attempt++) {
            checkAuthAttempt("login", ip, attempt);
        }

        expect(checkAuthAttempt("register", ip, 20)).toBeNull();
    });
});

describe("tooManyAttemptsMessage", () => {
    it("en segundos por debajo de un minuto y en minutos a partir de ahí", () => {
        expect(tooManyAttemptsMessage(1)).toMatch(/Espera 1 segundo y/);
        expect(tooManyAttemptsMessage(60)).toMatch(/Espera 1 minuto y/);
        expect(tooManyAttemptsMessage(61)).toMatch(/Espera 2 minutos/);
    });
});
