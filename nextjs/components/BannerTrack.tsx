"use client";

import { useEffect, useState, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";

import { useCarouselNavigation } from "@/hooks/useCarouselNavigation";
import styles from "./BannerCarousel.module.css";

type Props = {
    children: ReactNode;
    count: number;
};

export default function BannerTrack({ children, count }: Props) {
    const [viewportRef, carousel] = useEmblaCarousel({
        align: "start",
        watchDrag: count > 1,
        dragThreshold: 5,
    });
    useCarouselNavigation(carousel, 1);
    const [current, setCurrent] = useState(0);

    // Embla decide el destino del gesto. React solo pinta el punto activo.
    useEffect(() => {
        if (!carousel) {
            return;
        }

        function updateCurrent() {
            if (carousel) {
                setCurrent(carousel.selectedScrollSnap());
            }
        }

        updateCurrent();
        carousel.on("select", updateCurrent);
        carousel.on("reInit", updateCurrent);

        return () => {
            carousel.off("select", updateCurrent);
            carousel.off("reInit", updateCurrent);
        };
    }, [carousel]);

    return (
        <>
            <div ref={viewportRef} className={styles.viewport}>
                <ul className={styles.track}>{children}</ul>
            </div>

            {count > 1 && (
                <div className={styles.dots}>
                    {Array.from({ length: count }, (_, index) => (
                        <button
                            key={index}
                            type="button"
                            className={styles.dot}
                            aria-label={`Ir al banner ${index + 1}`}
                            aria-current={index === current ? "true" : undefined}
                            onClick={() => carousel?.scrollTo(index)}
                        />
                    ))}
                </div>
            )}
        </>
    );
}
