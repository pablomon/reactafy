"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import styles from "./PanelBackdrop.module.css";

type PanelBackdropProps = {
    open: boolean;
};

// Velo oscuro bajo los paneles que bajan de la cabecera en ESCRITORIO
// (marcas y buscador). Dice "esto es una capa encima de la página" y
// deja claro dónde está el "fuera" que cierra el panel al pulsarlo.
//
// No tiene onClick: el clic fuera lo detecta cada panel con un
// listener de pointerdown en document (el velo es parte de ese "fuera").
// Así no se cierra dos veces si el clic cae en el velo.
//
// Empieza bajo la cabecera, que queda sin oscurecer y usable, y va en
// <body> (portal) para que su position: fixed sea respecto a la
// pantalla y no a la cabecera. En móvil no se ve: allí los paneles
// ocupan toda la pantalla.
export default function PanelBackdrop({ open }: PanelBackdropProps) {
    // En el servidor no hay document.body (mismo truco que BrandsPanel)
    const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);

    if (!isClient) return null;

    return createPortal(
        <div className={styles.backdrop} data-open={open} aria-hidden="true" />,
        document.body
    );
}

function subscribeNothing(): () => void {
    return () => {};
}
