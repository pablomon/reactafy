import Link from "next/link";

import BackLink from "@/components/product/BackLink";
import { siteConfig } from "@/config/site";
import { serializeJsonLd } from "@/utils/jsonLd";
import styles from "./Breadcrumbs.module.css";

export type BreadcrumbItem = {
    name: string;
    // Ruta interna con barra final: "/tienda/".
    href: string;
};

type BreadcrumbsProps = {
    // De la raíz a la página actual, sin "Inicio" ni "Tienda".
    // El último es la página actual: se muestra sin enlace.
    items: BreadcrumbItem[];

    // Solo la ficha: "‹ Volver" delante de la ruta, y la ruta visible
    // sin el último elemento (el producto). El producto sigue en el
    // JSON-LD: Google quiere la página actual al final de la lista.
    // Con `backHref` (adónde va "Volver" si no hay página anterior
    // nuestra), la ruta se ve siempre, aunque tenga un solo nivel.
    backHref?: string;

    // Solo la tienda: con un solo nivel (Bebidas) deja una línea vacía
    // del mismo alto que la ruta. Así, al pasar de Bebidas a Agua
    // natural (donde la ruta sí se ve) el título y los chips no saltan
    // (Pablo, 2026-12-09: sin layout shift).
    reserveSpace?: boolean;
};

// Migas de pan visibles + su JSON-LD (BreadcrumbList) para Google.
// Server Component: sin estado ni eventos, todo sale en el HTML inicial.
//
// Regla del diseño nuevo: la ruta solo se ve con dos niveles o más
// ("Bebidas › Agua natural"). En una página de primer nivel no se ve,
// pero el JSON-LD se sigue enviando: a Google sí le sirve.
export default function Breadcrumbs({ items, backHref, reserveSpace = false }: BreadcrumbsProps) {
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

    const jsonLdScript = (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
    );

    if (backHref) {
        // items.slice(0, -1): todos menos el último (el producto)
        const visibleItems = items.slice(0, -1);

        return (
            <nav aria-label="Migas de pan" className={`${styles.breadcrumbs} ${styles.withBack}`}>
                {jsonLdScript}
                <BackLink fallbackHref={backHref} className={styles.back} />

                {visibleItems.length > 0 && (
                    <ol className={styles.list}>
                        {visibleItems.map((item) => (
                            <li key={item.href} className={styles.item}>
                                <Link href={item.href} className={styles.link}>{item.name}</Link>
                            </li>
                        ))}
                    </ol>
                )}
            </nav>
        );
    }

    if (items.length < 2) {
        if (!reserveSpace) {
            return jsonLdScript;
        }

        // Hueco con un espacio de no separación (\u00a0): ocupa
        // exactamente una línea con la misma tipografía que la ruta.
        // aria-hidden: para el lector de pantalla no hay nada.
        return (
            <>
                {jsonLdScript}
                <div className={styles.placeholder} aria-hidden="true">
                    {"\u00a0"}
                </div>
            </>
        );
    }

    return (
        <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
            {jsonLdScript}

            <ol className={styles.list}>
                {items.map((item, index) => {
                    const isCurrent = index === items.length - 1;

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
