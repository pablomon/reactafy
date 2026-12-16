import type { Cart } from "@/types/cart";
import type { Money } from "@/types/money";
import { readCartItemExtension, readCrossSells } from "@/utils/security/readCartExtensions";

// Respuesta del carrito de la Store API de Woo → nuestro tipo `Cart`.
// Antes vivía dentro de app/api/cart/route.ts; está aparte para que el
// portal de cotizaciones (app/api/quotes/route.ts) lea el carrito con
// EXACTAMENTE la misma conversión que ve el empleado en pantalla.

type WooMoneyFields = {
    currency_code: string;
    currency_minor_unit: number;
};

// `extensions`: lo que añade el plugin aguafy-core a la Store API
// (includes/backend/API/cart-extension.php). Se tipa como unknown a
// propósito: no nos fiamos de su forma y lo valida readCartExtensions.
export type WooCart = Omit<Cart, "items" | "totals" | "crossSells"> & {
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
export function normalizeCart(data: WooCart): Cart {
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
