"use client";

import Image from "next/image";
import { useContext, useEffect, useRef, useState } from "react";

import type { CartLine } from "@/types/cart";
import { CartContext } from "@/app/context/CartContext";
import Stepper from "@/components/ui/Stepper";
import { formatPrice } from "@/utils/formatPrice";
import { cartLineFormat } from "@/utils/productFormat";
import styles from "./Cart.module.css";

// "24 latas de 500 ml"; si el producto no tiene esos atributos, sus
// valores tal cual.
function describe(line: CartLine) {
    return (
        cartLineFormat(line) ||
        line.variation.map((v) => v.value).join(" · ")
    );
}

type CartLinesProps = {
    // id del título ("Carrito") al que va el foco si se quita el último
    // producto. El título necesita tabIndex={-1} para poder recibirlo.
    titleId: string;
};

export default function CartLines({ titleId }: CartLinesProps) {
    const { cart, setQuantity } = useContext(CartContext);

    // Las <li> de cada línea, por su key. useRef guarda un valor entre
    // renders sin volver a pintar (como un campo privado de la clase).
    const lineRefs = useRef(new Map<string, HTMLLIElement>());

    // A dónde mover el foco cuando se quite una línea: la key de otra
    // línea, el título (null) o nada pendiente (undefined).
    // Es un ref y no un state: cambiarlo no tiene que volver a pintar.
    const focusTarget = useRef<string | null | undefined>(undefined);

    // Texto para lectores de pantalla: "Agua Ciel quitada del carrito".
    const [announcement, setAnnouncement] = useState("");

    // Al quitar una línea, el botón que tenía el foco desaparece con ella
    // y el teclado vuelve al principio de la página. Este efecto se
    // ejecuta después de pintar el carrito sin esa línea y deja el foco
    // en la siguiente (o en el título si ya no quedan).
    // Va a la línea entera y no a su "−": si no, quien pulsa − varias
    // veces seguiría quitando cajas del producto de al lado.
    useEffect(() => {
        const pending = focusTarget.current;
        if (pending === undefined) {
            return;
        }

        const target = pending === null
            ? document.getElementById(titleId)
            : lineRefs.current.get(pending);

        target?.focus();
        focusTarget.current = undefined;
    }, [cart, titleId]);

    if (!cart) return null;

    // Guardado en una const para que TypeScript sepa dentro
    // de las funciones de abajo que no es null.
    const items = cart.items;

    function changeLineQuantity(line: CartLine, newQuantity: number) {
        if (newQuantity === 0) {
            // Siguiente línea; si era la última, la anterior; si era la
            // única, el título.
            const index = items.findIndex((i) => i.key === line.key);
            const neighbour = items[index + 1] ?? items[index - 1];

            focusTarget.current = neighbour ? neighbour.key : null;
            setAnnouncement(`${line.name} quitado del carrito`);
        }

        // 0 quita la línea (lo decide CartContext.setQuantity)
        setQuantity(line.key, newQuantity);
    }

    return (
        <>
            <ul className={styles.lines}>
                {items.map((line) => (
                    <li
                        key={line.key}
                        className={styles.line}
                        // tabIndex -1: se le puede dar el foco por código,
                        // pero no entra en el orden del tabulador.
                        tabIndex={-1}
                        aria-label={line.name}
                        ref={(element) => {
                            // React llama a esta función al montar (con la
                            // <li>) y al desmontar (con null).
                            if (element) {
                                lineRefs.current.set(line.key, element);
                            } else {
                                lineRefs.current.delete(line.key);
                            }
                        }}
                    >
                        <div className={styles.lineImage}>
                            {line.images[0] && (
                                <Image
                                    src={line.images[0].thumbnail}
                                    alt=""
                                    width={128}
                                    height={128}
                                />
                            )}
                        </div>

                        <div className={styles.lineInfo}>
                            <p className={styles.lineName}>{line.name}</p>
                            <p className={styles.lineMeta}>{describe(line)}</p>
                            <p className={styles.linePrice}>
                                {formatPrice(line.prices.price)}
                            </p>

                            {/* Sin botón "Eliminar": bajar a 0 quita el producto */}
                            <div className={styles.lineActions}>
                                <Stepper
                                    quantity={line.quantity}
                                    onChange={(newQuantity) => changeLineQuantity(line, newQuantity)}
                                    unitName="unidad"
                                    itemName={line.name}
                                    editable
                                    bordered
                                />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {/* role="status": región "aria-live" que el lector lee sola */}
            <p className={styles.srOnly} role="status">
                {announcement}
            </p>
        </>
    );
}
