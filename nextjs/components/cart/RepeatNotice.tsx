"use client";

import { useContext, useState } from "react";

import { CartContext } from "@/app/context/CartContext";
import type { RepeatAlternative } from "@/types/repeatOrder";
import type { Money } from "@/types/money";
import { formatPrice } from "@/utils/formatPrice";
import styles from "./Cart.module.css";

// Aviso de arriba del carrito tras "Repetir pedido" (especificación,
// pantalla 25):
//   ✓ Hemos añadido 5 de los 6 productos de tu pedido del 12 nov.
//     Revisa las cantidades antes de pagar.
//   ⚠ No disponible: Bui 24×290 ml vidrio
//     Alternativa: Bui 12×290 ml vidrio · $215 [Añadir]
//     Precio actualizado: Sta. María 24×355 ml vidrio ($369 → $389)
//
// Los datos los prepara RepeatOrderButton y los guarda CartContext;
// aquí solo se pintan. Se borra al cerrar el carrito o con su ✕.
//
// El aviso de precio solo informa: el carrito cobra lo que diga Woo.
export default function RepeatNotice() {
    const { repeatNotice, dismissRepeatNotice } = useContext(CartContext);

    if (!repeatNotice) {
        return null;
    }

    const { text, unavailable, priceChanges, alternativePrices } = repeatNotice;
    const hasDetails = unavailable.length > 0 || priceChanges.length > 0;

    return (
        // role="status": el lector de pantalla lo lee al aparecer, sin
        // quitarle el foco a lo que estuviera haciendo
        <div className={styles.repeatNoticeGroup} role="status">
            <div className={styles.repeatNotice}>
                <p className={styles.repeatNoticeText}>{text}</p>
                <button
                    type="button"
                    className={styles.repeatNoticeClose}
                    onClick={dismissRepeatNotice}
                    aria-label="Cerrar el aviso"
                >
                    <span aria-hidden="true">✕</span>
                </button>
            </div>

            {hasDetails && (
                <ul className={styles.repeatChanges}>
                    {unavailable.map((line, index) => (
                        <li key={`unavailable-${index}`} className={styles.repeatChange}>
                            <p className={styles.repeatChangeTitle}>
                                <span aria-hidden="true">⚠ </span>No disponible: {line.name}
                            </p>
                            {line.alternative && (
                                <AlternativeRow
                                    alternative={line.alternative}
                                    quantity={line.quantity}
                                    price={alternativePrices[line.alternative.id]}
                                />
                            )}
                        </li>
                    ))}

                    {priceChanges.map((change, index) => (
                        <li key={`price-${index}`} className={styles.repeatChange}>
                            <p className={styles.repeatChangeText}>
                                Precio actualizado: {change.name} ({formatPrice(change.before)}
                                <span aria-hidden="true"> → </span>
                                <span className={styles.srOnly}> ahora </span>
                                {formatPrice(change.after)})
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

type AlternativeRowProps = {
    alternative: RepeatAlternative;
    // La misma cantidad que tenía la línea del pedido
    quantity: number;
    price: Money | undefined;
};

// "Alternativa: Bui 12×290 ml vidrio · $215 [Añadir]". Añade la misma
// cantidad de cajas que tenía la línea que sustituye.
function AlternativeRow({ alternative, quantity, price }: AlternativeRowProps) {
    const { addItem } = useContext(CartContext);
    const [state, setState] = useState<"idle" | "adding" | "added">("idle");

    async function add() {
        setState("adding");
        try {
            await addItem(alternative.id, quantity, {
                name: alternative.name,
                image: alternative.image ?? "",
                price: null,
            });
            setState("added");
        } catch {
            // El error ya lo enseña CartNotice; se puede volver a intentar
            setState("idle");
        }
    }

    return (
        <p className={styles.repeatChangeText}>
            Alternativa: {alternative.name}
            {price && <> · {formatPrice(price)}</>}{" "}
            {state === "added" ? (
                <span className={styles.repeatAdded}>✓ Añadida</span>
            ) : (
                <button
                    type="button"
                    className={styles.repeatAdd}
                    onClick={add}
                    disabled={state === "adding"}
                    aria-label={`Añadir ${alternative.name}`}
                >
                    {state === "adding" ? "Añadiendo…" : "Añadir"}
                </button>
            )}
        </p>
    );
}
