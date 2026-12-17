"use client";

import PricedCartCard, { useSafePrices } from "@/components/PricedCartCard";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import type { CardImageLoading } from "@/components/ui/card/types";

type ProductBatchProps = {
    products: Product[];
    pricesPromise: Promise<Record<number, ProductPrice>>;
    // Cuántas de las primeras tarjetas piden su imagen ya, sin esperar
    // al scroll. La primera, además, con prioridad alta (es la LCP).
    eagerImages?: number;
};

// La primera tarjeta, prioridad alta; las siguientes hasta eagerImages,
// ya pero sin prioridad; el resto, cuando se acercan al hacer scroll.
function imageLoadingFor(index: number, eagerImages: number): CardImageLoading {
    if (index >= eagerImages) return "lazy";
    if (index === 0) return "high";

    return "eager";
}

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
                    imageLoading={imageLoadingFor(index, eagerImages)}
                />
            ))}
        </>
    );
}
