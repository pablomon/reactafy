"use client";

import { Suspense, use } from "react";

import { useSafePrices } from "@/components/PricedCartCard";
import SkeletonText from "@/components/skeletons/SkeletonText";
import { useCartQuantity } from "@/hooks/useCartLine";
import type { ProductPrice } from "@/types/productPrice";
import { formatPrice } from "@/utils/formatPrice";
import { tierForQuantity, unitPrice } from "@/utils/productCardData";
import styles from "./ProductPriceInfo.module.css";

type Prices = Record<number, ProductPrice>;

type ProductPriceInfoProps = {
    productId: number;
    // Unidades de la caja (24) y cómo se llama una ("botella"), para
    // "$5.46 por botella". units null = el producto no tiene cantidad.
    units: number | null;
    unitNoun: string;
    pricesPromise: Promise<Prices>;
    // "bar": dos líneas pequeñas, en la barra fija de compra (móvil).
    // "header": grande y en una línea, bajo el título (escritorio, Figma D3).
    variant: "bar" | "header";
    className?: string;
};

// Precio por caja y por unidad de la ficha. Se usa en DOS sitios: en la
// barra de compra (móvil) y bajo el título (escritorio). Cada sitio
// esconde el suyo con display: none según el ancho, y display: none
// también lo saca del árbol de accesibilidad: el lector de pantalla
// nunca lo lee dos veces. (En WPF sería un UserControl reutilizado y
// mostrado con Visibility="Collapsed" según el tamaño.)
//
// El precio es el del tramo de la cantidad que ya tienes en el carrito
// ("el precio en grande es siempre el que se paga con la cantidad
// actual"): al llegar a 15 cajas pasa solo de $131 a $120.
export default function ProductPriceInfo(props: ProductPriceInfoProps) {
    // Si la petición de precios falla, {} en vez de romper la página
    const safePrices = useSafePrices(props.pricesPromise);
    const variantClass = props.variant === "header" ? styles.header : styles.bar;
    const className = [styles.price, variantClass, props.className].filter(Boolean).join(" ");

    return (
        <Suspense fallback={<PriceSkeleton className={className} />}>
            <PriceContent {...props} pricesPromise={safePrices} className={className} />
        </Suspense>
    );
}

function PriceContent({ productId, units, unitNoun, pricesPromise, className }: ProductPriceInfoProps) {
    const price = use(pricesPromise)[productId];
    const quantityInCart = useCartQuantity(productId);

    // Sin precio (falló la petición): hueco vacío, queda solo el botón
    if (!price) {
        return <div className={className} />;
    }

    // 0 cajas cuenta como 1: es lo que pagarías al tocar "Añadir"
    const quantity = Math.max(quantityInCart, 1);
    // "?? []": si Woo no manda tramos, lista vacía (como "?? " en C#)
    const tiers = price.tiers ?? [];
    const boxPrice = tierForQuantity(tiers, quantity)?.price ?? price.price;

    return (
        // aria-live="polite": cuando el precio cambia de tramo, el lector
        // de pantalla lo lee al terminar lo que esté diciendo, sin mover
        // el foco. aria-atomic: lee el bloque entero, no solo lo cambiado.
        <div className={className} aria-live="polite" aria-atomic="true">
            <p className={styles.boxPrice}>
                <span className={styles.amount}>{formatPrice(boxPrice)}</span>{" "}
                <span className={styles.per}>por caja</span>
            </p>

            {units !== null && (
                <p className={styles.unitPrice}>
                    {/* "($5.46 por botella)", como en el carrito */}
                    ({formatPrice(unitPrice(boxPrice, units))} por {unitNoun})
                </p>
            )}
        </div>
    );
}

function PriceSkeleton({ className }: { className: string }) {
    return (
        <div className={className} aria-hidden="true">
            <p className={styles.boxPrice}><SkeletonText width="6em" /></p>
            <p className={styles.unitPrice}><SkeletonText width="7em" /></p>
        </div>
    );
}
