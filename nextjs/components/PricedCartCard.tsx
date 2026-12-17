"use client";

import { Suspense, use, useMemo } from "react";

import { PriceLoadingContext } from "@/components/ui/card/CardParts";
import CartListCard from "@/components/CartListCard";
import CartMiniCard from "@/components/home/CartMiniCard";
import type { CardImageLoading } from "@/components/ui/card/types";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";

type Prices = Record<number, ProductPrice>;

// "mini": carruseles (188 px). "list": listados, a lo ancho.
// Union type: solo admite esos dos textos, como un enum de C#.
type CardVariant = "mini" | "list";

type PricedCartCardProps = {
    product: Product;
    // Los precios llegan aparte, como promesa, para que las tarjetas se
    // vean antes que ellos. Tiene que ser la de useSafePrices (abajo).
    pricesPromise: Promise<Prices>;
    variant: CardVariant;
    imageLoading?: CardImageLoading;
};

// Tarjeta con carrito ("+ Añadir" → Stepper) cuyos precios aún pueden
// estar llegando. La usan la tienda (list) y "Te puede interesar" (mini).
export default function PricedCartCard({ product, pricesPromise, variant, imageLoading = "lazy" }: PricedCartCardProps) {
    // Solo el fallback está cargando. Una respuesta sin precio ya es definitiva.
    const pendingCard = (
        <PriceLoadingContext.Provider value={true}>
            <CartCard product={product} variant={variant} imageLoading={imageLoading} />
        </PriceLoadingContext.Provider>
    );

    return (
        <Suspense fallback={pendingCard}>
            <CardWithPrice
                product={product}
                pricesPromise={pricesPromise}
                variant={variant}
                imageLoading={imageLoading}
            />
        </Suspense>
    );
}

// use(promesa) "espera" a la promesa: si aún no ha llegado, React enseña
// el fallback del <Suspense> y vuelve a pintar esto cuando se resuelve.
// Es parecido a un await de C#, pero sin bloquear el resto de la página.
function CardWithPrice({ product, pricesPromise, variant, imageLoading }: Required<PricedCartCardProps>) {
    // ↑ Required<T>: el mismo tipo con todas las props obligatorias.
    const prices = use(pricesPromise);

    return (
        <CartCard
            product={product}
            price={prices[product.id]}
            variant={variant}
            imageLoading={imageLoading}
        />
    );
}

type CartCardProps = {
    product: Product;
    price?: ProductPrice;
    variant: CardVariant;
    imageLoading: CardImageLoading;
};

function CartCard({ product, price, variant, imageLoading }: CartCardProps) {
    if (variant === "mini") {
        return <CartMiniCard product={product} price={price} />;
    }

    return <CartListCard product={product} price={price} imageLoading={imageLoading} />;
}

// La promesa de precios, pero sin errores: si falla, las tarjetas se ven
// sin precio en lugar de romper la página (use() lanzaría el error).
//
// Ojo: NO vale pricesPromise.catch(...). Cuando la promesa viene del
// servidor (la página de la tienda o la ficha), en el navegador no es
// una Promise normal sino un objeto de React que se le parece: hereda de
// Promise pero su then() no devuelve nada, así que .catch() devolvía
// undefined y use(undefined) rompía la página. Por eso se envuelve en
// una Promise de verdad con new Promise, que solo necesita su then().
//
// useMemo: la misma promesa en cada render. Si se creara una nueva cada
// vez, use() volvería a esperar sin fin.
export function useSafePrices(pricesPromise: Promise<Prices>) {
    return useMemo(
        () => new Promise<Prices>((resolve) => {
            pricesPromise.then(
                (prices) => resolve(prices),
                () => resolve({}) // falló: sin precios
            );
        }),
        [pricesPromise]
    );
}
