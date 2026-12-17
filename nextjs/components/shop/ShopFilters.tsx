"use client";

import CloseButton from "@/components/CloseButton";

import {
    useCallback,
    useEffect,
    useOptimistic,
    useRef,
    useState,
    useTransition,
} from "react";
import { useRouter } from "next/navigation";

import useIsDesktop from "@/hooks/useIsDesktop";
import usePanelHistory from "@/hooks/usePanelHistory";
import { inertOutside } from "@/utils/inertOutside";

import type { Facet } from "@/types/product";
import {
    clearFilters,
    selectedValues,
    setParam,
    toggleFilter,
    withQuery,
} from "@/utils/filterUrl";
import styles from "./Shop.module.css";

// Los valores son los que acepta el endpoint /products (orderby)
const SORT_OPTIONS = [
    { value: "", label: "Destacados" },
    { value: "price", label: "Menor precio" },
    { value: "price-desc", label: "Mayor precio" },
];

type ShopFiltersProps = {
    facets: Facet[];
    // Ruta de la categoría sin filtros: "/tienda/bebidas/"
    basePath: string;
    // Query actual sin page: "brand=perrier&envase=vidrio"
    queryString: string;
    // Productos que cumplen los filtros actuales
    total: number;
};

// Barra de la tienda (botón Filtros + orden) y panel de filtros.
//
// Móvil: los filtros son un panel a pantalla completa que se abre con el
// botón "Filtros". Escritorio (Figma D2): el mismo <aside> se queda fijo
// como columna a la izquierda de los productos, siempre visible, y cada
// casilla se aplica al marcarla (ya era así). Es el mismo HTML con otro
// CSS: no se duplica la lista de facetas.
//
// El estado de los filtros vive en la URL, no en useState: marcar una
// casilla cambia la URL con router.push, Next vuelve a pintar la
// página en el servidor y llegan productos, facetas y conteos nuevos.
export default function ShopFilters({
    facets,
    basePath,
    queryString,
    total,
}: ShopFiltersProps) {
    const router = useRouter();

    // isPending: true mientras Next trae la página filtrada del servidor
    const [isPending, startTransition] = useTransition();

    // La casilla se marca AL INSTANTE, sin esperar al servidor. Cuando
    // llega la respuesta, queryString (la de verdad) sustituye a esta.
    const [optimisticQuery, setOptimisticQuery] = useOptimistic(queryString);

    const [isOpen, setIsOpen] = useState(false);

    // Móvil: atrás cierra el panel de filtros (hooks/usePanelHistory).
    // La X, Escape, el fondo y "Ver N productos" usan dismiss.
    const closeFilters = useCallback(() => setIsOpen(false), []);
    const { dismiss } = usePanelHistory({ isOpen, onClose: closeFilters });

    // En escritorio la columna no es un diálogo (ver hooks/useIsDesktop)
    const isDesktop = useIsDesktop();

    // Si se agranda la ventana con el panel abierto, se cierra: en
    // escritorio ya no hay panel, y quedaría la página sin scroll.
    // Patrón "estado derivado" (sin useEffect): se corrige en el render.
    if (isDesktop && isOpen) {
        setIsOpen(false);
    }

    // ¿Está la barra pegada arriba? Solo entonces lleva la línea de abajo.
    // Se compara su posición en pantalla con su "top" de sticky: si ha
    // llegado a él, está pegada. (Un IntersectionObserver no sirve bien
    // aquí: el punto de pegado cambia cuando la subnav entra y sale.)
    const toolbarRef = useRef<HTMLDivElement>(null);
    const [isStuck, setIsStuck] = useState(false);

    useEffect(() => {
        const toolbar = toolbarRef.current;
        if (toolbar === null) {
            return;
        }
        let frameRequested = false;

        function update() {
            frameRequested = false;
            if (toolbar === null) {
                return;
            }
            const stickyTop = parseFloat(getComputedStyle(toolbar).top);
            const currentTop = toolbar.getBoundingClientRect().top;
            // 1 px de tolerancia por los decimales; y nunca con la página arriba del todo
            setIsStuck(window.scrollY > 0 && currentTop <= stickyTop + 1);
        }

        // Como en useHideOnScroll: como mucho un cálculo por fotograma
        function onScroll() {
            if (!frameRequested) {
                frameRequested = true;
                requestAnimationFrame(update);
            }
        }

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    const closeRef = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);

    const query = new URLSearchParams(optimisticQuery);
    const facetSlugs = facets.map((facet) => facet.slug);

    const activeCount = facets.reduce(
        (sum, facet) => sum + selectedValues(query, facet.slug).length,
        0
    );

    // ¿Hay que subir al principio de la lista cuando llegue el resultado?
    // useRef y no useState: es una nota para el efecto de abajo, no algo
    // que se pinte.
    const scrollToResultsRef = useRef(false);

    function navigate(next: URLSearchParams) {
        scrollToResultsRef.current = true;

        startTransition(() => {
            setOptimisticQuery(next.toString());
            // Filtrar u ordenar añade un paso al historial (especificación):
            // atrás deshace el último filtro y recupera la lista de antes.
            // Con el panel de móvil abierto, replace: el resultado ocupa
            // el paso del panel, así cada visita al panel es UN paso (al
            // cerrarlo, atrás vuelve a la lista sin esos filtros).
            // scroll: false: la página no salta arriba al filtrar
            const href = withQuery(basePath, next);
            if (isOpen) {
                router.replace(href, { scroll: false });
            } else {
                router.push(href, { scroll: false });
            }
        });
    }

    // Tras filtrar u ordenar: si el principio de la lista quedó por
    // encima de lo que se ve, la página sube justo hasta él.
    //
    // POR QUÉ: filtrar no lleva arriba del todo (scroll: false, para no
    // perder la barra ni el sitio), pero si estabas muy abajo y el
    // filtro deja 3 productos, te quedabas mirando un hueco vacío y
    // parecía que la sección había desaparecido (Pablo, 2026-12-17).
    //
    // Espera a que llegue la página nueva (isPending false) y, en móvil,
    // a que se cierre el panel: con él abierto la lista no se ve.
    useEffect(() => {
        if (!scrollToResultsRef.current || isPending || isOpen) return;
        scrollToResultsRef.current = false;

        const results = document.querySelector<HTMLElement>("[data-shop-results]");
        const toolbar = toolbarRef.current;
        if (results === null || toolbar === null) return;

        // Dónde tiene que quedar el principio de la lista: justo bajo la
        // barra de Ordenar, pegada bajo la cabecera y la fila de
        // departamentos. Esa fila puede estar escondida ahora, pero al
        // subir la página vuelve a salir: se cuenta con su alto entero.
        const rootStyle = getComputedStyle(document.documentElement);
        const subnavOffset = parseFloat(rootStyle.getPropertyValue("--subnav-offset")) || 0;
        const subnavHeight = parseFloat(rootStyle.getPropertyValue("--subnav-height")) || 0;
        const toolbarStyle = getComputedStyle(toolbar);
        const toolbarTop = parseFloat(toolbarStyle.top) - subnavOffset + subnavHeight;
        const wantedTop = toolbarTop + toolbar.offsetHeight + (parseFloat(toolbarStyle.marginBottom) || 0);

        const currentTop = results.getBoundingClientRect().top;

        // El principio ya se ve (o está más abajo): no se mueve nada
        if (currentTop >= wantedTop - 1) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({
            top: window.scrollY + currentTop - wantedTop,
            behavior: reduceMotion ? "auto" : "smooth",
        });
    }, [isPending, isOpen, queryString]);

    // Abierto: foco en la X, Escape cierra y la página no hace scroll.
    // Al cerrar, el foco vuelve al botón "Filtros".
    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement as HTMLElement | null;
        closeRef.current?.focus();

        // Móvil: el resto de la página, inerte (el tabulador no sale del
        // panel). En escritorio es una columna, no un diálogo.
        const restoreInert = !isDesktop && drawerRef.current
            ? inertOutside(drawerRef.current, [overlayRef.current])
            : null;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") dismiss();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
            // Primero se quita inert: un botón inerte no acepta el foco
            restoreInert?.();
            previousFocus?.focus();
        };
    }, [isOpen, dismiss, isDesktop]);

    return (
        <>
            <div ref={toolbarRef} className={styles.toolbar} data-stuck={isStuck}>
                {facets.length > 0 && (
                    <button
                        type="button"
                        className={styles.filterButton}
                        aria-haspopup="dialog"
                        onClick={() => setIsOpen(true)}
                    >
                        <FunnelIcon />
                        Filtros
                        {activeCount > 0 && (
                            <span className={styles.filterBadge}>
                                {activeCount}
                            </span>
                        )}
                    </button>
                )}

                {/* "Actualizando…" solo para el lector de pantalla. Antes se
                    veía y era un elemento más de la fila: al aparecer le
                    quitaba sitio al orden y lo descuadraba (Pablo,
                    2026-12-09). Ahora:
                    - está SIEMPRE montado y solo cambia su texto: un
                      role="status" que aparece de golpe no siempre se
                      anuncia; uno que ya existe y cambia, sí;
                    - no ocupa sitio (oculto a la vista, como "Ordenar");
                    - a la vista, el aviso es el propio orden atenuado. */}
                <span className={styles.pending} role="status">
                    {isPending ? "Actualizando…" : ""}
                </span>

                <label className={styles.sort}>
                    <span className={styles.sortLabel}>Ordenar</span>
                    <span className={styles.sortControl} data-pending={isPending}>
                        <SortIcon />
                        <select
                            className={styles.sortSelect}
                            value={query.get("orderby") ?? ""}
                            onChange={(event) =>
                                navigate(setParam(query, "orderby", event.target.value))
                            }
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <CaretIcon />
                    </span>
                </label>
            </div>

            {/* Siempre montado, como la cesta: así el CSS anima entrada y salida */}
            <div
                ref={overlayRef}
                className={styles.overlay}
                data-open={isOpen}
                onClick={dismiss}
            />

            {/* Sin facetas (alguna categoría pequeña) no hay columna ni
                panel: el botón "Filtros" tampoco sale.
                En móvil, el <aside> es un diálogo modal oculto mientras
                está cerrado. En escritorio, una columna normal de la
                página: sin role de diálogo y nunca oculta. undefined = el
                atributo no se pone. */}
            {facets.length > 0 && (
                <aside
                    ref={drawerRef}
                    className={styles.drawer}
                    data-open={isOpen}
                    aria-hidden={isDesktop ? undefined : !isOpen}
                    role={isDesktop ? undefined : "dialog"}
                    aria-modal={isDesktop ? undefined : true}
                    aria-labelledby="filters-drawer-title"
                >
                    <header className={styles.drawerHeader}>
                        <h2 id="filters-drawer-title" className={styles.drawerTitle}>
                            Filtros
                        </h2>

                        <CloseButton
                            ref={closeRef}
                            aria-label="Cerrar los filtros"
                            onClick={dismiss}
                        />
                    </header>

                    <div className={styles.drawerBody}>
                        {facets.map((facet) => {
                            const selected = selectedValues(query, facet.slug);

                            return (
                                <fieldset key={facet.slug} className={styles.facet}>
                                    <legend className={styles.facetTitle}>
                                        {facet.name}
                                        {selected.length > 0 && (
                                            <span
                                                className={styles.facetCount}
                                                aria-label={`${selected.length} seleccionados`}
                                            >
                                                {selected.length}
                                            </span>
                                        )}
                                    </legend>

                                    {/* Chips: cada uno es un <label> con su casilla dentro.
                                        La casilla es invisible, pero sigue funcionando con
                                        clic, teclado y lectores de pantalla. */}
                                    <ul className={styles.chipList}>
                                        {facet.options.map((option) => {
                                            const checked = selected.includes(option.slug);
                                            // 0 productos: no se puede marcar (sí desmarcar)
                                            const disabled = !checked && option.count === 0;

                                            return (
                                                <li key={option.slug}>
                                                    <label
                                                        className={styles.chip}
                                                        data-checked={checked}
                                                        data-disabled={disabled}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            className={styles.chipInput}
                                                            checked={checked}
                                                            disabled={disabled}
                                                            onChange={() =>
                                                                navigate(
                                                                    toggleFilter(
                                                                        query,
                                                                        facet.slug,
                                                                        option.slug
                                                                    )
                                                                )
                                                            }
                                                        />
                                                        {option.name}
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                </fieldset>
                            );
                        })}
                    </div>

                    <footer className={styles.drawerFooter}>
                        {activeCount > 0 && (
                            <button
                                type="button"
                                className={styles.clearButton}
                                onClick={() => navigate(clearFilters(query, facetSlugs))}
                            >
                                Limpiar
                            </button>
                        )}

                        {/* Siempre "Ver N productos", sin "Actualizando…" (Pablo,
                            2026-12-09). Mientras llega el total nuevo, un brillo
                            recorre todo el texto, como los importes del carrito
                            (ui/pending, variante para fondo de color). */}
                        <button
                            type="button"
                            className={styles.applyButton}
                            onClick={dismiss}
                        >
                            <span className={styles.applyLabel} data-pending={isPending}>
                                Ver {total} {total === 1 ? "producto" : "productos"}
                            </span>
                        </button>

                        {/* El lector de pantalla no se entera de que cambia el
                            texto de un botón: este aviso oculto (siempre montado,
                            solo cambia el texto) le dice el total nuevo. Va
                            dentro del panel porque, con aria-modal, lo de fuera
                            no se lee. */}
                        <span className={styles.pending} role="status">
                            {isPending ? "" : `${total} ${total === 1 ? "producto" : "productos"}`}
                        </span>
                    </footer>
                </aside>
            )}
        </>
    );
}

// ---------- Iconos ----------
// Decorativos (aria-hidden): el texto del botón y la etiqueta "Ordenar"
// ya dicen qué hace cada control. currentColor: toman el color del texto.

function FunnelIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function SortIcon() {
    return (
        <svg className={styles.sortIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M8 4v15M8 4L4.5 7.5M8 4l3.5 3.5M16 20V5M16 20l-3.5-3.5M16 20l3.5-3.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function CaretIcon() {
    return (
        <svg className={styles.sortCaret} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 4h8L6 9z" fill="currentColor" />
        </svg>
    );
}
