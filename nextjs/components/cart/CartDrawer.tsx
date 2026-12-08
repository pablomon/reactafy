"use client";

import CloseButton from "@/components/CloseButton";

import { useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { CartContext } from "@/app/context/CartContext";
import CartCrossSells from "./CartCrossSells";
import CartLines from "./CartLines";
import EmptyCart from "./EmptyCart";
import RepeatNotice from "./RepeatNotice";
import CartSummary from "./CartSummary";
import styles from "./Cart.module.css";

export default function CartDrawer() {
    const { cart, isOpen, closeCart } = useContext(CartContext);

    // Vacío de verdad: ya cargado y sin productos (null = aún cargando)
    const isEmpty = cart !== null && cart.items.length === 0;

    // Productos distintos (líneas), sin contar las de regalo de ADP. El
    // icono de la cabecera, en cambio, cuenta cajas.
    const productCount = cart?.items.filter((line) => !line.isGift).length ?? 0;
    const pathname = usePathname();
    const closeRef = useRef<HTMLButtonElement>(null);

    // Si se navega a otra página, el panel se cierra.
    useEffect(() => {
        closeCart();
    }, [pathname, closeCart]);

    // Abierto: foco en la X, Escape cierra y la página no hace scroll.
    // Al cerrar, el foco vuelve a donde estaba (el icono del carrito).
    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement as HTMLElement | null;
        closeRef.current?.focus();

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") closeCart();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
            previousFocus?.focus();
        };
    }, [isOpen, closeCart]);

    // En móvil ocupa toda la pantalla, como el buscador y el panel de
    // marcas: se cierra con la ✕, con Escape o al navegar. En escritorio
    // es un panel lateral con fondo oscuro detrás, y tocar el fondo
    // también lo cierra (el fondo solo se ve en escritorio, ver CSS).
    //
    // Siempre montado: así el CSS puede animar la entrada y la salida.
    // Cerrado, `visibility: hidden` lo saca del foco y de los lectores
    // de pantalla (ver Cart.module.css).
    return (
        <>
            <div
                className={styles.overlay}
                data-open={isOpen}
                onClick={closeCart}
                aria-hidden="true"
            />

            <aside
                className={styles.drawer}
                data-open={isOpen}
                aria-hidden={!isOpen}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-drawer-title"
            >
                <header className={styles.drawerHeader}>
                    {/* Icono, "Tu carrito" y globo con el número de
                        productos (maqueta de Pablo, 2026-12-08) */}
                    <h2
                        id="cart-drawer-title"
                        className={styles.drawerTitle}
                        // Recibe el foco si se quita el último producto
                        tabIndex={-1}
                    >
                        <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <circle cx="8" cy="21" r="1" />
                            <circle cx="19" cy="21" r="1" />
                            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                        </svg>
                        Tu carrito
                        {productCount > 0 && (
                            <span className={styles.drawerCount}>
                                {/* El lector lee "2 productos"; a la vista, solo el 2 */}
                                <span aria-hidden="true">{productCount}</span>
                                <span className={styles.srOnly}>
                                    {productCount === 1 ? "1 producto" : `${productCount} productos`}
                                </span>
                            </span>
                        )}
                    </h2>

                    <CloseButton
                        ref={closeRef}
                        aria-label="Cerrar el carrito"
                        onClick={closeCart}
                    />
                </header>

                <div className={styles.drawerBody}>
                    {/* CartLines se queda montado aunque no haya productos: al
                        quitar el último, es quien lleva el foco al título y anuncia
                        "quitado del carrito" al lector de pantalla. */}
                    <RepeatNotice />
                    <CartLines titleId="cart-drawer-title" />
                    <CartCrossSells />
                    {isEmpty && <EmptyCart visible={isOpen} />}
                    <CartSummary />
                </div>
            </aside>
        </>
    );
}
