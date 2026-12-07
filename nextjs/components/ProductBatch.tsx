"use client";

import PricedCartCard, { useSafePrices } from "@/components/PricedCartCard";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";

type ProductBatchProps = {
    products: Product[];
    pricesPromise: Promise<Record<number, ProductPrice>>;
    // Cuántas de las primeras tarjetas cargan su imagen con prioridad.
    eagerImages?: number;
};

// Un lote de la tienda (la carga inicial o un "Cargar más"), con la
// tarjeta lista: la misma que el buscador, con "+ Añadir" y Stepper.
export default function ProductBatch({
    products,
    pricesPromise,
    eagerImages = 0,
}: ProductBatchProps) {
    const safePrices = useSafePrices(pricesPromise);

    return (
        <>
            {products.map((product, index) => (
                <PricedCartCard
                    key={product.id}
                    product={product}
                    pricesPromise={safePrices}
                    variant="list"
                    eagerImage={index < eagerImages}
                />
            ))}
        </>
    );
}
