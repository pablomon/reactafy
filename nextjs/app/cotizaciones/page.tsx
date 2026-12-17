import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import LogoutButton from "@/components/account/LogoutButton";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { isQuotePortal } from "@/config/mode";
import { listQuotes } from "@/services/quoteService";
import { getStore } from "@/services/storeService";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import styles from "./Quotes.module.css";

export const metadata: Metadata = {
    title: "Mis cotizaciones",
    robots: { index: false, follow: false },
};

type QuotesPageProps = {
    searchParams: Promise<{ page?: string }>;
};

// Portal de cotizaciones: las cotizaciones del empleado, la más reciente
// primero. Paginación por URL (?page=2), como la lista de pedidos.
export default async function QuotesPage({ searchParams }: QuotesPageProps) {
    // En la tienda esta página no existe
    if (!isQuotePortal) {
        notFound();
    }

    const page = Math.max(1, Number((await searchParams).page) || 1);

    const [result, store] = await Promise.all([listQuotes(page), getStore()]);

    if (!result.ok) {
        // Sin sesión de cotizador: proxy.ts ya lo habría parado; esto
        // cubre que la sesión caduque justo entre medias
        redirect("/login/?next=/cotizaciones/");
    }

    const { items, totalPages } = result.data;

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>Mis cotizaciones</h1>

            {items.length === 0 ? (
                <EmptyState
                    icon="box"
                    title="Todavía no has hecho cotizaciones"
                    text="Añade productos al carrito y pulsa «Generar cotización»."
                >
                    <Button href="/tienda/">Ir a la tienda</Button>
                </EmptyState>
            ) : (
                <ul className={styles.list}>
                    {items.map((quote) => (
                        <li key={quote.id}>
                            <Link href={`/cotizaciones/${quote.id}/`} className={styles.row}>
                                <span>
                                    {/* React escapa el nombre: no hay inyección de HTML */}
                                    {/* Sin nombre (es opcional): el título es el número */}
                                    <span className={styles.rowTitle}>{quote.customerName || quote.number}</span>
                                    <br />
                                    <span className={styles.muted}>
                                        {quote.number} · {formatDate(quote.createdAt, store.timezone, true)}
                                    </span>
                                </span>
                                <span className={styles.amount}>
                                    {formatPrice({ amount: quote.total, currency: quote.currency, minorUnit: quote.minorUnit })}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            {totalPages > 1 && (
                <nav className={styles.pager} aria-label="Páginas de cotizaciones">
                    {page > 1 ? (
                        <Button href={`?page=${page - 1}`} variant="outline" size="small">
                            ← Más recientes
                        </Button>
                    ) : (
                        <span />
                    )}
                    <span className={styles.muted}>
                        Página {page} de {totalPages}
                    </span>
                    {page < totalPages ? (
                        <Button href={`?page=${page + 1}`} variant="outline" size="small">
                            Anteriores →
                        </Button>
                    ) : (
                        <span />
                    )}
                </nav>
            )}

            {/* En el portal no existe la zona de cliente (donde vive este
                botón en la tienda), así que va aquí, a donde lleva
                "Cotizaciones" de la cabecera (Pablo, 2026-12-17). */}
            <div className={styles.logoutRow}>
                <LogoutButton />
            </div>
        </main>
    );
}
