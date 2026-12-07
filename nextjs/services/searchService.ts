import { siteConfig } from "@/config/site";
import { cached, CacheTag } from "@/services/wpCache";
import type { SearchResponse } from "@/types/search";

const API_URL =
    `${siteConfig.WORDPRESS_URL}/wp-json/reactafy/v1`;

// Productos en las sugerencias del buscador (el resto, en /buscar)
export const SUGGESTION_PRODUCTS = 4;

export type SearchQuery = {
    // Ya validada con toSafeSearchQuery: este servicio no valida
    query: string;
    page?: number;
    perPage?: number;
};

// Búsqueda por texto en WordPress. La usan la ruta /api/search (panel)
// y la página /buscar.
//
// Se cachea con la etiqueta del catálogo: si 50 personas buscan
// "perrier", WordPress responde una vez, hasta que cambie un producto.
// Como la consulta llega normalizada, "Perrier" y "perrier " comparten
// la misma entrada.
export async function searchProducts(
    { query, page = 1, perPage = siteConfig.SEARCH_PRODUCTS_PER_PAGE }: SearchQuery
): Promise<SearchResponse> {
    const params = new URLSearchParams({
        q: query,
        page: String(page),
        perPage: String(perPage),
    });

    const response = await fetch(
        `${API_URL}/search?${params}`,
        cached(CacheTag.Catalogo)
    );

    if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
    }

    return response.json();
}
