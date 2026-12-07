import { getProductPrices } from "@/services/pricingService";
import { getProducts } from "@/services/productService";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import CartMiniCard from "./CartMiniCard";
import ProductRail from "./ProductRail";

// Cuántas tarjetas lleva cada carrusel
const RAIL_SIZE = 10;

type Props = {
    title: string;
    linkLabel: string;
    // Slug de la categoría: "bebidas"
    category: string;
};

// "Bebidas más pedidas", "Alimentos más pedidos"…
//
// Es un Server Component ASÍNCRONO: puede hacer "await" directamente,
// como un método async de C#. La home lo envuelve en <Suspense>, así que
// mientras espera a WordPress se ve el esqueleto y el resto de la página
// no se queda bloqueado (React lo manda después, en streaming).
export default async function PopularProducts({ title, linkLabel, category }: Props) {
    let products: Product[];

    try {
        const response = await getProducts({
            category,
            orderby: "popularity",
            perPage: RAIL_SIZE,
        });
        products = response.products;
    } catch (error) {
        // Si WordPress falla, la home sigue sin este carrusel
        console.error(`Home: no se pudieron cargar los productos de ${category}`, error);
        return null;
    }

    if (products.length === 0) {
        return null;
    }

    // Precios con el rol del usuario si hay sesión. Si fallan, las
    // tarjetas salen sin precio antes que romper la página.
    let prices: Record<number, ProductPrice> = {};
    // ↑ Record<number, ProductPrice> es un diccionario id → precio, como
    // Dictionary<int, ProductPrice> en C#.

    try {
        prices = await getProductPrices(products.map((product) => product.id));
    } catch (error) {
        console.error("Home: no se pudieron cargar los precios", error);
    }

    return (
        <ProductRail title={title} linkLabel={linkLabel} href={`/tienda/${category}/`}>
            {products.map((product) => (
                <li key={product.id}>
                    <CartMiniCard product={product} price={prices[product.id]} />
                </li>
            ))}
        </ProductRail>
    );
}
