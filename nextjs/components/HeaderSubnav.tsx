"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import usePanelHistory from "@/hooks/usePanelHistory";
import UnderlineNav from "@/components/ui/UnderlineNav";
import useHideOnScroll from "@/hooks/useHideOnScroll";
import type { BrandSummary } from "@/types/brand";
import { categoryPath } from "@/utils/categoryPath";
import BrandsPanel from "./BrandsPanel";
import { HeaderSearchButton } from "./HeaderSearch";
import type { MenuDepartment } from "./MobileMenu";
import styles from "./HeaderSubnav.module.css";

type HeaderSubnavProps = {
    departments: MenuDepartment[];
    brands: BrandSummary[];
};

// Links de información, a la derecha de la fila en escritorio (Figma
// "Cabecera escritorio"). En móvil no salen: están en el menú ≡.
const INFO_LINKS = [
    { label: "Preguntas frecuentes", href: "/faq/" },
    { label: "Blog", href: "/blog/" },
    { label: "Somos", href: "/about/" },
    { label: "Contacto", href: "/contacto/" },
];

// Franja bajo la cabecera.
// Móvil: buscador + fila de departamentos; se esconde al bajar y vuelve
// al subir (ver useHideOnScroll).
// Escritorio: solo la fila (el buscador sube a la barra principal) y
// siempre visible: en pantalla grande sobra sitio y el Figma la quiere
// "fija al hacer scroll".
export default function HeaderSubnav({ departments, brands }: HeaderSubnavProps) {
    const pathname = usePathname();
    const hidden = useHideOnScroll();
    const [brandsOpen, setBrandsOpen] = useState(false);

    // useCallback guarda la misma función entre renders. BrandsPanel la
    // usa dentro de un useEffect: si cambiara en cada render, el efecto
    // se volvería a ejecutar sin necesidad.
    const closeBrands = useCallback(() => setBrandsOpen(false), []);

    // Atrás cierra el panel de marcas (hooks/usePanelHistory). El panel
    // recibe dismiss: su X, Escape y el fondo quitan también el paso.
    const { dismiss: dismissBrands, closeForNavigation: closeBrandsQuietly } =
        usePanelHistory({ isOpen: brandsOpen, onClose: closeBrands });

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
        // El alto entero, aunque esté escondida: al subir la página la
        // franja vuelve a salir (lo usa la tienda tras filtrar)
        root.style.setProperty("--subnav-height", `${subnavHeight}px`);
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
                {/* Solo en móvil (CSS): en escritorio el buscador va en
                    la barra principal (ver Header.tsx) */}
                <HeaderSearchButton className={styles.search} />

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

                    {/* Solo en escritorio (CSS) */}
                    <nav className={styles.info} aria-label="Información">
                        {INFO_LINKS.map((link) => (
                            <Link key={link.href} href={link.href} className={styles.infoLink}>
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>

            <BrandsPanel
                brands={brands}
                open={brandsOpen}
                onClose={dismissBrands}
                onCloseQuietly={closeBrandsQuietly}
            />
        </>
    );
}
