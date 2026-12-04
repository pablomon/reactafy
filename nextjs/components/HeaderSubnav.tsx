"use client";

import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";

import Chip from "@/components/ui/Chip";
import useHideOnScroll from "@/hooks/useHideOnScroll";
import type { BrandSummary } from "@/types/brand";
import { categoryPath } from "@/utils/categoryPath";
import BrandsPanel from "./BrandsPanel";
import type { MenuDepartment } from "./MobileMenu";
import styles from "./HeaderSubnav.module.css";

type HeaderSubnavProps = {
    departments: MenuDepartment[];
    brands: BrandSummary[];
};

// Franja bajo la cabecera: buscador + fila de departamentos.
// Se esconde al bajar y vuelve al subir (ver useHideOnScroll).
export default function HeaderSubnav({ departments, brands }: HeaderSubnavProps) {
    const pathname = usePathname();
    const hidden = useHideOnScroll();
    const [brandsOpen, setBrandsOpen] = useState(false);

    // useCallback guarda la misma función entre renders. BrandsPanel la
    // usa dentro de un useEffect: si cambiara en cada render, el efecto
    // se volvería a ejecutar sin necesidad.
    const closeBrands = useCallback(() => setBrandsOpen(false), []);

    return (
        <>
            <div
                className={styles.subnav}
                data-hidden={hidden}
                // En la home la marquesina suma 32 px a la cabecera fija
                data-home={pathname === "/"}
            >
                {/* De momento el buscador abre las marcas: la búsqueda por
                    texto necesita un endpoint nuevo en el plugin. */}
                <button
                    type="button"
                    className={styles.search}
                    onClick={() => setBrandsOpen(true)}
                    aria-haspopup="dialog"
                    aria-controls="brands-panel"
                >
                    {/* Lupa en SVG: el carácter ⌕ salía demasiado pequeño */}
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    Buscar producto o marca
                </button>

                <nav className={styles.departments} aria-label="Departamentos">
                    {departments.map((department) => {
                        const href = categoryPath(department.path);
                        // Se añade "/" por si la ruta llega sin barra final:
                        // "/tienda/bebidas" + "/" empieza por "/tienda/bebidas/"
                        const isCurrent = `${pathname}/`.startsWith(href);
                        return (
                            <Chip
                                key={href}
                                label={department.name}
                                href={href}
                                active={isCurrent}
                            />
                        );
                    })}

                    {/* Ofertas irá aquí cuando exista su página */}

                    <span className={styles.separator} aria-hidden="true" />

                    <button
                        type="button"
                        className={styles.brandsButton}
                        onClick={() => setBrandsOpen(true)}
                        aria-haspopup="dialog"
                        aria-expanded={brandsOpen}
                        aria-controls="brands-panel"
                    >
                        Marcas <span aria-hidden="true">▾</span>
                    </button>
                </nav>
            </div>

            <BrandsPanel brands={brands} open={brandsOpen} onClose={closeBrands} />
        </>
    );
}
