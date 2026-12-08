"use client";

import { useContext, useRef } from "react";

import { CartContext } from "@/app/context/CartContext";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";

// La línea del carrito de UN producto y cómo cambiar su cantidad.
//
// Lo comparten todas las tarjetas que añaden al carrito (mini tarjeta de
// los carruseles, tarjeta lista del buscador…). Antes vivía dentro de
// CartMiniCard; al necesitarlo también la tarjeta lista, se sacó aquí
// para no copiarlo. Un hook propio es una función que usa otros hooks:
// en C# sería un servicio pequeño que inyectas en cada vista.
//
// Pick<Product, "id" | "title" | "image">: un tipo con solo esos tres
// campos de Product. Así sirve un Product entero (tarjetas) y también
// la ficha, que solo tiene esos datos a mano. TypeScript compara por
// forma ("structural typing"): cualquier objeto con esos campos vale,
// sin implementar ninguna interfaz como haría falta en C#.
export function useCartLine(product: Pick<Product, "id" | "title" | "image">, price?: ProductPrice) {
    const { cart, addItem, setQuantity } = useContext(CartContext);

    // Evita un doble añadido si llegan dos toques antes de que React
    // vuelva a pintar con la línea provisional. Es una ref y no un estado
    // porque no cambia nada de lo que se ve.
    const adding = useRef(false);

    // La línea PAGADA: si hay promo, ADP añade otra línea del mismo
    // producto con el regalo, y esa no es la que el cliente controla
    // (la web de WordPress tuvo justo ese fallo: "+" cogía el regalo).
    const line = cart?.items.find((item) => item.id === product.id && !item.isGift);
    const quantity = line?.quantity ?? 0;

    async function changeQuantity(newQuantity: number) {
        if (line) {
            // Ya está: el contexto actualiza al momento y avisa a Woo con
            // un pequeño retraso (y lo quita si llega a 0)
            setQuantity(line.key, newQuantity);
            return;
        }

        if (adding.current || newQuantity < 1) {
            return;
        }

        adding.current = true;

        try {
            // Optimista: la línea aparece ya (con el precio de 1 caja) y
            // los siguientes toques van por setQuantity, arriba.
            await addItem(product.id, newQuantity, {
                name: product.title,
                image: product.image,
                price: price?.price ?? null,
            });
        } catch (error) {
            console.error("No se pudo añadir al carrito:", error);
        } finally {
            adding.current = false;
        }
    }

    return { quantity, changeQuantity };
}

// Solo la cantidad de un producto en el carrito (0 si no está). Para
// quien necesita leerla sin poder cambiarla: la tabla de precios de la
// ficha ("Añade 13 para bajar a $120").
export function useCartQuantity(productId: number): number {
    const { cart } = useContext(CartContext);
    // La línea pagada, no la del regalo (ver useCartLine)
    const line = cart?.items.find((item) => item.id === productId && !item.isGift);

    return line?.quantity ?? 0;
}
