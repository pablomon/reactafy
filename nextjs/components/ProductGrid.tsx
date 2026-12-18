"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import styles from "./ProductGrid.module.css";
import ProductBatch from "@/components/ProductBatch";
import SkeletonCards from "@/components/skeletons/SkeletonCards";
import { getProductPricesClient } from "@/services/pricingClient";
import {
    consumeHistoryArrival,
    currentListingUrl,
    forgetHistoryArrival,
    readListingBatches,
    saveListingBatches,
} from "@/utils/listingBatches";

// Sin carga automática con el scroll: cada tanda (24) llega de golpe y
// "Cargar más" trae la siguiente. Lo lento de cada tanda es la petición
// de precios (~900 ms casi fijos, sea cual sea el número de productos),
// así que pocas tandas grandes salen más rápidas que muchas pequeñas.
// Las imágenes que no se ven siguen siendo lazy (next/image).

// Imágenes del primer lote que se piden ya, sin esperar al scroll: las
// que se ven al entrar (la primera fila en escritorio, las dos primeras
// en móvil). Solo las dos primeras llevan prioridad alta (ver
// ProductBatch): muchas en alta se reparten la conexión y la LCP llega
// más tarde.
const EAGER_IMAGES = 4;

// Tarjetas vacías bajo la lista mientras llega "Cargar más"
const LOADING_SKELETONS = 6;

type ProductBatchData = {
    page: number;
    products: Product[];
    pricesPromise: Promise<Record<number, ProductPrice>>;
};

type ProductGridProps = {
    initialProducts: Product[];
    initialPage: number;
    totalPages: number;
    initialPricesPromise: Promise<
        Record<number, ProductPrice>
    >;
    // Lo mismo que se pidió en el servidor, para que "Cargar más" siga igual:
    // categoría (con sus subcategorías) y facetas ({ brand: "perrier" }).
    category?: string;
    filters?: Record<string, string>;
};

export default function ProductGrid({
                                        initialProducts,
                                        initialPage,
                                        totalPages,
                                        initialPricesPromise,
                                        category,
                                        filters,
                                    }: ProductGridProps) {

    const [batches, setBatches] = useState<ProductBatchData[]>([
        {
            page: initialPage,
            products: initialProducts,
            pricesPromise: initialPricesPromise,
        },
    ]);

    const [loading, setLoading] = useState(false);

    // Posición a la que volver cuando estén pintadas las tandas
    // restauradas (null: nada pendiente). Ver "Volver al mismo punto".
    // Un ref y no estado: no hay que pintar nada al cambiarlo.
    const pendingScrollYRef = useRef<number | null>(null);

    useRestoredBatches({
        batches,
        initialPage,
        totalPages,
        onRestore(restored, scrollY) {
            pendingScrollYRef.current = scrollY;
            setBatches((current) => [current[0], ...restored]);
        },
    });

    // useLayoutEffect y no useEffect: se ejecuta tras poner las tandas en
    // el DOM pero ANTES de que el navegador lo pinte. Así no se ve un
    // fotograma con las tandas puestas y el scroll arriba.
    useLayoutEffect(() => {
        const scrollY = pendingScrollYRef.current;
        if (scrollY === null) return;

        pendingScrollYRef.current = null;
        window.scrollTo(0, scrollY);
    }, [batches]);

    const currentPage =
        batches[batches.length - 1].page;

    const hasMore = currentPage < totalPages;

    // Lo mismo que se pidió, con la página siguiente: brand=perrier&page=3
    const nextPageQuery = new URLSearchParams({
        ...filters,
        page: String(currentPage + 1),
    }).toString();

    async function loadMore() {
        if (loading || !hasMore) {
            return;
        }

        setLoading(true);

        const nextPage = currentPage + 1;

        try {
            const query = new URLSearchParams({ ...filters, page: String(nextPage) });

            if (category) {
                query.set("category", category);
            }

            const response = await fetch(`/api/products/?${query}`);

            if (!response.ok) {
                throw new Error(
                    "Failed to fetch products"
                );
            }

            const data = await response.json();

            const productIds = data.products.map(
                (product: Product) => product.id
            );

            const pricesPromise =
                getProductPricesClient(productIds);

            setBatches((current) => [
                ...current,
                {
                    page: nextPage,
                    products: data.products,
                    pricesPromise,
                },
            ]);
        } finally {
            setLoading(false);
        }
    }


    return (
        <>
            <div className={styles.grid} aria-busy={loading}>
                {batches.map((batch, index) => (
                    <ProductBatch
                        key={batch.page}
                        products={batch.products}
                        pricesPromise={batch.pricesPromise}
                        // Solo el primer lote mostrado; los de "Cargar más"
                        // llegan debajo y siguen siendo lazy.
                        eagerImages={index === 0 ? EAGER_IMAGES : 0}
                    />
                ))}

                {/* Mientras llega el lote siguiente: unas tarjetas vacías
                    donde irá (las que caben en pantalla; 24 no se verían) */}
                {loading && <SkeletonCards count={LOADING_SKELETONS} />}
            </div>

            {hasMore && (
                // Enlace real a la página siguiente: Google (y quien no tenga
                // JavaScript) llega a todos los productos. Con JavaScript se
                // intercepta el clic y se añaden los productos sin recargar.
                <a
                    href={`?${nextPageQuery}`}
                    className={styles.loadMore}
                    aria-disabled={loading}
                    onClick={(event) => {
                        event.preventDefault();
                        loadMore();
                    }}
                >
                    {loading
                        ? "Cargando..."
                        : "Cargar más"}
                </a>
            )}
        </>
    );
}


// ---------- Volver al mismo punto ----------
//
// Al salir del listado (a la ficha, a otra página o cerrando la pestaña)
// se guardan las tandas y el scroll en sessionStorage. Al volver con
// atrás/adelante se recuperan: los productos de las tandas 2..N salen
// de lo guardado y sus precios se piden de nuevo, todos en UNA petición
// (la lenta, ~900 ms; mientras, la tarjeta enseña el hueco del precio).
//
// Por qué en un efecto y no en el valor inicial de useState: el
// servidor no tiene sessionStorage. Si el navegador pintara otra cosa
// en su primer render, React vería que su HTML no coincide con el del
// servidor (error de hidratación). Por eso primero se pinta lo mismo
// que el servidor y justo después se añaden las tandas guardadas.
//
// Hook propio ("use…"): una función que agrupa estado y efectos para
// que ProductGrid no tenga todo mezclado. Como extraer un método.

type RestoredBatch = {
    page: number;
    products: Product[];
    pricesPromise: Promise<Record<number, ProductPrice>>;
};

type UseRestoredBatchesOptions = {
    batches: ProductBatchData[];
    initialPage: number;
    totalPages: number;
    onRestore: (restored: RestoredBatch[], scrollY: number) => void;
};

function useRestoredBatches({ batches, initialPage, totalPages, onRestore }: UseRestoredBatchesOptions) {
    // Refs: valores que sobreviven entre renders sin volver a pintar,
    // como campos privados de la clase. Los leen los listeners, que se
    // registran una vez y si no verían los valores del primer render.
    const batchesRef = useRef(batches);
    const scrollYRef = useRef(0);
    const listingUrlRef = useRef<string | null>(null);
    // ¿Ya se miró si toca restaurar?
    const restoreCheckedRef = useRef(false);

    useEffect(() => {
        batchesRef.current = batches;
    }, [batches]);

    // Restaurar, una sola vez al montarse
    useEffect(() => {
        // En desarrollo, React (StrictMode) ejecuta los efectos dos veces
        // a propósito. Los refs se conservan entre las dos, y así la
        // segunda no repite la restauración.
        if (restoreCheckedRef.current) return;
        restoreCheckedRef.current = true;

        const url = currentListingUrl();

        if (!consumeHistoryArrival(url)) return;

        const saved = readListingBatches(url);
        if (!saved) return;

        // Tiene que empezar en la misma página que ha pintado el
        // servidor; si no, lo guardado es de otra visita.
        if (saved.batches[0].page !== initialPage) return;

        // filter(): como Where() de LINQ. Si desde entonces hay menos
        // páginas (productos retirados), se queda en las que existen.
        const extra = saved.batches
            .slice(1)
            .filter((batch) => batch.page <= totalPages);

        // Con una sola tanda no hay nada que añadir: el navegador ya
        // devuelve el scroll él solo.
        if (extra.length === 0) return;

        // flatMap(): como SelectMany() de LINQ (los ids de todas las tandas)
        const productIds = extra.flatMap((batch) => batch.products.map((product) => product.id));
        const pricesPromise = getProductPricesClient(productIds);

        onRestore(
            extra.map((batch) => ({ ...batch, pricesPromise })),
            saved.scrollY,
        );
        // Solo al montarse: initialPage y totalPages vienen del servidor
        // y no cambian sin desmontar (la tienda usa key por filtros).
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Guardar.
    //
    // useLayoutEffect y no useEffect por el momento de la limpieza (el
    // return): la de useLayoutEffect se ejecuta en el mismo paso en que
    // React quita el listado del DOM, antes de que Next suba el scroll
    // para la página nueva. La de useEffect puede llegar un fotograma
    // después, y para entonces el listener de scroll ya habría apuntado
    // un 0.
    useLayoutEffect(() => {
        listingUrlRef.current = currentListingUrl();

        function rememberScroll() {
            scrollYRef.current = window.scrollY;
        }

        function save() {
            const url = listingUrlRef.current;
            if (!url) return;

            saveListingBatches(url, batchesRef.current, scrollYRef.current);
        }

        // Atrás que no cambia de URL = se cerró un panel (filtros,
        // carrito…): no es una llegada al listado.
        function handlePopState() {
            if (currentListingUrl() === listingUrlRef.current) {
                forgetHistoryArrival();
            }
        }

        rememberScroll();

        // passive: el listener promete no llamar a preventDefault(), y
        // el navegador no espera por él para desplazar la página
        window.addEventListener("scroll", rememberScroll, { passive: true });
        window.addEventListener("popstate", handlePopState);
        // pagehide: se cierra la pestaña o se va a otra web
        window.addEventListener("pagehide", save);

        return () => {
            window.removeEventListener("scroll", rememberScroll);
            window.removeEventListener("popstate", handlePopState);
            window.removeEventListener("pagehide", save);

            // Se desmonta el listado: se va a otra página de la web.
            // Se usa el último scroll ANTERIOR a la navegación (el del
            // listener), no window.scrollY, que en este punto ya puede
            // haber cambiado al pintar la página nueva.
            save();
        };
    }, []);
}