import type { Metadata } from "next";
import { Suspense } from "react";

import PopularProducts from "@/components/home/PopularProducts";
import { ProductRailSkeleton } from "@/components/home/ProductRail";
import Chip from "@/components/ui/Chip";
import EmptyState, { emptyStateStyles } from "@/components/ui/EmptyState";
import { getStore } from "@/services/storeService";
import styles from "./not-found.module.css";

// Next ya añade noindex a esta página; el título es para la pestaña
export const metadata: Metadata = {
    title: "Página no encontrada - Aguafy",
};

// Página 404 (bloque 9, decisión 1). Sin diseño en Figma: sigue el
// patrón de "Búsqueda sin resultados" (pantalla 9) para que quien llega
// desde un enlace viejo de Google pueda seguir comprando.
//
// Next la pinta en dos casos, como UseStatusCodePagesWithReExecute en
// ASP.NET Core:
//  - la URL no existe en app/;
//  - una página llama a notFound() (ficha, tienda, marca, blog, pedido).
// En los dos responde con el código HTTP 404, así Google retira la URL.
//
// Un pedido de otro cliente también acaba aquí: mismo texto que uno
// que no existe, para no revelar qué pedidos hay (ver seguridad del plan).
export default async function NotFound() {
    // Sin ajustes de la tienda, la página sale igual pero sin WhatsApp
    const store = await getStore().catch(() => null);

    return (
        <main className={styles.page}>
            <div className={styles.state}>
                <EmptyState
                    icon="search"
                    titleAs="h1"
                    title="No encontramos esta página"
                    text="Puede que el producto ya no se venda o que el link esté mal."
                >
                    {/* Ofertas falta a propósito hasta que exista su página */}
                    <ul className={emptyStateStyles.chips}>
                        <li><Chip label="Bebidas" href="/tienda/bebidas/" /></li>
                        <li><Chip label="Alimentos" href="/tienda/alimentos/" /></li>
                    </ul>

                    {store?.whatsappUrl && (
                        <a
                            href={store.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={emptyStateStyles.link}
                        >
                            ¿Buscas algo? Escríbenos por WhatsApp
                        </a>
                    )}
                </EmptyState>
            </div>

            {/* Lo que más tarda va en Suspense: el mensaje sale al instante.
                guestPrices: precio de invitado aunque haya sesión. Así la
                404 no lee la cookie y Next la genera una sola vez al
                construir, en vez de pintarla en cada URL que no existe. */}
            <Suspense fallback={<ProductRailSkeleton />}>
                <PopularProducts title="Lo más pedido" linkLabel="Ver todos" guestPrices />
            </Suspense>
        </main>
    );
}
