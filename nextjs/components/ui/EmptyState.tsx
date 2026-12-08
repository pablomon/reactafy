import type { ReactNode } from "react";

import styles from "./EmptyState.module.css";

// Iconos disponibles. Un nombre en vez de pasar el <svg> desde fuera:
// así todos los estados usan el mismo trazo y tamaño, y quien lo usa
// solo escribe icon="search". Es como un enum de C#, pero hecho con
// tipos: TypeScript solo deja escribir uno de estos textos.
export type EmptyStateIcon = "cart" | "search" | "alert" | "box" | "check" | "offline";

type EmptyStateProps = {
    icon: EmptyStateIcon;
    title: string;

    // Etiqueta del título. En una página propia (404, error) es su <h1>;
    // dentro de otra página (carrito vacío, sin resultados) es un <p> o
    // un <h2> para no romper el orden de títulos de la página.
    titleAs?: "h1" | "h2" | "p";

    text?: ReactNode;

    // Lo que va debajo: chips, botones, carruseles. Es el "hueco" del
    // componente, como un ContentPresenter en un UserControl de WPF.
    children?: ReactNode;
};

// Molde común de los estados vacíos y de aviso (bloque 9).
// Server Component: no tiene estado ni eventos, así que no manda
// JavaScript al navegador. Lo pueden usar tanto páginas del servidor
// (404) como componentes de cliente (carrito vacío, error).
export default function EmptyState({
    icon,
    title,
    titleAs = "p",
    text,
    children,
}: EmptyStateProps) {
    // Una variable con mayúscula se puede usar como etiqueta JSX:
    // <Title> pinta <h1>, <h2> o <p> según titleAs.
    const Title = titleAs;

    return (
        <div className={styles.emptyState}>
            <div className={styles.icon}>
                <Icon name={icon} />
            </div>

            <Title className={styles.title}>{title}</Title>

            {text && <p className={styles.text}>{text}</p>}

            {children && <div className={styles.actions}>{children}</div>}
        </div>
    );
}

// Clases de apoyo para lo que va en children (chips, enlaces,
// carruseles), así cada estado no repite su propio CSS.
export const emptyStateStyles = {
    chips: styles.chips,
    link: styles.link,
    rails: styles.rails,
};

// ---------- Iconos ----------
// Trazo de 1.5 sobre 24 × 24, pintado a 40 px. Decorativos
// (aria-hidden): el título ya dice qué pasa.

function Icon({ name }: { name: EmptyStateIcon }) {
    return (
        <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {ICON_PATHS[name]}
        </svg>
    );
}

// Record<EmptyStateIcon, ReactNode>: un diccionario cuyas claves son
// exactamente los iconos del tipo. Si se añade un icono al tipo y no
// aquí, TypeScript da error (como un switch exhaustivo en C#).
const ICON_PATHS: Record<EmptyStateIcon, ReactNode> = {
    cart: (
        <>
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </>
    ),
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </>
    ),
    alert: (
        <>
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </>
    ),
    box: (
        <>
            <path d="M21 8 12 3 3 8v8l9 5 9-5Z" />
            <path d="m3 8 9 5 9-5" />
            <path d="M12 13v8" />
        </>
    ),
    check: <path d="M20 6 9 17l-5-5" />,
    offline: (
        <>
            <path d="M2 8.8a15 15 0 0 1 4.2-2.6" />
            <path d="M10.7 5.1A15 15 0 0 1 22 8.8" />
            <path d="M5 12.6a10 10 0 0 1 5.2-2.5" />
            <path d="M15.3 10.7A10 10 0 0 1 19 12.6" />
            <path d="M8.5 16.4a5 5 0 0 1 7 0" />
            <path d="M12 20h.01" />
            <path d="m2 2 20 20" />
        </>
    ),
};
