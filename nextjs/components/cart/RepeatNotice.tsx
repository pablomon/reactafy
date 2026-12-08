"use client";

import { useContext } from "react";

import { CartContext } from "@/app/context/CartContext";
import styles from "./Cart.module.css";

// Aviso de arriba del carrito tras "Repetir pedido" (especificación,
// pantalla 25): "✓ Hemos añadido 5 de los 6 productos de tu pedido del
// 12 nov. Revisa las cantidades antes de pagar."
//
// El texto lo pone RepeatOrderButton en CartContext; aquí solo se pinta.
// Se borra al cerrar el carrito o con su ✕.
export default function RepeatNotice() {
    const { repeatNotice, dismissRepeatNotice } = useContext(CartContext);

    if (!repeatNotice) {
        return null;
    }

    return (
        // role="status": el lector de pantalla lo lee al aparecer, sin
        // quitarle el foco a lo que estuviera haciendo
        <div className={styles.repeatNotice} role="status">
            <p className={styles.repeatNoticeText}>{repeatNotice}</p>
            <button
                type="button"
                className={styles.repeatNoticeClose}
                onClick={dismissRepeatNotice}
                aria-label="Cerrar el aviso"
            >
                <span aria-hidden="true">✕</span>
            </button>
        </div>
    );
}
