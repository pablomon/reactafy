"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FocusEvent, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";

import { useSearchCombobox, type SearchCombobox } from "@/hooks/useSearchCombobox";
import useIsDesktop from "@/hooks/useIsDesktop";
import usePanelHistory from "@/hooks/usePanelHistory";
import type { BrandSummary } from "@/types/brand";
import { SEARCH_MAX_LENGTH } from "@/utils/security/toSafeSearchQuery";
import type { MenuDepartment } from "./MobileMenu";
import PanelBackdrop from "./PanelBackdrop";
import SearchPanel from "./search/SearchPanel";

// Buscador de la cabecera, en tres piezas que comparten estado:
//
//   - HeaderSearchProvider: guarda si el panel está abierto y el texto
//     escrito (useSearchCombobox). No pinta nada propio.
//   - HeaderSearchButton (MÓVIL, en la franja de debajo): parece un
//     campo pero es un botón; abre el panel a pantalla completa, que
//     lleva dentro su propio campo.
//   - HeaderSearchBar (ESCRITORIO, en la barra principal): un campo de
//     verdad. Al pulsarlo, el panel aparece DEBAJO de la barra, sin
//     campo propio: se escribe en el de la barra (Pablo, 2026-12-15).
//     También es quien coloca el panel en la página.
//
// ¿Por qué un contexto? Los botones y el campo viven en ramas distintas
// del árbol (la barra y la franja) y todos manejan el mismo buscador.
// Un contexto de React es como un servicio registrado en la inyección
// de dependencias de C#: el proveedor lo crea y cualquier componente de
// dentro lo pide con useContext, sin pasarlo de mano en mano por props.

type CloseOptions = {
    // Devolver el foco a quien abrió el buscador (sí con Escape o ✕; no
    // si se cerró porque el usuario pulsó o tabuló a otra cosa: quitarle
    // el foco de donde lo acaba de poner sería un tirón)
    restoreFocus: boolean;
};

type HeaderSearchContextValue = {
    searchOpen: boolean;
    openSearch: (trigger: HTMLButtonElement) => void;
    openFromBar: (input: HTMLInputElement) => void;
    closeSearch: (options?: CloseOptions) => void;
    combobox: SearchCombobox;
    // Campo del panel de móvil (en escritorio no se pinta)
    panelInputRef: RefObject<HTMLInputElement | null>;
    brands: BrandSummary[];
    departments: MenuDepartment[];
    whatsappUrl: string;
};

// Sin valor por defecto útil: el buscador no puede funcionar fuera del
// proveedor (necesita el estado), así que es mejor que falle en
// desarrollo a que no haga nada en silencio.
const HeaderSearchContext = createContext<HeaderSearchContextValue | null>(null);

function useHeaderSearch(): HeaderSearchContextValue {
    const value = useContext(HeaderSearchContext);
    if (value === null) {
        throw new Error("El buscador de la cabecera tiene que ir dentro de HeaderSearchProvider");
    }
    return value;
}

type HeaderSearchProviderProps = {
    brands: BrandSummary[];
    departments: MenuDepartment[];
    // Para "¿No lo encuentras? Escríbenos" del buscador ("" si no hay)
    whatsappUrl: string;
    children: ReactNode;
};

export function HeaderSearchProvider({ brands, departments, whatsappUrl, children }: HeaderSearchProviderProps) {
    const [searchOpen, setSearchOpen] = useState(false);

    // El campo del panel de móvil vive en SearchPanel, pero la referencia
    // se crea aquí para poder darle el foco desde el mismo toque que abre
    // el panel.
    const panelInputRef = useRef<HTMLInputElement>(null);

    // Quien abrió el panel (botón de móvil o campo de escritorio): al
    // cerrar con Escape, el foco vuelve a él y quien navega con teclado o
    // lector de pantalla no pierde su sitio.
    const triggerRef = useRef<HTMLElement | null>(null);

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
        panelInputRef.current?.focus();
    }, []);

    // Escritorio: el foco ya está en el campo de la barra (el usuario lo
    // ha pulsado o está escribiendo en él), así que basta con abrir.
    const openFromBar = useCallback((input: HTMLInputElement) => {
        triggerRef.current = input;
        setSearchOpen(true);
    }, []);

    // Cierre de verdad (solo estado de React). Las opciones del cierre
    // llegan por una ref porque el cierre puede venir del botón atrás
    // (popstate), que no sabe nada de ellas.
    const closeOptionsRef = useRef<CloseOptions | undefined>(undefined);

    const closeNow = useCallback(() => {
        setSearchOpen(false);
        const restoreFocus = closeOptionsRef.current?.restoreFocus ?? true;   // ?? = el ?? de C#
        closeOptionsRef.current = undefined;
        if (restoreFocus) {
            triggerRef.current?.focus();
        }
    }, []);

    // Móvil: el buscador es un panel a pantalla completa y atrás lo
    // cierra (hooks/usePanelHistory). Escritorio: es un desplegable bajo
    // la barra y no toca el historial.
    const isDesktop = useIsDesktop();
    const { dismiss } = usePanelHistory({
        isOpen: searchOpen,
        onClose: closeNow,
        enabled: !isDesktop,
    });

    // useCallback guarda la misma función entre renders: SearchPanel la
    // usa dentro de un useEffect y, si cambiara en cada render, el
    // efecto se volvería a ejecutar sin necesidad.
    //
    // `options?: CloseOptions` = parámetro opcional, como un parámetro
    // con valor por defecto en C# (CloseOptions? options = null).
    const closeSearch = useCallback((options?: CloseOptions) => {
        closeOptionsRef.current = options;
        dismiss();
    }, [dismiss]);

    const combobox = useSearchCombobox(closeSearch);

    return (
        <HeaderSearchContext.Provider
            value={{ searchOpen, openSearch, openFromBar, closeSearch, combobox, panelInputRef, brands, departments, whatsappUrl }}
        >
            {children}
        </HeaderSearchContext.Provider>
    );
}

type HeaderSearchButtonProps = {
    // El aspecto lo pone quien lo coloca (la franja de móvil)
    className: string;
};

// MÓVIL. Parece un campo, pero es un botón: abre la pantalla de búsqueda
// (especificación: "al tocarlo abre la pantalla de búsqueda"), donde
// está el campo de verdad.
export function HeaderSearchButton({ className }: HeaderSearchButtonProps) {
    const { searchOpen, openSearch } = useHeaderSearch();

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
            <SearchIcon />
            Buscar producto o marca
        </button>
    );
}

type HeaderSearchBarProps = {
    // Zona del buscador en la barra (oculta en móvil por CSS)
    className: string;
    fieldClassName: string;
    inputClassName: string;
};

// ESCRITORIO. Campo de verdad en la barra + el panel de resultados.
//
// El panel se pinta aquí, justo detrás del campo, y no al final de la
// cabecera: el orden del HTML es el orden del tabulador, así que con Tab
// se pasa del campo a los resultados, sin cruzar la cuenta, el carrito
// y la fila de departamentos (que quedan tapados por el panel).
// En móvil el panel se "teletransporta" al final del <body> (portal) y
// esta zona está oculta: allí da igual dónde se declare.
export function HeaderSearchBar({ className, fieldClassName, inputClassName }: HeaderSearchBarProps) {
    const { searchOpen, openFromBar, closeSearch, combobox, panelInputRef, brands, departments, whatsappUrl } =
        useHeaderSearch();
    const isDesktop = useIsDesktop();
    const areaRef = useRef<HTMLDivElement>(null);

    // Escritorio, abierto: un clic FUERA del campo y del panel (logo,
    // cuenta, carrito, marquesina) lo cierra. pointerdown y no click:
    // así se cierra antes de que se abra, por ejemplo, el carrito.
    useEffect(() => {
        if (!isDesktop || !searchOpen) return;

        function onPointerDown(event: PointerEvent) {
            // `as Node`: el evento dice EventTarget (algo genérico) y
            // contains() pide un Node. Es un cast, como (Node)target en C#.
            if (!areaRef.current?.contains(event.target as Node)) {
                closeSearch({ restoreFocus: false });
            }
        }

        document.addEventListener("pointerdown", onPointerDown);
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [isDesktop, searchOpen, closeSearch]);

    // Escritorio: si el foco sale de la zona con el teclado (Tab desde el
    // último resultado, Mayús+Tab desde el campo), se cierra.
    // onBlur de React avisa también cuando el foco sale de un hijo (es el
    // evento "focusout" del navegador). relatedTarget = a dónde va el
    // foco; null si se pulsa en un hueco sin foco (eso no cierra).
    function handleBlur(event: FocusEvent<HTMLDivElement>) {
        if (!isDesktop || !searchOpen) return;

        const next = event.relatedTarget;
        if (next !== null && !event.currentTarget.contains(next)) {
            closeSearch({ restoreFocus: false });
        }
    }

    const { text, changeText, options, active, handleKeyDown, handleSubmit } = combobox;

    return (
        <div ref={areaRef} className={className} onBlur={handleBlur}>
            <form role="search" action="/buscar/" method="get" className={fieldClassName} onSubmit={handleSubmit}>
                <SearchIcon />
                <input
                    type="search"
                    name="q"
                    value={text}
                    onChange={(event) => {
                        changeText(event.target.value);
                        // Borrar el texto no abre (ver Escape, abajo)
                        if (!searchOpen && event.target.value !== "") {
                            openFromBar(event.currentTarget);
                        }
                    }}
                    // Abre al pulsar, no al recibir el foco: el foco
                    // también vuelve aquí solo (al cerrar con Escape) y
                    // entonces no debe reabrirse.
                    onPointerDown={(event) => openFromBar(event.currentTarget)}
                    onKeyDown={(event) => {
                        // Escape en un <input type="search"> BORRA el texto
                        // por defecto (y eso lanza onChange). Aquí Escape
                        // solo cierra el panel (lo hace SearchPanel) y el
                        // texto se queda, por si se quiere seguir.
                        if (event.key === "Escape") {
                            event.preventDefault();
                            return;
                        }

                        // Con teclado: la flecha abajo también lo abre
                        if (!searchOpen && event.key === "ArrowDown") {
                            event.preventDefault();
                            openFromBar(event.currentTarget);
                            return;
                        }
                        handleKeyDown(event);
                    }}
                    placeholder="Buscar producto o marca"
                    aria-label="Buscar producto o marca"
                    role="combobox"
                    aria-expanded={searchOpen && options.length > 0}
                    aria-controls={options.length > 0 ? "search-listbox" : "search-panel"}
                    aria-autocomplete="list"
                    aria-activedescendant={searchOpen && active >= 0 ? options[active].id : undefined}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={SEARCH_MAX_LENGTH}
                    className={inputClassName}
                />
            </form>

            {/* Velo bajo el panel (solo se ve en escritorio). Pulsarlo
                cierra: es "fuera" para el pointerdown de arriba. */}
            <PanelBackdrop open={searchOpen} />

            <SearchPanel
                open={searchOpen}
                onClose={closeSearch}
                combobox={combobox}
                inputRef={panelInputRef}
                brands={brands}
                departments={departments}
                whatsappUrl={whatsappUrl}
            />
        </div>
    );
}

// Lupa en SVG: el carácter ⌕ salía demasiado pequeño
function SearchIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}
