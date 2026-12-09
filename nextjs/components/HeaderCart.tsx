"use client";

import { useContext, useState } from "react";

import CartIcon from "./ui/CartIcon";
import styles from "./Header.module.css";
import { CartContext } from "@/app/context/CartContext";

// Carrito de la cabecera: icono con el número de cajas, grande para que
// se note al añadir (sin importe: decisión de Pablo). Al tocarlo se abre
// el carrito (decisión de Pablo: más fluido que una página).
export default function HeaderCart() {
    const { cart, openCart } = useContext(CartContext);

    // Se suma a partir de las líneas (y no de items_count) para que
    // el contador siga los cambios optimistas del carrito al momento.
    const count =
        cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

    // Zoom del globo cuando SUBE el número (se añade algo). Patrón
    // "estado derivado": comparamos con el valor anterior durante el
    // render, sin useEffect. null = el carrito aún no había cargado: la
    // primera carga (0 → 3) no es "añadir", así que no anima.
    const current = cart ? count : null;
    const [previous, setPrevious] = useState(current);
    const [bumps, setBumps] = useState(0);

    if (current !== previous) {
        if (previous !== null && current !== null && current > previous) {
            setBumps(bumps + 1);
        }
        setPrevious(current);
    }

    const label = `Abrir el carrito (${count} cajas)`;

    return (
        <button
            type="button"
            className={styles.cart}
            aria-label={label}
            aria-haspopup="dialog"
            onClick={openCart}
        >
            <span className={styles.cartIcon}>
                <CartIcon />

                {/* Sin cajas no hay globo. key={bumps}: cada "añadir" crea un
                    <span> nuevo, y un elemento nuevo vuelve a reproducir su
                    animación CSS */}
                {count > 0 && (
                    <span
                        key={bumps}
                        className={bumps > 0 ? `${styles.badge} ${styles.badgeBump}` : styles.badge}
                    >
                        {count}
                    </span>
                )}
            </span>
        </button>
    );
}
