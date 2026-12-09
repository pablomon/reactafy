"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import type { BrandSummary } from "@/types/brand";
import type { MenuDepartment } from "./MobileMenu";
import SearchPanel from "./search/SearchPanel";

// Buscador de la cabecera, separado en dos piezas que comparten estado:
//
//   - HeaderSearchProvider: guarda si el panel está abierto y pinta el
//     panel UNA sola vez.
//   - HeaderSearchButton: el "campo" que lo abre. Hay dos: en móvil va
//     en la franja de debajo (HeaderSubnav) y en escritorio en la barra
//     principal, entre el logo y la cuenta (Figma "Cabecera
//     escritorio"). El CSS esconde el que no toca.
//
// ¿Por qué un contexto? Los dos botones viven en ramas distintas del
// árbol (la barra y la franja) y los dos tienen que abrir el mismo
// panel. Un contexto de React es como un servicio registrado en la
// inyección de dependencias de C#: el proveedor lo crea y cualquier
// componente de dentro lo pide con useContext, sin pasarlo de mano en
// mano por props.

type HeaderSearchContextValue = {
    searchOpen: boolean;
    openSearch: (trigger: HTMLButtonElement) => void;
};

// Valor por defecto: solo se usa si un botón se pinta fuera del
// proveedor (no debería pasar); así no rompe, simplemente no abre nada.
const HeaderSearchContext = createContext<HeaderSearchContextValue>({
    searchOpen: false,
    openSearch: () => {},
});

type HeaderSearchProviderProps = {
    brands: BrandSummary[];
    departments: MenuDepartment[];
    // Para "¿No lo encuentras? Escríbenos" del buscador ("" si no hay)
    whatsappUrl: string;
    children: ReactNode;
};

export function HeaderSearchProvider({ brands, departments, whatsappUrl, children }: HeaderSearchProviderProps) {
    const [searchOpen, setSearchOpen] = useState(false);

    // El campo de verdad vive en SearchPanel, pero la referencia se crea
    // aquí para poder darle el foco desde el mismo toque que abre el panel.
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Botón que abrió el panel (el de móvil o el de escritorio): al
    // cerrar, el foco vuelve a él y quien navega con teclado o lector de
    // pantalla no pierde su sitio.
    const triggerRef = useRef<HTMLButtonElement | null>(null);

    // Abrir el buscador CON el teclado del móvil ya fuera.
    //
    // iPhone (Safari) solo saca el teclado si focus() se llama dentro del
    // propio toque, de forma síncrona: no vale después, en un useEffect,
    // ni tras un await. Pero normalmente setState no pinta al momento:
    // React agrupa los cambios y pinta al acabar el evento, y hasta
    // entonces el panel está cerrado (inert y oculto) y su campo no
    // acepta el foco.
    //
    // flushSync obliga a React a pintar YA lo que haya dentro, así que en
    // la línea siguiente el panel está abierto y el campo se puede
    // enfocar, todavía dentro del toque. Es caro (se salta la agrupación),
    // por eso solo se usa aquí, donde hace falta.
    const openSearch = useCallback((trigger: HTMLButtonElement) => {
        triggerRef.current = trigger;
        flushSync(() => setSearchOpen(true));
        searchInputRef.current?.focus();
    }, []);

    // useCallback guarda la misma función entre renders: SearchPanel la
    // usa dentro de un useEffect y, si cambiara en cada render, el
    // efecto se volvería a ejecutar sin necesidad.
    const closeSearch = useCallback(() => {
        setSearchOpen(false);
        triggerRef.current?.focus();
    }, []);

    return (
        <HeaderSearchContext.Provider value={{ searchOpen, openSearch }}>
            {children}
            <SearchPanel
                open={searchOpen}
                onClose={closeSearch}
                inputRef={searchInputRef}
                brands={brands}
                departments={departments}
                whatsappUrl={whatsappUrl}
            />
        </HeaderSearchContext.Provider>
    );
}

type HeaderSearchButtonProps = {
    // El aspecto lo pone quien lo coloca (la barra o la franja)
    className: string;
};

// Parece un campo, pero es un botón: abre la pantalla de búsqueda
// (especificación: "al tocarlo abre la pantalla de búsqueda"), donde
// está el campo de verdad.
export function HeaderSearchButton({ className }: HeaderSearchButtonProps) {
    const { searchOpen, openSearch } = useContext(HeaderSearchContext);

    return (
        <button
            type="button"
            className={className}
            // event.currentTarget es el propio <button>: así el proveedor
            // sabe a cuál devolver el foco al cerrar
            onClick={(event) => openSearch(event.currentTarget)}
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            aria-controls="search-panel"
        >
            {/* Lupa en SVG: el carácter ⌕ salía demasiado pequeño */}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Buscar producto o marca
        </button>
    );
}
