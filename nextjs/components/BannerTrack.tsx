"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";

import styles from "./BannerCarousel.module.css";

// Los banners NO giran solos (especificación: "no rota solo"). Además,
// un contenido que se mueve solo tiene que poder pararse (WCAG 2.2.2), y
// sin giro automático esa norma se cumple sin más botones.

// Cuánto hay que arrastrar con el ratón para pasar al banner siguiente
const DRAG_TO_CHANGE_PX = 60;

// Por debajo de esto no es un arrastre, es un clic
const DRAG_START_PX = 5;

type Props = {
    // Los banners ya pintados en el servidor (cada uno es un <li>)
    children: ReactNode;
    // Cuántos hay: con uno solo no hacen falta puntos
    count: number;
};

export default function BannerTrack({ children, count }: Props) {
    const trackRef = useRef<HTMLUListElement>(null);

    // Cuál se está viendo (0 = el primero). Marca el punto activo.
    const [current, setCurrent] = useState(0);
    // Se está arrastrando con el ratón
    const [dragging, setDragging] = useState(false);

    // Datos del arrastre en curso. Es una referencia y no un estado porque
    // cambia en cada movimiento y no hace falta volver a pintar.
    const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });

    // Cuánto se desplaza la fila de un banner al siguiente. Ya no es el
    // ancho de la fila: el banner siguiente asoma por la derecha, así que
    // cada banner mide algo menos, más el hueco entre ellos.
    function slideStep(track: HTMLUListElement): number {
        const first = track.children[0] as HTMLElement | undefined;
        // ↑ "as": le decimos a TypeScript qué tipo es (un cast, como en C#).
        // children devuelve Element y necesitamos offsetWidth, de HTMLElement.

        if (!first) {
            return track.clientWidth;
        }

        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return first.offsetWidth + gap;
    }

    // Desliza la fila hasta el banner número "index"
    function goTo(index: number) {
        const track = trackRef.current;

        if (track) {
            track.scrollTo({ left: index * slideStep(track), behavior: "smooth" });
        }
    }

    // Se llama mientras la fila se desliza (con el dedo o el ratón)
    function handleScroll() {
        const track = trackRef.current;

        if (track) {
            setCurrent(Math.round(track.scrollLeft / slideStep(track)));
        }
    }

    // ---- Arrastrar con el ratón ----
    // Con el dedo no hace falta nada: el navegador ya desliza solo. El ratón
    // no sabe arrastrar una fila, así que se lo enseñamos aquí.

    function handlePointerDown(event: PointerEvent<HTMLUListElement>) {
        const track = trackRef.current;

        // Solo el botón izquierdo del ratón; el dedo y el lápiz van por su cuenta
        if (!track || event.pointerType !== "mouse" || event.button !== 0) {
            return;
        }

        drag.current = {
            active: true,
            moved: false,
            startX: event.clientX,
            startScroll: track.scrollLeft,
        };
    }

    function handlePointerMove(event: PointerEvent<HTMLUListElement>) {
        const track = trackRef.current;
        const state = drag.current;

        if (!track || !state.active) {
            return;
        }

        const distance = event.clientX - state.startX;

        if (!state.moved) {
            if (Math.abs(distance) < DRAG_START_PX) {
                return;
            }

            // Ya es un arrastre. A partir de aquí el ratón queda "pegado" a la
            // fila aunque salga de ella, y se quita el imán mientras se arrastra:
            // si no, el imán pelearía contra la mano.
            state.moved = true;
            track.setPointerCapture(event.pointerId);
            setDragging(true);
        }

        track.scrollLeft = state.startScroll - distance;
    }

    function endDrag(event: PointerEvent<HTMLUListElement>) {
        const track = trackRef.current;
        const state = drag.current;

        if (!track || !state.active) {
            return;
        }

        state.active = false;

        if (!state.moved) {
            return;
        }

        track.releasePointerCapture(event.pointerId);
        setDragging(false);

        // Al soltar: un arrastre claro cambia de banner; uno pequeño vuelve al mismo
        const distance = event.clientX - state.startX;
        const start = Math.round(state.startScroll / slideStep(track));

        let target = start;

        if (distance < -DRAG_TO_CHANGE_PX) {
            target = Math.min(start + 1, count - 1);
        } else if (distance > DRAG_TO_CHANGE_PX) {
            target = Math.max(start - 1, 0);
        }

        goTo(target);
    }

    // Si acabas de arrastrar, soltar el ratón no debe contar como un clic en
    // el banner (te llevaría a su enlace sin querer)
    function handleClickCapture(event: React.MouseEvent<HTMLUListElement>) {
        if (drag.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = false;
        }
    }

    return (
        <>
            <ul
                ref={trackRef}
                className={`${styles.track} ${dragging ? styles.dragging : ""}`}
                onScroll={handleScroll}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClickCapture={handleClickCapture}
                // Un enlace se puede arrastrar de forma nativa (para soltarlo en otro
                // sitio) y eso cancelaría nuestro arrastre
                onDragStart={(event) => event.preventDefault()}
            >
                {children}
            </ul>

            {count > 1 && (
                <div className={styles.dots}>
                    {Array.from({ length: count }, (_, index) => (
                        <button
                            key={index}
                            type="button"
                            className={styles.dot}
                            aria-label={`Ir al banner ${index + 1}`}
                            aria-current={index === current ? "true" : undefined}
                            onClick={() => goTo(index)}
                        />
                    ))}
                </div>
            )}
        </>
    );
}
