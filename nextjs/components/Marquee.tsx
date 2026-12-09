"use client";

import Image from "next/image";
import { useState } from "react";

import styles from "./Marquee.module.css";

export type MarqueePart = {
    // Icono delante del texto (null: sin icono)
    icon: "truck" | "whatsapp" | null;
    text: string;
};

type MarqueeProps = {
    // Trozos separados por " · ": "Envío en CDMX", "Pedido mínimo $1,200"…
    parts: MarqueePart[];
};

// Franja con texto en movimiento (envío, pedido mínimo, WhatsApp) en
// todas las páginas. La especificación la ponía solo en la home; Pablo
// decidió (2026-12-08) mostrarla en toda la web. Texto e iconos de su
// maqueta (2026-12-09).
//
// Es cliente porque guarda si está en pausa (useState). Los trozos los
// prepara el Header en el servidor con los datos de la tienda.
//
// Accesibilidad (WCAG 2.2.2): todo lo que se mueve más de 5 segundos debe
// poder pararse. Toda la franja es un botón que la para y la reanuda, y
// con "reducir movimiento" activado en el sistema no se mueve nunca.
export default function Marquee({ parts }: MarqueeProps) {
    const [paused, setPaused] = useState(false);

    // La frase completa para el lector de pantalla (los iconos no se leen)
    const text = parts.map((part) => part.text).join(" · ");

    // Un bloque: los trozos con su icono y un "·" detrás de cada uno
    // (también del último: el bloque se repite y hace de separador)
    const block = parts.map((part) => (
        <span key={part.text} className={styles.part}>
            <MarqueeIcon icon={part.icon} />
            {part.text}
            <span className={styles.dot}>·</span>
        </span>
    ));

    return (
        <button
            type="button"
            className={styles.marquee}
            data-paused={paused}
            onClick={() => setPaused(!paused)}
            aria-pressed={paused}
            aria-label={paused ? `Reanudar el texto: ${text}` : `Pausar el texto: ${text}`}
        >
            {/* El bloque va dos veces seguidas y se desplaza un 50 %: cuando
                el primero sale, el segundo ocupa su sitio y el bucle no
                tiene salto. Lo visible no se lee (aria-hidden): el botón ya
                lleva la frase en su aria-label. */}
            <span className={styles.track} aria-hidden="true">
                <span className={styles.block}>{block}</span>
                <span className={styles.block}>{block}</span>
            </span>
        </button>
    );
}

// Iconos de 16 px. Camión: "truck" de Lucide, en el color del texto.
// WhatsApp: el mismo SVG verde del botón flotante (en Lucide no hay
// logos de marca).
function MarqueeIcon({ icon }: { icon: MarqueePart["icon"] }) {
    if (icon === "truck") {
        return (
            <svg
                className={styles.icon}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                <path d="M15 18H9" />
                <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                <circle cx="17" cy="18" r="2" />
                <circle cx="7" cy="18" r="2" />
            </svg>
        );
    }

    if (icon === "whatsapp") {
        return (
            <Image
                className={styles.icon}
                src="/icons/whatsapp.svg"
                alt=""
                width={16}
                height={16}
                unoptimized
            />
        );
    }

    return null;
}
