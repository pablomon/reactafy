import type { RepeatLine } from "@/components/home/RepeatOrderButton";
import type { UsualProduct } from "@/types/account";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";

// Lo que enseña el carrito vacío (especificación, estado 5b).
// Lo devuelve GET /api/cart/suggestions.
export type CartSuggestions = {
    // "Lo más pedido": los más vendidos de toda la tienda
    popular: Product[];
    // "Tus habituales"; [] sin sesión o sin pedidos
    usuals: UsualProduct[];
    // Último pedido para "Repetir tu último pedido"; null sin sesión o
    // sin pedidos
    lastOrder: {
        date: string;        // ya formateada: "12 nov"
        lines: RepeatLine[];
    } | null;
    // Precios de todos los productos de arriba, por id
    prices: Record<number, ProductPrice>;
};
