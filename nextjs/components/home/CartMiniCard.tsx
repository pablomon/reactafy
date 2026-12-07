"use client";

// Cliente: necesita el carrito (CartContext), que vive en el navegador.

import MiniCard from "@/components/ui/card/MiniCard";
import { useCartLine } from "@/hooks/useCartLine";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import { toCardData } from "@/utils/productCardData";

type Props = {
    product: Product;
    // undefined si falló la petición de precios
    price?: ProductPrice;
    // Cajas que añade "+ Añadir". En "Tus habituales" es su cantidad
    // habitual ("+ Añadir 10"); en el resto, 1.
    addQuantity?: number;
};

// Une la MiniCard del bloque 1 (que solo pinta) con el carrito.
//
// Patrón "contenedor + presentación": MiniCard no sabe nada del carrito
// y sirve igual en /muestra con datos inventados. Este componente es el
// que sabe de dónde salen los datos. En C# sería parecido a separar la
// vista (MiniCard) de su ViewModel (esto). La lógica del carrito está en
// useCartLine, compartida con CartListCard.
export default function CartMiniCard({ product, price, addQuantity = 1 }: Props) {
    const { quantity, changeQuantity } = useCartLine(product, price);

    // Se recalcula en cada render: si cambias la cantidad, cambian el
    // precio grande y el aviso del tramo
    const card = toCardData(product, price, quantity);

    return (
        <MiniCard
            {...card}
            quantity={quantity}
            onQuantityChange={changeQuantity}
            addQuantity={addQuantity}
            addLabel={addQuantity > 1 ? `+ Añadir ${addQuantity}` : "+ Añadir"}
        />
    );
}
