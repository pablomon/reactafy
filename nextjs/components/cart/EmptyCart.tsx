"use client";

import { useEffect, useState } from "react";

import { useStore } from "@/app/context/StoreContext";
import CartMiniCard from "@/components/home/CartMiniCard";
import ProductRail from "@/components/home/ProductRail";
import RepeatOrderButton from "@/components/home/RepeatOrderButton";
import Chip from "@/components/ui/Chip";
import EmptyState, { emptyStateStyles } from "@/components/ui/EmptyState";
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
        <EmptyState
            icon="cart"
            title="Tu carrito está vacío"
            text={
                // El importe sale de los ajustes de la tienda en Woo
                `Pedido mínimo ${formatPrice(store.minOrder)}. CDMX y Zona Metropolitana con envío sin costo.`
            }
        >
            {/* Ofertas falta a propósito: se oculta en toda la web hasta
                que exista su página (decisión del bloque 2) */}
            <ul className={emptyStateStyles.chips}>
                <li><Chip label="Bebidas" href="/tienda/bebidas/" /></li>
                <li><Chip label="Alimentos" href="/tienda/alimentos/" /></li>
            </ul>

            {suggestions && <SuggestionRails suggestions={suggestions} />}
        </EmptyState>
    );
}

function SuggestionRails({ suggestions }: { suggestions: CartSuggestions }) {
    const { popular, usuals, lastOrder, prices } = suggestions;

    return (
        <div className={emptyStateStyles.rails}>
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
                    {usuals.map(({ product }) => (
                        <li key={product.id}>
                            {/* Siempre añade 1 caja, como en la home */}
                            <CartMiniCard product={product} price={prices[product.id]} />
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
