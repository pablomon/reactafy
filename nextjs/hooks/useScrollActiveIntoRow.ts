import { useEffect, type RefObject } from "react";

// Lleva el elemento activo de una fila con scroll horizontal a la vista
// (móvil, cuando no cabe todo). Lo usan ui/UnderlineNav y CategoryNav.
//
// Se mueve SOLO la fila (scrollLeft) y no se usa scrollIntoView: este
// también puede desplazar la página en vertical si el elemento no está
// a la vista, y en la cabecera la franja se esconde al bajar.
//
// activeKey: algo que cambie cuando cambia el activo (su href). Es la
// dependencia del efecto: al cambiar, se vuelve a calcular.
export default function useScrollActiveIntoRow(
    listRef: RefObject<HTMLElement | null>,
    activeRef: RefObject<HTMLElement | null>,
    activeKey: string
) {
    useEffect(() => {
        const list = listRef.current;
        const active = activeRef.current;
        if (list === null || active === null) {
            return;
        }

        // offsetLeft se mide desde la lista (debe ser position: relative).
        // El margen deja ver un poco del vecino: así se entiende que hay más.
        const margin = 32;
        const start = active.offsetLeft - margin;
        const end = active.offsetLeft + active.offsetWidth + margin;

        if (start < list.scrollLeft) {
            list.scrollLeft = start;
        } else if (end > list.scrollLeft + list.clientWidth) {
            list.scrollLeft = end - list.clientWidth;
        }
    }, [listRef, activeRef, activeKey]);
}
