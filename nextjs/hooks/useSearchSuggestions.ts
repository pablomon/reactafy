"use client";

import { useEffect, useState } from "react";

import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import type { SearchResponse, SearchSuggestionsResponse } from "@/types/search";
import { toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";

// Espera tras la última tecla antes de buscar. Con menos se lanza una
// petición por letra; con más, las sugerencias parecen lentas. 150 ms es
// más corto que la pausa normal entre palabras al teclear en el móvil.
const DEBOUNCE_MS = 150;

export type SuggestionsStatus = "idle" | "loading" | "ready" | "error";

type Prices = Record<number, ProductPrice>;

export type Suggestions = {
    status: SuggestionsStatus;
    // Mientras carga se conservan los resultados anteriores (atenuados):
    // así la lista no parpadea con cada tecla.
    results: SearchResponse | null;
    prices: Prices;
};

const IDLE: Suggestions = { status: "idle", results: null, prices: {} };

// Precios del usuario (con sesión, los de su rol). Si fallan, las
// tarjetas salen sin precio: mejor eso que no enseñar nada.
async function fetchPrices(ids: number[], signal: AbortSignal): Promise<Prices> {
    if (ids.length === 0) {
        return {};
    }

    const response = await fetch(`/api/products/pricing/?ids=${ids.join(",")}`, { signal });
    return response.ok ? response.json() : {};
}

// Sugerencias del buscador mientras se escribe.
//
//   const { status, results, prices } = useSearchSuggestions(text);
//
// Dos técnicas, las dos para no machacar el servidor ni pintar datos
// viejos:
//   - DEBOUNCE: espera a que el usuario deje de teclear 150 ms.
//   - ABORTCONTROLLER: si llega otra tecla con una petición en vuelo, la
//     cancela. Sin esto, una respuesta lenta de "per" podría llegar
//     DESPUÉS de la de "perrier" y pisarla (condición de carrera).
export function useSearchSuggestions(text: string): Suggestions {
    const [state, setState] = useState<Suggestions>(IDLE);

    // Misma limpieza que la ruta /api/search: si no vale, ni se pide.
    // Como depende de `query` (ya normalizada) y no de `text`, añadir un
    // espacio o cambiar una mayúscula no lanza otra búsqueda.
    const query = toSafeSearchQuery(text);

    useEffect(() => {
        if (query === null) {
            return;
        }

        // AbortController = el CancellationTokenSource de C#
        const controller = new AbortController();
        const { signal } = controller;

        const timer = setTimeout(async () => {
            // Forma "función" de setState: parte del estado más reciente
            setState((previous) => ({ ...previous, status: "loading" }));

            try {
                const response = await fetch(`/api/search/?q=${encodeURIComponent(query)}`, { signal });

                if (!response.ok) {
                    throw new Error(`Search: ${response.status}`);
                }

                // Los precios ya vienen en la misma respuesta (ver la ruta)
                const { prices, ...results }: SearchSuggestionsResponse = await response.json();
                setState({ status: "ready", results, prices });
            } catch (error) {
                // Abortar lanza un AbortError: es lo esperado, no un fallo
                if (!signal.aborted) {
                    console.error("No se pudo buscar:", error);
                    setState((previous) => ({ ...previous, status: "error" }));
                }
            }
        }, DEBOUNCE_MS);

        // React ejecuta esta limpieza antes del siguiente efecto (cada
        // cambio de `query`) y al desmontar: como un Dispose()
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    // Con el campo vacío o no válido no hay sugerencias. Se calcula aquí
    // en vez de guardarlo con setState dentro del efecto: es un dato
    // derivado, y así no hay un render de más.
    return query === null ? IDLE : state;
}

// "Más pedidos" para cuando no hay resultados (pantalla 9). Se piden
// una sola vez, la primera vez que hacen falta.
export function usePopularProducts(enabled: boolean, count = 4) {
    const [popular, setPopular] = useState<{ products: Product[]; prices: Prices } | null>(null);

    useEffect(() => {
        if (!enabled || popular !== null) {
            return;
        }

        const controller = new AbortController();
        const { signal } = controller;

        (async () => {
            try {
                const response = await fetch(`/api/products/?orderby=popularity&perPage=${count}`, { signal });
                if (!response.ok) {
                    return;
                }

                const data: { products: Product[] } = await response.json();
                const prices = await fetchPrices(data.products.map((product) => product.id), signal);
                setPopular({ products: data.products, prices });
            } catch {
                // Si falla, la pantalla sin resultados sale sin este bloque
            }
        })();

        return () => controller.abort();
    }, [enabled, popular, count]);

    return popular;
}
