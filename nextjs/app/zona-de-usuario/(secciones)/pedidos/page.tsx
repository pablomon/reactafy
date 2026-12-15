import { redirect } from "next/navigation";

import AccountBreadcrumbs from "@/components/account/AccountBreadcrumbs";
import OrderCard from "@/components/account/OrderCard";
import OrdersTable from "@/components/account/OrdersTable";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { getMyOrders } from "@/services/accountService";
import { getStore } from "@/services/storeService";
import styles from "@/app/zona-de-usuario/account.module.css";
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
            <AccountBreadcrumbs items={[{ name: "Mis pedidos" }]} />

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
                // Dos versiones de la misma lista y el CSS enseña una:
                // tarjetas en móvil (Figma 23) y tabla en escritorio (D19).
                // display: none las quita también del lector de pantalla,
                // así que nadie oye la lista dos veces. Se eligió esto y no
                // "convertir la tabla en tarjetas con CSS" porque cambiar el
                // display de una <table> hace que Safari pierda la
                // semántica de tabla. Coste: el HTML de 10 pedidos, dos veces.
                <>
                    <ul className={`${styles.orderList} ${styles.mobileOnly}`}>
                        {orders.map((order) => (
                            <li key={order.id}>
                                <OrderCard order={order} timeZone={store.timezone} />
                            </li>
                        ))}
                    </ul>

                    <div className={styles.desktopOnly}>
                        <OrdersTable orders={orders} timeZone={store.timezone} />
                    </div>
                </>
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
