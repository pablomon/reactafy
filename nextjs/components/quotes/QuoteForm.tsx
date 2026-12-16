"use client";

import { useRouter } from "next/navigation";
import { useContext, useState, type FormEvent } from "react";

import { CartContext } from "@/app/context/CartContext";
import TextField from "@/components/ui/TextField";
import buttonStyles from "@/components/CheckoutButton.module.css";

// Portal de cotizaciones: lo que en la tienda es "Continuar a envío y
// pago". El empleado escribe el nombre del cliente y genera la
// cotización con lo que hay en el carrito.
//
// El navegador SOLO manda el nombre. Las líneas y los precios los lee
// el servidor de Next del carrito de Woo (app/api/quotes/route.ts): así
// nadie puede fabricar una cotización con precios inventados desde las
// herramientas del navegador.

const MAX_NAME_LENGTH = 120;   // el mismo tope que quotes.php en WordPress

type QuoteFormProps = {
    // Hay cambios del carrito sin confirmar por Woo: esperar
    syncing: boolean;
};

export default function QuoteForm({ syncing }: QuoteFormProps) {
    const { refreshCart, closeCartForNavigation } = useContext(CartContext);
    const router = useRouter();

    const [customerName, setCustomerName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [sending, setSending] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        // Sin esto el navegador recargaría la página al enviar
        event.preventDefault();

        const name = customerName.trim();

        if (!name) {
            setError("Escribe el nombre del cliente.");
            return;
        }

        setError(null);
        setSending(true);

        try {
            const response = await fetch("/api/quotes/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customerName: name }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok || typeof data?.id !== "number") {
                // El texto lo pone el servidor (lista cerrada de mensajes)
                setError(
                    typeof data?.message === "string"
                        ? data.message
                        : "No se pudo generar la cotización. Vuelve a intentarlo."
                );
                setSending(false);
                return;
            }

            // El servidor ya vació el carrito en Woo; aquí se pone al día
            // la copia del navegador y se va a la cotización.
            await refreshCart();
            // Desde el carrito lateral, la cotización ocupa el paso del
            // carrito en el historial (atrás no vuelve a abrirlo)
            const quotePath = `/cotizaciones/${data.id}/`;
            if (closeCartForNavigation()) {
                router.replace(quotePath);
            } else {
                router.push(quotePath);
            }
        } catch {
            setError("No se pudo generar la cotización. Revisa la conexión.");
            setSending(false);
        }
    }

    const label = sending
        ? "Generando…"
        : syncing
            ? "Actualizando…"
            : "Generar cotización";

    return (
        <form onSubmit={handleSubmit} noValidate>
            <TextField
                label="Nombre del cliente"
                name="customerName"
                autoComplete="off"
                maxLength={MAX_NAME_LENGTH}
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                error={error ?? undefined}
            />

            <button
                type="submit"
                className={buttonStyles.button}
                disabled={sending || syncing}
            >
                {/* Icono de documento (Lucide "file-text"), decorativo */}
                <svg
                    className={buttonStyles.icon}
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                </svg>
                <span>{label}</span>
            </button>
        </form>
    );
}
