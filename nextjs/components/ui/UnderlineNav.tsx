"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import styles from "./UnderlineNav.module.css";

export type UnderlineNavItem = {
    href: string;
    label: string;
    // Lo decide quien usa el componente: cada sitio sabe a su manera
    // qué ruta es "la actual" (la cuenta, por su ruta; la cabecera, por
    // la categoría)
    active: boolean;
    // Número opcional detrás del nombre ("Agua natural 28"). El "?"
    // de TS hace el campo opcional: puede no venir (como un int? en C#,
    // pero aquí es que la propiedad ni siquiera existe)
    count?: number;
};

type UnderlineNavProps = {
    items: UnderlineNavItem[];
    // Nombre del <nav> para el lector de pantalla ("Mi cuenta",
    // "Departamentos"…): distingue este menú de los demás de la página
    ariaLabel: string;
    // Elementos extra al final de la fila, ya envueltos en <li> (en la
    // cabecera, el botón "Marcas ▾")
    children?: ReactNode;
};

// Menú de texto con subrayado (Pablo, 2026-12-09): texto 16 gris, el
// activo en bold azul con subrayado azul, sobre una línea fina.
// Lo usan la zona de usuario (AccountNav) y la fila de departamentos de
// la cabecera (HeaderSubnav). Como una clase base en C#: el aspecto y
// el comportamiento se definen aquí una vez; cada sitio solo pone su
// lista.
//
// Accesibilidad: <nav> + aria-current="page", y NO role="tablist". Un
// tablist anuncia pestañas de un mismo panel que se manejan con las
// flechas; aquí cada elemento es una página con su propia URL. (En C#
// sería elegir un menú y no un TabControl.)
export default function UnderlineNav({ items, ariaLabel, children }: UnderlineNavProps) {
    // useRef: referencias a nodos del DOM que sobreviven a los renders
    // sin provocarlos (como campos privados de la clase en C#)
    const listRef = useRef<HTMLUListElement>(null);
    const activeRef = useRef<HTMLAnchorElement>(null);

    // ¿Queda algo oculto a la derecha? Solo entonces se pinta el
    // difuminado del borde derecho. Así, si todo cabe (escritorio), el
    // último elemento no sale desvaído.
    const [hasMoreRight, setHasMoreRight] = useState(false);

    // href del activo (o "" si no hay): cuando cambia, hay que volver a
    // llevarlo a la vista. Se usa como dependencia del efecto de abajo.
    const activeHref = items.find((item) => item.active)?.href ?? "";

    // Si el activo no cabe (móvil), la fila se desliza sola hasta
    // mostrarlo.
    //
    // Se mueve SOLO la fila (scrollLeft) y no se usa scrollIntoView: este
    // también puede desplazar la página en vertical si el elemento no
    // está a la vista, y en la cabecera la franja se esconde al bajar.
    useEffect(() => {
        const list = listRef.current;
        const active = activeRef.current;
        if (list === null || active === null) {
            return;
        }

        // offsetLeft se mide desde la lista (es position: relative).
        // El margen deja ver un poco del vecino: así se entiende que hay más.
        const margin = 32;
        const start = active.offsetLeft - margin;
        const end = active.offsetLeft + active.offsetWidth + margin;

        if (start < list.scrollLeft) {
            list.scrollLeft = start;
        } else if (end > list.scrollLeft + list.clientWidth) {
            list.scrollLeft = end - list.clientWidth;
        }
    }, [activeHref]);

    // Recalcula el difuminado al deslizar la fila y al cambiar su ancho
    // (girar el móvil, redimensionar la ventana)
    useEffect(() => {
        const list = listRef.current;
        if (list === null) {
            return;
        }

        function update() {
            if (list === null) {
                return;
            }
            // 1 px de tolerancia: con zoom, scrollLeft puede tener decimales
            const hiddenRight = list.scrollWidth - list.clientWidth - list.scrollLeft;
            setHasMoreRight(hiddenRight > 1);
        }

        update();
        list.addEventListener("scroll", update, { passive: true });
        // ResizeObserver avisa cuando cambia el tamaño de un elemento
        // (no solo de la ventana), como un evento SizeChanged en C#
        const observer = new ResizeObserver(update);
        observer.observe(list);

        // La función que devuelve el efecto es la "limpieza": React la
        // llama al desmontar, como un Dispose()
        return () => {
            list.removeEventListener("scroll", update);
            observer.disconnect();
        };
    }, []);

    return (
        <nav className={styles.nav} aria-label={ariaLabel} data-more-right={hasMoreRight}>
            <ul ref={listRef} className={styles.list}>
                {items.map((item) => (
                    <li key={item.href}>
                        <Link
                            ref={item.active ? activeRef : undefined}
                            href={item.href}
                            className={styles.link}
                            aria-current={item.active ? "page" : undefined}
                        >
                            {/* data-label: copia del texto para el truco del
                                ancho en bold (CSS) */}
                            <span className={styles.label} data-label={item.label}>
                                {item.label}
                            </span>
                            {item.count !== undefined && (
                                <span className={styles.count}>{item.count}</span>
                            )}
                        </Link>
                    </li>
                ))}
                {children}
            </ul>
        </nav>
    );
}
