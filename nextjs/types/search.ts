import type { Product, ProductsPagination } from "./product";
import type { CategoryPathItem } from "./category";
import type { ProductPrice } from "./productPrice";

// Marca sugerida: "Perrier · ver todos sus productos"
export type SearchBrand = {
    slug: string;
    name: string;
    // Logo 150×150 de Woo, o null
    image: string | null;
    // Productos de la marca en la tienda
    count: number;
};

// Categoría sugerida: "Agua natural · en Bebidas"
export type SearchCategory = {
    slug: string;
    name: string;
    // De la raíz a la propia categoría (para categoryPath)
    path: CategoryPathItem[];
    // Departamento (nivel 0), o null si la categoría ya es un departamento
    parent: string | null;
};

// GET /reactafy/v1/search?q=…
export type SearchResponse = {
    // La consulta como la entendió WordPress (minúsculas, sin tildes)
    query: string;
    brands: SearchBrand[];
    categories: SearchCategory[];
    products: Product[];
    pagination: ProductsPagination;
    // Milisegundos que tardó cada parte dentro de WordPress, para medir.
    // Opcional: el plugin sin actualizar no lo manda.
    timing?: Record<string, number>;
};

// GET /api/search (Next): lo mismo más los precios de los productos,
// para no pedirlos en un segundo viaje desde el navegador
export type SearchSuggestionsResponse = SearchResponse & {
    prices: Record<number, ProductPrice>;
};
