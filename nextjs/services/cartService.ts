import type { Cart } from "@/types/cart";

// Con barra final: trailingSlash (next.config) redirigiría "/api/cart".
const CART_API_URL = "/api/cart/";

// Error propio del carrito. Como en C# `class CartException : Exception`
// con propiedades extra: quien lo captura puede mirar el `code` de Woo
// (por ejemplo "woocommerce_rest_product_out_of_stock") en vez de
// adivinar a partir del texto.
//
// `readonly` es lo mismo que en C#: se asigna en el constructor y ya
// no cambia.
export class CartError extends Error {
    readonly status: number;
    readonly code: string | null;

    constructor(status: number, code: string | null) {
        super(`Cart request failed (${status}${code ? `, ${code}` : ""})`);
        this.name = "CartError";
        this.status = status;
        this.code = code;
    }
}

// Código propio (no de Woo) para "no hubo respuesta": sin conexión, o
// el servidor no contesta. toSafeCartMessage lo traduce a "Sin conexión".
export const OFFLINE_CODE = "aguafy_offline";

// fetch con el error de red traducido. Sin conexión, fetch no devuelve
// una respuesta con status: lanza un TypeError ("Failed to fetch"). Lo
// convertimos en un CartError con status 0 (el mismo que da el
// navegador cuando no hay respuesta), así CartContext lo trata como
// cualquier otro error y el aviso dice lo que pasa de verdad (bloque 9,
// decisión 7). Como envolver un HttpRequestException en una excepción
// propia en C#.
async function cartFetch(init?: RequestInit): Promise<Response> {
    try {
        return await fetch(CART_API_URL, init);
    } catch (error) {
        if (error instanceof TypeError) {
            throw new CartError(0, OFFLINE_CODE);
        }

        throw error;
    }
}

// Lee el cuerpo de una respuesta de error de /api/cart ({ code }).
// Si no es JSON o no trae code, se queda en null: el error sigue
// llevando el status.
async function toCartError(response: Response): Promise<CartError> {
    const body = await response.json().catch(() => null);

    const code =
        typeof body?.code === "string"
            ? body.code
            : null;

    return new CartError(response.status, code);
}

// Las cuatro operaciones hacen lo mismo con la respuesta: si falla,
// lanzan un CartError; si va bien, devuelven el carrito.
async function readCart(response: Response): Promise<Cart> {
    if (!response.ok) {
        throw await toCartError(response);
    }

    return response.json();
}

function sendJson(
    method: "POST" | "PUT" | "DELETE",
    body: Record<string, unknown>
): Promise<Response> {
    return cartFetch({
        method,
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });
}

export async function getCart(): Promise<Cart> {
    const response = await cartFetch();
    return readCart(response);
}

export async function addItem(
    id: number,
    quantity: number
): Promise<Cart> {
    const response = await sendJson("POST", { id, quantity });
    return readCart(response);
}

export async function updateItem(
    key: string,
    quantity: number
): Promise<Cart> {
    const response = await sendJson("PUT", { key, quantity });
    return readCart(response);
}

export async function removeItem(
    key: string
): Promise<Cart> {
    const response = await sendJson("DELETE", { key });
    return readCart(response);
}
