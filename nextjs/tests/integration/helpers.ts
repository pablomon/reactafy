import { vi } from "vitest";

// Cookies falsas con la misma forma que cookies() de next/headers.
// Guarda las opciones de cada set() para poder comprobarlas.
export type FakeCookieStore = ReturnType<typeof createCookieStore>;

export function createCookieStore(initial: Record<string, string> = {}) {
    const values = new Map(Object.entries(initial));
    const options = new Map<string, Record<string, unknown>>();

    return {
        values,
        options,
        get: vi.fn((name: string) =>
            values.has(name) ? { name, value: values.get(name)! } : undefined
        ),
        has: vi.fn((name: string) => values.has(name)),
        // Como el navegador: maxAge 0 borra la cookie (así borra
        // deleteSessionCookie). Las opciones se guardan igualmente para
        // poder comprobar que el borrado lleva Secure.
        set: vi.fn((name: string, value: string, opts: Record<string, unknown> = {}) => {
            if (opts.maxAge === 0) {
                values.delete(name);
            } else {
                values.set(name, value);
            }
            options.set(name, opts);
        }),
        delete: vi.fn((name: string) => {
            values.delete(name);
        }),
    };
}

// JWT sin firma válida (aquí nadie la comprueba: lo hace WordPress).
// Solo importa el payload: id de usuario y caducidad.
export function fakeJwt(userId: number, expiresInSeconds = 60 * 60 * 24 * 7) {
    const encode = (value: object) =>
        Buffer.from(JSON.stringify(value)).toString("base64url");

    const payload = {
        exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
        data: { user: { id: String(userId) } },
    };

    return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.firma`;
}

export function jsonResponse(body: unknown, init: ResponseInit = {}) {
    return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
        ...init,
    });
}

// Sustituye fetch por uno falso. Devuelve el mock para comprobar
// qué se pidió a "WordPress".
export function mockFetch(
    handler: (url: string, init?: RequestInit) => Response | Promise<Response>
) {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
        handler(String(input), init)
    );

    vi.stubGlobal("fetch", fetchMock);

    return fetchMock;
}

export function formData(fields: Record<string, string>) {
    const data = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        data.set(key, value);
    }

    return data;
}
