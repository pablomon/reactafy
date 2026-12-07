import type { Metadata } from "next";
import Link from "next/link";

import CartListCard from "@/components/CartListCard";
import { getProductPrices } from "@/services/pricingService";
import { searchProducts } from "@/services/searchService";
import type { ProductPrice } from "@/types/productPrice";
import type { SearchResponse } from "@/types/search";
import { parsePage } from "@/utils/parsePage";
import { searchPath } from "@/utils/searchPath";
import { toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";
import styles from "./page.module.css";

type BuscarPageProps = {
    // ?q=perrier&page=2. Un parámetro repetido llega como array.
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// SEO: los resultados de búsqueda NO se indexan.
//   - Hay una página por cada texto posible (infinitas), casi copias de
//     las categorías, y Google las trata como contenido pobre.
//   - "follow": sí sigue sus enlaces a fichas y marcas.
//   - NO se bloquea en robots.txt: si Google no pudiera rastrearla, no
//     vería este noindex y podría indexar la URL igualmente.
//   - canonical sin parámetros: ?q=Perrier y ?q=perrier no compiten.
// El título no lleva la búsqueda: el texto de la URL lo escribe
// cualquiera y no debe acabar en el <title> ni en datos compartidos.
export const metadata: Metadata = {
    title: "Buscar - Aguafy",
    robots: { index: false, follow: true },
    alternates: { canonical: "/buscar/" },
};

// Server Component: lee ?q= en el servidor y pinta los resultados sin
// JavaScript extra. Es asíncrono: hace "await" como un método async de C#.
export default async function BuscarPage({ searchParams }: BuscarPageProps) {
    const params = await searchParams;

    // Misma validación que /api/search: el texto viene de la URL y lo
    // puede escribir cualquiera
    const query = toSafeSearchQuery(params.q);
    const page = parsePage(typeof params.page === "string" ? params.page : undefined) ?? 1;

    if (query === null) {
        return (
            <main className={styles.main}>
                <h1 className={styles.title}>Buscar</h1>
                <p className={styles.text}>Escribe al menos dos letras en el buscador de arriba.</p>
            </main>
        );
    }

    let results: SearchResponse | null = null;

    try {
        results = await searchProducts({ query, page });
    } catch (error) {
        console.error("Buscar:", error);
    }

    // Precios con el rol del usuario si hay sesión; si fallan, sin precio
    let prices: Record<number, ProductPrice> = {};
    if (results && results.products.length > 0) {
        try {
            prices = await getProductPrices(results.products.map((product) => product.id));
        } catch (error) {
            console.error("Buscar: no se pudieron cargar los precios", error);
        }
    }

    const total = results?.pagination.total ?? 0;
    const totalPages = results?.pagination.totalPages ?? 0;

    return (
        <main className={styles.main}>
            {/* {query} se pinta como texto: React lo escapa, nunca es HTML */}
            <h1 className={styles.title}>
                Resultados para «{query}»
                {results && <span className={styles.count}> · {total} {total === 1 ? "producto" : "productos"}</span>}
            </h1>

            {results === null && (
                <p className={styles.text}>No hemos podido buscar ahora mismo. Inténtalo de nuevo en unos segundos.</p>
            )}

            {results && total === 0 && (
                <p className={styles.text}>
                    No encontramos nada. Revisa cómo está escrito o <Link href="/tienda/">mira toda la tienda</Link>.
                </p>
            )}

            {results && results.products.length > 0 && (
                <ul className={styles.list}>
                    {results.products.map((product) => (
                        <li key={product.id}>
                            <CartListCard product={product} price={prices[product.id]} />
                        </li>
                    ))}
                </ul>
            )}

            {totalPages > 1 && (
                <nav className={styles.pages} aria-label="Paginación">
                    {page > 1 && <Link href={searchPath(query, page - 1)}>← Anterior</Link>}
                    <span>Página {page} de {totalPages}</span>
                    {page < totalPages && <Link href={searchPath(query, page + 1)}>Siguiente →</Link>}
                </nav>
            )}
        </main>
    );
}
