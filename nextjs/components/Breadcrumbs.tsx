import Link from "next/link";
import type { ReactNode } from "react";

import { siteConfig } from "@/config/site";
import { serializeJsonLd } from "@/utils/jsonLd";
import styles from "./Breadcrumbs.module.css";

export type BreadcrumbItem = {
    name: string;
    // Ruta interna con barra final: "/tienda/".
    href: string;
};

type BreadcrumbsProps = {
    // Niveles de la jerarquía, del primero a la página actual, sin
    // "Inicio" (el logo ya lleva a la home). El último es la página actual.
    items: BreadcrumbItem[];

    // Ficha y artículo del blog: la página actual (el producto, el
    // artículo) no se ve en la ruta, porque ya es el título de la página:
    // "Bebidas › Agua natural", todo con link. Sigue en el JSON-LD:
    // Google quiere la página actual al final de la lista.
    hideCurrent?: boolean;

    // Lo que va delante de la ruta, en la misma línea (la ficha pone
    // ahí "‹ Volver a…"). ReactNode = "cualquier cosa que React sepa
    // pintar", como un RenderFragment de Blazor.
    before?: ReactNode;
};

// Ruta de jerarquía (migas de pan) + su JSON-LD (BreadcrumbList).
//
// Dice dónde está la página en el catálogo, no por dónde llegó el
// usuario: es igual para todos y coincide con la URL.
//
// Solo aparece con 2 niveles o más. Así, sin ninguna lista de páginas,
// no sale en Tienda, Bebidas, Alimentos, las marcas… (1 nivel). En la
// ficha el producto cuenta como nivel: un producto de "Alimentos" sin
// subcategoría muestra "Alimentos".
//
// Server Component: sin estado ni eventos, todo sale en el HTML inicial.
export default function Breadcrumbs({ items, hideCurrent = false, before }: BreadcrumbsProps) {
    if (items.length < 2) {
        return null;
    }

    // El JSON-LD lleva los mismos niveles que la ruta (más la página
    // actual, aunque no se vea)
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: new URL(item.href, siteConfig.SITE_URL).toString(),
        })),
    };

    // items.slice(0, -1): todos menos el último
    const visibleItems = hideCurrent ? items.slice(0, -1) : items;

    return (
        <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
            />

            {before}

            <ol className={styles.list}>
                {visibleItems.map((item, index) => {
                    // Con hideCurrent la página actual no está en la
                    // lista: todos los visibles son niveles anteriores.
                    const isCurrent = !hideCurrent && index === visibleItems.length - 1;

                    return (
                        <li key={item.href} className={styles.item}>
                            {isCurrent ? (
                                <span aria-current="page" className={styles.current}>{item.name}</span>
                            ) : (
                                <Link href={item.href} className={styles.link}>{item.name}</Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
