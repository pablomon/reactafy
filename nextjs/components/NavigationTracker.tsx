"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// ¿Se ha navegado DENTRO de la web en esta carga de página?
//
// Lo necesita "‹ Volver" de la ficha: solo debe hacer router.back() si
// la página anterior es de Aguafy. Si entraste desde Google, "atrás"
// te sacaría de la web.
//
// Es una variable del módulo (no un estado de React): vive mientras
// dura la carga de la página y se reinicia sola al recargar. En C#
// sería un campo static de la clase.
let inAppNavigations = 0;

// Última ruta vista. Así la primera carga (y el doble efecto de React
// en desarrollo, StrictMode) no cuentan como navegación.
let lastPathname: string | null = null;

export function hasInAppHistory(): boolean {
    return inAppNavigations > 0;
}

// Va una vez en el layout. Cuenta los cambios de ruta que hace Next sin
// recargar (los clics en <Link>). No pinta nada.
export default function NavigationTracker() {
    const pathname = usePathname();

    useEffect(() => {
        if (lastPathname !== null && pathname !== lastPathname) {
            inAppNavigations++;
        }
        lastPathname = pathname;
    }, [pathname]);

    return null;
}
