"use client";

import Image from "next/image";
import { useContext, useEffect, useRef, useState } from "react";

import type { CartLine } from "@/types/cart";
import { CartContext } from "@/app/context/CartContext";
import NoticeChip from "@/components/ui/NoticeChip";
import Stepper from "@/components/ui/Stepper";
import TrashIcon from "@/components/ui/TrashIcon";
import { useClientPrices } from "@/hooks/useClientPrices";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber, numberToMoney } from "@/utils/money";
import { cartPromoText, promoTitle } from "@/utils/cartPromoText";
import { nextTierNotice, unitPrice } from "@/utils/productCardData";
import { cartLineFormat, cartLineQuantity, cartLineUnitNoun } from "@/utils/productFormat";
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
    // "?.map … ?? []": sin carrito, lista vacía. El hook se llama SIEMPRE
    // (regla de los hooks: mismo orden en cada render, nunca en un if).
    const prices = useClientPrices(cart?.items.map((line) => line.id) ?? []);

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

    // Total de la línea TAL COMO LO CALCULA WOO (con el tramo de ADP),
    // no precio × cantidad: Pablo prefiere esperar a Woo antes que
    // enseñar un importe que luego cambia (2026-12-08). Al pulsar + o −
    // la cantidad cambia al instante, pero el total se queda con el valor
    // anterior y el brillo (isSyncing) hasta que llega la respuesta.
    // line_total va sin tasas en la Store API; se suman las de la línea
    // para que cuadre con el precio por unidad, que sí las lleva.
    function lineTotal(line: CartLine) {
        const total =
            moneyToNumber(line.totals.line_total) +
            moneyToNumber(line.totals.line_total_tax);
        return numberToMoney(total, line.totals.line_total);
    }

    // "($6.29 por botella)": precio de una unidad de la caja, con la
    // palabra del envase. Solo esto debajo del total (Pablo, 2026-12-08).
    // Si la línea no dice cuántas unidades trae, el precio de la caja.
    function unitPriceText(line: CartLine) {
        const units = cartLineQuantity(line);

        if (!units) {
            return `(${formatPrice(line.prices.price)} por caja)`;
        }

        const price = formatPrice(unitPrice(line.prices.price, units));
        return `(${price} por ${cartLineUnitNoun(line)})`;
    }

    // Avisos de la línea: la promoción de regalo y el siguiente tramo.
    // Devuelve null si no hay ninguno (React no pinta nada con null).
    function renderNotices(line: CartLine) {
        // La línea regalo no lleva avisos: el de la promo va en la pagada
        if (line.isGift) {
            return null;
        }

        // `oneLine`: el aviso de tramo es corto y va en una sola línea
        // (maqueta de Pablo); el de la promo es largo y puede partirse.
        const notices: { text: string; oneLine: boolean }[] = [];

        if (line.promo) {
            notices.push({ text: cartPromoText(line.promo, line.quantity), oneLine: false });
        }

        // Tramos: solo cuando ya han llegado los precios
        const tiers = prices[line.id]?.tiers;
        const tierNotice = tiers ? nextTierNotice(tiers, line.quantity) : null;

        if (tierNotice) {
            notices.push({ text: tierNotice, oneLine: true });
        }

        if (notices.length === 0) {
            return null;
        }

        return (
            <div className={styles.lineNotices}>
                {notices.map(({ text, oneLine }) => (
                    // Chip con icono de etiqueta (maqueta de Pablo, 2026-12-08),
                    // compartido con las tarjetas y la ficha
                    <NoticeChip key={text} text={text} oneLine={oneLine} />
                ))}
            </div>
        );
    }

    // Texto bajo "2 gratis": "Promoción paga 4, llévate 5".
    // La línea regalo llega sin promo (el plugin solo la pone en la
    // pagada), así que se lee de la línea pagada del mismo producto:
    // mismo id y !isGift, como en useCartLine.
    function giftLabel(gift: CartLine) {
        const paid = cart?.items.find(
            (item) => item.id === gift.id && !item.isGift,
        );
        // ?. y ??: si no hay línea pagada o no trae promo, texto genérico
        // (como un null-conditional de C# con ?? por defecto).
        const promo = paid?.promo ?? null;
        if (promo === null) {
            return "Regalo de la promoción";
        }
        // "Paga 4…" → "paga 4…" detrás de "Promoción"
        const title = promoTitle(promo);
        return `Promoción ${title.charAt(0).toLowerCase()}${title.slice(1)}`;
    }

    // Abajo de la línea: Stepper y precios. La línea regalo de ADP no
    // tiene Stepper: su cantidad la decide la regla, no el cliente (si
    // la cambiara, ADP la volvería a poner como estaba).
    function renderActions(line: CartLine) {
        if (line.isGift) {
            return (
                <div className={styles.lineActions}>
                    {/* En el chip azul de los avisos (Pablo, 2026-12-08) */}
                    {/* "2 gratis": cuántas cajas regala (Pablo, 2026-12-14) */}
                    <p className={`${styles.lineTotal} ${styles.giftChip}`}>
                        {line.quantity} gratis
                    </p>
                    <p className={styles.giftLabel}>{giftLabel(line)}</p>
                </div>
            );
        }

        // Precio, avisos y Stepper, de arriba abajo (Pablo, 2026-12-08)
        return (
            <div className={styles.lineActions}>
                {/* Grande, lo que suma la línea al pedido; pequeño, el
                    precio de cada unidad de la caja (decisión de Pablo). */}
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
                        {unitPriceText(line)}
                    </span>
                </p>

                {/* Promoción y siguiente tramo entre el precio y el Stepper:
                    el mismo orden que las tarjetas de los carruseles
                    (Pablo, 2026-12-08). */}
                {renderNotices(line)}

                {/* Bajar a 0 también quita el producto (papelera a 1).
                    Sin reborde y con relleno azul suave (Pablo, 2026-12-08):
                    la línea es blanca y así el Stepper se distingue. */}
                <Stepper
                    quantity={line.quantity}
                    onChange={(newQuantity) => changeLineQuantity(line, newQuantity)}
                    unitName="unidad"
                    itemName={line.name}
                    editable
                    filled
                    large
                />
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
                                        width={248}
                                        height={248}
                                    />
                                )}
                            </div>

                            <div className={styles.lineInfo}>
                                {/* Nombre y, a la derecha, la papelera (maqueta de
                                    Pablo, 2026-12-08). La línea regalo no la
                                    lleva: la quita ADP si se quita la pagada. */}
                                <div className={styles.lineHeader}>
                                    <p className={styles.lineName}>{line.name}</p>
                                    {!line.isGift && (
                                        <button
                                            type="button"
                                            className={styles.lineRemove}
                                            onClick={() => changeLineQuantity(line, 0)}
                                            aria-label={`Quitar ${line.name} del carrito`}
                                        >
                                            <TrashIcon size={20} />
                                        </button>
                                    )}
                                </div>
                                <p className={styles.lineMeta}>{describe(line)}</p>

                                {renderActions(line)}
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

