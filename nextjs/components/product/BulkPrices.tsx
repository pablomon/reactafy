"use client";

import { Suspense, use } from "react";

import { useSafePrices } from "@/components/PricedCartCard";
import NoticeChip from "@/components/ui/NoticeChip";
import { useCartQuantity } from "@/hooks/useCartLine";
import type { ProductPrice } from "@/types/productPrice";
import { formatPrice } from "@/utils/formatPrice";
import { nextTier } from "@/utils/productCardData";
import { savingPercent, tierLabel } from "@/utils/priceTiers";
import styles from "./Product.module.css";

type BulkPricesProps = {
    productId: number;
    pricesPromise: Promise<Record<number, ProductPrice>>;
};

// "Precio por cantidad" (especificación, pantalla 4, punto 6): tabla de
// los tramos de ADP en una tarjeta con fondo suave y, debajo, cuánto
// falta para el siguiente tramo ("Añade 13 para bajar a $120").
//
// Lee la MISMA promesa que la barra de compra (una sola petición). Tiene
// su propio <Suspense> para no frenar el resto de la ficha; sin tramos no
// pinta nada, por eso el fallback es null.
export default function BulkPrices({ productId, pricesPromise }: BulkPricesProps) {
    const safePrices = useSafePrices(pricesPromise);

    return (
        <Suspense fallback={null}>
            <BulkPricesContent productId={productId} pricesPromise={safePrices} />
        </Suspense>
    );
}

function BulkPricesContent({ productId, pricesPromise }: BulkPricesProps) {
    const tiers = use(pricesPromise)[productId]?.tiers ?? [];
    // Hooks antes de cualquier return: React exige el mismo orden siempre
    const quantityInCart = useCartQuantity(productId);

    if (tiers.length < 2) {
        return null;
    }

    const base = tiers[0].price;
    const next = nextTier(tiers, Math.max(quantityInCart, 1));

    return (
        <section className={styles.bulkSection} aria-labelledby="bulk-prices-title">
            {/* Título solo para lectores de pantalla: en el diseño la
                tabla no lleva título visible, pero la sección necesita nombre */}
            <h2 id="bulk-prices-title" className={styles.visuallyHidden}>
                Precio por cantidad
            </h2>

            {/* La tabla, en su tarjeta azul; el aviso, debajo y fuera de
                ella: es un chip azul y sobre azul no se vería */}
            <div className={styles.bulk}>
                <table className={styles.bulkTable}>
                    <thead>
                        <tr>
                            <th scope="col">Cantidad de cajas</th>
                            <th scope="col">Precio por caja</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tiers.map((tier) => {
                            const saving = savingPercent(base, tier.price);

                            return (
                                <tr key={tier.from}>
                                    {/* El ahorro va en la misma celda que el
                                        rango: se lee junto ("15–39, ahorras 8%") */}
                                    <td>
                                        {tierLabel(tier)}
                                        {saving > 0 && (
                                            <span className={styles.bulkSaving}>ahorras {saving}%</span>
                                        )}
                                    </td>
                                    <td>{formatPrice(tier.price)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* aria-live: al añadir cajas desde la barra, el número cambia
                y el lector de pantalla lo anuncia. Va en un div que está
                siempre, para que el lector "lo vigile" desde el principio. */}
            <div aria-live="polite">
                {next && (
                    // Mismo chip que los avisos del carrito y las tarjetas
                    <NoticeChip
                        text={`Añade ${next.from - quantityInCart} para bajar a ${formatPrice(next.price)}`}
                        oneLine
                    />
                )}
            </div>
        </section>
    );
}
