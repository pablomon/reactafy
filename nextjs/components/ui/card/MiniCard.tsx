"use client";

// Cliente: el botón y el stepper reciben funciones (onClick), que solo
// existen en el navegador.
import Link from "next/link";
import NoticeChip from "@/components/ui/NoticeChip";
import { CardImage, CardNote, CardPrice, CardPurchase } from "./CardParts";
import type { ProductCardProps } from "./types";
import styles from "./Card.module.css";

// Mini tarjeta (carruseles, 188 px de ancho: --card-mini-width). Figma: "Mini tarjeta".
export default function MiniCard(props: ProductCardProps) {
    const {
        name, format, href, imageUrl, badges, price, showFrom, previousPrice,
        unitPrice, notice, note, soldOut = false,
        quantity, onQuantityChange, addLabel = "Añadir", addQuantity = 1,
    } = props;
    // ↑ "Destructuring": saca cada prop a su propia variable. El "= valor"
    // es el valor por defecto si la prop no llega, como un parámetro
    // opcional de C# (bool soldOut = false).

    return (
        <article className={`${styles.card} ${styles.mini}`}>
            <CardImage
                imageUrl={imageUrl}
                name={name}
                badges={badges}
                soldOut={soldOut}
                // Ancho real de la foto: el navegador elige el archivo de
                // ese tamaño. Si cambia --card-mini-width, cambiar aquí.
                sizes="(min-width: 992px) 240px, 188px"
                className={styles.miniImage}
            />

            <div>
                <h3 className={styles.miniName}>
                    {href ? <Link href={href} className={styles.nameLink}>{name}</Link> : name}
                </h3>
                <p className={styles.secondary}>{format}</p>
            </div>

            <CardPrice price={price} showFrom={showFrom} previousPrice={previousPrice} unitPrice={unitPrice} />

            {notice && <NoticeChip text={notice} />}
            {note && <CardNote text={note} />}

            {/* .purchase empuja el botón al fondo: todas las tarjetas de una
                fila quedan con el botón alineado */}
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
        </article>
    );
}
