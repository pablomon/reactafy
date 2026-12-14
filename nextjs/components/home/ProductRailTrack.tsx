"use client";

import type { ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";

import { useCarouselNavigation } from "@/hooks/useCarouselNavigation";
import styles from "./ProductRail.module.css";

type Props = {
    children: ReactNode;
};

export default function ProductRailTrack({ children }: Props) {
    const [viewportRef, carousel] = useEmblaCarousel({
        align: "start",
        dragThreshold: 5,
        // Conservamos el ajuste a cada tarjeta. Un gesto rápido puede
        // saltar posiciones intermedias, según el impulso del usuario.
        skipSnaps: true,
    });
    useCarouselNavigation(carousel, 3);

    return (
        <div ref={viewportRef} className={styles.viewport}>
            <ul className={styles.track}>{children}</ul>
        </div>
    );
}
