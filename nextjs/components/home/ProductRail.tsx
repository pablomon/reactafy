import Link from "next/link";
import type { ReactNode } from "react";

import SkeletonCards from "@/components/skeletons/SkeletonCards";
import ProductRailTrack from "./ProductRailTrack";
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
// La fila interactiva es un Client Component pequeño: permite arrastrar
// con ratón sin mover las tarjetas, que siguen llegando ya renderizadas
// desde el servidor.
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

            <ProductRailTrack>{children}</ProductRailTrack>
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
            <div className={styles.viewport}>
                <div className={styles.track}>
                    <SkeletonCards count={5} variant="mini" />
                </div>
            </div>
        </div>
    );
}
