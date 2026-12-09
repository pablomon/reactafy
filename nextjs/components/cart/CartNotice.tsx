"use client";

import { useContext, useEffect, useState } from "react";
import type { TransitionEvent } from "react";

import { CartContext } from "@/app/context/CartContext";
import type { CartNoticeMessage } from "@/app/context/CartContext";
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
//
// Animación: entra subiendo desde abajo y se va bajando (CSS, ver
// CartNotice.module.css). La entrada la hace el CSS solo; la salida
// necesita ayuda, porque cuando el contexto pone `notice` a null React
// borraría el nodo al instante y no quedaría nada que animar (como un
// Storyboard en el Unloaded de WPF: el control ya no está). Por eso aquí
// se RETRASA EL DESMONTAJE:
//   - `shown`: copia del último aviso. Es lo que se pinta.
//   - `isClosing`: true mientras baja. Al acabar la transición se borra
//     la copia y entonces sí se desmonta.
export default function CartNotice() {
    const { notice, dismissNotice, openCart } = useContext(CartContext);

    const [shown, setShown] = useState<CartNoticeMessage | null>(notice);
    const [isClosing, setIsClosing] = useState(false);

    // Sincronizar la copia con el contexto DURANTE el render, no en un
    // useEffect. Es el patrón que recomienda React para "ajustar estado
    // cuando cambia un dato de fuera": React descarta este render y
    // repite al momento con el estado nuevo, sin pintar un fotograma
    // intermedio (con useEffect se vería un parpadeo). Las condiciones
    // garantizan que cada set ocurre una sola vez (si no, bucle infinito).
    if (notice !== null && notice !== shown) {
        // Aviso nuevo (o uno que llega mientras el anterior se iba):
        // se muestra y, si estaba bajando, vuelve a subir.
        setShown(notice);
        setIsClosing(false);
    } else if (notice === null && shown !== null && !isClosing) {
        // El contexto lo ha cerrado: empieza a bajar.
        setIsClosing(true);
    }

    // Fin de la salida: ahora sí, fuera del DOM.
    function finishClosing() {
        setShown(null);
        setIsClosing(false);
    }

    // Red de seguridad: si transitionend no llega (pestaña en segundo
    // plano, que congela las animaciones, o un navegador que se la salta),
    // el aviso no puede quedarse "a medio irse" para siempre. Un poco más
    // que los 200 ms de la salida; si el evento llega antes, la limpieza
    // del efecto cancela este temporizador.
    useEffect(() => {
        if (!isClosing) {
            return;
        }

        const timer = setTimeout(finishClosing, 400);
        return () => clearTimeout(timer);
    }, [isClosing]);

    function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
        // transitionend "burbujea": ignorar las transiciones de los hijos
        // (el foco del botón) y quedarse con una sola propiedad, porque
        // transform y opacity disparan un evento cada una.
        const isOwnOpacity =
            event.target === event.currentTarget &&
            event.propertyName === "opacity";

        if (isClosing && isOwnOpacity) {
            finishClosing();
        }
    }

    const noticeClassName = isClosing
        ? `${styles.notice} ${styles.closing}`
        : styles.notice;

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
    // Mientras baja, el texto no cambia, así que el lector no lo repite.
    // `inert` lo saca del foco y de los clics: el usuario no puede pulsar
    // "Ver carrito" en un aviso que ya se está yendo.
    return (
        <div className={styles.region}>
            <div role="status">
                {shown?.kind === "added" && (
                    <div
                        className={noticeClassName}
                        inert={isClosing}
                        onTransitionEnd={handleTransitionEnd}
                    >
                        <p className={styles.text}>{shown.text}</p>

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
                {shown?.kind === "error" && (
                    <div
                        className={noticeClassName}
                        inert={isClosing}
                        onTransitionEnd={handleTransitionEnd}
                    >
                        <p className={styles.text}>{shown.text}</p>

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
