"use client";

import { useContext } from "react";

import { AuthContext } from "@/app/context/AuthContext";
import { CartContext } from "@/app/context/CartContext";
import CheckoutButton from "@/components/CheckoutButton";
import QuoteForm from "@/components/quotes/QuoteForm";
import { isQuotePortal } from "@/config/mode";
import { TotalsList, TotalsRow } from "@/components/ui/TotalsList";
import { useStore } from "@/app/context/StoreContext";
import { formatPhone } from "@/utils/formatPhone";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber, numberToMoney } from "@/utils/money";
import styles from "./Cart.module.css";

export default function CartSummary() {
    const { cart, isSyncing } = useContext(CartContext);
    const store = useStore();
    const { user } = useContext(AuthContext);

    // Ajustes de la tienda en Woo (Ajustes → Tienda)
    const MIN_ORDER = moneyToNumber(store.minOrder);
    const MAX_ORDER = store.maxOrder ? moneyToNumber(store.maxOrder) : null;

    // Carrito vacío (o aún sin cargar): ni resumen ni barra. Lo que se ve
    // entonces es EmptyCart, que pintan el panel y /carrito.
    // Sin totales tampoco: invitado sin sesión de carrito en Woo.
    if (!cart || cart.items.length === 0 || !cart.totals) {
        return null;
    }

    // Guardado en una const: aquí TypeScript ya sabe que no es null
    const totals = cart.totals;

    // Precio estimado = total de Woo. En el carrito aún no hay envío
    // (depende de la dirección), así que son productos + impuestos.
    const estimated = moneyToNumber(totals.total_price);
    // Administradores: sin mínimo ni máximo, para poder probar con un
    // pedido de $1 (Pablo, 2026-12-16). Como el resto de esta barra, es
    // solo la interfaz: quien manda en el pago es WooCommerce.
    // `user?.noOrderLimits === true`: el "?." da undefined si no hay
    // sesión (como el operador ?. de C#), y undefined !== true.
    const noLimits = user?.noOrderLimits === true;
    const remaining = noLimits ? 0 : Math.max(0, MIN_ORDER - estimated);
    const reachesMinimum = remaining === 0;
    const exceedsMaximum = !noLimits && MAX_ORDER !== null && estimated > MAX_ORDER;
    const progress = Math.min(1, estimated / MIN_ORDER);

    const remainingText = formatPrice(numberToMoney(remaining, totals.total_price));

    // Portal: lo que le falta al CLIENTE para el pedido mínimo. No usa
    // noLimits porque el cliente no será admin aunque quien cotice lo sea.
    const quoteRemaining = Math.max(0, MIN_ORDER - estimated);
    const quoteRemainingText = formatPrice(numberToMoney(quoteRemaining, totals.total_price));

    // Arriba (hace scroll con los productos): el resumen de pedido.
    // Abajo, la barra fija de la especificación: progreso hasta el mínimo,
    // "Total · Tasas incluidas" y el botón para pagar.
    return (
        <div className={styles.summary}>
            {/* Resumen de pedido (especificación). aria-busy: mientras
                Woo recalcula, el lector de pantalla espera al importe
                nuevo en vez de leer el viejo. */}
            <section className={styles.orderSummary} aria-labelledby="order-summary-title">
                <h3 id="order-summary-title" className={styles.orderSummaryTitle}>
                    {isQuotePortal ? "Resumen de cotización" : "Resumen de pedido"}
                </h3>

                <TotalsList busy={isSyncing}>
                    {/* total_items de Woo: los productos sin impuestos */}
                    <TotalsRow label="Subtotal" valueClassName={styles.amount} pending={isSyncing}>
                        {formatPrice(totals.total_items)}
                    </TotalsRow>

                    {/* "Tasas" y no "IVA (16%)": decisión de Pablo, no hace
                        falta especificar el tipo. */}
                    <TotalsRow label="Tasas" valueClassName={styles.amount} pending={isSyncing}>
                        {formatPrice(totals.total_tax)}
                    </TotalsRow>

                    {/* El envío no tiene importe todavía: depende de la
                        dirección, que se pide en el pago. Texto de Pablo. */}
                    <TotalsRow label="Envío" valueClassName={styles.shippingNote}>
                        CDMX y zona metropolitana sin costo.
                    </TotalsRow>

                    <TotalsRow label="Total" final valueClassName={styles.amount} pending={isSyncing}>
                        {formatPrice(totals.total_price)}
                    </TotalsRow>
                </TotalsList>
            </section>

            {isQuotePortal ? (
                // Portal de cotizaciones: sin pago y sin bloquear por el
                // pedido mínimo (se cotiza lo que pida el cliente), pero con
                // aviso si no llega, para que el cotizador lo sepa (Pablo,
                // 2026-12-16).
                <div className={styles.checkoutBar}>
                    {quoteRemaining > 0 && (
                        <p
                            className={`${styles.progressText} ${styles.amount}`}
                            data-pending={isSyncing}
                            aria-live="polite"
                            aria-busy={isSyncing}
                        >
                            No llega al pedido mínimo de {formatPrice(store.minOrder)}: faltan {quoteRemainingText}.
                        </p>
                    )}

                    <p className={styles.barTotal} aria-busy={isSyncing}>
                        <span>
                            Total <span className={styles.barTotalNote}>· Tasas incluidas</span>
                        </span>
                        <strong
                            className={`${styles.barTotalAmount} ${styles.amount}`}
                            data-pending={isSyncing}
                        >
                            {formatPrice(totals.total_price)}
                        </strong>
                    </p>

                    <QuoteForm syncing={isSyncing} />
                </div>
            ) : (
            <div className={styles.checkoutBar}>
                {/* Línea de progreso hasta el mínimo. Al llegar se queda
                    llena y cambia el texto (decisión de Pablo). */}
                <div
                    className={styles.progressBar}
                    role="progressbar"
                    aria-label="Progreso hasta el pedido mínimo"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                >
                    <div
                        className={styles.progressFill}
                        style={{ width: `${progress * 100}%` }}
                    />
                </div>

                {/* aria-live: el lector lee el texto nuevo al cambiar */}
                <p
                    className={`${styles.progressText} ${styles.amount}`}
                    data-pending={isSyncing}
                    aria-live="polite"
                    aria-busy={isSyncing}
                >
                    {reachesMinimum
                        ? "¡Listo! Ya puedes hacer tu pedido"
                        : `Te faltan ${remainingText} para el pedido mínimo de ${formatPrice(store.minOrder)}.`}
                </p>

                {exceedsMaximum && store.maxOrder && (
                    <p className={styles.progressText} role="alert">
                        {/* Importe y teléfono salen de los ajustes de la tienda en
                            Woo: si cambian allí, el aviso cambia solo. */}
                        Para pedidos superiores a {formatPrice(store.maxOrder)},{" "}
                        {store.phone ? (
                            <>
                                por favor llámenos al{" "}
                                <a
                                    className={styles.inlineLink}
                                    href={`tel:${store.callingCode}${store.phone}`}
                                >
                                    {formatPhone(store.phone)}
                                </a>
                                .
                            </>
                        ) : (
                            // Sin teléfono en los ajustes de Woo: sin enlace roto
                            "por favor contáctenos."
                        )}
                    </p>
                )}

                <p className={styles.barTotal} aria-busy={isSyncing}>
                    <span>
                        {/* "Tasas", como en el resumen (Pablo, 2026-12-08) */}
                        Total <span className={styles.barTotalNote}>· Tasas incluidas</span>
                    </span>
                    <strong
                        className={`${styles.barTotalAmount} ${styles.amount}`}
                        data-pending={isSyncing}
                    >
                        {formatPrice(totals.total_price)}
                    </strong>
                </p>

                <CheckoutButton
                    disabled={!reachesMinimum || exceedsMaximum || isSyncing}
                    syncing={isSyncing}
                />
            </div>
            )}
        </div>
    );
}
