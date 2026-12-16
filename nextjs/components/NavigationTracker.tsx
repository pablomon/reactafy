"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { pageKey } from "@/utils/pageKey";
import { isSameOriginReferrer } from "@/utils/security/isSameOriginReferrer";

// ¿Cuál fue la página anterior DENTRO de la web?
//
// Lo necesita "‹ Volver a…" de la ficha: solo sale si la página anterior
// es el listado o la búsqueda desde el que se pulsó el producto.
//
// En una web de Next, document.referrer NO sirve para esto: los clics en
// <Link> no recargan la página y el referrer se queda con el de la
// primera carga. Por eso este componente apunta las URLs a medida que
// cambian. Lo hace en variables del módulo (no en estado de React):
// viven mientras dura la carga de la página y se reinician al recargar,
// como un campo static de una clase en C#.

// URL completa (ruta + query) de la página que se ve, y de la anterior
let currentUrl: string | null = null;
let currentKey: string | null = null;
let previousUrl: string | null = null;

// La página anterior a la que se está pintando, o null si no se sabe.
//
// Recibe la ruta de quien pregunta (usePathname) porque se llama al
// pintar la ficha, y en ese momento puede que este componente aún no se
// haya enterado del cambio (sus efectos van después) ni el navegador
// haya cambiado la URL. Si lo que tenemos apuntado como actual no es
// la página que pregunta, lo apuntado ES la anterior.
export function getPreviousPageUrl(pathname: string): string | null {
    if (currentUrl !== null) {
        return currentKey === pageKey(pathname) ? previousUrl : currentUrl;
    }

    // Primera carga de la web (enlace desde el listado abierto en esta
    // misma pestaña, recarga…): ahí el referrer sí vale, si es nuestro.
    // Solo se LEE para comparar, nunca se navega a él.
    if (
        typeof document !== "undefined" &&
        isSameOriginReferrer(document.referrer, window.location.origin)
    ) {
        const referrer = new URL(document.referrer);
        return referrer.pathname + referrer.search;
    }

    return null;
}

// Va una vez en el layout, dentro de <Suspense> (useSearchParams lo
// pide). No pinta nada.
export default function NavigationTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        // Aquí la URL ya está al día. Se lee de window.location y no de
        // searchParams.toString(), que la volvería a codificar a su manera.
        const url = window.location.pathname + window.location.search;
        const key = pageKey(window.location.pathname, window.location.search);

        // Página nueva: la que había pasa a ser la anterior. Si es la
        // misma (otra presentación en la ficha), solo se actualiza la URL.
        if (key !== currentKey) {
            previousUrl = currentUrl;
            currentKey = key;
        }
        currentUrl = url;
    }, [pathname, searchParams]);

    return null;
}
