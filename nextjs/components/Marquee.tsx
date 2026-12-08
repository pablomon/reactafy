"use client";

import { useState } from "react";

import styles from "./Marquee.module.css";

type MarqueeProps = {
    text: string;
};

// Franja con texto en movimiento (pedido mínimo, envío, WhatsApp) en
// todas las páginas. La especificación la ponía solo en la home; Pablo
// decidió (2026-12-08) mostrarla en toda la web.
//
// Es cliente porque guarda si está en pausa (useState). El texto lo prepara el Header en el servidor con los
// datos de la tienda (pedido mínimo, WhatsApp).
//
// Accesibilidad (WCAG 2.2.2): todo lo que se mueve más de 5 segundos debe
// poder pararse. Toda la franja es un botón que la para y la reanuda, y
// con "reducir movimiento" activado en el sistema no se mueve nunca.
export default function Marquee({ text }: MarqueeProps) {
    const [paused, setPaused] = useState(false);

    return (
        <button
            type="button"
            className={styles.marquee}
            data-paused={paused}
            onClick={() => setPaused(!paused)}
            aria-pressed={paused}
            aria-label={paused ? `Reanudar el texto: ${text}` : `Pausar el texto: ${text}`}
        >
            {/* El texto va dos veces seguidas y se desplaza un 50 %: cuando
                el primero sale, el segundo ocupa su sitio y el bucle no
                tiene salto. La copia no se lee (aria-hidden). */}
            <span className={styles.track} aria-hidden="true">
                <span className={styles.block}>{text} · </span>
                <span className={styles.block}>{text} · </span>
            </span>
        </button>
    );
}
