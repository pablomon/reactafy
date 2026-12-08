import { Money } from "./money";
import type { Product, UnitNoun } from "./product";

// Regla de regalo de ADP de un producto: "Paga 4, llévate 5" es
// { buy: 4, get: 1 }. Viene del plugin (extensions.aguafy de la Store API).
export type CartPromo = {
    buy: number;
    get: number;
};

export type CartLine = {
    key: string;
    id: number;
    quantity: number;
    name: string;
    images: {
        id: number;
        src: string;
        thumbnail: string;
        alt: string;
    }[];
    variation: {
        raw_attribute: string;
        attribute: string;
        value: string;
    }[];
    prices: {
        price: Money;
    };
    totals: {
        line_subtotal: Money;
        line_total: Money;
        // Tasas de la línea. line_total va sin ellas: el total que se
        // enseña es line_total + line_total_tax.
        line_total_tax: Money;
    };
    // La unidad que regala ADP: precio 0 y sin Stepper
    isGift: boolean;
    // Promoción de regalo del producto; null si no tiene
    promo: CartPromo | null;
    // "botella"/"botellas" del envase (ACF, vía el plugin); null si no
    // la tiene y entonces se usa la lista de reserva de productFormat
    unitNoun: UnitNoun | null;
};

export type Cart = {
    items: CartLine[];
    items_count: number;
    // "Suelen pedirse juntos" (cross-sells de Woo de lo que hay en el
    // carrito), como las tarjetas de la tienda
    crossSells: Product[];
    // null cuando no existe sesión de carrito en WooCommerce (invitado
    // sin cartToken): no se le pregunta a Woo, así que no hay importes
    // ni moneda que mostrar.
    totals: {
        total_items: Money;
        total_price: Money;
        total_tax: Money;
    } | null;
};