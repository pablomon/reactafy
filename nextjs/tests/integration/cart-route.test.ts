import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    createCookieStore,
    fakeJwt,
    jsonResponse,
    mockFetch,
    type FakeCookieStore,
} from "./helpers";

const state = vi.hoisted(() => ({ cookies: null as unknown as FakeCookieStore }));

vi.mock("next/headers", () => ({ cookies: async () => state.cookies }));

import { DELETE, GET, POST, PUT } from "@/app/api/cart/route";

const CART_URL = "https://wp.test/wp-json/wc/store/v1/cart";

// Carrito tal como lo devuelve la Store API de Woo
const money = { currency_code: "MXN", currency_minor_unit: 2 };
const wooCart = {
    items_count: 2,
    items: [
        {
            key: "linea1",
            id: 685,
            quantity: 2,
            name: "Acqua Panna",
            images: [],
            variation: [],
            prices: { ...money, price: "100000" },
            totals: { ...money, line_subtotal: "200000", line_total: "200000", line_total_tax: "32000" },
            campo_que_no_usamos: "x",
        },
    ],
    totals: { ...money, total_items: "200000", total_price: "232000", total_tax: "32000" },
    coupons: [],
};

function wooResponse(cartToken?: string) {
    return jsonResponse(wooCart, cartToken ? { headers: { "Cart-Token": cartToken } } : {});
}

function body(data: unknown, method = "POST") {
    return new Request("https://shop.test/api/cart/", {
        method,
        body: JSON.stringify(data),
    });
}

function headersOf(init?: RequestInit) {
    return (init?.headers ?? {}) as Record<string, string>;
}

beforeEach(() => {
    state.cookies = createCookieStore();
    vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/cart", () => {
    it("invitado sin carrito: vacío, sin llamar a Woo", async () => {
        const fetchMock = mockFetch(() => wooResponse());

        const response = await GET();

        expect(await response.json()).toEqual({ items: [], items_count: 0, crossSells: [], totals: null });
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("usuario: manda su token y devuelve el carrito normalizado (importes como Money)", async () => {
        const token = fakeJwt(42);
        state.cookies = createCookieStore({ authToken: token });
        const fetchMock = mockFetch(() => wooResponse());

        const response = await GET();
        const cart = await response.json();

        expect(headersOf(fetchMock.mock.calls[0][1]).Authorization).toBe(`Bearer ${token}`);
        expect(cart.items[0]).not.toHaveProperty("campo_que_no_usamos");
        expect(cart).not.toHaveProperty("coupons");
        expect(cart.items[0].prices.price).toEqual({ amount: "100000", currency: "MXN", minorUnit: 2 });
        expect(cart.totals.total_price).toEqual({ amount: "232000", currency: "MXN", minorUnit: 2 });
        expect(cart.items[0].totals.line_total_tax).toEqual({ amount: "32000", currency: "MXN", minorUnit: 2 });
    });

    it("datos del plugin (extensions.aguafy): solo pasan los que encajan", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        const product = { id: 900, title: "Perrier", extra: "x" };
        mockFetch(() =>
            jsonResponse({
                ...wooCart,
                items: [
                    {
                        ...wooCart.items[0],
                        extensions: {
                            aguafy: {
                                isGift: false,
                                promo: { buy: 4, get: 1, html: "<b>x</b>" },
                                unitNoun: { one: "botella", many: "botellas" },
                            },
                        },
                    },
                    {
                        ...wooCart.items[0],
                        key: "regalo",
                        extensions: { aguafy: { isGift: true, promo: null } },
                    },
                    {
                        ...wooCart.items[0],
                        key: "rara",
                        extensions: {
                            aguafy: { isGift: "sí", promo: { buy: -1, get: "1" }, unitNoun: { one: "x".repeat(40), many: "y" } },
                        },
                    },
                ],
                extensions: { aguafy: { crossSells: [product, { id: "1" }, "basura"] } },
            })
        );

        const cart = await (await GET()).json();

        // La promo pasa con solo buy y get (el resto se queda fuera)
        expect(cart.items[0].promo).toEqual({ buy: 4, get: 1 });
        expect(cart.items[0].isGift).toBe(false);
        expect(cart.items[0].unitNoun).toEqual({ one: "botella", many: "botellas" });
        expect(cart.items[1].isGift).toBe(true);
        // Valores con otro tipo: como si no hubiera promo ni regalo
        expect(cart.items[2]).toMatchObject({ isGift: false, promo: null, unitNoun: null });
        // Solo las tarjetas con id y título válidos
        expect(cart.crossSells).toEqual([product]);
    });

    it("sin datos del plugin: sin promo, sin regalo, sin sugerencias", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        mockFetch(() => wooResponse());

        const cart = await (await GET()).json();

        expect(cart.items[0]).toMatchObject({ isGift: false, promo: null, unitNoun: null });
        expect(cart.crossSells).toEqual([]);
    });

    it("un invitado nunca manda cabecera Authorization", async () => {
        state.cookies = createCookieStore({ cartToken: "carrito" });
        const fetchMock = mockFetch(() => wooResponse());

        await GET();

        const headers = headersOf(fetchMock.mock.calls[0][1]);
        expect(headers).not.toHaveProperty("Authorization");
        expect(headers["Cart-Token"]).toBe("carrito");
    });
});

describe("POST /api/cart (añadir)", () => {
    it.each([
        [{ id: 685 }],
        [{ id: 685, quantity: 0 }],
        [{ id: 685, quantity: 1.5 }],
        [{ id: "685", quantity: 1 }],
        [{ id: -1, quantity: 1 }],
    ])("rechaza datos inválidos %j sin llamar a Woo", async (data) => {
        const fetchMock = mockFetch(() => wooResponse());

        const response = await POST(body(data));

        expect(response.status).toBe(400);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("invitado nuevo: pide un Cart-Token, lo guarda 48 h y añade con él", async () => {
        const fetchMock = mockFetch((url) =>
            url === CART_URL ? wooResponse("token-nuevo") : wooResponse("token-nuevo")
        );

        const response = await POST(body({ id: 685, quantity: 2 }));

        expect(response.status).toBe(200);

        const [firstUrl] = fetchMock.mock.calls[0];
        const [addUrl, addInit] = fetchMock.mock.calls[1];
        expect(firstUrl).toBe(CART_URL);
        expect(addUrl).toBe(`${CART_URL}/add-item`);
        expect(addInit?.method).toBe("POST");
        expect(headersOf(addInit)["Cart-Token"]).toBe("token-nuevo");
        expect(JSON.parse(String(addInit?.body))).toEqual({ id: 685, quantity: 2 });

        expect(state.cookies.values.get("cartToken")).toBe("token-nuevo");
        expect(state.cookies.options.get("cartToken")).toMatchObject({
            httpOnly: true,
            // Secure solo en producción (ver sessionCookieOptions)
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 48,
        });
    });

    it("error de Woo (sin stock…): devuelve solo su código, no un carrito", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        mockFetch(() =>
            jsonResponse(
                { code: "woocommerce_rest_product_out_of_stock", message: "Sin stock", data: { status: 400 } },
                { status: 400 }
            )
        );

        const response = await POST(body({ id: 685, quantity: 1 }));

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            // Seguridad: el `message` de Woo se queda en el log del servidor
            code: "woocommerce_rest_product_out_of_stock",
        });
    });

    it("Woo caído: 502", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        mockFetch(() => {
            throw new TypeError("fetch failed");
        });

        expect((await POST(body({ id: 685, quantity: 1 }))).status).toBe(502);
    });

    it("Woo responde HTML: 502", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        mockFetch(() => new Response("<html>error</html>"));

        expect((await POST(body({ id: 685, quantity: 1 }))).status).toBe(502);
    });
});

describe("PUT y DELETE /api/cart", () => {
    it("actualiza la cantidad de una línea", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        const fetchMock = mockFetch(() => wooResponse());

        const response = await PUT(body({ key: "linea1", quantity: 5 }, "PUT"));

        expect(response.status).toBe(200);
        expect(fetchMock.mock.calls[0][0]).toBe(`${CART_URL}/update-item`);
        expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ key: "linea1", quantity: 5 });
    });

    it("quita una línea", async () => {
        state.cookies = createCookieStore({ cartToken: "c" });
        const fetchMock = mockFetch(() => wooResponse());

        const response = await DELETE(body({ key: "linea1" }, "DELETE"));

        expect(response.status).toBe(200);
        expect(fetchMock.mock.calls[0][0]).toBe(`${CART_URL}/remove-item`);
    });

    it.each([
        [PUT, { key: "", quantity: 1 }, "PUT"],
        [PUT, { key: "linea1", quantity: 0 }, "PUT"],
        [DELETE, {}, "DELETE"],
    ] as const)("rechaza datos inválidos (%#)", async (handler, data, method) => {
        const fetchMock = mockFetch(() => wooResponse());

        expect((await handler(body(data, method))).status).toBe(400);
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
