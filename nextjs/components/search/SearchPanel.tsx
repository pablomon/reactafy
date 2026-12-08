"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";

import BrandsGrid from "@/components/BrandsGrid";
import CartListCard from "@/components/CartListCard";
import CloseButton from "@/components/CloseButton";
import type { MenuDepartment } from "@/components/MobileMenu";
import Chip from "@/components/ui/Chip";
import { usePopularProducts, useSearchSuggestions } from "@/hooks/useSearchSuggestions";
import type { BrandSummary } from "@/types/brand";
import { brandPath } from "@/utils/brandPath";
import { categoryPath } from "@/utils/categoryPath";
import { groupBrandsByType } from "@/utils/groupBrandsByType";
import { searchPath } from "@/utils/searchPath";
import { SEARCH_MAX_LENGTH, toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";
import styles from "./SearchPanel.module.css";

type SearchPanelProps = {
    open: boolean;
    onClose: () => void;
    // Referencia al campo, creada por quien abre el panel: así puede darle
    // el foco DENTRO del mismo toque que lo abre (ver HeaderSubnav).
    // RefObject es una "caja" { current } que React rellena con el <input>.
    inputRef: RefObject<HTMLInputElement | null>;
    brands: BrandSummary[];
    departments: MenuDepartment[];
    // "" si la tienda no tiene WhatsApp configurado
    whatsappUrl: string;
};

// Una sugerencia que se puede señalar con las flechas: marca o categoría.
// Es una "unión discriminada": `kind` dice cuál de las dos es, y
// TypeScript sabe qué campos tiene cada una (como un switch sobre un
// enum en C#, pero comprobado por el compilador).
type Option =
    | { kind: "brand"; id: string; href: string; name: string; image: string | null }
    | { kind: "category"; id: string; href: string; name: string; parent: string | null };

// Pantalla de búsqueda (Figma 7, 8 y 9). Baja desde arriba, a pantalla
// completa, como el panel de marcas.
//
// ACCESIBILIDAD: patrón "combobox con listbox" de la W3C (ARIA APG).
// El foco se queda SIEMPRE en el campo; las flechas mueven una opción
// "señalada" que el lector de pantalla anuncia gracias a
// aria-activedescendant. Las tarjetas de producto llevan botones (el
// stepper) y una opción de listbox no puede contener controles, así que
// los productos van en una lista normal debajo, alcanzable con Tab.
export default function SearchPanel({ open, onClose, inputRef, brands, departments, whatsappUrl }: SearchPanelProps) {
    const router = useRouter();
    const pathname = usePathname();

    const [text, setText] = useState("");
    // Opción señalada con las flechas; -1 = ninguna
    const [activeIndex, setActiveIndex] = useState(-1);

    const query = toSafeSearchQuery(text);
    const { status, results, prices } = useSearchSuggestions(text);

    const options: Option[] = results
        ? [
            ...results.brands.map((brand): Option => ({
                kind: "brand",
                id: `search-brand-${brand.slug}`,
                href: brandPath(brand.slug),
                name: brand.name,
                image: brand.image,
            })),
            ...results.categories.map((category): Option => ({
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

        // Respaldo (escritorio, teclado): normalmente el campo ya tiene el
        // foco, porque se lo da HeaderSubnav al abrir.
        inputRef.current?.focus();

        function onKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [open, onClose, inputRef]);

    // Se cierra al llegar a otra página (tocar una tarjeta, una marca…).
    // Se guarda la ruta anterior en una ref para no cerrarlo al montar.
    const lastPathname = useRef(pathname);
    useEffect(() => {
        if (lastPathname.current !== pathname) {
            lastPathname.current = pathname;
            onClose();
        }
    }, [pathname, onClose]);

    function go(href: string) {
        router.push(href);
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

    const panel = (
        <div
            id="search-panel"
            className={styles.panel}
            data-open={open}
            role="dialog"
            aria-modal="true"
            aria-label="Buscar"
            inert={!open}
        >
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
                        onChange={(event) => {
                            setText(event.target.value);
                            setActiveIndex(-1);
                        }}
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
                <CloseButton aria-label="Cerrar el buscador" onClick={onClose} />
            </form>

            {/* Solo para lectores de pantalla: aria-live lee los cambios */}
            <p className={styles.visuallyHidden} aria-live="polite">{announcement}</p>

            <div className={styles.body}>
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
                            <Link href={searchPath(query)} className={styles.seeAll} onClick={onClose}>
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

    return isClient ? createPortal(panel, document.body) : panel;
}

function subscribeNothing() {
    return () => {};
}
