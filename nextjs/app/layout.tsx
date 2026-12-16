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

    // data-portal: activa el alto de la franja del portal en globals.css
    return (
        <html lang="es" data-portal={isQuotePortal ? "" : undefined}>
        <body>
        <StoreProvider value={store}>
        <AuthProvider>
            <CartProvider>
                <Header />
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