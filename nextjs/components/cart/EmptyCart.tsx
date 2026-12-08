"use client";

import { useEffect, useState } from "react";

import { useStore } from "@/app/context/StoreContext";
import CartMiniCard from "@/components/home/CartMiniCard";
import ProductRail from "@/components/home/ProductRail";
import RepeatOrderButton from "@/components/home/RepeatOrderButton";
import Chip from "@/components/ui/Chip";
import type { CartSuggestions } from "@/types/cartSuggestions";
import { formatPrice } from "@/utils/formatPrice";
import styles from "./Cart.module.css";

type EmptyCartProps = {
    // true cuando el carrito vacío se está viendo. En el panel es
    // "isOpen": el panel está siempre montado (para animarse), y sin esto
    // cada página con el carrito vacío pediría los carruseles al cargar.
    // En /carrito, siempre true.
    visible: boolean;
};

// Carrito vacío (especificación, estado 5b): icono, textos, accesos a
// los departamentos y carruseles. Con sesión, primero "Repetir tu último
// pedido" y "Tus habituales"; después, "Lo más pedido".
export default function EmptyCart({ visible }: EmptyCartProps) {
    const store = useStore();

    // null = aún no han llegado (o falló la petición)
    const [suggestions, setSuggestions] = useState<CartSuggestions | null>(null);

    // Carga perezosa: la primera vez que se ve, y solo una vez (se queda
    // guardado en el estado mientras el componente siga montado). Es la
    // idea de Lazy<T> en C#: no se calcula hasta que alguien lo necesita.
    const shouldLoad = visible && suggestions === null;

    useEffect(() => {
        if (!shouldLoad) {
            return;
        }

        // Si el componente se desmonta antes de que llegue la respuesta,
        // no se toca su estado
        let cancelled = false;

        fetch("/api/cart/suggestions/")
            .then((response) => (response.ok ? response.json() : null))
            .then((data: CartSuggestions | null) => {
                if (!cancelled && data) setSuggestions(data);
            })
            .catch(() => {
                // Sin carruseles: el carrito vacío sigue sirviendo con los
                // textos y los accesos a departamentos
            });

        return () => {
            cancelled = true;
        };
    }, [shouldLoad]);

    return (
        <div className={styles.emptyState}>
            {/* Icono dentro de un círculo azul suave (Pablo, 2026-12-08) */}
            <div className={styles.emptyIcon}>
                <svg
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="8" cy="21" r="1" />
                    <circle cx="19" cy="21" r="1" />
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                </svg>
            </div>

            <p className={styles.emptyTitle}>Tu carrito está vacío</p>

            {/* El importe sale de los ajustes de la tienda en Woo */}
            <p className={styles.emptyText}>
                Pedido mínimo {formatPrice(store.minOrder)}. CDMX y Zona
                Metropolitana con envío sin costo.
            </p>

            {/* Ofertas falta a propósito: se oculta en toda la web hasta
                que exista su página (decisión del bloque 2) */}
            <ul className={styles.emptyChips}>
                <li><Chip label="Bebidas" href="/tienda/bebidas/" /></li>
                <li><Chip label="Alimentos" href="/tienda/alimentos/" /></li>
            </ul>

            {suggestions && <SuggestionRails suggestions={suggestions} />}
        </div>
    );
}

function SuggestionRails({ suggestions }: { suggestions: CartSuggestions }) {
    const { popular, usuals, lastOrder, prices } = suggestions;

    return (
        <div className={styles.emptyRails}>
            {lastOrder && (
                <section className={styles.emptyRepeat}>
                    <h3 className={styles.emptyRepeatTitle}>
                        Repetir tu último pedido · {lastOrder.date}
                    </h3>
                    <RepeatOrderButton lines={lastOrder.lines} orderDate={lastOrder.date} />
                </section>
            )}

            {usuals.length > 0 && (
                <ProductRail title="Tus habituales" linkLabel="Mis pedidos" href="/zona-de-usuario/pedidos/">
                    {usuals.map(({ product, usualQuantity }) => (
                        <li key={product.id}>
                            <CartMiniCard
                                product={product}
                                price={prices[product.id]}
                                addQuantity={usualQuantity}
                            />
                        </li>
                    ))}
                </ProductRail>
            )}

            {popular.length > 0 && (
                <ProductRail title="Lo más pedido" linkLabel="Ver todos" href="/tienda/">
                    {popular.map((product) => (
                        <li key={product.id}>
                            <CartMiniCard product={product} price={prices[product.id]} />
                        </li>
                    ))}
                </ProductRail>
            )}
        </div>
    );
}
