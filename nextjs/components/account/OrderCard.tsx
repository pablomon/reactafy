import Link from "next/link";

import RepeatOrderButton, { type RepeatLine } from "@/components/home/RepeatOrderButton";
import type { OrderSummary } from "@/types/account";
import { formatDate, formatShortDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import styles from "./OrderCard.module.css";
import { toRepeatLines } from "@/utils/repeatOrder";

type OrderCardProps = {
    order: OrderSummary;
    // Zona horaria de la tienda (de /store), para que la fecha sea la de
    // México y no la del servidor
    timeZone: string;
};

// Un pedido de "Mis pedidos" (spec, pantalla 23): fecha, productos,
// total, [Repetir] y "Ver detalle".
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
    const repeatLines: RepeatLine[] = toRepeatLines(order.items ?? []);

    return (
        <article className={styles.card}>
            {/* Título: el número de pedido, y la fecha debajo, como en el
                detalle (Pablo, 2026-12-09). Sin estado por ahora (Pablo,
                2026-12-08). Para volver a ponerlo:
                <OrderStatus status={order.status} label={order.statusLabel} /> */}
            <h2 className={styles.title}>Pedido #{order.number}</h2>
            <p className={styles.meta}>
                {formatDate(order.date, timeZone)} · {order.itemCount}{" "}
                {order.itemCount === 1 ? "producto" : "productos"} · {formatPrice(order.total)}
            </p>

            <div className={styles.actions}>
                {repeatLines.length > 0 && (
                    <RepeatOrderButton
                        lines={repeatLines}
                        orderDate={shortDate}
                        label="Repetir"
                        ariaLabel={`Repetir el pedido #${order.number}`}
                    />
                )}

                <Link
                    href={`/zona-de-usuario/pedidos/${order.id}/`}
                    className={styles.detailLink}
                    aria-label={`Ver detalle del pedido #${order.number}`}
                >
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
