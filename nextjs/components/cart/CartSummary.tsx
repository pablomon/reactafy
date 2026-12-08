"use client";

import { useContext } from "react";

import { CartContext } from "@/app/context/CartContext";
import CheckoutButton from "@/components/CheckoutButton";
import { useStore } from "@/app/context/StoreContext";
import { formatPhone } from "@/utils/formatPhone";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber, numberToMoney } from "@/utils/money";
import styles from "./Cart.module.css";

export default function CartSummary() {
    const { cart, isSyncing } = useContext(CartContext);
    const store = useStore();

    // Ajustes de la tienda en Woo (Ajustes → Tienda)
    const MIN_ORDER = moneyToNumber(store.minOrder);
    const MAX_ORDER = store.maxOrder ? moneyToNumber(store.maxOrder) : null;

    const totals = cart?.totals ?? null;
    const isEmpty = !cart || cart.items.length === 0 || !totals;

    // Precio estimado = total de Woo. En el carrito aún no hay envío
    // (depende de la dirección), así que son productos + tasas.
    const estimated = isEmpty ? 0 : moneyToNumber(totals.total_price);
    const remaining = Math.max(0, MIN_ORDER - estimated);
    const reachesMinimum = remaining === 0;
    const exceedsMaximum = MAX_ORDER !== null && estimated > MAX_ORDER;
    const progress = Math.min(1, estimated / MIN_ORDER);

    const remainingText = totals
        ? formatPrice(numberToMoney(remaining, totals.total_price))
        : formatPrice(store.minOrder);

    // Arriba (hace scroll con los productos): el resumen de pedido.
    // Abajo, la barra fija de la especificación: progreso hasta el mínimo,
    // "Total · IVA incluido" y el botón para pagar.
    return (
        <div className={styles.summary}>
            {isEmpty ? (
                <p className={styles.empty}>Tu carrito está vacío.</p>
            ) : (
                <>
                    {/* Resumen de pedido (especificación). aria-busy: mientras
                        Woo recalcula, el lector de pantalla espera al importe
                        nuevo en vez de leer el viejo. */}
                    <section className={styles.orderSummary} aria-labelledby="order-summary-title">
                        <h3 id="order-summary-title" className={styles.orderSummaryTitle}>
                            Resumen de pedido
                        </h3>

                        <dl className={styles.totals} aria-busy={isSyncing}>
                            <div className={styles.totalRow}>
                                {/* total_items de Woo: los productos sin impuestos */}
                                <dt>Subtotal (sin IVA)</dt>
                                <dd className={styles.amount} data-pending={isSyncing}>
                                    {formatPrice(totals.total_items)}
                                </dd>
                            </div>

                            {/* El envío no tiene importe todavía: depende de la
                                dirección, que se pide en el pago. */}
                            <div className={styles.totalRow}>
                                <dt>Envío</dt>
                                <dd className={styles.shippingNote}>
                                    CDMX y Zona Metropolitana con envío sin costo.
                                    <span className={styles.shippingOther}>
                                        Otras zonas: se calcula en el pago
                                    </span>
                                </dd>
                            </div>

                            {/* "Impuestos" y no "IVA (16%)": decisión de Pablo, no
                                hace falta especificar el tipo. */}
                            <div className={styles.totalRow}>
                                <dt>Impuestos</dt>
                                <dd className={styles.amount} data-pending={isSyncing}>
                                    {formatPrice(totals.total_tax)}
                                </dd>
                            </div>

                            <div className={`${styles.totalRow} ${styles.totalRowFinal}`}>
                                <dt>Total</dt>
                                <dd className={styles.amount} data-pending={isSyncing}>
                                    {formatPrice(totals.total_price)}
                                </dd>
                            </div>
                        </dl>
                    </section>
                </>
            )}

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
                        ? "¡Listo! Ya puedes hacer tu pedido · Envío sin costo"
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

                {!isEmpty && (
                    <p className={styles.barTotal} aria-busy={isSyncing}>
                        <span>
                            Total <span className={styles.barTotalNote}>· IVA incluido</span>
                        </span>
                        <strong
                            className={`${styles.barTotalAmount} ${styles.amount}`}
                            data-pending={isSyncing}
                        >
                            {formatPrice(totals.total_price)}
                        </strong>
                    </p>
                )}

                <CheckoutButton
                    disabled={isEmpty || !reachesMinimum || exceedsMaximum || isSyncing}
                    syncing={isSyncing}
                />
            </div>
        </div>
    );
}
