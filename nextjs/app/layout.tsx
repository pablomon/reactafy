import type { Metadata, Viewport } from "next";

import CartProvider from "@/app/context/CartContext";
import AuthProvider from "./context/AuthContext";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import CartNotice from "@/components/cart/CartNotice";
import NavigationTracker from "@/components/NavigationTracker";
import { Suspense } from "react";
import { isQuotePortal } from "@/config/mode";
import { siteConfig } from "@/config/site";
import { StoreProvider } from "@/app/context/StoreContext";
import { getStore } from "@/services/storeService";

// Base para las URLs relativas de los metadatos (canonical, imágenes OG):
// "/producto/x/y" → "https://aguafy.com/producto/x/y".
export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.SITE_URL),

    // Fuera de producción, noindex (ver app/robots.ts). El portal de
    // cotizaciones, nunca (además proxy.ts manda X-Robots-Tag).
    robots: siteConfig.INDEXABLE && !isQuotePortal
        ? undefined
        : { index: false, follow: false },
};

// viewportFit "cover": la web ocupa toda la pantalla del iPhone, también
// detrás de la barra de inicio. Sin esto, env(safe-area-inset-bottom)
// vale siempre 0 y no podemos apartar de ella lo que va fijo abajo.
export const viewport: Viewport = {
    viewportFit: "cover",
};

export default async function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    // Ajustes de la tienda (Woo). El header y el pie hacen la misma
    // petición: Next la memoiza y solo sale una.
    const store = await getStore();

    // lang="es-MX": español de México; los lectores de pantalla leen
    // precios y fechas a la mexicana.
    // data-portal: activa el alto de la franja del portal en globals.css
    return (
        <html lang="es-MX" data-portal={isQuotePortal ? "" : undefined}>
        <body>
        {/* Primer elemento con foco: salta la cabecera (WCAG 2.4.1).
            Estilos en globals.css (.skip-link). */}
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <StoreProvider value={store}>
        <AuthProvider>
            <CartProvider>
                <Header />
                {/* Destino del link "Saltar al contenido". Es un ancla vacía
                    justo antes de la página y no un id en <main>: cada
                    página tiene su propio <main> (unas 25) y así no hay que
                    acordarse de ponerlo en las nuevas. tabIndex={-1}: puede
                    recibir el foco con el link, pero no con el tabulador;
                    el siguiente Tab ya cae dentro de la página. */}
                <div id="contenido" tabIndex={-1} />
                {children}
                <Footer />
                <CartDrawer />
                <CartNotice />
                {/* Suspense: NavigationTracker lee la query (useSearchParams);
                    sin él, Next no podría generar ninguna página estática. */}
                <Suspense fallback={null}>
                    <NavigationTracker />
                </Suspense>
            </CartProvider>
        </AuthProvider>
        </StoreProvider>
        </body>
        </html>
    );
}