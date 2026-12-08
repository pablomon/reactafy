import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./ProductRail.module.css";

type Props = {
    title: string;
    // "Ver todas las bebidas". Opcionales: "Suelen pedirse juntos" en el
    // carrito no lleva enlace.
    linkLabel?: string;
    href?: string;
    // Las tarjetas, cada una dentro de su <li>
    children: ReactNode;
};

// Carrusel horizontal de mini tarjetas con su título y "Ver todas … →".
// Componente de servidor y sin JavaScript: el deslizamiento lo hace el
// CSS (overflow + scroll-snap). Lo usan Más pedidas y, en 3b, Tus
// habituales.
export default function ProductRail({ title, linkLabel, href, children }: Props) {
    return (
        <section className={styles.rail}>
            <div className={styles.header}>
                <h2 className={styles.title}>{title}</h2>
                {href && linkLabel && (
                    <Link href={href} className={styles.link}>
                        {linkLabel} <span aria-hidden="true">→</span>
                    </Link>
                )}
            </div>

            <ul className={styles.track}>{children}</ul>
        </section>
    );
}

// Lo que se ve mientras llegan los productos (dentro de <Suspense>).
// Mismo alto aproximado que el carrusel real: la página no salta.
export function ProductRailSkeleton() {
    return (
        <div className={styles.rail} aria-hidden="true">
            <div className={styles.header}>
                <span className={`${styles.skeleton} ${styles.skeletonTitle}`} />
            </div>
            <div className={styles.track}>
                {Array.from({ length: 3 }, (_, index) => (
                    <span key={index} className={`${styles.skeleton} ${styles.skeletonCard}`} />
                ))}
            </div>
        </div>
    );
}
