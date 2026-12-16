"use client";

import { useEffect } from "react";

import { saveListingOrigin } from "@/utils/listingOrigin";

type ListingOriginProps = {
    // Lo que dirá el link de la ficha tras "Volver a ": el título del
    // listado ("Agua natural"), la marca ("Sta. María") o la búsqueda
    // ("los resultados de «san»"). Lo pone cada página: nada de listas.
    label: string;
};

// Va en las páginas de listado (tienda, marca, búsqueda). No pinta nada.
//
// Al pulsar un producto del listado guarda la URL de esta página (con
// sus filtros y su orden) y su nombre. La ficha mostrará "‹ Volver a…"
// solo si esa URL es la de la página anterior.
//
// Un único listener en document, en fase de captura, en vez de un
// onClick en cada tarjeta: las tarjetas no tienen que saber nada de
// esto (en C# sería un handler en el contenedor, no en cada control).
export default function ListingOrigin({ label }: ListingOriginProps) {
    useEffect(() => {
        function handleClick(event: MouseEvent) {
            // event.target puede ser un nodo de texto o un SVG: se busca
            // el <a> más cercano hacia arriba
            const target = event.target instanceof Element ? event.target : null;
            const link = target?.closest("a");

            if (!link) return;

            // Solo productos dentro del contenido de la página: los del
            // buscador de la cabecera o del carrito no salen del listado
            if (!link.closest("main")) return;

            const destination = new URL(link.href, window.location.href);

            if (destination.origin !== window.location.origin) return;
            if (!destination.pathname.startsWith("/producto/")) return;

            saveListingOrigin({
                url: window.location.pathname + window.location.search,
                label,
            });
        }

        // true = captura: llega antes que el onClick de <Link>, que
        // cambia de página
        document.addEventListener("click", handleClick, true);
        return () => document.removeEventListener("click", handleClick, true);
    }, [label]);

    return null;
}
