"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { hasInAppHistory } from "@/components/NavigationTracker";
import { isSameOriginReferrer } from "@/utils/security/isSameOriginReferrer";

type BackLinkProps = {
    // Adónde ir si no hay página anterior nuestra: la categoría del producto
    fallbackHref: string;
    className?: string;
};

// "‹ Volver" de la ficha.
//
// Sale del servidor como un enlace normal a la categoría, así funciona
// aunque el JavaScript aún no haya cargado (o falle). Al pulsarlo, si
// la página anterior es de Aguafy, en lugar de ir a la categoría vuelve
// atrás en el historial: la tienda o la marca vuelven con sus filtros,
// su orden y su scroll, que es lo que pide la especificación.
export default function BackLink({ fallbackHref, className }: BackLinkProps) {
    const router = useRouter();

    function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
        // Ctrl/Cmd/Shift o botón central → nueva pestaña: el enlace normal
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;

        const cameFromAguafy =
            hasInAppHistory() ||
            isSameOriginReferrer(document.referrer, window.location.origin);

        if (!cameFromAguafy) return; // entró desde fuera: va a la categoría

        event.preventDefault();
        router.back();
    }

    return (
        <Link href={fallbackHref} className={className} onClick={handleClick}>
            <span aria-hidden="true">‹ </span>Volver
        </Link>
    );
}
