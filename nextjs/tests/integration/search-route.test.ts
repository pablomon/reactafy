import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import { createCookieStore, jsonResponse, mockFetch } from "./helpers";

// Sin sesión: getProductPrices pide precios de invitado
vi.mock("next/headers", () => ({ cookies: async () => createCookieStore() }));

import { GET } from "@/app/api/search/route";

const results = {
    query: "perrier",
    brands: [],
    categories: [],
    products: [{ id: 780 }],
    pagination: { page: 1, perPage: 4, total: 1, totalPages: 1 },
};

const prices = { 780: { price: 540 } };

// "WordPress" falso: responde a la búsqueda y a los precios
function wordpress(url: string) {
    return url.includes("/products/pricing") ? jsonResponse(prices) : jsonResponse(results);
}

// Cada test usa una IP distinta: el contador del rate limit vive en el
// módulo y se comparte entre tests.
function request(query: string, ip: string) {
    return new NextRequest(`https://shop.test/api/search?${query}`, {
        headers: { "x-forwarded-for": ip },
    });
}

describe("GET /api/search", () => {
    it("normaliza la consulta, pide 4 productos y devuelve sus precios en la misma respuesta", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        const fetchMock = mockFetch(wordpress);

        const response = await GET(request("q=%20Perrier%20", "10.0.0.1"));

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ ...results, prices });
        expect(response.headers.get("Server-Timing")).toMatch(/^search;dur=\d+, prices;dur=\d+$/);
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");

        // Precios de invitado para el producto encontrado
        const pricingUrl = new URL(fetchMock.mock.calls[1][0] as string);
        expect(pricingUrl.searchParams.get("guest")).toBe("1");
        expect(pricingUrl.searchParams.get("ids")).toBe("780");

        const url = new URL(fetchMock.mock.calls[0][0] as string);
        expect(url.pathname).toBe("/wp-json/reactafy/v1/search");
        expect(url.searchParams.get("q")).toBe("perrier");
        expect(url.searchParams.get("perPage")).toBe("4");
    });

    it.each(["", "q=", "q=a", "q=perrier&q=evian", `q=${"a".repeat(65)}`])(
        "consulta no válida (%s) → 400 sin llamar a WordPress",
        async (query) => {
            const fetchMock = mockFetch(wordpress);

            const response = await GET(request(query, "10.0.0.2"));

            expect(response.status).toBe(400);
            expect(fetchMock).not.toHaveBeenCalled();
        }
    );

    it("a partir de 30 por minuto responde 429 con Retry-After", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        mockFetch(wordpress);

        for (let i = 0; i < 30; i++) {
            expect((await GET(request("q=agua", "10.0.0.3"))).status).toBe(200);
        }

        const blocked = await GET(request("q=agua", "10.0.0.3"));
        expect(blocked.status).toBe(429);
        expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThan(0);
    });

    it("si WordPress falla, 502 sin detalles", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        mockFetch(() => jsonResponse({ code: "db_error", message: "tabla wp_x" }, { status: 500 }));

        const response = await GET(request("q=agua", "10.0.0.4"));

        expect(response.status).toBe(502);
        expect(await response.json()).toEqual({ error: "search_failed" });
    });

    it("si fallan los precios, devuelve los resultados sin precio", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
        mockFetch((url) => (url.includes("/products/pricing") ? jsonResponse({}, { status: 500 }) : jsonResponse(results)));

        const response = await GET(request("q=agua", "10.0.0.5"));

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ ...results, prices: {} });
    });
});
