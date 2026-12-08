"use client";

import Image from "next/image";
import { useContext, useEffect, useRef, useState } from "react";

import type { CartLine } from "@/types/cart";
import { CartContext } from "@/app/context/CartContext";
import Stepper from "@/components/ui/Stepper";
import { CardNotice } from "@/components/ui/card/CardParts";
import { useCartPrices } from "@/hooks/useCartPrices";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber, numberToMoney } from "@/utils/money";
import { nextTierNotice } from "@/utils/productCardData";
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
    const { cart, setQuantity, isSyncing } = useContext(CartContext);

    // Tramos de cada producto, para el aviso "$120 añadiendo 15 más".
    // "?? []": el hook se llama SIEMPRE, también sin carrito (regla de
    // los hooks: mismo orden en cada render, nunca dentro de un if).
    const prices = useCartPrices(cart?.items ?? []);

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

    // Precio de la caja (de Woo, ya con el tramo de ADP) × cajas.
    // Se calcula aquí y no con line_total de Woo porque en la Store API
    // line_total va siempre SIN impuestos, mientras que el precio de la
    // caja sigue el ajuste de Woo "mostrar precios en el carrito" (con
    // impuestos). Mezclarlos daría una línea que no cuadra con "$X por
    // caja". Además, así el total cambia al momento al pulsar + o −.
    function lineTotal(line: CartLine) {
        const total = moneyToNumber(line.prices.price) * line.quantity;
        return numberToMoney(total, line.prices.price);
    }

    // Devuelve el aviso o null (React no pinta nada con null)
    function renderTierNotice(line: CartLine) {
        const price = prices[line.id];

        // Aún no han llegado los precios (o la petición falló): sin aviso
        if (!price?.tiers) {
            return null;
        }

        const notice = nextTierNotice(price.tiers, line.quantity);
        if (!notice) {
            return null;
        }

        return (
            <div className={styles.lineNotice}>
                <CardNotice text={notice} />
            </div>
        );
    }

    return (
        <>
            {/* Sin productos no se pinta la lista (se ve EmptyCart), pero el
                componente sigue montado por el foco y el anuncio de abajo */}
            {items.length > 0 && (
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

                                {/* Aviso del siguiente tramo, el mismo texto que en
                                    las tarjetas de la tienda */}
                                {renderTierNotice(line)}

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

                                    {/* Grande, lo que suma la línea al pedido; pequeño,
                                        el precio de cada caja (decisión de Pablo). */}
                                    <p className={styles.linePrice}>
                                        <span
                                            className={`${styles.lineTotal} ${styles.amount}`}
                                            data-pending={isSyncing}
                                        >
                                            {formatPrice(lineTotal(line))}
                                        </span>
                                        <span
                                            className={`${styles.lineBoxPrice} ${styles.amount}`}
                                            data-pending={isSyncing}
                                        >
                                            {formatPrice(line.prices.price)} por caja
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* role="status": región "aria-live" que el lector lee sola */}
            <p className={styles.srOnly} role="status">
                {announcement}
            </p>
        </>
    );
}
