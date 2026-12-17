import { getGuestProductPrices, getProductPrices } from "@/services/pricingService";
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
    // Slug de la categoría: "bebidas". Sin categoría, lo más pedido de
    // toda la tienda (página 404). El "?" la hace opcional, como un
    // parámetro string? category = null en C#.
    category?: string;
    // true = siempre precio de invitado, sin leer la cookie de sesión.
    // Lo usa la página 404: leer cookies() obliga a Next a pintarla en
    // cada visita, y sin cookies puede generarla una vez al construir.
    // Opcional y false por defecto, como bool guestPrices = false en C#.
    guestPrices?: boolean;
};

// "Bebidas más pedidas", "Alimentos más pedidos", "Lo más pedido"…
//
// Es un Server Component ASÍNCRONO: puede hacer "await" directamente,
// como un método async de C#. La home lo envuelve en <Suspense>, así que
// mientras espera a WordPress se ve el esqueleto y el resto de la página
// no se queda bloqueado (React lo manda después, en streaming).
export default async function PopularProducts({ title, linkLabel, category, guestPrices = false }: Props) {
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
        console.error(`Más pedidos: no se pudieron cargar los productos de ${category ?? "toda la tienda"}`, error);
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
        const ids = products.map((product) => product.id);
        prices = guestPrices
            ? await getGuestProductPrices(ids)
            : await getProductPrices(ids);
    } catch (error) {
        console.error("Más pedidos: no se pudieron cargar los precios", error);
    }

    return (
        <ProductRail title={title} linkLabel={linkLabel} href={category ? `/tienda/${category}/` : "/tienda/"}>
            {products.map((product) => (
                <li key={product.id}>
                    <CartMiniCard product={product} price={prices[product.id]} />
                </li>
            ))}
        </ProductRail>
    );
}
