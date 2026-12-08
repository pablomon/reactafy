"use client";

// Cliente: añade al carrito (CartContext) y abre el panel, cosas que
// solo existen en el navegador.

import { useContext, useState } from "react";

import { CartContext } from "@/app/context/CartContext";
import Button from "@/components/ui/Button";
import { repeatOrderMessage } from "@/utils/repeatOrderMessage";
import styles from "./RepeatOrderButton.module.css";

// Una línea del pedido que se va a repetir. Las prepara el servidor
// (CustomerGreeting en la home, OrderCard en "Mis pedidos") a partir
// del pedido del propio usuario.
export type RepeatLine = {
    id: number;          // producto (variación); 0 si ya no existe en Woo
    quantity: number;
    name: string;
    image: string | null;
};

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
};

export default function RepeatOrderButton({
    lines,
    orderDate,
    label = "Repetir pedido",
    ariaLabel,
    fullWidth = false,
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

        // Productos borrados de Woo: no se pueden añadir
        const available = lines.filter((line) => line.id > 0);

        // CartContext encola las peticiones y las manda de una en una, en
        // orden. allSettled espera a todas aunque alguna falle (agotado,
        // ya no se vende…): es como Task.WhenAll, pero sin lanzar la
        // primera excepción.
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

        const added = results.filter((result) => result.status === "fulfilled").length;
        const text = repeatOrderMessage(added, lines.length, orderDate);

        setStatus("idle");

        if (added > 0) {
            showRepeatNotice(text);
            openCart();
        } else {
            setMessage(text);
        }
    }

    return (
        <>
            <Button
                size="large"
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
