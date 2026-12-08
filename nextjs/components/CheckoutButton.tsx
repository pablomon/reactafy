"use client";

import { useState } from "react";

import { siteConfig } from "@/config/site";
import styles from "./CheckoutButton.module.css";

const WORDPRESS_URL = siteConfig.WORDPRESS_URL;

type CheckoutButtonProps = {
    // Desactivado por debajo del mínimo o con el carrito vacío. Solo es
    // una ayuda visual: quien debe impedir el pedido es WooCommerce.
    disabled?: boolean;
    // Hay cambios del carrito sin confirmar: esperar antes de ir al pago.
    syncing?: boolean;
};

export default function CheckoutButton(props: CheckoutButtonProps) {
    const [redirecting, setRedirecting] = useState(false);

    async function handleCheckout() {
        setRedirecting(true);

        const response = await fetch("/api/checkout/", { method: "POST" });

        if (!response.ok) {
            console.error("Checkout failed");
            setRedirecting(false);
            return;
        }

        const data = await response.json();

        if (data.code) {
            const form = document.createElement("form");
            form.method = "POST";
            form.action = `${WORDPRESS_URL}/wp-json/reactafy/v1/checkout-session`;

            const codeInput = document.createElement("input");
            codeInput.type = "hidden";
            codeInput.name = "code";
            codeInput.value = data.code;

            form.appendChild(codeInput);
            document.body.appendChild(form);
            form.submit();
            return;
        }

        window.location.href = data.checkoutUrl;
    }

    const label = redirecting
        ? "Redirigiendo…"
        : props.syncing
            ? "Actualizando…"
            : "Continuar a envío y pago";   // texto fijado en la especificación

    return (
        <button
            type="button"
            className={styles.button}
            onClick={handleCheckout}
            disabled={props.disabled || redirecting}
        >
            {/* Icono de tarjeta y "›" (Pablo, 2026-12-08). Decorativos:
                el nombre del botón es el texto. */}
            <svg
                className={styles.icon}
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <rect x="2.5" y="5" width="19" height="14" rx="2" />
                <path d="M2.5 10h19M6 15h3M11 15h2" />
            </svg>
            <span>{label}</span>
            <svg
                className={styles.icon}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M9 6l6 6-6 6" />
            </svg>
        </button>
    );
}
