import Link from "next/link";

import RepeatOrderButton, { type RepeatLine } from "@/components/home/RepeatOrderButton";
import type { OrderSummary } from "@/types/account";
import { formatDate, formatShortDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import OrderStatus from "./OrderStatus";
import styles from "./OrderCard.module.css";

type OrderCardProps = {
    order: OrderSummary;
    // Zona horaria de la tienda (de /store), para que la fecha sea la de
    // México y no la del servidor
    timeZone: string;
};

// Un pedido de "Mis pedidos" (spec, pantalla 23): fecha, estado,
// productos, total, [Repetir] y "Ver detalle".
//
// Server Component: solo pinta. Lo interactivo (Repetir) es el
// RepeatOrderButton de la home, que sí es de cliente.
//
// La tarjeta NO es un enlace entero: dentro hay un botón, y un botón
// dentro de un <a> no es HTML válido (y se pulsaría Repetir sin querer).
export default function OrderCard({ order, timeZone }: OrderCardProps) {
    const shortDate = formatShortDate(order.date, timeZone);

    // Solo lo que el botón necesita (sin importes): es lo único de este
    // pedido que viaja al navegador como datos del componente de cliente.
    // "?." y "?? []": si el plugin aún no manda items, lista vacía
    // (como order.Items?.Select(...) ?? new() en C#).
    const repeatLines: RepeatLine[] = (order.items ?? []).map((item) => ({
        id: item.id,
        quantity: item.quantity,
        name: item.name,
        image: item.image,
    }));

    return (
        <article className={styles.card}>
            <div className={styles.header}>
                <h2 className={styles.date}>{formatDate(order.date, timeZone)}</h2>
                <OrderStatus status={order.status} label={order.statusLabel} />
            </div>

            <p className={styles.meta}>
                {order.itemCount} {order.itemCount === 1 ? "producto" : "productos"} ·{" "}
                {formatPrice(order.total)} · Pedido #{order.number}
            </p>

            <div className={styles.actions}>
                {repeatLines.length > 0 && (
                    <RepeatOrderButton
                        lines={repeatLines}
                        orderDate={shortDate}
                        label="Repetir"
                        ariaLabel={`Repetir el pedido del ${shortDate}`}
                    />
                )}

                <Link
                    href={`/zona-de-usuario/pedidos/${order.id}/`}
                    className={styles.detailLink}
                    aria-label={`Ver detalle del pedido del ${shortDate}`}
                >
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
