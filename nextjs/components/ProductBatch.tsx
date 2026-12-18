"use client";

import PricedCartCard, { useSafePrices } from "@/components/PricedCartCard";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import type { CardImageLoading } from "@/components/ui/card/types";

type ProductBatchProps = {
    products: Product[];
    pricesPromise: Promise<Record<number, ProductPrice>>;
    // Cuántas de las primeras tarjetas piden su imagen ya, sin esperar
    // al scroll. Las dos primeras, además, con prioridad alta (la LCP).
    eagerImages?: number;
};

// Cuántas de las primeras tarjetas piden su foto con prioridad alta.
// En móvil se ven dos al cargar, y la LCP es la foto que más área pinta
// (object-fit: contain): según la botella, puede ser la de la 2.ª
// tarjeta y no la de la 1.ª. Con una sola en alta, una pasada de
// Lighthouse en aguafy.mx (2026-12-18) dio la LCP en la 2.ª, con 861 ms
// de espera antes de empezar a bajarla.
const HIGH_PRIORITY_IMAGES = 2;

// Las dos primeras, prioridad alta; las siguientes hasta eagerImages,
// ya pero sin prioridad; el resto, cuando se acercan al hacer scroll.
function imageLoadingFor(index: number, eagerImages: number): CardImageLoading {
    if (index >= eagerImages) return "lazy";
    if (index < HIGH_PRIORITY_IMAGES) return "high";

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
