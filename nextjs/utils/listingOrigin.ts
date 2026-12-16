import { toSafeListingOrigin, type ListingOrigin } from "@/utils/security/toSafeListingOrigin";

// El listado desde el que se pulsó el último producto, en sessionStorage.
//
// sessionStorage y no localStorage: dura lo que la pestaña. Es justo lo
// que dura el historial al que vuelve "‹ Volver a…".

const STORAGE_KEY = "aguafy:listing-origin";

export function saveListingOrigin(origin: ListingOrigin): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(origin));
    } catch {
        // Navegación privada antigua o almacenamiento lleno: sin "Volver",
        // la ruta sigue funcionando. No merece romper el clic.
    }
}

export function readListingOrigin(): ListingOrigin | null {
    try {
        return toSafeListingOrigin(sessionStorage.getItem(STORAGE_KEY));
    } catch {
        return null;
    }
}
