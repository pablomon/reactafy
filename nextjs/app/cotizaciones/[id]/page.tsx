import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";

import Button from "@/components/ui/Button";
import buttonStyles from "@/components/ui/Button.module.css";
import { TotalsList, TotalsRow } from "@/components/ui/TotalsList";
import { isQuotePortal } from "@/config/mode";
import { getQuote } from "@/services/quoteService";
import { getStore } from "@/services/storeService";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import styles from "../Quotes.module.css";

export const metadata: Metadata = {
    title: "Cotización",
    robots: { index: false, follow: false },
};

type QuotePageProps = {
    params: Promise<{ id: string }>;
};

// Una cotización guardada, tal como salió (precios de ese día), con el
// botón para descargar el PDF que se envía al cliente.
export default async function QuotePage({ params }: QuotePageProps) {
    if (!isQuotePortal) {
        notFound();
    }

    const { id } = await params;

    // Solo dígitos: nada de "12abc" ni "../"
    if (!/^[0-9]{1,10}$/.test(id)) {
        notFound();
    }

    const [result, store] = await Promise.all([getQuote(Number(id)), getStore()]);

    if (!result.ok) {
        if (result.reason === "unauthorized") {
            redirect(`/login/?next=/cotizaciones/${id}/`);
        }

        // De otro empleado o inexistente: para quien mira, no existe
        notFound();
    }

    const quote = result.data;

    const money = (amount: string) =>
        formatPrice({ amount, currency: quote.currency, minorUnit: quote.minorUnit });

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>Cotización {quote.number}</h1>
            <p className={styles.muted}>{formatDate(quote.createdAt, store.timezone, true)}</p>

            <div className={styles.meta}>
                {/* El nombre es opcional: sin él, no se pinta la línea */}
                {quote.customerName && (
                    <span>
                        Cliente: <strong>{quote.customerName}</strong>
                    </span>
                )}
                <span className={styles.muted}>Atendido por {quote.employee.name}</span>
            </div>

            <ul className={styles.list} style={{ marginTop: 0 }}>
                {quote.lines.map((line, index) => (
                    <li key={index} className={styles.line}>
                        {line.image ? (
                            <Image
                                src={line.image}
                                alt=""
                                width={56}
                                height={56}
                                className={styles.photo}
                            />
                        ) : (
                            <span style={{ width: 56 }} />
                        )}

                        <div className={styles.lineText}>
                            <div className={styles.rowTitle}>{line.name}</div>
                            {line.format && <div className={styles.muted}>{line.format}</div>}
                            <div className={styles.muted}>
                                {line.isGift
                                    ? `${line.quantity} × regalo`
                                    : `${line.quantity} × ${money(line.unitPrice)}`}
                            </div>
                        </div>

                        <span className={styles.amount}>
                            {line.isGift ? "Regalo" : money(line.lineTotal)}
                        </span>
                    </li>
                ))}
            </ul>

            <div style={{ marginTop: "var(--spacing-lg)" }}>
                <TotalsList>
                    <TotalsRow label="Subtotal">{money(quote.totals.subtotal)}</TotalsRow>
                    <TotalsRow label="Tasas">{money(quote.totals.tax)}</TotalsRow>
                    <TotalsRow label="Envío">Se calcula al hacer el pedido</TotalsRow>
                    <TotalsRow label="Precio estimado" final>
                        {money(quote.totals.total)}
                    </TotalsRow>
                </TotalsList>
            </div>

            <div className={styles.actions}>
                {/* Un <a> normal y no <Button href> (que usa <Link> de Next):
                    es una descarga, no una página. <Link> intentaría
                    navegar dentro de la app y precargar la ruta. */}
                <a
                    href={`/api/quotes/${quote.id}/pdf/`}
                    download
                    className={`${buttonStyles.button} ${buttonStyles.primary} ${buttonStyles.large}`}
                >
                    Descargar PDF
                </a>
                <Button href="/cotizaciones/" variant="outline">
                    Mis cotizaciones
                </Button>
            </div>
        </main>
    );
}
