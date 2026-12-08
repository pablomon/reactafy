import { NextResponse } from "next/server";

import { getMyOrder, getMyOrders, getMyUsuals } from "@/services/accountService";
import { getProductPrices } from "@/services/pricingService";
import { getProducts } from "@/services/productService";
import { getStore } from "@/services/storeService";
import type { CartSuggestions } from "@/types/cartSuggestions";
import { formatShortDate } from "@/utils/formatDate";

// Cuántas tarjetas lleva cada carrusel (como en la home)
const RAIL_SIZE = 10;

// Carruseles del carrito vacío. El panel del carrito está en el layout:
// si estos datos se cargaran en el servidor al pintar la página, se
// pedirían en TODAS las páginas aunque nadie abra el carrito. Por eso el
// navegador los pide aquí solo cuando enseña el carrito vacío.
//
// Cada parte va en su propio try/catch: si falla una (por ejemplo, los
// habituales), el resto sale igual. El carrito vacío nunca da error.
//
// Seguridad: los habituales y el último pedido salen de la cookie de
// sesión, leída en el servidor (accountService). Sin sesión, esas
// funciones devuelven "unauthorized" sin llamar a WordPress. Nadie puede
// pedir aquí los datos de otro cliente: no hay ningún id en la URL.
export async function GET() {
    const [popular, usuals, lastOrder] = await Promise.all([
        loadPopular(),
        loadUsuals(),
        loadLastOrder(),
    ]);
    // ↑ Promise.all lanza las tres a la vez y espera a todas, como
    // Task.WhenAll en C#.

    const ids = [
        ...popular.map((product) => product.id),
        ...usuals.map((usual) => usual.product.id),
    ];

    let prices: CartSuggestions["prices"] = {};

    try {
        prices = await getProductPrices([...new Set(ids)]);
    } catch (error) {
        // Sin precios, las tarjetas salen igual (sin bloque de precio)
        console.error("Carrito vacío: no se pudieron cargar los precios", error);
    }

    const body: CartSuggestions = { popular, usuals, lastOrder, prices };

    return NextResponse.json(body, {
        // Depende de la sesión: que ninguna caché intermedia la guarde
        // y se la sirva a otro cliente
        headers: { "Cache-Control": "private, no-store" },
    });
}

async function loadPopular(): Promise<CartSuggestions["popular"]> {
    try {
        const response = await getProducts({ orderby: "popularity", perPage: RAIL_SIZE });
        return response.products;
    } catch (error) {
        console.error("Carrito vacío: no se pudieron cargar los más pedidos", error);
        return [];
    }
}

async function loadUsuals(): Promise<CartSuggestions["usuals"]> {
    try {
        const result = await getMyUsuals();
        return result.ok ? result.data : [];
    } catch (error) {
        console.error("Carrito vacío: no se pudieron cargar los habituales", error);
        return [];
    }
}

// Igual que en la home (CustomerGreeting): el pedido más reciente, y de
// él solo lo que necesita el botón "Repetir pedido". No mandamos al
// navegador el pedido entero (direcciones, importes…).
async function loadLastOrder(): Promise<CartSuggestions["lastOrder"]> {
    try {
        const list = await getMyOrders(1, 1);

        if (!list.ok || list.data.orders.length === 0) {
            return null;
        }

        const detail = await getMyOrder(list.data.orders[0].id);

        if (!detail.ok) {
            return null;
        }

        const store = await getStore();
        const order = detail.data;

        return {
            date: formatShortDate(order.date, store.timezone),
            lines: order.items.map((item) => ({
                id: item.id,
                quantity: item.quantity,
                name: item.name,
                image: item.image,
            })),
        };
    } catch (error) {
        console.error("Carrito vacío: no se pudo leer el último pedido", error);
        return null;
    }
}
