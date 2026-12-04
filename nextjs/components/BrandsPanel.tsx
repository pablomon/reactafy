"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import type { BrandSummary } from "@/types/brand";
import { groupBrandsByType } from "@/utils/groupBrandsByType";
import { brandPath } from "@/utils/brandPath";
import CloseButton from "./CloseButton";
import styles from "./BrandsPanel.module.css";

type BrandsPanelProps = {
    brands: BrandSummary[];

    // Panel "controlado": quien lo usa guarda si está abierto y le pasa
    // cómo cerrarlo. Así lo pueden abrir dos botones distintos (el
    // buscador y "Marcas ▾") sin duplicar el panel.
    open: boolean;
    onClose: () => void;
};

// Panel que baja desde arriba con todas las marcas, agrupadas por el
// tipo de producto que venden (Agua, Cerveza, Alimentos…). Una marca sale
// en cada tipo donde tiene productos. Se cierra con la ✕, tocando fuera
// o con Escape.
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
export default function BrandsPanel({ brands, open, onClose }: BrandsPanelProps) {
    const closeRef = useRef<HTMLButtonElement>(null);

    const groups = groupBrandsByType(brands);

    // Abierto: foco en la X, Escape cierra y la página no hace scroll.
    useEffect(() => {
        if (!open) return;

        closeRef.current?.focus();

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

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
            <div
                className={styles.backdrop}
                data-open={open}
                onClick={onClose}
                aria-hidden="true"
            />

            <div
                id="brands-panel"
                className={styles.panel}
                data-open={open}
                role="dialog"
                aria-modal="true"
                aria-labelledby="brands-panel-title"
                inert={!open}
            >
                <div className={styles.head}>
                    <h2 id="brands-panel-title" className={styles.title}>Marcas</h2>
                    <CloseButton
                        ref={closeRef}
                        aria-label="Cerrar las marcas"
                        onClick={onClose}
                    />
                </div>

                <div className={styles.body}>
                    {groups.map((group) => (
                        <section key={group.slug} className={styles.group} aria-label={group.name ?? "Marcas"}>
                            {/* Sin tipos (plugin sin actualizar) hay un solo grupo sin título */}
                            {group.name && <h3 className={styles.groupTitle}>{group.name}</h3>}

                            <ul className={styles.grid}>
                                {group.brands.map((brand) => (
                                    <li key={brand.id}>
                                        <Link
                                            href={brandPath(brand.slug)}
                                            className={styles.brand}
                                            onClick={onClose}
                                        >
                                            <span className={styles.logoBox}>
                                                {brand.image && (
                                                    <Image
                                                        src={brand.image}
                                                        alt=""
                                                        width={150}
                                                        height={150}
                                                        className={styles.logo}
                                                    />
                                                )}
                                            </span>
                                            {brand.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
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
