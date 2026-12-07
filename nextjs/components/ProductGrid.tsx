"use client";

import { useState } from "react";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import styles from "./ProductGrid.module.css";
import ProductBatch from "@/components/ProductBatch";
import SkeletonCards from "@/components/skeletons/SkeletonCards";

// Sin carga automática con el scroll: cada tanda (24) llega de golpe y
// "Cargar más" trae la siguiente. Lo lento de cada tanda es la petición
// de precios (~900 ms casi fijos, sea cual sea el número de productos),
// así que pocas tandas grandes salen más rápidas que muchas pequeñas.
// Las imágenes que no se ven siguen siendo lazy (next/image).

// Imágenes del primer lote que se piden con prioridad: las que se ven sin
// hacer scroll (la primera fila en escritorio, las dos primeras en móvil).
// Más no: cada imagen prioritaria compite con el CSS y el JavaScript.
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

async function getProductPricesClient(
    productIds: number[]
): Promise<Record<number, ProductPrice>> {
    if (productIds.length === 0) {
        return {};
    }

    const ids = productIds.join(",");

    const response = await fetch(
        `/api/products/pricing/?ids=${ids}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch prices");
    }

    return response.json();
}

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