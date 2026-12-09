import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import Button from "@/components/ui/Button";
import EmptyState, { emptyStateStyles } from "@/components/ui/EmptyState";
import { TotalsList, TotalsRow } from "@/components/ui/TotalsList";
import { getMyOrder } from "@/services/accountService";
import type { OrderDetail } from "@/types/account";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber } from "@/utils/money";

import CartRefresh from "./CaretRefresh";
import CreatePasswordForm from "./CreatePasswordForm";
import styles from "./page.module.css";

// Página privada de un pedido: fuera de Google.
export const metadata: Metadata = {
    title: "Pedido recibido - Aguafy",
    robots: { index: false, follow: false },
};

type OrderPageProps = {
    params: Promise<{
        id: string;
    }>;
};

// Se pinta cuando no se puede mostrar el pedido, sea cual sea el
// motivo. Dice lo mismo en todos los casos a propósito: si el aviso
// cambiara según el pedido exista o no, sería una forma de averiguar
// qué pedidos hay en la tienda (enumeración).
//
// Quien llega aquí suele venir de pagar: lo primero que tiene que leer
// es que su compra está registrada.
function OrderUnavailable() {
    return (
        <main className={styles.unavailable}>
            <EmptyState
                icon="box"
                titleAs="h1"
                title="Pedido no disponible"
                text="No hemos podido abrir este pedido. Si acabas de pagar, tu compra está registrada y te llegará la confirmación por correo."
            >
                <Button href="/">Seguir comprando</Button>
                <Link href="/zona-de-usuario/pedidos/" className={emptyStateStyles.link}>
                    Ver mis pedidos
                </Link>
            </EmptyState>
        </main>
    );
}

// Pedido recibido (spec y Figma, pantalla 27). Aquí llega el cliente
// tras pagar en el checkout de Woo: /api/auth/order-auth le abre la
// sesión y le redirige a esta página.
//
// Lee el pedido con getMyOrder, el mismo que usa el detalle de pedido
// de la zona de usuario: WordPress comprueba que el pedido sea del
// usuario del token.
export default async function OrderPage(props: OrderPageProps) {
    const params = await props.params;

    // El id llega de la URL y acaba en la ruta que se pide a WordPress
    if (!/^\d+$/.test(params.id)) {
        return <OrderUnavailable />;
    }

    // getMyOrder devuelve "no existe / no es tuyo / sin sesión" como
    // resultado, y lanza si WordPress falla. Sin este try, el cliente
    // vería la página de error justo después de pagar.
    //
    // Dentro del try solo se piden datos, nunca se pinta: un try/catch
    // no captura los errores al pintar JSX (para eso está error.tsx), y
    // la regla react-hooks/error-boundaries de eslint lo vigila.
    let order: OrderDetail | null = null;

    try {
        const result = await getMyOrder(Number(params.id));
        order = result.ok ? result.data : null;
    } catch (error) {
        console.error(`pedido ${params.id}: no se ha podido cargar`, error);
    }

    if (!order) {
        return <OrderUnavailable />;
    }

    const boxes = order.items.reduce((total, item) => total + item.quantity, 0);
    const hasDiscount = moneyToNumber(order.discount) > 0;
    const freeShipping = moneyToNumber(order.shipping) === 0;

    // "Nº 10483 · $1,310 · Tarjeta". El número que ve el cliente viene
    // como "#10483"; filter(Boolean) quita el medio de pago si viene
    // vacío, como un Where de LINQ.
    const meta = [
        `Nº ${order.number.replace(/^#/, "")}`,
        formatPrice(order.total),
        order.paymentMethod,
    ].filter(Boolean).join(" · ");

    return (
        <main className={styles.page}>
            {/* El carrito se vació al pagar: se vuelve a pedir para que la
                cabecera no siga enseñando los productos */}
            <CartRefresh />

            <div className={styles.check} aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                </svg>
            </div>

            <h1 className={styles.title}>Pedido recibido</h1>
            <p className={styles.meta}>{meta}</p>

            <section className={styles.thanks} aria-labelledby="thanks-title">
                <h2 id="thanks-title" className={styles.boxTitle}>
                    Gracias por contar con nosotros
                </h2>
                <p className={styles.boxText}>
                    Te llamaremos para confirmar el día de entrega.{" "}
                    {order.email
                        ? <>Te hemos enviado el resumen a <strong>{order.email}</strong>.</>
                        : "Te hemos enviado el resumen por correo."}
                </p>

                {/* Solo si paga por transferencia. Los datos salen de los
                    ajustes de Woo, nunca del código (ver el plugin) */}
                {order.bankTransfer && (
                    <div className={styles.bank}>
                        <p className={styles.bankTitle}>Para pagar por transferencia:</p>
                        {order.bankTransfer.map((account, index) => (
                            <dl key={index} className={styles.bankAccount}>
                                {account.name && (
                                    <div>
                                        <dt>Titular</dt>
                                        <dd>{account.name}</dd>
                                    </div>
                                )}
                                {account.fields.map((field) => (
                                    <div key={field.label}>
                                        <dt>{field.label}</dt>
                                        <dd>{field.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        ))}
                    </div>
                )}
            </section>

            {/* Cuenta recién creada al pagar: aún no tiene contraseña que
                conozca. "Vincular con Google" llegará con el bloque 7b. */}
            {order.isNewCustomer && order.email && (
                <section className={styles.thanks} aria-labelledby="account-title">
                    <h2 id="account-title" className={styles.boxTitle}>
                        Repite este pedido en un toque
                    </h2>
                    <p className={styles.boxText}>
                        Tu cuenta está creada con {order.email}. Crea una contraseña
                        para entrar la próxima vez.
                    </p>
                    <CreatePasswordForm email={order.email} />
                </section>
            )}

            <details className={styles.summary}>
                <summary className={styles.summaryToggle}>
                    Ver resumen del pedido ({boxes} {boxes === 1 ? "caja" : "cajas"})
                </summary>

                <div className={styles.summaryBody}>
                    <ul className={styles.lines}>
                        {order.items.map((item, index) => (
                            // id + posición: un mismo producto puede venir en
                            // dos líneas (la de regalo de una promoción)
                            <li key={`${item.id}-${index}`} className={styles.line}>
                                <div className={styles.lineImage}>
                                    {item.image && <Image src={item.image} alt="" width={128} height={128} />}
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

                    {/* Mismos conceptos que el carrito y el detalle de pedido */}
                    <TotalsList>
                        <TotalsRow label="Subtotal">{formatPrice(order.subtotal)}</TotalsRow>
                        {hasDiscount && (
                            <TotalsRow label="Descuento">−{formatPrice(order.discount)}</TotalsRow>
                        )}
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
                </div>
            </details>

            {/* Raya arriba (la del resumen) y texto pequeño, como en Figma */}
            {order.needsInvoice && (
                <p className={styles.invoice}>
                    Pediste factura: te la enviaremos por correo.
                </p>
            )}

            <div className={styles.actions}>
                {/* A la home (informe de decisiones, pantalla 27) */}
                <Button href="/" fullWidth>Seguir comprando</Button>
                <Link href="/zona-de-usuario/pedidos/" className={styles.link}>
                    Ver mis pedidos
                </Link>
            </div>
        </main>
    );
}
