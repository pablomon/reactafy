import Image from "next/image";
import { notFound, redirect } from "next/navigation";

import AccountBreadcrumbs from "@/components/account/AccountBreadcrumbs";
import RepeatOrderButton, { type RepeatLine } from "@/components/home/RepeatOrderButton";
import { TotalsList, TotalsRow } from "@/components/ui/TotalsList";
import { getMyOrder } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import { getStore } from "@/services/storeService";
import { formatDate, formatShortDate, formatTime } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber } from "@/utils/money";
import { toRepeatLines } from "@/utils/repeatOrder";
import styles from "./page.module.css";

type OrderPageProps = {
    params: Promise<{ id: string }>;
};

// Detalle de un pedido (Figma: 24 en móvil, D20 en escritorio): migas,
// título, fecha y dirección de entrega en una línea, productos en filas
// sencillas (foto, nombre, × cantidad, importe), totales y "Repetir este
// pedido" a todo el ancho. La foto pequeña no está en el Figma; Pablo la
// quiso (2026-12-15) para reconocer los productos de un vistazo.
//
// Si el pedido no existe o es de otra persona, 404 (el plugin comprueba
// que sea del usuario del token).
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
    const repeatLines: RepeatLine[] = toRepeatLines(order.items);

    // "25 de septiembre de 2026, 14:32 · Pago: Transferencia".
    // filter(Boolean) quita lo que venga vacío (pedido sin método de
    // pago), como un Where de LINQ.
    const meta = [
        `${formatDate(order.date, store.timezone)}, ${formatTime(order.date, store.timezone)}`,
        order.paymentMethod ? `Pago: ${order.paymentMethod}` : "",
    ].filter(Boolean).join(" · ");

    // La dirección de entrega en una línea, como en el Figma:
    // "Hotel Marquis, Reforma 465, CDMX"
    const shippingLine = order.shippingAddress.join(", ");

    return (
        <>
            <AccountBreadcrumbs
                items={[
                    { name: "Mis pedidos", href: "/zona-de-usuario/pedidos/" },
                    { name: `Pedido #${order.number}` },
                ]}
            />

            {/* Sin estado por ahora (Pablo, 2026-12-08). Para volver a
                ponerlo: <OrderStatus status={order.status} label={order.statusLabel} />
                (y su import de "@/components/account/OrderStatus") */}
            <h1 className={styles.title}>Pedido #{order.number}</h1>
            <p className={styles.meta}>{meta}</p>
            {shippingLine && <p className={styles.meta}>Entrega en: {shippingLine}</p>}

            {/* Productos: una lista con un título solo para lectores de
                pantalla (a la vista ya se entiende qué es) */}
            <section className={styles.linesSection} aria-labelledby="order-lines-title">
                <h2 id="order-lines-title" className={styles.srOnly}>
                    Productos
                </h2>

                <ul className={styles.lines}>
                    {order.items.map((item, index) => (
                        // id + posición: un mismo producto puede venir en dos
                        // líneas (p. ej. la de regalo de una promoción)
                        <li key={`${item.id}-${index}`} className={styles.line}>
                            {/* alt="": el nombre ya está al lado; leerlo
                                dos veces no aporta */}
                            <span className={styles.lineImage}>
                                {item.image && <Image src={item.image} alt="" width={96} height={96} />}
                            </span>
                            <span className={styles.lineName}>{item.name}</span>
                            {/* "× 10" a la vista; "10 cajas" para el lector */}
                            <span className={styles.lineQuantity}>
                                <span aria-hidden="true">× {item.quantity}</span>
                                <span className={styles.srOnly}>
                                    {item.quantity} {item.quantity === 1 ? "caja" : "cajas"}
                                </span>
                            </span>
                            <span className={styles.lineTotal}>{formatPrice(item.total)}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.summary} aria-labelledby="order-summary-title">
                <h2 id="order-summary-title" className={styles.srOnly}>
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

                <p className={styles.repeatNote}>
                    Se añade todo al carrito y podrás cambiar cantidades antes de pagar.
                </p>
            </section>
        </>
    );
}
