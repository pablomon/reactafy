import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getMyOrder } from "@/services/accountService";
import { getStore } from "@/services/storeService";
import { formatDate, formatShortDate, formatTime } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber } from "@/utils/money";
import RepeatOrderButton, { type RepeatLine } from "@/components/home/RepeatOrderButton";
import { TotalsList, TotalsRow } from "@/components/ui/TotalsList";
import styles from "./page.module.css";
import { loginUrl } from "@/services/loginRedirect";

type OrderPageProps = {
    params: Promise<{ id: string }>;
};

// Detalle de un pedido. Si no existe o es de otra persona, 404
// (el plugin comprueba que el pedido sea del usuario del token).
export default async function OrderPage({ params }: OrderPageProps) {
    const id = Number((await params).id);

    if (!Number.isInteger(id) || id <= 0) {
        notFound();
    }

    const [result, store] = await Promise.all([getMyOrder(id), getStore()]);

    if (!result.ok) {
        if (result.reason === "not-found") notFound();
        redirect(await loginUrl());
    }

    const order = result.data;
    const hasDiscount = moneyToNumber(order.discount) > 0;
    const freeShipping = moneyToNumber(order.shipping) === 0;
    const shortDate = formatShortDate(order.date, store.timezone);

    // Solo lo que el botón Repetir necesita (sin importes ni direcciones)
    const repeatLines: RepeatLine[] = order.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        name: item.name,
        image: item.image,
    }));

    // "25 de septiembre de 2026, 14:32 · Pago: Transferencia".
    // filter(Boolean) quita lo que venga vacío (pedido sin método de
    // pago), como un Where de LINQ.
    const meta = [
        `${formatDate(order.date, store.timezone)}, ${formatTime(order.date, store.timezone)}`,
        order.paymentMethod ? `Pago: ${order.paymentMethod}` : "",
    ].filter(Boolean).join(" · ");

    return (
        <>
            <Link href="/zona-de-usuario/pedidos/" className={styles.backLink}>
                <span aria-hidden="true">‹</span> Mis pedidos
            </Link>

            {/* Sin estado por ahora (Pablo, 2026-12-08). Para volver a
                ponerlo: <OrderStatus status={order.status} label={order.statusLabel} />
                (y su import de "@/components/account/OrderStatus") */}
            <h1 className={styles.title}>Pedido #{order.number}</h1>
            <p className={styles.meta}>{meta}</p>

            {/* Líneas como las del carrito, pero sin Stepper: un pedido
                hecho no se edita (para eso está Repetir) */}
            <section className={styles.linesBox} aria-labelledby="order-lines-title">
                <h2 id="order-lines-title" className={styles.sectionTitle}>
                    Productos
                </h2>

                <ul className={styles.lines}>
                    {order.items.map((item, index) => (
                        // id + posición: un mismo producto puede venir en dos
                        // líneas (p. ej. la de regalo de una promoción)
                        <li key={`${item.id}-${index}`} className={styles.line}>
                            <div className={styles.lineImage}>
                                {item.image && <Image src={item.image} alt="" width={160} height={160} />}
                            </div>

                            <div className={styles.lineInfo}>
                                <p className={styles.lineName}>{item.name}</p>
                                <p className={styles.lineMeta}>
                                    {item.quantity} {item.quantity === 1 ? "caja" : "cajas"}
                                </p>
                                <p className={styles.lineTotal}>{formatPrice(item.total)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.summary} aria-labelledby="order-summary-title">
                <h2 id="order-summary-title" className={styles.sectionTitle}>
                    Resumen de pedido
                </h2>

                <TotalsList>
                    <TotalsRow label="Subtotal">{formatPrice(order.subtotal)}</TotalsRow>
                    {hasDiscount && (
                        <TotalsRow label="Descuento">−{formatPrice(order.discount)}</TotalsRow>
                    )}
                    {/* "Tasas", como en el carrito (Pablo, 2026-12-08) */}
                    <TotalsRow label="Tasas">{formatPrice(order.tax)}</TotalsRow>
                    <TotalsRow label="Envío">
                        {freeShipping ? (
                            <span className={styles.freeChip}>Gratis</span>
                        ) : (
                            formatPrice(order.shipping)
                        )}
                    </TotalsRow>
                    <TotalsRow label="Total" final>
                        {formatPrice(order.total)}
                    </TotalsRow>
                </TotalsList>

                <div className={styles.repeat}>
                    <RepeatOrderButton
                        lines={repeatLines}
                        orderDate={shortDate}
                        label="Repetir este pedido"
                        fullWidth
                    />
                </div>
            </section>

            {/* Bloques informativos: azul suave sin borde */}
            <div className={styles.addresses}>
                <section className={styles.addressBox} aria-labelledby="shipping-title">
                    <h2 id="shipping-title" className={styles.sectionTitle}>
                        Dirección de envío
                    </h2>
                    <address className={styles.address}>
                        {order.shippingAddress.length > 0
                            ? order.shippingAddress.map((line, i) => <span key={i}>{line}</span>)
                            : <span className={styles.muted}>Sin dirección de envío</span>}
                    </address>
                </section>

                <section className={styles.addressBox} aria-labelledby="billing-title">
                    <h2 id="billing-title" className={styles.sectionTitle}>
                        Datos de facturación
                    </h2>
                    <address className={styles.address}>
                        {order.billingAddress.length > 0
                            ? order.billingAddress.map((line, i) => <span key={i}>{line}</span>)
                            : <span className={styles.muted}>Sin datos de facturación</span>}
                    </address>
                </section>
            </div>
        </>
    );
}
