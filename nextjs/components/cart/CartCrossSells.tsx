"use client";

import { useContext } from "react";

import { CartContext } from "@/app/context/CartContext";
import CartMiniCard from "@/components/home/CartMiniCard";
import ProductRail from "@/components/home/ProductRail";
import { useClientPrices } from "@/hooks/useClientPrices";
import styles from "./Cart.module.css";

// "Suelen pedirse juntos" en el carrito (especificación, después de las
// líneas). Los productos llegan con el carrito: el plugin los calcula
// con los cross-sells de Woo de lo que hay dentro (extensions.aguafy).
// Los precios se piden aparte, porque dependen del rol del usuario.
export default function CartCrossSells() {
    const { cart } = useContext(CartContext);

    const products = cart?.crossSells ?? [];
    const prices = useClientPrices(products.map((product) => product.id));

    if (products.length === 0) {
        return null;
    }

    return (
        <div className={styles.crossSells}>
            <ProductRail title="Suelen pedirse juntos">
                {products.map((product) => (
                    <li key={product.id}>
                        <CartMiniCard product={product} price={prices[product.id]} />
                    </li>
                ))}
            </ProductRail>
        </div>
    );
}
