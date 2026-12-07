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

import { POST as checkout } from "@/app/api/checkout/route";
import { GET as orderAuth } from "@/app/api/auth/order-auth/route";

beforeEach(() => {
    state.cookies = createCookieStore();
    // Las rutas registran los fallos con console.error a propósito
    vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/checkout", () => {
    it("usuario con sesión: pide un código de un solo uso con su token", async () => {
        const token = fakeJwt(42);
        state.cookies = createCookieStore({ authToken: token, cartToken: "c" });
        const fetchMock = mockFetch(() => jsonResponse({ code: "abc123" }));

        const response = await checkout();

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ code: "abc123" });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe("https://wp.test/wp-json/reactafy/v1/checkout-handoff");
        expect(init?.method).toBe("POST");
        expect((init?.headers as Record<string, string>).Authorization).toBe(`Bearer ${token}`);
    });

    it("usuario con sesión: si WordPress rechaza el token, se propaga el error", async () => {
        state.cookies = createCookieStore({ authToken: fakeJwt(42) });
        mockFetch(() => jsonResponse({ code: "jwt_auth_invalid_token" }, { status: 403 }));

        const response = await checkout();

        expect(response.status).toBe(403);
        expect(await response.json()).not.toHaveProperty("code", expect.stringMatching(/^[0-9a-f]+$/));
    });

    it("invitado: va al checkout de WordPress con su sesión de carrito", async () => {
        state.cookies = createCookieStore({ cartToken: "tok en/raro&x" });
        const fetchMock = mockFetch(() => jsonResponse({}));

        const response = await checkout();

        expect(await response.json()).toEqual({
            checkoutUrl: "https://wp.test/finalizar-compra/?session=tok%20en%2Fraro%26x",
        });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("sin sesión ni carrito: 400", async () => {
        mockFetch(() => jsonResponse({}));

        const response = await checkout();

        expect(response.status).toBe(400);
    });
});

describe("GET /api/auth/order-auth (vuelta del pago)", () => {
    const ORDER_AUTH_URL = "https://wp.test/wp-json/reactafy/v1/order-auth";

    function request(query: string) {
        return new Request(`https://shop.test/api/auth/order-auth/?${query}`);
    }

    async function expectErrorPage(response: Response, code: string, status: number) {
        expect(response.status).toBe(status);
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");

        const html = await response.text();
        expect(html).toContain(code);
        // Lo primero que lee quien acaba de pagar
        expect(html).toContain("Tu compra está registrada.");
    }

    it("canje correcto: abre sesión, borra el carrito y lleva al pedido", async () => {
        const token = fakeJwt(42);
        state.cookies = createCookieStore({ cartToken: "carrito-pagado" });
        const fetchMock = mockFetch(() => jsonResponse({ token }));

        const response = await orderAuth(request("code=xyz&order=1234"));

        expect(response.status).toBe(303);
        expect(response.headers.get("Location")).toBe("/pedido/1234/");
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");

        expect(state.cookies.values.get("authToken")).toBe(token);
        expect(state.cookies.options.get("authToken")).toMatchObject({
            httpOnly: true,
            // Secure solo en producción (ver sessionCookieOptions)
            secure: process.env.NODE_ENV === "production",
        });
        expect(state.cookies.values.has("cartToken")).toBe(false);

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe(ORDER_AUTH_URL);
        expect(JSON.parse(String(init?.body))).toEqual({ code: "xyz" });
    });

    it.each([
        ["code=xyz&order=12a", "ORDER_AUTH_BAD_ORDER", 400],
        ["code=xyz&order=<script>alert(1)</script>", "ORDER_AUTH_BAD_ORDER", 400],
        ["order=1234", "ORDER_AUTH_MISSING_CODE", 400],
        ["code=xyz", "ORDER_AUTH_MISSING_CODE", 400],
    ])("parámetros inválidos (%s) → %s sin llamar a WordPress", async (query, code, status) => {
        const fetchMock = mockFetch(() => jsonResponse({}));

        const response = await orderAuth(request(query));

        await expectErrorPage(response, code, status);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("el número de pedido inyectado nunca llega al HTML", async () => {
        mockFetch(() => jsonResponse({}));

        const response = await orderAuth(request("code=x&order=%3Cimg%20src%3Dx%3E"));

        expect(await response.text()).not.toContain("<img");
    });

    it("WordPress caído → ORDER_AUTH_UNREACHABLE (502)", async () => {
        mockFetch(() => {
            throw new TypeError("fetch failed");
        });

        await expectErrorPage(await orderAuth(request("code=x&order=1")), "ORDER_AUTH_UNREACHABLE", 502);
    });

    it("WordPress responde HTML (fatal de PHP) → ORDER_AUTH_BAD_RESPONSE (502)", async () => {
        mockFetch(() => new Response("<html>Fatal error</html>", { status: 500 }));

        await expectErrorPage(await orderAuth(request("code=x&order=1")), "ORDER_AUTH_BAD_RESPONSE", 502);
    });

    it("código rechazado sin sesión → ORDER_AUTH_REJECTED con el estado de WordPress", async () => {
        mockFetch(() => jsonResponse({ code: "invalid_code" }, { status: 403 }));

        const response = await orderAuth(request("code=usado&order=77"));

        await expectErrorPage(response, "ORDER_AUTH_REJECTED", 403);
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("código ya usado pero con sesión (recarga / atrás) → al pedido, no es un error", async () => {
        state.cookies = createCookieStore({ authToken: fakeJwt(42) });
        mockFetch(() => jsonResponse({ code: "invalid_code" }, { status: 403 }));

        const response = await orderAuth(request("code=usado&order=77"));

        expect(response.status).toBe(303);
        expect(response.headers.get("Location")).toBe("/pedido/77/");
    });

    it("WordPress acepta pero no manda token → ORDER_AUTH_NO_TOKEN (500)", async () => {
        mockFetch(() => jsonResponse({ ok: true }));

        await expectErrorPage(await orderAuth(request("code=x&order=1")), "ORDER_AUTH_NO_TOKEN", 500);
        expect(state.cookies.values.has("authToken")).toBe(false);
    });
});
