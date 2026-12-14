"use client";

// Cliente: el botón y el stepper reciben funciones (onClick), que solo
// existen en el navegador.
import Link from "next/link";
import { CardImage, CardOffer, CardPrice, CardPurchase } from "./CardParts";
import type { ProductCardProps } from "./types";
import styles from "./Card.module.css";

// Tarjeta lista (listados, a lo ancho). Figma: "Tarjeta lista".
// Caja blanca con el estilo de las líneas del carrito (captura de Pablo,
// 2026-12-08): foto de 132 × 118 a la izquierda y la información a la
// derecha. La papelera va dentro del Stepper con 1 caja, como en todos.
export default function ListCard(props: ProductCardProps) {
    const {
        name, format, href, imageUrl, badges, kicker, price, showFrom,
        previousPrice, unitPrice, notice, note, reserveNotice, soldOut = false,
        quantity, onQuantityChange, addLabel = "Añadir", addQuantity = 1,
        eagerImage = false,
    } = props;

    return (
        <article className={`${styles.card} ${styles.list}`}>
            {/* .listLayout: la rejilla foto | texto. Va en un <div> aparte
                porque la tarjeta es el "contenedor" que mide su propio
                ancho (container query, ver Card.module.css) y un
                elemento no puede preguntarse por su propio tamaño: solo
                sus hijos pueden. */}
            <div className={styles.listLayout}>
            <CardImage
                imageUrl={imageUrl}
                name={name}
                badges={badges}
                soldOut={soldOut}
                // 132 px en horizontal; en escritorio, en vertical, la
                // foto ocupa el ancho de la tarjeta (unos 220 px)
                sizes="(min-width: 992px) 240px, 132px"
                className={styles.listImage}
                eager={eagerImage}
            />

            <div className={styles.listInfo}>
                {kicker && <p className={styles.kicker}>{kicker}</p>}

                <h3 className={styles.listName}>
                    {href ? <Link href={href} className={styles.nameLink}>{name}</Link> : name}
                </h3>
                <p className={styles.listFormat}>{format}</p>

                {/* Mismo orden que la línea del carrito: precio, aviso y
                    botón (Pablo, 2026-12-08) */}
                <div className={styles.listActions}>
                    <CardPrice price={price} showFrom={showFrom} previousPrice={previousPrice} unitPrice={unitPrice} />

                    <CardOffer notice={notice} note={note} reserveNotice={reserveNotice} />

                    <div className={styles.purchase}>
                        <CardPurchase
                            quantity={quantity}
                            onQuantityChange={onQuantityChange}
                            addLabel={addLabel}
                            addQuantity={addQuantity}
                            soldOut={soldOut}
                            name={name}
                            // Sobre blanco: Stepper con relleno azul suave,
                            // como en el carrito
                            filled
                        />
                    </div>
                </div>
            </div>
            </div>
        </article>
    );
}
