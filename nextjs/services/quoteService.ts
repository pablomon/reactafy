import { cookies } from "next/headers";

import { siteConfig } from "@/config/site";
import type { Cart } from "@/types/cart";
import type { Quote, QuoteDraft, QuotesPage } from "@/types/quote";
import { normalizeCart, type WooCart } from "@/utils/normalizeWooCart";
import { AUTH_COOKIE, CART_COOKIE } from "@/utils/security/cookieNames";

// Portal de cotizaciones, lado servidor: leer el carrito del empleado,
// guardar la cotización en WordPress (quotes.php de aguafy-core) y
// leerla después. SOLO SERVIDOR (cookies() y el secreto).
//
// Todas las peticiones a WordPress llevan DOS credenciales:
//   - el token del empleado (Bearer): quién es → WordPress comprueba el
//     rol cotizador y que la cotización sea suya;
//   - X-Reactafy-Secret: que quien llama es nuestro servidor de Next.
// Con solo el token robado no se puede crear ni leer cotizaciones desde
// fuera; con solo el secreto, tampoco (no hay usuario).

const WORDPRESS_URL = siteConfig.WORDPRESS_URL;
const QUOTES_URL = `${WORDPRESS_URL}/wp-json/reactafy/v1/quotes`;
const CART_URL = `${WORDPRESS_URL}/wp-json/wc/store/v1/cart`;

type Session = { token: string; cartToken?: string };

export type QuoteResult<T> =
    | { ok: true; data: T }
    | { ok: false; reason: "unauthorized" | "not-found" | "invalid" | "failed" };

async function getSession(): Promise<Session | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE)?.value;

    if (!token) {
        return null;
    }

    return { token, cartToken: cookieStore.get(CART_COOKIE)?.value };
}

function wordpressHeaders(session: Session, hasBody = false): HeadersInit {
    const headers: Record<string, string> = {
        Authorization: `Bearer ${session.token}`,
        "X-Reactafy-Secret": siteConfig.WORDPRESS_SECRET ?? "",
    };

    if (hasBody) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

// Mismas cabeceras que app/api/cart/route.ts: el carrito de este
// empleado (Bearer) y esta sesión de carrito (Cart-Token).
function cartHeaders(session: Session): HeadersInit {
    const headers: Record<string, string> = {
        Authorization: `Bearer ${session.token}`,
    };

    if (session.cartToken) {
        headers["Cart-Token"] = session.cartToken;
    }

    return headers;
}

function failure(status: number): QuoteResult<never> {
    if (status === 401 || status === 403) {
        return { ok: false, reason: "unauthorized" };
    }

    if (status === 404) {
        return { ok: false, reason: "not-found" };
    }

    if (status === 400) {
        return { ok: false, reason: "invalid" };
    }

    return { ok: false, reason: "failed" };
}

// ---------- Carrito ----------

// El carrito del empleado tal como lo calcula Woo ahora mismo, con los
// precios de SU rol (ADP). null si no se pudo leer.
export async function readStaffCart(): Promise<Cart | null> {
    const session = await getSession();

    if (!session) {
        return null;
    }

    const response = await fetch(CART_URL, {
        headers: cartHeaders(session),
        cache: "no-store",
    });

    if (!response.ok) {
        console.error(`quotes: carrito ${response.status}`);
        return null;
    }

    const data = (await response.json().catch(() => null)) as WooCart | null;

    return data ? normalizeCart(data) : null;
}

// Vacía el carrito tras generar la cotización: el siguiente cliente
// empieza de cero. Si falla no es grave (la cotización ya está guardada):
// se registra y el empleado puede vaciarlo a mano.
export async function emptyStaffCart(): Promise<void> {
    const session = await getSession();

    if (!session?.cartToken) {
        return;
    }

    const response = await fetch(`${CART_URL}/items`, {
        method: "DELETE",
        headers: cartHeaders(session),
        cache: "no-store",
    });

    if (!response.ok) {
        console.error(`quotes: no se pudo vaciar el carrito (${response.status})`);
    }
}

// ---------- Cotizaciones ----------

export async function createQuote(draft: QuoteDraft): Promise<QuoteResult<Quote>> {
    const session = await getSession();

    if (!session) {
        return { ok: false, reason: "unauthorized" };
    }

    const response = await fetch(QUOTES_URL, {
        method: "POST",
        headers: wordpressHeaders(session, true),
        body: JSON.stringify(draft),
        cache: "no-store",
    });

    if (!response.ok) {
        // El detalle (qué campo falla) va al log, no al navegador
        console.error(`quotes: crear ${response.status}`, await response.text().catch(() => ""));
        return failure(response.status);
    }

    return { ok: true, data: (await response.json()) as Quote };
}

// Nunca se cachean: son datos de un empleado y de un cliente concretos
export async function getQuote(id: number): Promise<QuoteResult<Quote>> {
    const session = await getSession();

    if (!session) {
        return { ok: false, reason: "unauthorized" };
    }

    const response = await fetch(`${QUOTES_URL}/${id}`, {
        headers: wordpressHeaders(session),
        cache: "no-store",
    });

    if (!response.ok) {
        return failure(response.status);
    }

    return { ok: true, data: (await response.json()) as Quote };
}

export async function listQuotes(page: number): Promise<QuoteResult<QuotesPage>> {
    const session = await getSession();

    if (!session) {
        return { ok: false, reason: "unauthorized" };
    }

    const response = await fetch(`${QUOTES_URL}?page=${page}`, {
        headers: wordpressHeaders(session),
        cache: "no-store",
    });

    if (!response.ok) {
        return failure(response.status);
    }

    return { ok: true, data: (await response.json()) as QuotesPage };
}
