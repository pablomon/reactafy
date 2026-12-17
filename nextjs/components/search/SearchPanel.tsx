"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { createPortal } from "react-dom";

import BrandsGrid from "@/components/BrandsGrid";
import CartListCard from "@/components/CartListCard";
import CloseButton from "@/components/CloseButton";
import type { MenuDepartment } from "@/components/MobileMenu";
import Chip from "@/components/ui/Chip";
import useIsDesktop from "@/hooks/useIsDesktop";
import type { SearchCombobox } from "@/hooks/useSearchCombobox";
import { usePopularProducts } from "@/hooks/useSearchSuggestions";
import type { BrandSummary } from "@/types/brand";
import { categoryPath } from "@/utils/categoryPath";
import { groupBrandsByType } from "@/utils/groupBrandsByType";
import { inertOutside } from "@/utils/inertOutside";
import { searchPath } from "@/utils/searchPath";
import { SEARCH_MAX_LENGTH } from "@/utils/security/toSafeSearchQuery";
import styles from "./SearchPanel.module.css";

type SearchPanelProps = {
    open: boolean;
    onClose: () => void;
    // Texto, sugerencias y teclado: viven fuera (HeaderSearchProvider)
    // porque en escritorio el campo es el de la barra, no uno del panel
    combobox: SearchCombobox;
    // Referencia al campo de MÓVIL, creada por quien abre el panel: así
    // puede darle el foco DENTRO del mismo toque que lo abre.
    // RefObject es una "caja" { current } que React rellena con el <input>.
    inputRef: RefObject<HTMLInputElement | null>;
    brands: BrandSummary[];
    departments: MenuDepartment[];
    // "" si la tienda no tiene WhatsApp configurado
    whatsappUrl: string;
};

// Pantalla de búsqueda (Figma 7, 8 y 9).
//   - Móvil: baja desde arriba, a pantalla completa, con su propio campo
//     (diálogo modal, como el panel de marcas).
//   - Escritorio: aparece DEBAJO de la barra de la cabecera, sin campo:
//     se escribe en el de la barra (HeaderSearchBar). Ya no es un
//     diálogo modal, porque el campo que lo maneja queda fuera de él.
//
// ACCESIBILIDAD: patrón "combobox con listbox" de la W3C (ARIA APG).
// El foco se queda SIEMPRE en el campo; las flechas mueven una opción
// "señalada" que el lector de pantalla anuncia gracias a
// aria-activedescendant. Las tarjetas de producto llevan botones (el
// stepper) y una opción de listbox no puede contener controles, así que
// los productos van en una lista normal debajo, alcanzable con Tab.
export default function SearchPanel({ open, onClose, combobox, inputRef, brands, departments, whatsappUrl }: SearchPanelProps) {
    const pathname = usePathname();
    const isDesktop = useIsDesktop();
    const panelRef = useRef<HTMLDivElement>(null);

    const {
        text, changeText, query, status, results, prices, options, active,
        setActiveIndex, total, nothingFound, go, handleKeyDown, handleSubmit,
    } = combobox;

    const popular = usePopularProducts(open && nothingFound);

    // Marcas por tipo, cada tipo ordenado por ventas (la especificación
    // lo pide así en el buscador; el panel "Marcas ▾" sigue de la A a la Z)
    const groups = groupBrandsByType(brands).map((group) => ({
        ...group,
        brands: [...group.brands].sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0)),
    }));

    // Abierto: foco en el campo, Escape cierra y la página no hace scroll.
    useEffect(() => {
        if (!open) return;

        // Móvil: respaldo por si el campo no tiene ya el foco (se lo da
        // HeaderSearchButton al abrir). En escritorio el foco está en el
        // campo de la barra y ahí se queda.
        if (!isDesktop) {
            inputRef.current?.focus();
        }

        // Móvil (pantalla completa, diálogo modal): el resto de la página
        // queda inerte y el tabulador no sale del buscador. En escritorio
        // no: el campo está en la cabecera y debe seguir usable.
        const restoreInert = !isDesktop && panelRef.current
            ? inertOutside(panelRef.current)
            : null;

        function onKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
            restoreInert?.();
        };
    }, [open, onClose, inputRef, isDesktop]);

    // Se cierra al llegar a otra página (tocar una tarjeta, una marca…).
    // Se guarda la ruta anterior en una ref para no cerrarlo al montar.
    const lastPathname = useRef(pathname);
    useEffect(() => {
        if (lastPathname.current !== pathname) {
            lastPathname.current = pathname;
            onClose();
        }
    }, [pathname, onClose]);

    // Lo que anuncia el lector de pantalla al cambiar los resultados
    let announcement = "";
    if (status === "ready" && results) {
        announcement = nothingFound
            ? "Sin resultados"
            : `${options.length} sugerencias y ${total} productos`;
    } else if (status === "error") {
        announcement = "No se pudo buscar";
    }

    // Mismo truco que BrandsPanel: en el servidor no hay document.body
    const isClient = useSyncExternalStore(subscribeNothing, () => true, () => false);

    // Escritorio: zona de la página con nombre (region), no diálogo.
    // Móvil: diálogo modal a pantalla completa.
    // Es un objeto con los atributos que luego se "esparcen" en el <div>
    // con {...dialogProps} (spread: como pasar todas las propiedades de
    // un objeto de golpe).
    const dialogProps = isDesktop
        ? { role: "region", "aria-label": "Resultados de la búsqueda" }
        : { role: "dialog", "aria-modal": true, "aria-label": "Buscar" };

    const panel = (
        <div
            ref={panelRef}
            id="search-panel"
            className={styles.panel}
            data-open={open}
            {...dialogProps}
            inert={!open}
        >
            {/* Campo propio solo en móvil: en escritorio se usa el de la barra */}
            {!isDesktop && (
                <form role="search" action="/buscar/" method="get" className={styles.head} onSubmit={handleSubmit}>
                    <div className={styles.field}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                            <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        <input
                            ref={inputRef}
                            type="search"
                            name="q"
                            value={text}
                            onChange={(event) => changeText(event.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Buscar producto o marca"
                            aria-label="Buscar producto o marca"
                            role="combobox"
                            aria-expanded={options.length > 0}
                            aria-controls={options.length > 0 ? "search-listbox" : undefined}
                            aria-autocomplete="list"
                            aria-activedescendant={active >= 0 ? options[active].id : undefined}
                            // Teclado del móvil: tecla "Buscar" y sin autocorrector
                            enterKeyHint="search"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            maxLength={SEARCH_MAX_LENGTH}
                            className={styles.input}
                        />
                    </div>
                    <CloseButton aria-label="Cerrar el buscador" onClick={() => onClose()} />
                </form>
            )}

            {/* Solo para lectores de pantalla: aria-live lee los cambios */}
            <p className={styles.visuallyHidden} aria-live="polite">{announcement}</p>

            <div className={styles.body}>
                {/* Escritorio: el campo está en la barra, pero la ✕ va en el
                    panel, arriba a la derecha (Pablo, 2026-12-15). Va DENTRO
                    del cuerpo (fila pegajosa de alto 0, ver CSS) para que
                    respete su ancho de contenido, también cuando sale la
                    barra de scroll. */}
                {isDesktop && (
                    <div className={styles.desktopCloseRow}>
                        <CloseButton aria-label="Cerrar el buscador" onClick={() => onClose()} />
                    </div>
                )}
                {/* Pantalla 7 · Al tocar: departamentos y marcas por tipo */}
                {/* h2 porque el panel es la "página" (diálogo "Buscar") y los
                    tipos de marca de BrandsGrid ya son h3: así la jerarquía
                    que oye el lector de pantalla es Departamentos / Marcas ›
                    Agua, Cerveza… aria-labelledby nombra cada zona con su
                    título visible, sin repetir el texto en un aria-label. */}
                {query === null && (
                    <>
                        <h2 id="search-departments-title" className={styles.sectionTitle}>Departamentos</h2>
                        <nav aria-labelledby="search-departments-title" className={styles.departments}>
                            {departments.map((department) => (
                                <Chip key={department.name} label={department.name} href={categoryPath(department.path)} />
                            ))}
                        </nav>

                        <section aria-labelledby="search-brands-title">
                            <h2 id="search-brands-title" className={styles.sectionTitle}>Marcas</h2>
                            <BrandsGrid groups={groups} />
                        </section>
                    </>
                )}

                {/* Pantalla 8 · Escribiendo */}
                {query !== null && results && !nothingFound && (
                    <div className={styles.results} data-loading={status === "loading"}>
                        <div id="search-listbox" role="listbox" aria-label="Sugerencias" className={styles.options}>
                            {options.map((option, index) => (
                                <div
                                    key={option.id}
                                    id={option.id}
                                    role="option"
                                    aria-selected={index === active}
                                    tabIndex={-1}
                                    className={styles.option}
                                    // Con el teclado no se llega aquí: las flechas y
                                    // Enter se manejan desde el campo (handleKeyDown)
                                    onClick={() => go(option.href)}
                                    onMouseEnter={() => setActiveIndex(index)}
                                >
                                    {option.kind === "brand" ? (
                                        <>
                                            <span className={styles.optionLogo}>
                                                {option.image && <Image src={option.image} alt="" width={40} height={40} />}
                                            </span>
                                            <span>
                                                <strong>{option.name}</strong>
                                                <span className={styles.optionHint}> · ver todos sus productos</span>
                                            </span>
                                        </>
                                    ) : (
                                        <span>
                                            <strong>{option.name}</strong>
                                            {option.parent && <span className={styles.optionHint}> · en {option.parent}</span>}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>

                        {results.products.length > 0 && (
                            <section aria-labelledby="search-products-title">
                                <h2 id="search-products-title" className={styles.sectionTitle}>Productos</h2>
                                <ul className={styles.products}>
                                    {results.products.map((product) => (
                                        <li key={product.id}>
                                            <CartListCard product={product} price={prices[product.id]} />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {total > 0 && (
                            <Link href={searchPath(query)} className={styles.seeAll} onClick={() => onClose()}>
                                Ver {total === 1 ? "el resultado" : `los ${total} resultados`} →
                            </Link>
                        )}
                    </div>
                )}

                {/* Pantalla 9 · Sin resultados */}
                {query !== null && nothingFound && (
                    <div className={styles.empty}>
                        {/* {query} es texto: React lo escapa, nunca se pinta como HTML */}
                        <p className={styles.emptyTitle}>No encontramos nada para «{query}»</p>
                        <p className={styles.emptyText}>Revisa cómo está escrito o mira por departamento.</p>

                        <nav aria-label="Departamentos" className={styles.departments}>
                            {departments.map((department) => (
                                <Chip key={department.name} label={department.name} href={categoryPath(department.path)} />
                            ))}
                        </nav>

                        {whatsappUrl && (
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
                                ¿No lo encuentras? Escríbenos por WhatsApp
                            </a>
                        )}

                        {popular && popular.products.length > 0 && (
                            <section aria-labelledby="search-popular-title">
                                <h2 id="search-popular-title" className={styles.sectionTitle}>Los más pedidos</h2>
                                <ul className={styles.products}>
                                    {popular.products.map((product) => (
                                        <li key={product.id}>
                                            <CartListCard product={product} price={popular.prices[product.id]} />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>
                )}

                {query !== null && status === "error" && (
                    <p className={styles.error}>No hemos podido buscar ahora mismo. Inténtalo de nuevo en unos segundos.</p>
                )}
            </div>
        </div>
    );

    // Móvil: al final del <body> (portal), por encima de todo. Escritorio:
    // donde se declara, detrás del campo de la barra (ver HeaderSearchBar).
    return isClient && !isDesktop ? createPortal(panel, document.body) : panel;
}

function subscribeNothing() {
    return () => {};
}
