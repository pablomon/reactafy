import { cookies } from "next/headers";

import type { Cart } from "@/types/cart";
import type { Money } from "@/types/money";
import { siteConfig } from "@/config/site";
import { readCartItemExtension, readCrossSells } from "@/utils/security/readCartExtensions";
import { sessionCookieOptions } from "@/utils/security/sessionCookieOptions";
import { AUTH_COOKIE, CART_COOKIE } from "@/utils/security/cookieNames";

const WORDPRESS_URL = siteConfig.WORDPRESS_URL;

const CART_API_URL =
    `${WORDPRESS_URL}/wp-json/wc/store/v1/cart`;

// La sesión de invitado de WooCommerce caduca a las 48 h
// (filtro wc_session_expiration). Sin maxAge, la cookie moría
// al cerrar el navegador y el invitado perdía el carrito.
const CART_TOKEN_MAX_AGE =
    60 * 60 * 48;

// El carrito es de cada usuario: ninguna caché intermedia
// debe guardar estas respuestas.
const NO_STORE = {
    "Cache-Control": "private, no-store",
};

// Quién hace la petición. Se decide una vez y en un solo
// sitio, así los cuatro métodos no pueden desalinearse.
type Identity =
    | {
        kind: "user";
        authToken: string;
        cartToken?: string;
    }
    | {
        kind: "guest";
        cartToken?: string;
    };

async function getIdentity(): Promise<Identity> {
    const cookieStore = await cookies();

    const authToken =
        cookieStore.get(AUTH_COOKIE)?.value;

    const cartToken =
        cookieStore.get(CART_COOKIE)?.value;

    if (authToken) {
        return {
            kind: "user",
            authToken,
            cartToken,
        };
    }

    return {
        kind: "guest",
        cartToken,
    };
}

function getWooHeaders(
    identity: Identity,
    hasBody: boolean
): HeadersInit {
    const headers: Record<string, string> = {};

    if (hasBody) {
        headers["Content-Type"] =
            "application/json";
    }

    if (identity.kind === "user") {
        headers.Authorization =
            `Bearer ${identity.authToken}`;
    }

    if (identity.cartToken) {
        headers["Cart-Token"] =
            identity.cartToken;
    }

    return headers;
}

async function saveCartToken(
    identity: Identity,
    response: Response
) {

    const newCartToken =
        response.headers.get("Cart-Token");

    if (!newCartToken || newCartToken === identity.cartToken) {
        return;
    }

    const cookieStore = await cookies();

    cookieStore.set(
        CART_COOKIE,
        newCartToken,
        sessionCookieOptions(CART_TOKEN_MAX_AGE)
    );
}

// La Store API exige Cart-Token (o Nonce) para escribir en el carrito.
// Si aún no lo tenemos (invitado nuevo o recién logueado), se lo pedimos
// a Woo con un GET, que siempre lo devuelve.
async function ensureCartToken(identity: Identity): Promise<Identity> {
    if (identity.cartToken) {
        return identity;
    }

    const response = await fetch(CART_API_URL, {
        headers: getWooHeaders(identity, false),
        cache: "no-store",
    });

    await saveCartToken(identity, response);

    const cartToken =
        response.headers.get("Cart-Token") ?? undefined;

    return { ...identity, cartToken };
}

type WooMoneyFields = {
    currency_code: string;
    currency_minor_unit: number;
};

// `extensions`: lo que añade el plugin aguafy-core a la Store API
// (includes/backend/API/cart-extension.php). Se tipa como unknown a
// propósito: no nos fiamos de su forma y lo valida readCartExtensions.
type WooCart = Omit<Cart, "items" | "totals" | "crossSells"> & {
    items: (Omit<Cart["items"][number], "prices" | "totals" | "isGift" | "promo" | "unitNoun"> & {
        prices: WooMoneyFields & { price: string };
        totals: WooMoneyFields & {
            line_subtotal: string;
            line_total: string;
            line_total_tax?: string;
        };
        extensions?: { aguafy?: unknown };
    })[];
    extensions?: { aguafy?: unknown };
    totals: WooMoneyFields & {
        total_items: string;
        total_price: string;
        total_tax: string;
    };
};

function toMoney(
    amount: string,
    source: WooMoneyFields
): Money {
    return {
        amount,
        currency: source.currency_code,
        minorUnit: source.currency_minor_unit,
    };
}

// Devuelve exactamente la forma de `Cart`, no la respuesta de
// Woo con campos cambiados: el cliente depende de este tipo,
// no de lo que WooCommerce decida añadir en la próxima versión.
function normalizeCart(data: WooCart): Cart {
    return {
        items_count: data.items_count,

        items: data.items.map((item) => ({
            key: item.key,
            id: item.id,
            quantity: item.quantity,
            name: item.name,
            images: item.images,
            variation: item.variation,
            prices: {
                price: toMoney(item.prices.price, item.prices),
            },
            totals: {
                line_subtotal: toMoney(item.totals.line_subtotal, item.totals),
                line_total: toMoney(item.totals.line_total, item.totals),
                // "?? 0": por si una versión de Woo no lo manda
                line_total_tax: toMoney(item.totals.line_total_tax ?? "0", item.totals),
            },
            ...readCartItemExtension(item.extensions?.aguafy),
            // ↑ Spread: añade isGift, promo y unitNoun ya validados
        })),

        crossSells: readCrossSells(data.extensions?.aguafy),

        totals: {
            total_items: toMoney(data.totals.total_items, data.totals),
            total_price: toMoney(data.totals.total_price, data.totals),
            total_tax: toMoney(data.totals.total_tax, data.totals),
        },
    };
}

function errorResponse(message: string, status: number) {
    return Response.json(
        { message },
        { status, headers: NO_STORE }
    );
}

// Todo lo que tienen en común los cuatro métodos: identidad,
// petición, token, errores y normalización.
async function callWoo(
    path: string,
    body?: Record<string, unknown>
): Promise<Response> {
    let identity = await getIdentity();

    if (body) {
        try {
            identity = await ensureCartToken(identity);
        } catch {
            return errorResponse("WooCommerce no responde", 502);
        }
    }

    let response: Response;

    try {
        response = await fetch(`${CART_API_URL}${path}`, {
            method: body ? "POST" : "GET",
            headers: getWooHeaders(identity, Boolean(body)),
            body: body ? JSON.stringify(body) : undefined,
            cache: "no-store",
        });
    } catch {
        return errorResponse("WooCommerce no responde", 502);
    }

    await saveCartToken(identity, response);

    const data = await response.json().catch(() => null);

    if (data === null) {
        console.error(
            `Woo ${path}: respuesta no JSON (${response.status})`
        );

        return errorResponse(
            "Respuesta inválida de WooCommerce",
            502
        );
    }

    // Woo responde { code, message } si falla: no tiene forma de carrito.
    // Seguridad: al navegador solo le llega el `code` (un identificador
    // estable). El `message` trae HTML y puede llevar detalles internos:
    // se queda en el log del servidor y el cliente pone su propio texto
    // (utils/security/toSafeCartMessage.ts).
    if (!response.ok) {
        console.error(`Woo ${path}: ${response.status}`, data);

        const code =
            typeof data.code === "string"
                ? data.code
                : null;

        return Response.json(
            { code },
            { status: response.status, headers: NO_STORE }
        );
    }

    return Response.json(normalizeCart(data), {
        headers: NO_STORE,
    });
}

function isPositiveInteger(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0;
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.length > 0;
}

async function readBody(
    request: Request
): Promise<Record<string, unknown> | null> {
    return request.json().catch(() => null);
}

export async function GET() {
    const identity = await getIdentity();

    // Un invitado sin cartToken no tiene carrito en WooCommerce: se
    // responde vacío sin llamar a Woo (ahorra ~700 ms por visita).
    // El carrito se crea en Woo al añadir el primer producto (POST).
    if (identity.kind === "guest" && !identity.cartToken) {
        const emptyCart: Cart = {
            items: [],
            items_count: 0,
            crossSells: [],
            totals: null,
        };

        return Response.json(emptyCart, { headers: NO_STORE });
    }

    return callWoo("");
}

export async function POST(request: Request) {
    const body = await readBody(request);

    if (!isPositiveInteger(body?.id) || !isPositiveInteger(body?.quantity)) {
        return errorResponse("id y quantity deben ser enteros positivos", 400);
    }

    return callWoo("/add-item", {
        id: body.id,
        quantity: body.quantity,
    });
}

export async function PUT(request: Request) {
    const body = await readBody(request);

    if (!isNonEmptyString(body?.key) || !isPositiveInteger(body?.quantity)) {
        return errorResponse("key y quantity son obligatorios", 400);
    }

    return callWoo("/update-item", {
        key: body.key,
        quantity: body.quantity,
    });
}

export async function DELETE(request: Request) {
    const body = await readBody(request);

    if (!isNonEmptyString(body?.key)) {
        return errorResponse("key es obligatorio", 400);
    }

    return callWoo("/remove-item", {
        key: body.key,
    });
}