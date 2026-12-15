"use client";

// Cliente: añade al carrito (CartContext) y abre el panel, cosas que
// solo existen en el navegador.

import { useContext, useState } from "react";

import { CartContext } from "@/app/context/CartContext";
import Button from "@/components/ui/Button";
import type { ProductPrice } from "@/types/productPrice";
import type { RepeatLine, RepeatNoticeData } from "@/types/repeatOrder";
import { findPriceChanges } from "@/utils/repeatOrder";
import { repeatOrderMessage } from "@/utils/repeatOrderMessage";
import styles from "./RepeatOrderButton.module.css";

// El tipo vive en types/repeatOrder.ts (lo usan también utils y el
// carrito); se reexporta aquí para que los imports de siempre sigan
// valiendo.
export type { RepeatLine } from "@/types/repeatOrder";

type Status = "idle" | "adding";

// "Repetir pedido": SUMA las líneas del pedido al carrito actual (lo
// eligió Pablo: no se pierde lo que ya habías elegido) y abre el panel.
//
// Por qué no hace falta una ruta nueva en el servidor: las líneas salen
// del pedido del usuario, leído en el servidor con su sesión. Si alguien
// las cambiara en el navegador, solo cambiaría lo que añade a SU propio
// carrito, que es lo mismo que puede hacer con cualquier botón "+ Añadir".
// Cada línea pasa por /api/cart/, que ya valida id y cantidad.
type RepeatOrderButtonProps = {
    lines: RepeatLine[];
    // Fecha del pedido ya formateada ("12 nov") para el aviso del carrito
    orderDate?: string;
    // Texto del botón. En "Mis pedidos" es "Repetir" (spec, pantalla 23)
    label?: string;
    // Nombre para el lector de pantalla cuando hay varios botones iguales
    // en la página ("Repetir el pedido del 12 nov")
    ariaLabel?: string;
    // A todo el ancho (detalle del pedido)
    fullWidth?: boolean;
    // "small": el botón compacto de la tabla de Mis pedidos (escritorio)
    size?: "large" | "small";
};

// Precios de hoy por id (con el rol del usuario, vía /api/products/pricing).
// {} si no hay ids o falla: el aviso sale igual, sin precios.
async function fetchPrices(ids: number[]): Promise<Record<number, ProductPrice>> {
    if (ids.length === 0) {
        return {};
    }

    try {
        const response = await fetch(`/api/products/pricing?ids=${ids.join(",")}`);
        return response.ok ? await response.json() : {};
    } catch {
        return {};
    }
}

export default function RepeatOrderButton({
    lines,
    orderDate,
    label = "Repetir pedido",
    ariaLabel,
    fullWidth = false,
    size = "large",
}: RepeatOrderButtonProps) {
    const { addItem, openCart, showRepeatNotice } = useContext(CartContext);
    const [status, setStatus] = useState<Status>("idle");
    // Solo si no se pudo añadir nada (el carrito no se abre). Si se
    // añadió algo, el resultado va arriba del carrito (RepeatNotice).
    const [message, setMessage] = useState("");

    async function repeat() {
        if (status === "adding") {
            return;
        }

        setStatus("adding");
        setMessage("");

        // Lo que hoy ya no se vende o no tiene stock no se intenta añadir:
        // sale en "No disponible", con su alternativa si la hay
        const available = lines.filter((line) => line.available);

        // CartContext encola las peticiones y las manda de una en una, en
        // orden. allSettled espera a todas aunque alguna falle: es como
        // Task.WhenAll, pero sin lanzar la primera excepción.
        const results = await Promise.allSettled(
            available.map((line) =>
                addItem(line.id, line.quantity, {
                    name: line.name,
                    image: line.image ?? "",
                    // Sin precio no se pinta línea provisional: el precio
                    // del pedido antiguo podría no ser el de hoy
                    price: null,
                })
            )
        );

        const addedLines = available.filter((_, index) => results[index].status === "fulfilled");

        // Las que Woo rechazó al añadir (algo cambió desde que se leyó el
        // pedido) también cuentan como no disponibles, sin alternativa
        const failedLines = available.filter((_, index) => results[index].status === "rejected");
        const unavailable = [
            ...lines.filter((line) => !line.available),
            ...failedLines.map((line) => ({ ...line, alternative: null })),
        ];

        // Precios de hoy de lo añadido (para comparar) y de las
        // alternativas (para "· $215"). Si falla, el aviso sale sin eso.
        const ids = [
            ...addedLines.map((line) => line.id),
            ...unavailable.flatMap((line) => (line.alternative ? [line.alternative.id] : [])),
        ];
        const prices = await fetchPrices(ids);

        const alternativePrices: RepeatNoticeData["alternativePrices"] = {};
        for (const line of unavailable) {
            const price = line.alternative ? prices[line.alternative.id] : undefined;
            if (line.alternative && price) {
                alternativePrices[line.alternative.id] = price.price;
            }
        }

        const added = addedLines.length;
        const text = repeatOrderMessage(added, lines.length, orderDate);
        const hasAlternatives = unavailable.some((line) => line.alternative);

        setStatus("idle");

        // Se abre el carrito si hay algo que ver allí: lo añadido o una
        // alternativa que añadir
        if (added > 0 || hasAlternatives) {
            showRepeatNotice({
                text,
                unavailable: unavailable.map((line) => ({
                    name: line.name,
                    alternative: line.alternative,
                    quantity: line.quantity,
                })),
                priceChanges: findPriceChanges(addedLines, prices),
                alternativePrices,
            });
            openCart();
        } else {
            setMessage(text);
        }
    }

    return (
        <>
            <Button
                size={size}
                onClick={repeat}
                disabled={status === "adding"}
                ariaLabel={ariaLabel}
                fullWidth={fullWidth}
            >
                {status === "adding" ? "Añadiendo…" : label}
            </Button>

            {/* role="status": el lector de pantalla lo lee al cambiar */}
            <p role="status" aria-live="polite" className={styles.message}>
                {message}
            </p>
        </>
    );
}
