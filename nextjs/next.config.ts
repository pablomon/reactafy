import type { NextConfig } from "next";

// Aquí no valen los atajos "@/…" ni los servicios del proyecto, por eso
// esta petición a la API de WordPress se escribe a mano.
function getWordPressUrl(): URL {
    const value = process.env.NEXT_PUBLIC_WP_URL;
    if (!value) {
        throw new Error("Falta NEXT_PUBLIC_WP_URL en las variables de entorno.");
    }

    if (!URL.canParse(value)) {
        throw new Error("NEXT_PUBLIC_WP_URL debe ser una URL absoluta válida.");
    }

    const url = new URL(value);
    // Los servicios añaden sus propias rutas. Evitamos barras dobles y rutas base.
    if (url.protocol !== "https:" || value !== url.origin || url.hostname.includes("*")) {
        throw new Error("NEXT_PUBLIC_WP_URL debe ser un origen HTTPS sin barra final, por ejemplo https://shop.aguafy.mx");
    }
    return url;
}

const wordpressUrl = getWordPressUrl();
const API_URL = `${wordpressUrl.origin}/wp-json/reactafy/v1`;

async function fetchJson<T>(path: string): Promise<T> {
    const response = await fetch(`${API_URL}${path}`);
    if (!response.ok) throw new Error(`${path} → ${response.status}`);
    return response.json();
}

// Direcciones antiguas del blog (WordPress) → las nuevas. Una regla exacta
// por artículo y por categoría: así no pisan ninguna otra página. Se calcula
// al construir; los artículos nuevos no tienen dirección antigua.
// Si WordPress no responde, la construcción sigue sin ellas, con un aviso.
async function blogRedirects() {
    try {
        const slugs: string[] = [];
        let page = 1;
        let totalPages = 1;

        do {
            const data = await fetchJson<{
                posts: { slug: string }[];
                pagination: { totalPages: number };
            }>(`/posts?page=${page}&perPage=50`);
            slugs.push(...data.posts.map((post) => post.slug));
            totalPages = data.pagination.totalPages;
            page++;
        } while (page <= totalPages);

        const categories = await fetchJson<{ slug: string }[]>("/post-categories");

        return [
            ...slugs.map((slug) => ({
                source: `/${slug}`,
                destination: `/blog/articulo/${slug}/`,
                permanent: true,
            })),
            ...categories.map(({ slug }) => ({
                source: `/category/${slug}`,
                destination: `/blog/categoria/${slug}/`,
                permanent: true,
            })),
        ];
    } catch (error) {
        console.warn(
            "⚠️ SIN REDIRECCIONES DEL BLOG: no se pudo leer WordPress.",
            error,
        );
        return [];
    }
}

// URLs de categorías que desaparecen al aplanar Bebidas en Woo (sin el
// nivel "Agua") y al corregir el slug "bebigas". Las demás categorías no
// necesitan regla: la página de Tienda las busca por el último trozo de la
// URL y redirige ella sola a la ruta nueva (/tienda/bebidas/agua/agua-natural/
// → /tienda/bebidas/agua-natural/). permanent: true = 301 (308 en Next).
const CATEGORY_REDIRECTS = [
    {
        source: "/tienda/bebidas/agua",
        destination: "/tienda/bebidas/",
        permanent: true,
    },
    {
        source: "/tienda/bebigas/:path*",
        destination: "/tienda/bebidas/:path*",
        permanent: true,
    },

    // URLs del WordPress antiguo (aguafy.com/categoria-producto/...).
    // Search Console: sin clics, pero alguna está indexada; las reglas
    // evitan 404 y conservan enlaces externos. Next usa la PRIMERA regla
    // que coincide, por eso las exactas van antes que la genérica.

    // "agua" ya no existe en Woo: la página de Tienda no podría
    // encontrarla y la regla genérica acabaría en /tienda/agua/ (404)
    {
        source: "/categoria-producto/agua",
        destination: "/tienda/bebidas/",
        permanent: true,
    },
    {
        source: "/categoria-producto",
        destination: "/tienda/",
        permanent: true,
    },
    // El resto, tal cual. Si la ruta antigua tiene niveles que ya no
    // existen (/categoria-producto/agua/agua-natural/), la página de
    // Tienda redirige después a la ruta real por el último trozo.
    {
        source: "/categoria-producto/:path*",
        destination: "/tienda/:path*",
        permanent: true,
    },
];

// Búsquedas antiguas del WordPress (aguafy.com/?s=perrier&post_type=product)
// → /buscar/?q=perrier, para no perder enlaces guardados ni marcadores.
// `has` hace que solo se aplique si la URL trae ?s=, y (?<term>.*) guarda
// su valor para usarlo como :term. Next añade al destino el resto de
// parámetros originales (s, post_type): /buscar los ignora.
const SEARCH_REDIRECTS = [
    {
        source: "/",
        has: [{ type: "query" as const, key: "s", value: "(?<term>.*)" }],
        destination: "/buscar/?q=:term",
        permanent: true,
    },
];

// Zona de usuario: /entrega/ fue el nombre antiguo de "Direcciones de
// entrega". /facturacion/ vuelve a ser una página (Pablo, 2026-12-15),
// así que ya no se redirige.
const ACCOUNT_REDIRECTS = [
    {
        source: "/zona-de-usuario/entrega/",
        destination: "/zona-de-usuario/direcciones/",
        permanent: true,
    },
];

const nextConfig: NextConfig = {
    // Primero las fijas, luego las del blog (que piden WordPress)
    redirects: async () => [
        ...CATEGORY_REDIRECTS,
        ...SEARCH_REDIRECTS,
        ...ACCOUNT_REDIRECTS,
        ...(await blogRedirects()),
    ],

    experimental: {
        // El CSS (~13 KB) va dentro del HTML en vez de en dos archivos que
        // bloqueaban el pintado (PageSpeed: ~430 ms). Solo en producción.
        // Si algo se ve raro o no mejora, se quita esta opción.
        inlineCss: true,
        agentUpgrade: "security",
    },

    // Solo cuenta en desarrollo (npm run dev): deja abrir la web desde el
    // móvil con la IP del Mac. Sin esto, Next 16 bloquea sus ficheros
    // /_next/ a otros orígenes y la página se ve pero no responde (React
    // no hidrata). El * vale por un trozo de la IP: sirve aunque el router
    // le cambie la IP al Mac. Cualquier aparato de la misma Wi-Fi podría
    // usar el servidor de desarrollo: en redes públicas, poner la IP exacta.
    allowedDevOrigins: ["192.168.1.*"],

    // URLs con barra final, igual que WordPress (/producto/x/y/): las
    // URLs que Google ya tiene indexadas no cambian. Sin barra → 308 a
    // la versión con barra. <Link> la añade solo; fetch("/api/…") no,
    // por eso las llamadas internas llevan la barra escrita.
    trailingSlash: true,

    // El PDF de las cotizaciones (portal de empleados) se genera en el
    // servidor con @react-pdf/renderer. Se deja fuera del empaquetado de
    // Next y se carga tal cual de node_modules: la librería trae su
    // propio motor de maquetación (yoga) y no se lleva bien con webpack.
    serverExternalPackages: ["@react-pdf/renderer"],

    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: wordpressUrl.hostname,
                port: wordpressUrl.port,
                pathname: "/wp-content/uploads/**",
            },
        ],
    },
    logging: {
        fetches: {
            fullUrl: true,
            hmrRefreshes: true,
        },
    },
};

export default nextConfig;
