"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import UnderlineNav from "@/components/ui/UnderlineNav";
import useHideOnScroll from "@/hooks/useHideOnScroll";
import type { BrandSummary } from "@/types/brand";
import { categoryPath } from "@/utils/categoryPath";
import BrandsPanel from "./BrandsPanel";
import type { MenuDepartment } from "./MobileMenu";
import SearchPanel from "./search/SearchPanel";
import styles from "./HeaderSubnav.module.css";

type HeaderSubnavProps = {
    departments: MenuDepartment[];
    brands: BrandSummary[];
    // Para "¿No lo encuentras? Escríbenos" del buscador ("" si no hay)
    whatsappUrl: string;
};

// Franja bajo la cabecera: buscador + fila de departamentos.
// Se esconde al bajar y vuelve al subir (ver useHideOnScroll).
export default function HeaderSubnav({ departments, brands, whatsappUrl }: HeaderSubnavProps) {
    const pathname = usePathname();
    const hidden = useHideOnScroll();
    const [brandsOpen, setBrandsOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    // useCallback guarda la misma función entre renders. BrandsPanel la
    // usa dentro de un useEffect: si cambiara en cada render, el efecto
    // se volvería a ejecutar sin necesidad.
    const closeBrands = useCallback(() => setBrandsOpen(false), []);
    // Al cerrar el buscador, el foco vuelve al botón que lo abrió: quien
    // navega con teclado o lector de pantalla no pierde su sitio.
    const searchButtonRef = useRef<HTMLButtonElement>(null);
    const closeSearch = useCallback(() => {
        setSearchOpen(false);
        searchButtonRef.current?.focus();
    }, []);

    // El campo del buscador vive en SearchPanel, pero la referencia se crea
    // aquí para poder darle el foco desde el toque que abre el panel.
    const searchInputRef = useRef<HTMLInputElement>(null);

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
    function openSearch() {
        flushSync(() => setSearchOpen(true));
        searchInputRef.current?.focus();
    }

    // Publica cuánto tapa la franja en la variable CSS --subnav-offset de
    // <html>: su alto si se ve, 0 si está escondida. La usan elementos
    // que se pegan debajo (la barra de Filtros de la tienda), así hay un
    // solo vigilante del scroll y nunca se desincronizan. Como un evento
    // de C# al que se suscribe quien lo necesite, pero en CSS.
    const subnavRef = useRef<HTMLDivElement>(null);
    const [subnavHeight, setSubnavHeight] = useState(0);

    // El alto puede cambiar (girar el móvil, zoom de texto): se mide con
    // ResizeObserver en vez de escribirlo a mano
    useEffect(() => {
        const subnav = subnavRef.current;
        if (subnav === null) {
            return;
        }
        const observer = new ResizeObserver(() => setSubnavHeight(subnav.offsetHeight));
        observer.observe(subnav);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty("--subnav-offset", hidden ? "0px" : `${subnavHeight}px`);
    }, [hidden, subnavHeight]);

    // Departamentos en el formato del menú. Se añade "/" por si la ruta
    // llega sin barra final: "/tienda/bebidas" + "/" empieza por
    // "/tienda/bebidas/"
    const departmentItems = departments.map((department) => {
        const href = categoryPath(department.path);
        return {
            href,
            label: department.name,
            active: `${pathname}/`.startsWith(href),
        };
    });

    return (
        <>
            <div
                ref={subnavRef}
                className={styles.subnav}
                data-hidden={hidden}
            >
                {/* Parece un campo, pero es un botón: abre la pantalla de
                    búsqueda (especificación: "al tocarlo abre la pantalla
                    de búsqueda"), donde está el campo de verdad. */}
                <button
                    ref={searchButtonRef}
                    type="button"
                    className={styles.search}
                    onClick={openSearch}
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

                {/* Menú de texto con subrayado, el mismo de la zona de
                    usuario (Pablo, 2026-12-09). Solo hay activo dentro de
                    /tienda/<departamento>/: en la home, la ficha o el
                    carrito ninguno sale marcado. */}
                <div className={styles.departments}>
                    <UnderlineNav items={departmentItems} ariaLabel="Departamentos">
                        {/* Ofertas irá aquí cuando exista su página */}

                        {/* "Marcas ▾" no es un link: abre un panel. Por eso es
                            un <button> y nunca lleva subrayado. La rayita
                            vertical que lo separa es un ::before del <li>. */}
                        <li className={styles.brandsItem}>
                            <button
                                type="button"
                                className={styles.brandsButton}
                                onClick={() => setBrandsOpen(true)}
                                aria-haspopup="dialog"
                                aria-expanded={brandsOpen}
                                aria-controls="brands-panel"
                            >
                                <span>
                                    Marcas <span aria-hidden="true">▾</span>
                                </span>
                            </button>
                        </li>
                    </UnderlineNav>
                </div>
            </div>

            <BrandsPanel brands={brands} open={brandsOpen} onClose={closeBrands} />
            <SearchPanel
                open={searchOpen}
                onClose={closeSearch}
                inputRef={searchInputRef}
                brands={brands}
                departments={departments}
                whatsappUrl={whatsappUrl}
            />
        </>
    );
}
