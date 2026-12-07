"use client";

import { useContext, useState } from "react";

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
                {/* Icono shopping-cart de Lucide, el que usa Figma */}
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="8" cy="21" r="1" />
                    <circle cx="19" cy="21" r="1" />
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                </svg>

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
