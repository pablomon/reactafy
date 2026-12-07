// URL de la página de resultados: "perrier 330" → /buscar/?q=perrier%20330
// Único sitio donde se construye (panel del buscador, paginación…).
// encodeURIComponent escapa "&", "#", "?"…: sin él, "agua&gas" partiría
// la consulta en dos parámetros.
export function searchPath(query: string, page = 1): string {
    const params = new URLSearchParams({ q: query });

    if (page > 1) {
        params.set("page", String(page));
    }

    return `/buscar/?${params}`;
}
