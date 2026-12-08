import Link from "next/link";

import { getMe, getMyOrder, getMyOrders } from "@/services/accountService";
import { getStore } from "@/services/storeService";
import type { OrderDetail } from "@/types/account";
import { formatPrice } from "@/utils/formatPrice";
import { formatShortDate } from "@/utils/formatDate";
import RepeatOrderButton, { type RepeatLine } from "./RepeatOrderButton";
import UsualProducts from "./UsualProducts";
import styles from "./CustomerGreeting.module.css";

// Productos que se nombran en el resumen del último pedido; el resto
// se cuenta ("y 3 más")
const ITEMS_IN_SUMMARY = 3;

// Bajo el banner:
//  - sin sesión: "¿Ya eres cliente? Entrar →"
//  - con sesión: "Hola, <negocio>", su último pedido y "Tus habituales"
//
// Server Component: lee la sesión de la cookie httpOnly en el servidor,
// así el token nunca llega al navegador. La home lo envuelve en
// <Suspense>: lo personal llega después y no retrasa lo público.
export default async function CustomerGreeting() {
    // El tipo de lo que devuelve getMe, sin escribirlo a mano:
    //  - ReturnType<typeof getMe> → Promise<AccountResult<AccountUser>>
    //  - Awaited<…> → lo de dentro de la Promise (como el T de Task<T>)
    let me: Awaited<ReturnType<typeof getMe>>;

    try {
        me = await getMe();
    } catch (error) {
        // WordPress no responde: mejor no mostrar nada que mostrar
        // "¿Ya eres cliente?" a alguien que ya ha entrado
        console.error("Home: no se pudo leer la sesión", error);
        return null;
    }

    if (!me.ok) {
        return <LoginPrompt />;
    }

    const user = me.data;
    // El negocio si lo tiene; si no, su nombre. "||" (y no "??") porque
    // también queremos saltar el texto vacío "", no solo undefined.
    const greetingName = user.company || user.firstName || user.name;

    const lastOrder = await getLastOrder();

    // <>…</> es un "Fragment": agrupa sin añadir ninguna etiqueta al
    // HTML. Así el carrusel queda como hermano de la sección (y llega al
    // borde de la pantalla) en lugar de dentro de sus márgenes.
    return (
        <>
            <section className={styles.greeting}>
                <h2 className={styles.hello}>Hola, {greetingName}</h2>
                {lastOrder && <LastOrderCard order={lastOrder} />}
            </section>

            <UsualProducts />
        </>
    );
}

function LoginPrompt() {
    return (
        <Link href="/login/?next=%2F" className={styles.loginPrompt}>
            <span className={styles.loginQuestion}>¿Ya eres cliente?</span>
            <span className={styles.loginAction}>
                Entrar <span aria-hidden="true">→</span>
            </span>
        </Link>
    );
}

// El pedido más reciente, con sus líneas. null si no tiene pedidos o si
// algo falla (la home no se rompe por esto).
async function getLastOrder(): Promise<OrderDetail | null> {
    try {
        const list = await getMyOrders(1, 1);

        if (!list.ok || list.data.orders.length === 0) {
            return null;
        }

        const detail = await getMyOrder(list.data.orders[0].id);

        return detail.ok ? detail.data : null;
    } catch (error) {
        console.error("Home: no se pudo leer el último pedido", error);
        return null;
    }
}

async function LastOrderCard({ order }: { order: OrderDetail }) {
    // Next memoiza esta petición: el layout ya la hizo y no sale otra
    const store = await getStore();

    const productCount = order.items.length;
    const named = order.items.slice(0, ITEMS_IN_SUMMARY);
    const rest = productCount - named.length;

    const summary =
        named.map((item) => `${item.name} ×${item.quantity}`).join(" · ") +
        (rest > 0 ? ` · y ${rest} más` : "");

    // Solo lo que el botón necesita: no mandamos al navegador el pedido
    // entero (direcciones, importes…)
    const repeatLines: RepeatLine[] = order.items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        name: item.name,
        image: item.image,
    }));

    return (
        <div className={styles.orderCard}>
            <p className={styles.orderTitle}>
                Tu último pedido · {formatShortDate(order.date, store.timezone)}
            </p>
            <p className={styles.orderMeta}>
                {productCount} {productCount === 1 ? "producto" : "productos"} ·{" "}
                {formatPrice(order.total)}
            </p>
            <p className={styles.orderItems}>{summary}</p>

            <div className={styles.orderActions}>
                <RepeatOrderButton
                    lines={repeatLines}
                    orderDate={formatShortDate(order.date, store.timezone)}
                />

                <Link href={`/zona-de-usuario/pedidos/${order.id}/`} className={styles.orderLink}>
                    Ver detalle
                </Link>
            </div>
        </div>
    );
}

// Mientras se comprueba la sesión: el alto de "¿Ya eres cliente?", que es
// lo más habitual, para que la página no salte
export function CustomerGreetingSkeleton() {
    return <div className={styles.skeleton} aria-hidden="true" />;
}
