"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import useIsDesktop from "@/hooks/useIsDesktop";
import type { BrandSummary } from "@/types/brand";
import { groupBrandsByType } from "@/utils/groupBrandsByType";
import { inertOutside } from "@/utils/inertOutside";
import BrandsGrid from "./BrandsGrid";
import PanelBackdrop from "./PanelBackdrop";
import CloseButton from "./CloseButton";
import styles from "./BrandsPanel.module.css";

type BrandsPanelProps = {
    brands: BrandSummary[];

    // Panel "controlado": quien lo usa guarda si está abierto y le pasa
    // cómo cerrarlo. Así lo pueden abrir dos botones distintos (el
    // buscador y "Marcas ▾") sin duplicar el panel.
    open: boolean;
    // Cierre normal (✕, Escape, clic en el velo): quita también el paso
    // del historial (hooks/usePanelHistory)
    onClose: () => void;
    // Cierre sin tocar el historial, para el clic en un botón de la
    // cabecera (carrito, buscador…): ese botón abre otra cosa justo
    // después y un history.back() a destiempo la cerraría.
    onCloseQuietly: () => void;
};

// Panel que baja desde arriba con todas las marcas, agrupadas por el
// tipo de producto que venden (Agua, Cerveza, Alimentos…). Una marca sale
// en cada tipo donde tiene productos. Se cierra con la ✕, con Escape o
// con el botón atrás. Móvil: ocupa toda la pantalla. Escritorio: baja
// bajo la cabecera con un alto máximo, con un velo debajo, y un clic
// fuera también lo cierra (Pablo, 2026-12-17).
//
// Se dibuja con createPortal directamente en <body>, fuera de la
// cabecera: la franja del buscador se mueve (se esconde al bajar) y el
// panel no debe moverse con ella.
//
// El panel está SIEMPRE en el DOM (no {open && …}) para que la
// transición de entrada y salida funcione: se mueve con CSS según
// data-open. Cerrado lleva `inert`: no se puede tabular dentro ni lo
// leen los lectores de pantalla. Los enlaces siguen en el HTML, así
// que Google ve las páginas de marca desde cualquier página.
export default function BrandsPanel({ brands, open, onClose, onCloseQuietly }: BrandsPanelProps) {
    const closeRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const isDesktop = useIsDesktop();

    // Escritorio, abierto: pulsar fuera del panel lo cierra.
    // pointerdown y no click: se cierra antes de que actúe lo pulsado.
    useEffect(() => {
        if (!open || !isDesktop) return;

        function onPointerDown(event: PointerEvent) {
            // `as Node`: cast, como (Node)event.Target en C#
            const target = event.target as Node;
            if (panelRef.current?.contains(target)) return;

            const element = target instanceof Element ? target : null;

            // Un link (logo, Mi cuenta…): lo resuelve usePanelHistory al
            // hacer clic (navega con replace y cierra). Aquí no se toca.
            if (element?.closest("a")) return;

            // Un control de la cabecera (carrito, campo de búsqueda…)
            // abre otra cosa: cerrar sin history.back()
            if (element?.closest("button, input, select, textarea, label")) {
                onCloseQuietly();
                return;
            }

            // El velo o un hueco: cierre normal
            onClose();
        }

        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open, isDesktop, onClose, onCloseQuietly]);

    const groups = groupBrandsByType(brands);

    // Abierto: foco en la X, Escape cierra y la página no hace scroll.
    useEffect(() => {
        if (!open) return;

        closeRef.current?.focus();

        // Móvil (pantalla completa): el resto de la página queda inerte y
        // el tabulador no sale del panel. En escritorio no: la cabecera
        // sigue usable y pulsar fuera lo cierra.
        const restoreInert = !isDesktop && panelRef.current
            ? inertOutside(panelRef.current)
            : null;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
            restoreInert?.();
        };
    }, [open, onClose, isDesktop]);

    // ¿Estamos en el navegador? En el servidor no existe document.body,
    // así que ahí (y en la hidratación) el panel se pinta en su sitio, y
    // sus enlaces siguen saliendo en el HTML. Ya en el cliente, se mueve
    // a <body>. useSyncExternalStore da false en el servidor y true en el
    // cliente sin el setState-en-useEffect de siempre.
    const isClient = useSyncExternalStore(
        subscribeNothing,
        () => true,
        () => false
    );

    const panel = (
        <>
            <PanelBackdrop open={open} />
            <div
                ref={panelRef}
                id="brands-panel"
                className={styles.panel}
                data-open={open}
                role="dialog"
                aria-modal="true"
                aria-labelledby="brands-panel-title"
                inert={!open}
            >
                <div className={styles.head}>
                    <h2 id="brands-panel-title" className={styles.title}>Nuestras marcas</h2>
                    <CloseButton
                        ref={closeRef}
                        aria-label="Cerrar las marcas"
                        onClick={onClose}
                    />
                </div>

                <div className={styles.body}>
                    <BrandsGrid groups={groups} onNavigate={onClose} />
                </div>
            </div>
        </>
    );

    return isClient ? createPortal(panel, document.body) : panel;
}

// No hay nada a lo que suscribirse: solo queremos saber si es el cliente.
function subscribeNothing() {
    return () => {};
}
