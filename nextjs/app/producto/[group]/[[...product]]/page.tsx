import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import styles from "@/components/product/ProductPage.module.css";
import Breadcrumbs, { type BreadcrumbItem } from "@/components/Breadcrumbs";
import crumbs from "@/components/Breadcrumbs.module.css";
import BackLink from "@/components/product/BackLink";
import Badge from "@/components/ui/Badge";
import BulkPrices from "@/components/product/BulkPrices";
import ProductBuyBar from "@/components/product/ProductBuyBar";
import ProductCarousel from "@/components/product/ProductCarousel";
import ProductDetails from "@/components/product/ProductDetails";
import ProductImage from "@/components/product/ProductImage";
import ProductNotes from "@/components/product/ProductNotes";
import ProductPriceInfo from "@/components/product/ProductPriceInfo";
import ProductSelectors from "@/components/product/ProductSelectors";
import type { Product } from "@/types/product";
import type { ProductPrice } from "@/types/productPrice";
import { getAllCategories, resolveProduct } from "@/services/productService";
import { getStore } from "@/services/storeService";
import {
    getGuestProductPrices,
    getProductPrices,
} from "@/services/pricingService";
import { shopBreadcrumbs } from "@/utils/categoryPath";
import {
    productFormat,
    productQuantity,
    productUnitNoun,
    productUnits,
} from "@/utils/productFormat";
import { productCategoryPath } from "@/utils/productCategoryPath";
import { productSelectors } from "@/utils/productSelectors";
import { serializeJsonLd } from "@/utils/jsonLd";
import { productJsonLd } from "@/utils/productJsonLd";
import { productPath } from "@/utils/productPath";
import { brandPath } from "@/utils/brandPath";
import { formatPrice } from "@/utils/formatPrice";

// /producto/{group}                   → product = undefined
// /producto/{group}/{product}         → product = ["24-lata-500-ml"]
// /producto/{group}/{product}/{otro}  → product = [..., ...] → 404
type SearchParams = Record<string, string | string[] | undefined>;

type ProductPageProps = {
    params: Promise<{ group: string; product?: string[] }>;
    searchParams: Promise<SearchParams>;
};

// Separa los parámetros antiguos de Woo (?attribute_pa_…) del resto
// (utm_…, fbclid…), que se conservan al redirigir.
function splitSearchParams(searchParams: SearchParams) {
    const legacy: Record<string, string> = {};
    const rest = new URLSearchParams();

    for (const [key, value] of Object.entries(searchParams)) {
        // Parámetros repetidos (?a=1&a=2) llegan como array: se ignoran.
        if (typeof value !== "string") continue;

        if (key.startsWith("attribute_")) {
            legacy[key] = value;
        } else {
            rest.set(key, value);
        }
    }

    return { legacy, rest };
}

// Lo comparten la página y generateMetadata. Las dos piden la misma
// URL a WordPress y Next deduplica el fetch: sale una sola petición.
async function loadProduct(props: ProductPageProps) {
    const { group, product } = await props.params;

    if (product && product.length > 1) {
        notFound();
    }

    const { legacy, rest } = splitSearchParams(await props.searchParams);

    // Los segmentos llegan codificados (%C3%B1…): se decodifican antes
    // de enviarlos, o URLSearchParams los codificaría dos veces.
    const requested = product?.[0] ? decodeURIComponent(product[0]) : null;

    const resolved = await resolveProduct(
        decodeURIComponent(group),
        requested,
        legacy
    );

    if (!resolved) {
        notFound();
    }

    return { requested, resolved, legacy, rest };
}

// Título de Yoast (del grupo) con el formato del producto antes del
// nombre del sitio: "Estrella Galicia lata - Aguafy"
//                 → "Estrella Galicia lata 24 latas de 500 ml - Aguafy"
function seoTitle(product: Product) {
    const base = product.seo?.title || product.title;
    const format = productFormat(product);

    if (!format) return base;

    // Última " - ", " | ", " – " o " · ": separa el título del nombre del sitio.
    const match = base.match(/^(.*)(\s[-–|·•]\s.+)$/);

    return match
        ? `${match[1]} ${format}${match[2]}`
        : `${base} ${format}`;
}

export async function generateMetadata(
    props: ProductPageProps
): Promise<Metadata> {
    const { resolved: product } = await loadProduct(props);
    const seo = product.seo;
    const title = seoTitle(product);

    return {
        title,
        description: seo?.description || undefined,
        alternates: {
            canonical: productPath(product),
        },
        robots: seo?.noindex ? { index: false, follow: true } : undefined,
        openGraph: {
            title,
            description: seo?.description || undefined,
            url: productPath(product),
            images: seo?.ogImage ?? product.image ?? undefined,
        },
    };
}

// Distintivo relleno de la foto, o null si no toca ninguno
function topBadge(outOfStock: boolean, product: Product): string | null {
    if (outOfStock) return "Agotado";
    if (product.editorial.isTopSeller) return "Top ventas";
    if (product.editorial.isNew) return "Nuevo";

    return null;
}

export default async function ProductPage(props: ProductPageProps) {
    // Las categorías y los ajustes de la tienda no dependen del producto:
    // se piden ya y se esperan más abajo, en vez de uno detrás de otro
    // (como lanzar varias Task en C# y hacer await después). Cada .catch
    // va pegado a su promesa: si WordPress falla mientras la página
    // acaba en notFound() o en una redirección, el error no queda sin
    // atrapar.
    const allCategoriesPromise = getAllCategories().catch(() => []);
    const storePromise = getStore().catch(() => null);

    const { requested, resolved: product, legacy, rest } =
        await loadProduct(props);

    // ¿Es la URL oficial del producto? Si no (grupo sin producto, slug
    // desconocido o ?attribute_pa_…), 308 a la buena, conservando utm_….
    const isCanonicalUrl =
        requested === product.slug && Object.keys(legacy).length === 0;

    if (!isCanonicalUrl) {
        const query = rest.toString();
        permanentRedirect(productPath(product) + (query ? `?${query}` : ""));
    }

    // "?? []": una respuesta vieja de la caché puede no traer crossSells
    const crossSells = product.crossSells ?? [];

    // Precios del usuario (con sesión) o de invitado. No se espera aquí:
    // la barra de compra, la tabla y los carruseles la leen en streaming.
    // Una sola petición para el producto y los dos carruseles.
    const pricesPromise = getProductPrices([
        product.id,
        ...crossSells.map((item) => item.id),
        ...product.upsells.map((item) => item.id),
    ]);

    // Precio para el JSON-LD: siempre el de invitado. Si falla, la
    // página se pinta igual, solo que sin oferta en los datos estructurados.
    const guestPrices: Record<number, ProductPrice | undefined> =
        await getGuestProductPrices([product.id]).catch(() => ({}));

    const jsonLd = productJsonLd(product, guestPrices[product.id]);
    const format = productFormat(product);
    const fullName = format ? `${product.title} ${format}` : product.title;

    // Ruta = la categoría del producto, nunca la marca (especificación):
    // Bebidas › Agua natural › producto. La lista de categorías es la
    // misma petición que la cabecera: Next la memoiza. Si falla, la
    // ficha sale igual, con la tienda como destino alternativo de «Volver».
    // La principal de Yoast si la hay; si no, la más profunda.
    // "?? null": undefined (respuesta vieja de la caché) cuenta como null
    const allCategories = await allCategoriesPromise;
    const categories = productCategoryPath(
        product.categories,
        allCategories,
        product.primaryCategoryId ?? null
    );

    // El producto solo va en el JSON-LD (hideCurrent): en pantalla ya es el título
    const breadcrumbs: BreadcrumbItem[] = [
        ...shopBreadcrumbs(categories),
        { name: fullName, href: productPath(product) },
    ];

    // Ajustes de la tienda, para la caja "Entrega" (pedido mínimo). Es la
    // misma petición que la cabecera (Next la memoiza). Si falla, la
    // ficha sale igual, sin esa caja.
    const store = await storePromise;

    const units = productUnits(product);
    const selectors = productSelectors(product, product.groupProducts);
    const isAlcohol = product.tags.some((tag) => tag.slug === "alcohol");
    const outOfStock = product.stock.status === "out_of_stock";

    // Distintivos de la foto: arriba uno relleno y debajo, con borde,
    // las unidades de la caja. Si hay varios candidatos para el de
    // arriba, gana el más útil para decidir: Agotado > Top ventas > Nuevo.
    const statusBadge = topBadge(outOfStock, product);

    // Agotado: las alternativas suben justo debajo del aviso (estado 4b).
    // El aviso no las menciona porque no siempre hay (upsells vacíos).
    const alternatives = (
        <ProductCarousel
            title="Otros formatos y marcas"
            products={product.upsells}
            pricesPromise={pricesPromise}
        />
    );

    return (
        <main className={styles.page}>
            {/* Datos estructurados para Google. Un <script> normal (no
                next/script): son datos, no código que ejecutar. */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
            />

            <div className={styles.container}>
                <Breadcrumbs
                    items={breadcrumbs}
                    hideCurrent
                    before={<BackLink className={crumbs.back} />}
                />
            </div>

            {/* .product: zona que se atenúa mientras llega otra
                presentación (ver :has([data-pending]) en el CSS).
                Tres hijos en el orden de MÓVIL: foto, compra, desplegables.
                En escritorio una rejilla (grid-template-areas) pone los
                desplegables bajo la foto sin cambiar este orden, que es
                el que siguen el tabulador y el lector de pantalla. */}
            <div className={styles.product}>
                <div className={styles.media}>
                    {product.image ? (
                        <ProductImage
                            className={styles.image}
                            src={product.image}
                            alt={fullName}
                        />
                    ) : (
                        <div className={styles.noImage} aria-hidden="true" />
                    )}

                    {(statusBadge || units) && (
                        <div className={styles.badges}>
                            {statusBadge && <Badge label={statusBadge} />}
                            {units && <Badge label={`Caja de ${units}`} variant="outline" />}
                        </div>
                    )}
                </div>

                <div className={`${styles.container} ${styles.buy}`}>
                    <div className={styles.info}>
                        {product.brand && (
                            <Link href={brandPath(product.brand.slug)} className={styles.brand}>
                                {product.brand.name}
                                <span aria-hidden="true"> ›</span>
                            </Link>
                        )}

                        <h1 className={styles.title}>{product.title}</h1>

                        {format && <p className={styles.format}>{format}</p>}

                        <ProductNotes isAlcohol={isAlcohol} />
                    </div>

                    {/* Precio bajo el título: solo en escritorio (Figma D3).
                        En móvil está en la barra fija de compra. */}
                    <ProductPriceInfo
                        variant="header"
                        className={styles.headerPrice}
                        productId={product.id}
                        units={productQuantity(product)}
                        unitNoun={productUnitNoun(product)}
                        pricesPromise={pricesPromise}
                    />

                    {outOfStock && (
                        <>
                            {/* role="status": se anuncia al llegar a la página */}
                            <p className={styles.soldOutNotice} role="status">
                                Agotado por ahora en esta presentación.
                            </p>
                            {alternatives}
                        </>
                    )}

                    <ProductSelectors selectors={selectors} group={product.group} />

                    <BulkPrices productId={product.id} pricesPromise={pricesPromise} />

                    {/* Barra de compra. En móvil va fija abajo (position:
                        fixed), así que su sitio en el HTML no se ve; en
                        escritorio deja de ser fija y queda aquí, bajo la
                        tabla de precios (Figma D3, "Compra ficha"). */}
                    <ProductBuyBar
                        // Otro producto = barra nueva (sin estado del anterior)
                        key={product.id}
                        productId={product.id}
                        title={product.title}
                        image={product.image}
                        units={productQuantity(product)}
                        unitNoun={productUnitNoun(product)}
                        outOfStock={outOfStock}
                        pricesPromise={pricesPromise}
                    />

                    {/* "Entrega con equipo propio" (Figma D3): solo en
                        escritorio; en móvil ya lo dice la marquesina. */}
                    {store && (
                        <div className={styles.delivery}>
                            <p className={styles.deliveryTitle}>Entrega con equipo propio</p>
                            <p className={styles.deliveryText}>
                                CDMX y Zona Metropolitana con envío sin costo.
                                Pedido mínimo {formatPrice(store.minOrder)}.
                            </p>
                        </div>
                    )}
                </div>

                <div className={`${styles.container} ${styles.more}`}>
                    <ProductDetails
                        attributes={product.attributes}
                        sku={product.sku}
                        descriptionHtml={product.description}
                        brand={
                            product.brand
                                ? {
                                    name: product.brand.name,
                                    descriptionHtml: product.brand.description,
                                    image: product.brand.image ?? null,
                                }
                                : null
                        }
                    />

                </div>
            </div>

            {/* Carruseles fuera de .product: en escritorio .product son dos
                columnas (foto | compra) y los carruseles van debajo a
                todo el ancho (Figma D3). En móvil se ve igual que antes. */}
            <div className={`${styles.container} ${styles.below}`}>
                <ProductCarousel
                    title="Suelen pedirse juntos"
                    products={crossSells}
                    pricesPromise={pricesPromise}
                />

                {!outOfStock && alternatives}
            </div>


        </main>
    );
}
