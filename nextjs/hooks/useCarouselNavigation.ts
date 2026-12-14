import { useEffect } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";

// El segundo elemento de la tupla que devuelve useEmblaCarousel es su API.
type CarouselApi = UseEmblaCarouselType[1];

export function useCarouselNavigation(carousel: CarouselApi, maxSteps: number) {
    useEffect(() => {
        if (!carousel) {
            return;
        }

        const api = carousel;
        const viewport = api.rootNode();
        let start: number | undefined;
        let wheelTimer: number | undefined;

        function rememberStart() {
            start = api.selectedScrollSnap();
        }

        // Limitar solo los gestos. Los puntos y el foco de teclado pueden
        // saltar directamente a cualquier posición.
        function limitDrag() {
            if (start === undefined) {
                return;
            }

            const origin = start;
            start = undefined;
            const distance = api.selectedScrollSnap() - origin;
            if (Math.abs(distance) > maxSteps) {
                api.scrollTo(origin + Math.sign(distance) * maxSteps);
            }
        }

        function clearStart() {
            start = undefined;
        }

        function finishPointer() {
            // Embla puede emitir select al terminar de procesar pointerUp.
            // Un clic sin desplazamiento tampoco debe dejar un origen activo.
            queueMicrotask(clearStart);
        }

        // Un gesto de trackpad envía varios eventos de rueda por inercia.
        // Dejamos al navegador el zoom y el desplazamiento vertical.
        function handleWheel(event: WheelEvent) {
            if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
                return;
            }

            const forward = event.deltaX > 0;
            const canMove = forward ? api.canScrollNext() : api.canScrollPrev();
            if (!canMove && wheelTimer === undefined) {
                return;
            }

            event.preventDefault();
            if (wheelTimer === undefined) {
                if (forward) {
                    api.scrollNext();
                } else {
                    api.scrollPrev();
                }
            }

            window.clearTimeout(wheelTimer);
            wheelTimer = window.setTimeout(() => {
                wheelTimer = undefined;
            }, 150);
        }

        api.on("pointerDown", rememberStart);
        api.on("pointerUp", finishPointer);
        api.on("select", limitDrag);
        api.on("settle", clearStart);
        api.on("reInit", clearStart);
        viewport.addEventListener("wheel", handleWheel, { passive: false });

        return () => {
            api.off("pointerDown", rememberStart);
            api.off("pointerUp", finishPointer);
            api.off("select", limitDrag);
            api.off("settle", clearStart);
            api.off("reInit", clearStart);
            viewport.removeEventListener("wheel", handleWheel);
            window.clearTimeout(wheelTimer);
        };
    }, [carousel, maxSteps]);
}
