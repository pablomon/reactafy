import { redirect } from "next/navigation";

import OrderCard from "@/components/account/OrderCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { getMyOrders } from "@/services/accountService";
import { getStore } from "@/services/storeService";
import styles from "../account.module.css";
import { loginUrl } from "@/services/loginRedirect";

type OrdersPageProps = {
    searchParams: Promise<{ page?: string }>;
};

// Listado de pedidos. Paginación por URL (?page=2): se puede
// compartir, recargar y usar "atrás", como en la tienda.
export default async function OrdersPage({ searchParams }: OrdersPageProps) {
    const page = Math.max(1, Number((await searchParams).page) || 1);

    const [result, store] = await Promise.all([getMyOrders(page), getStore()]);

    if (!result.ok) {
        redirect(await loginUrl());
    }

    const { orders, pagination } = result.data;

    return (
        <>
            <h1 className={styles.title}>Mis pedidos</h1>

            {orders.length === 0 ? (
                // Mismo molde que el resto de estados vacíos (bloque 9)
                <EmptyState
                    icon="box"
                    title="Todavía no tienes pedidos"
                    text="Cuando hagas tu primer pedido, aquí podrás repetirlo en un toque."
                >
                    <Button href="/tienda/">Ir a la tienda</Button>
                </EmptyState>
            ) : (
                <ul className={styles.orderList}>
                    {orders.map((order) => (
                        <li key={order.id}>
                            <OrderCard order={order} timeZone={store.timezone} />
                        </li>
                    ))}
                </ul>
            )}

            {pagination.totalPages > 1 && (
                <nav className={styles.pager} aria-label="Páginas de pedidos">
                    {/* <span /> vacío: guarda el hueco para que la página
                        actual siga en el centro */}
                    {page > 1 ? (
                        <Button href={`?page=${page - 1}`} variant="outline" size="small">
                            ← Más recientes
                        </Button>
                    ) : (
                        <span />
                    )}
                    <span className={styles.muted}>
                        Página {page} de {pagination.totalPages}
                    </span>
                    {page < pagination.totalPages ? (
                        <Button href={`?page=${page + 1}`} variant="outline" size="small">
                            Anteriores →
                        </Button>
                    ) : (
                        <span />
                    )}
                </nav>
            )}
        </>
    );
}
