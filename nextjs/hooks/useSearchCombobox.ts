"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent, type KeyboardEvent } from "react";

import { isPanelHistoryEntry } from "@/hooks/usePanelHistory";
import { useSearchSuggestions, type SuggestionsStatus } from "@/hooks/useSearchSuggestions";
import type { SearchResponse } from "@/types/search";
import type { ProductPrice } from "@/types/productPrice";
import { brandPath } from "@/utils/brandPath";
import { categoryPath } from "@/utils/categoryPath";
import { searchPath } from "@/utils/searchPath";
import { toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";

// Una sugerencia que se puede señalar con las flechas: marca o categoría.
// Es una "unión discriminada": `kind` dice cuál de las dos es, y
// TypeScript sabe qué campos tiene cada una (como un switch sobre un
// enum en C#, pero comprobado por el compilador).
export type SearchOption =
    | { kind: "brand"; id: string; href: string; name: string; image: string | null }
    | { kind: "category"; id: string; href: string; name: string; parent: string | null };

export type SearchCombobox = {
    text: string;
    changeText: (value: string) => void;
    // Texto ya limpio (null si no vale para buscar)
    query: string | null;
    status: SuggestionsStatus;
    results: SearchResponse | null;
    prices: Record<number, ProductPrice>;
    options: SearchOption[];
    // Opción señalada con las flechas o el ratón; -1 = ninguna
    active: number;
    setActiveIndex: (index: number) => void;
    total: number;
    nothingFound: boolean;
    go: (href: string) => void;
    handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
    handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

// Estado y teclado del buscador, SIN nada de pantalla.
//
// ¿Por qué separarlo del panel? En escritorio el campo donde se escribe
// está en la barra de la cabecera y los resultados en un panel debajo:
// son dos componentes en sitios distintos del árbol que tienen que ver
// el mismo texto y la misma opción señalada. En móvil, en cambio, el
// campo va dentro del propio panel. Con el estado aquí, los dos campos
// (el de la barra y el del panel) son solo "vistas" del mismo dato.
//
// En C# sería como sacar la lógica de un formulario a un ViewModel
// (patrón MVVM): el ViewModel no sabe nada de la vista, y dos vistas
// distintas pueden enlazarse (binding) al mismo ViewModel.
export function useSearchCombobox(onClose: () => void): SearchCombobox {
    const router = useRouter();

    const [text, setText] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);

    const query = toSafeSearchQuery(text);
    const { status, results, prices } = useSearchSuggestions(text);

    const options: SearchOption[] = results
        ? [
            ...results.brands.map((brand): SearchOption => ({
                kind: "brand",
                id: `search-brand-${brand.slug}`,
                href: brandPath(brand.slug),
                name: brand.name,
                image: brand.image,
            })),
            ...results.categories.map((category): SearchOption => ({
                kind: "category",
                id: `search-category-${category.slug}`,
                href: categoryPath(category.path),
                name: category.name,
                parent: category.parent,
            })),
        ]
        : [];

    // Si la lista se acorta, la señalada puede quedar fuera
    const active = activeIndex < options.length ? activeIndex : -1;

    const total = results?.pagination.total ?? 0;
    const nothingFound = status === "ready" && results !== null && total === 0 && options.length === 0;

    // Al escribir se deja de señalar la opción que hubiera
    const changeText = useCallback((value: string) => {
        setText(value);
        setActiveIndex(-1);
    }, []);

    function go(href: string) {
        // Con el panel de móvil abierto, la página nueva sustituye al
        // paso del panel en el historial (ver hooks/usePanelHistory)
        if (isPanelHistoryEntry()) {
            router.replace(href);
        } else {
            router.push(href);
        }
        onClose();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (options.length === 0) return;

        if (event.key === "ArrowDown") {
            event.preventDefault();   // si no, el cursor salta al final del texto
            setActiveIndex((active + 1) % options.length);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(active <= 0 ? options.length - 1 : active - 1);
        } else if (event.key === "Enter" && active >= 0) {
            event.preventDefault();   // abre la señalada en vez de enviar
            go(options[active].href);
        }
    }

    // Enter sin opción señalada: página de resultados. El formulario
    // también funciona sin JavaScript (action + method GET).
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (query !== null) {
            go(searchPath(query));
        }
    }

    return {
        text,
        changeText,
        query,
        status,
        results,
        prices,
        options,
        active,
        setActiveIndex,
        total,
        nothingFound,
        go,
        handleKeyDown,
        handleSubmit,
    };
}
