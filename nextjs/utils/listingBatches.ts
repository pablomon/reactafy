import type { Product } from "@/types/product";
import {
    MAX_SAVED_BATCHES,
    toSafeListingBatches,
    type SavedListing,
} from "@/utils/security/toSafeListingBatches";

// Las tandas de "Cargar más" de cada listado, en sessionStorage, para
// volver desde la ficha al mismo punto.
//
// POR QUÉ HACE FALTA: las tandas son estado de React (useState) de
// ProductGrid. Al ir a la ficha, Next desmonta el listado y ese estado
// desaparece, como los campos de un Form de C# que se cierra. Al volver
// se monta de nuevo solo con la primera tanda, la que pinta el servidor,
// y el scroll no tiene dónde volver.
//
// sessionStorage y no localStorage: dura lo que la pestaña, que es lo
// que dura el historial al que se vuelve con "atrás".
//
// Una clave por listado, con su ruta y su query:
//   "aguafy:listing-batches:/tienda/bebidas/?envase=lata"
// Cada combinación de filtros tiene su propia URL (filtrar hace push),
// así que no se mezclan.

const KEY_PREFIX = "aguafy:listing-batches:";

// Solo los últimos listados: cada tanda son 24 productos con todos sus
// datos, y sessionStorage tiene unos 5 MB para toda la web.
const MAX_SAVED_LISTINGS = 5;

// La URL del listado tal y como la escribe el navegador: ruta + query.
// Se lee de window.location (no de useSearchParams), igual que hace
// NavigationTracker, para comparar siempre textos escritos igual.
export function currentListingUrl(): string {
    return window.location.pathname + window.location.search;
}

// ---------- ¿Se ha llegado al listado con atrás/adelante? ----------
//
// Solo entonces se restaura. Si se entra por un link ("Tienda" en el
// menú, la ruta…), el usuario espera el listado desde el principio.
//
// popstate es el evento del navegador para atrás/adelante. Se escucha
// en el módulo (no en un componente) porque llega ANTES de que Next
// pinte la página nueva: cuando ProductGrid se monta, ya pasó. Las
// variables de módulo son como campos static de una clase en C#: viven
// mientras dura la carga de la página.

let historyArrivalUrl: string | null = null;

if (typeof window !== "undefined") {
    // Primera carga de la página con atrás/adelante (venías de otra web
    // y el navegador no tenía la página guardada entera)
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (navigation?.type === "back_forward") {
        historyArrivalUrl = currentListingUrl();
    }

    window.addEventListener("popstate", () => {
        historyArrivalUrl = currentListingUrl();
    });
}

// Lo pregunta ProductGrid una vez al montarse. "Consumir": tras
// preguntar se borra, para que una visita posterior por link a la misma
// URL no restaure por error.
export function consumeHistoryArrival(url: string): boolean {
    const arrived = historyArrivalUrl === url;
    historyArrivalUrl = null;
    return arrived;
}

// Un popstate que NO cambia de página (cerrar un panel con atrás: misma
// URL, ver hooks/usePanelHistory) no es una llegada. ProductGrid lo
// avisa con esto mientras está montado.
export function forgetHistoryArrival(): void {
    historyArrivalUrl = null;
}

// ---------- Guardar y leer ----------

type BatchToSave = {
    page: number;
    products: Product[];
};

export function saveListingBatches(url: string, batches: BatchToSave[], scrollY: number): void {
    const listing: SavedListing = {
        savedAt: Date.now(),
        scrollY: Math.max(0, Math.round(scrollY)),
        // Si alguien cargara más de 20 tandas, se guardan las primeras:
        // al volver no se llega al final, pero el listado funciona.
        batches: batches.slice(0, MAX_SAVED_BATCHES).map((batch) => ({
            page: batch.page,
            products: batch.products,
        })),
    };

    try {
        sessionStorage.setItem(KEY_PREFIX + url, JSON.stringify(listing));
        pruneOldListings();
    } catch {
        // Almacenamiento lleno o bloqueado: al volver se verá solo la
        // primera tanda, como antes. No merece romper la navegación.
    }
}

export function readListingBatches(url: string): SavedListing | null {
    try {
        return toSafeListingBatches(sessionStorage.getItem(KEY_PREFIX + url), {
            now: Date.now(),
            wordpressUrl: process.env.NEXT_PUBLIC_WP_URL,
        });
    } catch {
        return null;
    }
}

// Deja solo los MAX_SAVED_LISTINGS más recientes.
function pruneOldListings(): void {
    const saved: { key: string; savedAt: number }[] = [];

    for (let index = 0; index < sessionStorage.length; index++) {
        const key = sessionStorage.key(index);
        if (!key?.startsWith(KEY_PREFIX)) continue;

        saved.push({ key, savedAt: readSavedAt(sessionStorage.getItem(key)) });
    }

    if (saved.length <= MAX_SAVED_LISTINGS) return;

    // Del más nuevo al más viejo; se borra lo que sobra al final
    saved.sort((a, b) => b.savedAt - a.savedAt);

    for (const { key } of saved.slice(MAX_SAVED_LISTINGS)) {
        sessionStorage.removeItem(key);
    }
}

// Solo para ordenar: un valor roto cuenta como el más viejo (0) y es el
// primero en borrarse. Aquí no hace falta validar el resto.
function readSavedAt(raw: string | null): number {
    try {
        const savedAt = raw ? JSON.parse(raw)?.savedAt : 0;
        return typeof savedAt === "number" ? savedAt : 0;
    } catch {
        return 0;
    }
}
