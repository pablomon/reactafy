import { Suspense } from "react";

import BannerCarousel from "@/components/BannerCarousel";
import FloatingContact from "@/components/FloatingContact";
import CategoryShortcuts from "@/components/home/CategoryShortcuts";
import CustomerGreeting, { CustomerGreetingSkeleton } from "@/components/home/CustomerGreeting";
import PopularProducts from "@/components/home/PopularProducts";
import { ProductRailSkeleton } from "@/components/home/ProductRail";
import { getBanners } from "@/services/bannerService";
import { getStore } from "@/services/storeService";
import { serializeJsonLd, siteJsonLd } from "@/utils/jsonLd";
import styles from "./page.module.css";

// Home (Figma: "1 · Home" y "22 · Home con sesión").
//
// Lo que tarda (la sesión, los productos más pedidos y sus precios) va
// dentro de <Suspense>: React manda primero el resto de la página y
// después cada bloque cuando está listo (streaming). Mientras, se ve su
// esqueleto. Es la misma idea que un "await" que no bloquea a los demás.
export default async function Home() {
    const [store, banners] = await Promise.all([
        getStore(),
        // Si WordPress falla, la home sigue funcionando, solo que sin banners
        getBanners().catch(() => []),
    ]);

    return (
        <main className={styles.home}>
            {/* Datos estructurados de la empresa y el sitio (Google). */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd(store)) }}
            />

            {/* Título para lectores de pantalla y Google: el diseño no
                muestra ninguno, pero toda página necesita su h1 */}
            <h1 className={styles.visuallyHidden}>
                Aguafy: agua, bebidas y alimentos para negocios en CDMX
            </h1>

            <BannerCarousel banners={banners} />

            <Suspense fallback={<CustomerGreetingSkeleton />}>
                <CustomerGreeting />
            </Suspense>

            <CategoryShortcuts />

            {/* El carrusel de Ofertas espera a que exista su página */}

            <Suspense fallback={<ProductRailSkeleton />}>
                <PopularProducts
                    title="Bebidas más pedidas"
                    linkLabel="Ver todas las bebidas"
                    category="bebidas"
                />
            </Suspense>

            <Suspense fallback={<ProductRailSkeleton />}>
                <PopularProducts
                    title="Alimentos más pedidos"
                    linkLabel="Ver todos los alimentos"
                    category="alimentos"
                />
            </Suspense>

            {/* Hueco para el contenido de marketing (pendiente) */}
            <section className={styles.whyAguafy} aria-label="Por qué Aguafy">
                Por qué Aguafy
            </section>

            {/* WhatsApp y Llamar: solo en la home */}
            <FloatingContact store={store} />
        </main>
    );
}
