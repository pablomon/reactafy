import { NextRequest, NextResponse } from "next/server";

import { getProductPrices } from "@/services/pricingService";
import { searchProducts, SUGGESTION_PRODUCTS } from "@/services/searchService";
import type { ProductPrice } from "@/types/productPrice";
import { clientIp, createRateLimiter } from "@/utils/security/rateLimit";
import { toSafeSearchQuery } from "@/utils/security/toSafeSearchQuery";

// Sugerencias del buscador de la cabecera.
// GET /api/search?q=perrier → marcas, categorías, 4 productos Y sus precios
//
// El navegador nunca habla con WordPress directamente: pasa por aquí,
// donde se valida el texto y se limita cuántas veces se puede llamar.
// (La página /buscar llama al servicio desde el servidor, sin esta ruta.)
//
// Los precios van en la MISMA respuesta. Antes el navegador pedía la
// búsqueda, esperaba, y luego pedía los precios: dos viajes seguidos
// navegador → Next → WordPress. Ahora el segundo lo hace el servidor,
// que está mucho más cerca de WordPress.

// 30 por minuto y por IP. Con la espera de 150 ms del panel, una
// persona escribiendo deprisa hace unas 10. Se crea UNA vez, fuera de
// GET, para que el contador sobreviva entre peticiones (como un
// singleton registrado en el contenedor de ASP.NET).
const checkRateLimit = createRateLimiter({ limit: 30, windowMs: 60_000 });

export async function GET(request: NextRequest) {
    const limit = checkRateLimit(clientIp(request.headers));

    if (!limit.allowed) {
        return NextResponse.json(
            { error: "too_many_requests" },
            { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
        );
    }

    // getAll: si llega ?q=a&q=b, son dos valores y no una búsqueda válida
    const values = request.nextUrl.searchParams.getAll("q");
    const query = toSafeSearchQuery(values.length === 1 ? values[0] : null);

    if (query === null) {
        return NextResponse.json({ error: "invalid_query" }, { status: 400 });
    }

    // performance.now() = un Stopwatch de C#: milisegundos con decimales
    const start = performance.now();

    let results;
    try {
        results = await searchProducts({ query, perPage: SUGGESTION_PRODUCTS });
    } catch (error) {
        // El detalle, solo en el log del servidor; al navegador, un código
        console.error("Search:", error);
        return NextResponse.json({ error: "search_failed" }, { status: 502 });
    }

    const searchDone = performance.now();

    // Si fallan los precios, las tarjetas salen sin precio: mejor que nada
    let prices: Record<number, ProductPrice> = {};
    try {
        prices = await getProductPrices(results.products.map((product) => product.id));
    } catch (error) {
        console.error("Search: no se pudieron cargar los precios", error);
    }

    const end = performance.now();
    const timing = {
        search: Math.round(searchDone - start),
        prices: Math.round(end - searchDone),
    };

    // Solo en `npm run dev`, para ver dónde se va el tiempo. En
    // producción no: escribiría en el log lo que busca cada cliente.
    if (process.env.NODE_ENV !== "production") {
        console.log("SEARCH", { query, ...timing, wordpress: results.timing ?? null });
    }

    return NextResponse.json(
        { ...results, prices },
        {
            headers: {
                // Server-Timing: el navegador lo enseña en DevTools →
                // Network → la petición → pestaña "Timing". No revela
                // nada sensible: solo duraciones.
                "Server-Timing": `search;dur=${timing.search}, prices;dur=${timing.prices}`,
                // Lleva precios del usuario: que ningún proxy lo guarde
                "Cache-Control": "private, no-store",
            },
        }
    );
}
