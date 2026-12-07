"use client";

import { Suspense, use } from "react";

import Button from "@/components/ui/Button";
import { CardPurchase } from "@/components/ui/card/CardParts";
import { useSafePrices } from "@/components/PricedCartCard";
import { useCartLine } from "@/hooks/useCartLine";
import type { ProductPrice } from "@/types/productPrice";

type AddToCartFormProps = {
    productId: number;
    title: string;
    image: string;
    outOfStock: boolean;
    // Para la línea provisional del carrito (añadido optimista)
    pricesPromise: Promise<Record<number, ProductPrice>>;
};

type BuyControlProps = {
    productId: number;
    title: string;
    image: string;
    price?: ProductPrice;
};

// Añadir desde la ficha: el mismo patrón que las tarjetas. "+ Añadir"
// y, ya en el carrito, el Stepper con la cantidad REAL del carrito
// (antes se elegía una cantidad aparte y no se veía lo que ya tenías).
// Aquí el número se puede escribir, como en el carrito.
// La barra fija de abajo de la especificación llega con el bloque 5.
export default function AddToCartForm({ productId, title, image, outOfStock, pricesPromise }: AddToCartFormProps) {
    const safePrices = useSafePrices(pricesPromise);

    // Agotado: botón desactivado. (La especificación pide "Avisarme
    // cuando vuelva"; llega con el bloque 5.)
    if (outOfStock) {
        return (
            <Button disabled fullWidth>
                Agotado
            </Button>
        );
    }

    const product = { productId, title, image };

    return (
        // Mientras llegan los precios ya se puede añadir; el precio solo
        // hace falta para la línea provisional del carrito.
        <Suspense fallback={<BuyControl {...product} />}>
            {/* ↑ {...product}: "spread", pasa cada campo como una prop */}
            <BuyControlWithPrice {...product} pricesPromise={safePrices} />
        </Suspense>
    );
}

function BuyControlWithPrice(props: Omit<BuyControlProps, "price"> & {
    pricesPromise: Promise<Record<number, ProductPrice>>;
}) {
    // ↑ Omit<T, "price">: el tipo T sin la prop price.
    const prices = use(props.pricesPromise);

    return (
        <BuyControl
            productId={props.productId}
            title={props.title}
            image={props.image}
            price={prices[props.productId]}
        />
    );
}

function BuyControl({ productId, title, image, price }: BuyControlProps) {
    // El mismo hook que las tarjetas: busca la línea en el carrito y
    // sabe añadir (optimista) o cambiar la cantidad.
    const { quantity, changeQuantity } = useCartLine({ id: productId, title, image }, price);

    return (
        <CardPurchase
            quantity={quantity}
            onQuantityChange={changeQuantity}
            addLabel="+ Añadir al carrito"
            addQuantity={1}
            soldOut={false}
            name={title}
            size="large"
            editable
            // Fondo blanco: sin línea el Stepper no se vería como control
            bordered
        />
    );
}
