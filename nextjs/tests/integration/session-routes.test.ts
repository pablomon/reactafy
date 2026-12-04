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

import { GET as me } from "@/app/api/auth/me/route";
import { POST as logout } from "@/app/api/auth/logout/route";

beforeEach(() => {
    state.cookies = createCookieStore();
    vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/auth/me", () => {
    it("sin cookie: 401 al momento, sin preguntar a WordPress", async () => {
        const fetchMock = mockFetch(() => jsonResponse({}));

        const response = await me();

        expect(response.status).toBe(401);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("con sesión: devuelve el usuario y nada lo cachea", async () => {
        const token = fakeJwt(42);
        state.cookies = createCookieStore({ authToken: token });
        const fetchMock = mockFetch(() =>
            jsonResponse({ id: 42, email: "cliente@example.com", name: "Cliente" })
        );

        const response = await me();

        expect(response.status).toBe(200);
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");
        expect(await response.json()).toEqual({ id: 42, email: "cliente@example.com", name: "Cliente" });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe("https://wp.test/wp-json/reactafy/v1/me");
        expect((init?.headers as Record<string, string>).Authorization).toBe(`Bearer ${token}`);
        expect(init?.cache).toBe("no-store");
    });

    it("WordPress devuelve OTRO usuario (caché equivocada): no enseña nada y cierra la sesión", async () => {
        state.cookies = createCookieStore({ authToken: fakeJwt(42), cartToken: "c" });
        mockFetch(() => jsonResponse({ id: 99, email: "otra@persona.com", name: "Otra" }));

        const response = await me();
        const body = JSON.stringify(await response.json());

        expect(response.status).toBe(401);
        expect(body).not.toContain("otra@persona.com");
        expect(state.cookies.values.has("authToken")).toBe(false);
        expect(state.cookies.values.has("cartToken")).toBe(false);
    });

    it("token ilegible: tampoco se fía de la respuesta", async () => {
        state.cookies = createCookieStore({ authToken: "no-es-un-jwt" });
        mockFetch(() => jsonResponse({ id: 42 }));

        const response = await me();

        expect(response.status).toBe(401);
        expect(state.cookies.values.has("authToken")).toBe(false);
    });

    it("token caducado: propaga el error de WordPress", async () => {
        state.cookies = createCookieStore({ authToken: fakeJwt(42) });
        mockFetch(() => jsonResponse({ code: "jwt_auth_invalid_token" }, { status: 403 }));

        const response = await me();

        expect(response.status).toBe(403);
    });
});

describe("POST /api/auth/logout", () => {
    it("borra la sesión y el carrito", async () => {
        state.cookies = createCookieStore({ authToken: fakeJwt(42), cartToken: "c" });

        const response = await logout();

        expect(response.status).toBe(200);
        expect(state.cookies.values.has("authToken")).toBe(false);
        expect(state.cookies.values.has("cartToken")).toBe(false);
    });
});
