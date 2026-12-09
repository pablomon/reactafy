"use client";

import Link from "next/link";
import { useRef } from "react";

import useScrollActiveIntoRow from "@/hooks/useScrollActiveIntoRow";
import type { CategoryTab } from "@/utils/categoryTabs";
import styles from "./CategoryNav.module.css";

type CategoryNavProps = {
    // Calculadas en la página con buildCategoryTabs (null: no hay fila)
    tabs: CategoryTab[] | null;
};

// Chips de tipo encima del listado: "Todas 103 · Agua natural 28 · …".
// Captura de Pablo (2026-12-09): el activo relleno oscuro con texto
// blanco; el resto en gris suave. Se probó el menú de texto con
// subrayado (ui/UnderlineNav) y Pablo prefirió volver a chips.
//
// Son links normales (Google los sigue y cada uno es una URL
// indexable) con aria-current en el activo. Componente de cliente solo
// para deslizar la fila hasta el chip activo si no cabe.
export default function CategoryNav({ tabs }: CategoryNavProps) {
    const listRef = useRef<HTMLUListElement>(null);
    const activeRef = useRef<HTMLAnchorElement>(null);
    const activeHref = tabs?.find((tab) => tab.active)?.href ?? "";

    // Los hooks van siempre antes de cualquier return: React los
    // identifica por su orden de llamada en cada render
    useScrollActiveIntoRow(listRef, activeRef, activeHref);

    if (tabs === null) {
        return null;
    }

    return (
        <nav aria-label="Categorías" className={styles.chips}>
            <ul ref={listRef} className={styles.list}>
                {tabs.map((tab) => (
                    <li key={tab.href}>
                        <Link
                            ref={tab.active ? activeRef : undefined}
                            href={tab.href}
                            className={styles.chip}
                            aria-current={tab.active ? "page" : undefined}
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className={styles.count}>{tab.count}</span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
