import { getMyUsuals } from "@/services/accountService";
import { getProductPrices } from "@/services/pricingService";
import type { UsualProduct } from "@/types/account";
import type { ProductPrice } from "@/types/productPrice";
import CartMiniCard from "./CartMiniCard";
import ProductRail from "./ProductRail";

// "Tus habituales" (Figma 22): lo que más pide el cliente, con un botón
// que añade su cantidad habitual de una vez ("+ Añadir 10").
//
// Solo se pinta con sesión: lo usa CustomerGreeting, que ya lo ha
// comprobado. Si algo falla, la home sigue sin el carrusel.
export default async function UsualProducts() {
    let usuals: UsualProduct[] = [];

    try {
        const result = await getMyUsuals();

        if (result.ok) {
            usuals = result.data;
        }
    } catch (error) {
        console.error("Home: no se pudieron cargar los habituales", error);
    }

    // Cliente nuevo, sin pedidos todavía: no hay nada que enseñar
    if (usuals.length === 0) {
        return null;
    }

    let prices: Record<number, ProductPrice> = {};

    try {
        prices = await getProductPrices(usuals.map((usual) => usual.product.id));
    } catch (error) {
        console.error("Home: no se pudieron cargar los precios de los habituales", error);
    }

    return (
        <ProductRail title="Tus habituales" linkLabel="Mis pedidos" href="/zona-de-usuario/pedidos/">
            {usuals.map(({ product, usualQuantity }) => (
                // ↑ Destructuring en el parámetro: saca product y
                // usualQuantity de cada elemento. En C# sería como
                // foreach (var (product, usualQuantity) in usuals).
                <li key={product.id}>
                    <CartMiniCard
                        product={product}
                        price={prices[product.id]}
                        addQuantity={usualQuantity}
                    />
                </li>
            ))}
        </ProductRail>
    );
}
