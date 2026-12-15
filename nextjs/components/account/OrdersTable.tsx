import Link from "next/link";

import RepeatOrderButton from "@/components/home/RepeatOrderButton";
import type { OrderSummary } from "@/types/account";
import { formatDate, formatShortDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";
import { toRepeatLines } from "@/utils/repeatOrder";
import styles from "./OrdersTable.module.css";

type OrdersTableProps = {
    orders: OrderSummary[];
    // Zona horaria de la tienda (de /store)
    timeZone: string;
};

// "Mis pedidos" en escritorio (Figma D19): una tabla de verdad. Con
// <table>, <th scope="col"> y <th scope="row">, el lector de pantalla
// dice "Total, $2,340" al llegar a una celda, y se puede recorrer por
// filas o columnas. Una rejilla de <div> se ve igual pero no dice nada.
//
// Columnas: Pedido, Fecha, Productos, Total y acciones. El Figma trae
// Estado en vez de Pedido; se mantiene la decisión de Pablo
// (2026-12-08) de no enseñar el estado y de identificar por número.
//
// Server Component: solo pinta. Lo interactivo es RepeatOrderButton.
export default function OrdersTable({ orders, timeZone }: OrdersTableProps) {
    return (
        <table className={styles.table}>
            <thead>
                <tr>
                    <th scope="col">Pedido</th>
                    <th scope="col">Fecha</th>
                    <th scope="col">Productos</th>
                    <th scope="col">Total</th>
                    {/* Columna de botones: sin título visible, pero con
                        nombre para el lector de pantalla */}
                    <th scope="col">
                        <span className={styles.srOnly}>Acciones</span>
                    </th>
                </tr>
            </thead>

            <tbody>
                {orders.map((order) => {
                    // "?? []": si el plugin aún no manda items, sin botón
                    const repeatLines = toRepeatLines(order.items ?? []);

                    return (
                        <tr key={order.id}>
                            {/* El número identifica la fila: es su "cabecera" */}
                            <th scope="row" className={styles.number}>
                                #{order.number}
                            </th>
                            <td>{formatDate(order.date, timeZone)}</td>
                            <td>
                                {order.itemCount} {order.itemCount === 1 ? "producto" : "productos"}
                            </td>
                            <td className={styles.total}>{formatPrice(order.total)}</td>
                            <td>
                                <div className={styles.actions}>
                                    {repeatLines.length > 0 && (
                                        <RepeatOrderButton
                                            lines={repeatLines}
                                            orderDate={formatShortDate(order.date, timeZone)}
                                            label="Repetir"
                                            ariaLabel={`Repetir el pedido #${order.number}`}
                                            size="small"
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
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
