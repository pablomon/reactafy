"use client";

import { useContext, useEffect } from "react";

import { CartContext } from "@/app/context/CartContext";
import styles from "./CartNotice.module.css";

// Cuánto tiempo se queda cada aviso antes de irse solo. La confirmación
// es corta (no debe estorbar al seguir comprando); el error dura más
// para que dé tiempo a leerlo.
const DURATION_MS = {
    added: 3000,
    error: 6000,
};

// Aviso flotante del carrito, abajo en el centro:
//   - "Añadido al carrito · Ver carrito" al añadir un producto (para que
//     el cliente entienda que se ha añadido).
//   - El error cuando Woo rechaza un cambio. El texto ya viene traducido
//     y seguro desde CartContext (toSafeCartMessage).
// Solo hay un aviso a la vez: si el añadido falla, el error lo sustituye.
export default function CartNotice() {
    const { notice, dismissNotice, openCart } = useContext(CartContext);

    // Se cierra solo. Si llega otro aviso, el efecto se repite y el
    // temporizador empieza de cero (la limpieza cancela el anterior).
    useEffect(() => {
        if (notice === null) {
            return;
        }

        const timer = setTimeout(dismissNotice, DURATION_MS[notice.kind]);
        return () => clearTimeout(timer);
    }, [notice, dismissNotice]);

    function viewCart() {
        dismissNotice();
        openCart();
    }

    // Dos regiones "aria-live" que viven siempre en la página (los
    // lectores solo anuncian cambios dentro de una región que ya existía):
    //   - role="status": educado, espera a que el lector termine. Para
    //     "Añadido al carrito".
    //   - role="alert": interrumpe. Solo para los errores.
    return (
        <div className={styles.region}>
            <div role="status">
                {notice?.kind === "added" && (
                    <div className={styles.notice}>
                        <p className={styles.text}>{notice.text}</p>

                        <button
                            type="button"
                            className={styles.action}
                            onClick={viewCart}
                        >
                            Ver carrito
                        </button>
                    </div>
                )}
            </div>

            <div role="alert">
                {notice?.kind === "error" && (
                    <div className={styles.notice}>
                        <p className={styles.text}>{notice.text}</p>

                        <button
                            type="button"
                            className={styles.close}
                            onClick={dismissNotice}
                            aria-label="Cerrar aviso"
                        >
                            ×
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
