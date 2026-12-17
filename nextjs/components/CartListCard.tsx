"use client";

// Cliente: necesita el carrito (CartContext), que vive en el navegador.

import ListCard from "@/components/ui/card/ListCard";
import type { CardImageLoading } from "@/components/ui/card/types";
import { useCartLine } from "@/hooks/useCartLine";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import { toCardData } from "@/utils/productCardData";

type Props = {
    product: Product;
    // undefined mientras llegan los precios o si fallaron
    price?: ProductPrice;
    imageLoading?: CardImageLoading;
};

// Tarjeta lista (a lo ancho) unida al carrito. Igual que CartMiniCard,
// pero con la tarjeta de los listados: la usan el buscador y /buscar.
export default function CartListCard({ product, price, imageLoading = "lazy" }: Props) {
    const { quantity, changeQuantity } = useCartLine(product, price);
    const card = toCardData(product, price, quantity);

    return (
        <ListCard
            {...card}
            quantity={quantity}
            onQuantityChange={changeQuantity}
            imageLoading={imageLoading}
        />
    );
}
