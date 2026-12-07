import { describe, expect, it } from "vitest";

import { clientIp, createRateLimiter } from "@/utils/security/rateLimit";

describe("createRateLimiter", () => {
    it("deja pasar hasta el límite y rechaza el siguiente", () => {
        const check = createRateLimiter({ limit: 3, windowMs: 60_000 });

        expect(check("1.1.1.1", 0).allowed).toBe(true);
        expect(check("1.1.1.1", 1_000).allowed).toBe(true);
        expect(check("1.1.1.1", 2_000).allowed).toBe(true);

        const blocked = check("1.1.1.1", 3_000);
        expect(blocked).toEqual({ allowed: false, retryAfterSeconds: 57 });
    });

    it("cuenta cada IP por separado", () => {
        const check = createRateLimiter({ limit: 1, windowMs: 60_000 });

        expect(check("1.1.1.1", 0).allowed).toBe(true);
        expect(check("2.2.2.2", 0).allowed).toBe(true);
        expect(check("1.1.1.1", 0).allowed).toBe(false);
    });

    it("la ventana se desliza: las peticiones viejas dejan de contar", () => {
        const check = createRateLimiter({ limit: 2, windowMs: 60_000 });

        check("ip", 0);
        check("ip", 30_000);
        expect(check("ip", 59_000).allowed).toBe(false);
        // A los 60 s caduca la primera
        expect(check("ip", 60_001).allowed).toBe(true);
    });

    it("no recuerda más IPs que maxKeys (olvida la más antigua)", () => {
        const check = createRateLimiter({ limit: 1, windowMs: 60_000, maxKeys: 2 });

        check("a", 0);
        check("b", 0);
        check("c", 0); // echa a "a"
        expect(check("a", 0).allowed).toBe(true);
        expect(check("c", 0).allowed).toBe(false);
    });
});

describe("clientIp", () => {
    it("usa el ÚLTIMO valor de x-forwarded-for (el que añade nuestro proxy)", () => {
        const headers = new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.7" });
        expect(clientIp(headers)).toBe("203.0.113.7");
    });

    it("cae en x-real-ip y, sin nada, en 'unknown'", () => {
        expect(clientIp(new Headers({ "x-real-ip": "203.0.113.9" }))).toBe("203.0.113.9");
        expect(clientIp(new Headers())).toBe("unknown");
    });
});
