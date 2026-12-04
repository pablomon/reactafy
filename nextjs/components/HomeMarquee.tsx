"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import styles from "./HomeMarquee.module.css";

type HomeMarqueeProps = {
    text: string;
};

// Franja con texto en movimiento, solo en la home.
//
// Es cliente porque necesita la ruta actual (usePathname) y guardar si
// está en pausa. El texto lo prepara el Header en el servidor con los
// datos de la tienda (pedido mínimo, WhatsApp).
//
// Accesibilidad (WCAG 2.2.2): todo lo que se mueve más de 5 segundos debe
// poder pararse. Toda la franja es un botón que la para y la reanuda, y
// con "reducir movimiento" activado en el sistema no se mueve nunca.
export default function HomeMarquee({ text }: HomeMarqueeProps) {
    const pathname = usePathname();
    const [paused, setPaused] = useState(false);

    if (pathname !== "/") {
        return null;
    }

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
