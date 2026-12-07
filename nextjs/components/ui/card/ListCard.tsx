"use client";

// Cliente: el botón y el stepper reciben funciones (onClick), que solo
// existen en el navegador.
import Link from "next/link";
import { CardImage, CardNote, CardNotice, CardPrice, CardPurchase } from "./CardParts";
import type { ProductCardProps } from "./types";
import styles from "./Card.module.css";

// Tarjeta lista (listados, a lo ancho). Figma: "Tarjeta lista".
// Imagen a la izquierda (124 × 140) y la información a la derecha.
export default function ListCard(props: ProductCardProps) {
    const {
        name, format, href, imageUrl, badges, kicker, price, showFrom,
        previousPrice, unitPrice, notice, note, soldOut = false,
        quantity, onQuantityChange, addLabel = "+ Añadir", addQuantity = 1,
        eagerImage = false,
    } = props;

    return (
        <article className={`${styles.card} ${styles.list}`}>
            <CardImage
                imageUrl={imageUrl}
                name={name}
                badges={badges}
                soldOut={soldOut}
                sizes="124px"
                className={styles.listImage}
                eager={eagerImage}
            />

            <div className={styles.listInfo}>
                {kicker && <p className={styles.kicker}>{kicker}</p>}

                <div>
                    <h3 className={styles.listName}>
                        {href ? <Link href={href} className={styles.nameLink}>{name}</Link> : name}
                    </h3>
                    <p className={styles.secondary}>{format}</p>
                </div>

                <CardPrice price={price} showFrom={showFrom} previousPrice={previousPrice} unitPrice={unitPrice} />

                {notice && <CardNotice text={notice} />}
                {note && <CardNote text={note} />}

                <div className={styles.purchase}>
                    <CardPurchase
                        quantity={quantity}
                        onQuantityChange={onQuantityChange}
                        addLabel={addLabel}
                        addQuantity={addQuantity}
                        soldOut={soldOut}
                        name={name}
                    />
                </div>
            </div>
        </article>
    );
}
