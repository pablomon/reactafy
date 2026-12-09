"use client";

import { useContext } from "react";

import { CartContext } from "@/app/context/CartContext";
import styles from "./Cart.module.css";

type CartTitleProps = {
    // id al que apunta el aria-labelledby del panel y al que CartLines
    // lleva el foco al quitar el último producto
    id: string;
    // h2 en el panel (la página ya tiene su h1 debajo) y h1 en /carrito
    as: "h1" | "h2";
};

// Título del carrito: icono, "Tu carrito" y globo con el número de
// cajas (maqueta de Pablo, 2026-12-08). El mismo en el panel y en
// /carrito: un solo componente, así no se separan con el tiempo.
export default function CartTitle({ id, as }: CartTitleProps) {
    const { cart } = useContext(CartContext);

    // Cajas en total (suma de cantidades), como el globo de la cabecera:
    // así los dos números coinciden (Pablo, 2026-12-09; antes contaba
    // líneas). Incluye las de regalo de ADP, igual que la cabecera.
    // reduce = Aggregate de LINQ: recorre las líneas acumulando la suma.
    const productCount = cart?.items.reduce((sum, line) => sum + line.quantity, 0) ?? 0;

    // `as` elige la etiqueta: una variable con mayúscula se puede usar
    // como etiqueta JSX (<Heading>), como un tipo genérico en C#.
    const Heading = as;

    return (
        <Heading
            id={id}
            className={styles.drawerTitle}
            // Recibe el foco si se quita el último producto
            tabIndex={-1}
        >
            <svg
                width="28"
                height="28"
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
            Tu carrito
            {productCount > 0 && (
                <span className={styles.drawerCount}>
                    {/* El lector lee "2 cajas"; a la vista, solo el 2 */}
                    <span aria-hidden="true">{productCount}</span>
                    <span className={styles.srOnly}>
                        {productCount === 1 ? "1 caja" : `${productCount} cajas`}
                    </span>
                </span>
            )}
        </Heading>
    );
}
