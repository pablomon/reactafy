"use client";

import { useContext } from "react";

import { CartContext } from "@/app/context/CartContext";
import CartCrossSells from "@/components/cart/CartCrossSells";
import CartLines from "@/components/cart/CartLines";
import EmptyCart from "@/components/cart/EmptyCart";
import RepeatNotice from "@/components/cart/RepeatNotice";
import CartSummary from "@/components/cart/CartSummary";
import styles from "@/components/cart/Cart.module.css";

// Respaldo del panel del carrito para enlaces directos a /carrito.
export default function CartPage() {
    const { cart } = useContext(CartContext);

    // Vacío de verdad: ya cargado y sin productos (null = aún cargando)
    const isEmpty = cart !== null && cart.items.length === 0;

    return (
        <main className={styles.page}>
            <h1
                id="cart-page-title"
                className={styles.pageTitle}
                // Recibe el foco si se quita el último producto
                tabIndex={-1}
            >
                Carrito
            </h1>

            <div className={styles.pageLayout}>
                {/* Columna principal (en escritorio, el resumen va al lado).
                    min-width: 0 en el CSS para que los carruseles no la
                    ensanchen. */}
                <div className={styles.pageMain}>
                    <RepeatNotice />
                    {/* CartLines se queda montado aunque no haya productos:
                        al quitar el último, es quien lleva el foco al título
                        y anuncia "quitado del carrito" al lector de pantalla. */}
                    <CartLines titleId="cart-page-title" />
                    <CartCrossSells />
                    {isEmpty && <EmptyCart visible />}
                </div>
                <CartSummary />
            </div>
        </main>
    );
}
