"use client";

import CartLines from "@/components/cart/CartLines";
import CartSummary from "@/components/cart/CartSummary";
import styles from "@/components/cart/Cart.module.css";

// Respaldo del panel "Cesta" para enlaces directos a /carrito.
export default function CartPage() {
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
                <CartLines titleId="cart-page-title" />
                <CartSummary />
            </div>
        </main>
    );
}
