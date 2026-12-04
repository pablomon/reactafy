import type { Seo } from "./seo";

// Página de marca: GET /reactafy/v1/brands/{slug}
export type Brand = {
    id: number;
    slug: string;
    name: string;
    description: string;
    seo: Seo | null;
};

// Marca en un listado (panel "Buscar"): GET /reactafy/v1/brands
export type BrandSummary = {
    id: number;
    slug: string;
    name: string;
    // Logo 150×150 de Woo, o null si la marca no tiene
    image: string | null;
    // Tipos de producto que vende (Agua, Cerveza, Alimentos…), para agrupar
    // el panel de marcas. Opcional (el "?"): mientras el plugin de staging
    // no tenga el cambio, no llega y el panel muestra todas juntas.
    types?: BrandType[];
};

// Un tipo de producto: categoría de nivel 1 (Agua) o de nivel 0 si no
// tiene subcategorías (Alimentos). Lo calcula el plugin.
export type BrandType = {
    slug: string;
    name: string;
};
