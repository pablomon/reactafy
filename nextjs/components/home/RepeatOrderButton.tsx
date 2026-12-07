"use client";

// Cliente: añade al carrito (CartContext) y abre el panel, cosas que
// solo existen en el navegador.

import { useContext, useState } from "react";

import { CartContext } from "@/app/context/CartContext";
import Button from "@/components/ui/Button";
import { repeatOrderMessage } from "@/utils/repeatOrderMessage";
import styles from "./RepeatOrderButton.module.css";

// Una línea del pedido que se va a repetir. Las prepara el servidor
// (CustomerGreeting) a partir del pedido del propio usuario.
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
export default function RepeatOrderButton({ lines }: { lines: RepeatLine[] }) {
    const { addItem, openCart } = useContext(CartContext);
    const [status, setStatus] = useState<Status>("idle");
    // Resultado para quien no lo ve (lector de pantalla) y para todos si
    // algo no se pudo añadir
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
        const missing = lines.length - added;

        setMessage(repeatOrderMessage(added, missing));
        setStatus("idle");

        if (added > 0) {
            openCart();
        }
    }

    return (
        <>
            <Button size="large" onClick={repeat} disabled={status === "adding"}>
                {status === "adding" ? "Añadiendo…" : "Repetir pedido"}
            </Button>

            {/* role="status": el lector de pantalla lo lee al cambiar */}
            <p role="status" aria-live="polite" className={styles.message}>
                {message}
            </p>
        </>
    );
}
