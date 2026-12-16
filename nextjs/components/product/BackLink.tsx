"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { getPreviousPageUrl } from "@/components/NavigationTracker";
import { readListingOrigin } from "@/utils/listingOrigin";
import type { ListingOrigin } from "@/utils/security/toSafeListingOrigin";

type BackLinkProps = {
    className?: string;
};

// "‹ Volver a…" de la ficha (solo escritorio: el CSS lo oculta en móvil,
// donde se usa el gesto de atrás del teléfono).
//
// Solo sale si el usuario viene de un listado o una búsqueda de la web:
// el producto se pulsó ahí (ListingOrigin lo apuntó) y esa página es la
// anterior. Desde Google, la home u otra ficha no sale: queda solo la ruta.
//
// Al pulsarlo hace history.back() y no un link nuevo: el navegador
// recupera la página anterior con sus filtros, su orden y su scroll.

// sessionStorage no existe en el servidor ni cambia mientras se ve la
// ficha: no hay nada a lo que suscribirse.
function subscribe(): () => void {
    return () => {};
}

// useSyncExternalStore compara el resultado con === en cada pintado: hay
// que devolver el MISMO objeto si no ha cambiado, o React repintaría sin
// fin. Se guarda el último en una variable del módulo.
let lastOrigin: ListingOrigin | null = null;

function currentOrigin(pathname: string): ListingOrigin | null {
    const origin = readListingOrigin();
    const previous = getPreviousPageUrl(pathname);

    const matches = origin !== null && previous !== null && origin.url === previous;

    if (!matches) return null;

    // "?." devuelve undefined si lastOrigin es null (como en C#)
    if (lastOrigin?.url !== origin.url || lastOrigin.label !== origin.label) {
        lastOrigin = origin;
    }
    return lastOrigin;
}

export default function BackLink({ className }: BackLinkProps) {
    const pathname = usePathname();

    // Arrow function "() => …": una lambda, como en C#
    const origin = useSyncExternalStore(
        subscribe,
        () => currentOrigin(pathname),
        // En el servidor (y al hidratar) no hay link: aparece justo después
        () => null
    );

    if (!origin) return null;

    function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
        // Ctrl/Cmd/Shift o botón central → nueva pestaña: el link normal
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

        // Pestaña nueva sin historial (abrió la ficha con "abrir en otra
        // pestaña"): atrás no haría nada, se sigue el link al listado
        if (window.history.length <= 1) return;

        event.preventDefault();
        window.history.back();
    }

    // <a> normal y no <Link>: con href al listado por si no hay historial
    return (
        <a href={origin.url} className={className} onClick={handleClick}>
            <span aria-hidden="true">‹ </span>Volver a {origin.label}
        </a>
    );
}
