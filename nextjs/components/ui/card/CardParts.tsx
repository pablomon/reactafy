// Piezas comunes de las dos tarjetas (mini y lista). Cada tarjeta las
// coloca a su manera; aquí solo está lo que se repite.

import Image from "next/image";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Stepper from "@/components/ui/Stepper";
import type { CardBadge } from "./types";
import styles from "./Card.module.css";

// ---------- Imagen con badges ----------

type CardImageProps = {
    imageUrl?: string;
    name: string;
    badges?: CardBadge[];
    soldOut?: boolean;
    sizes: string;               // ancho de la imagen, para que Next elija el tamaño
    className: string;
};

export function CardImage({ imageUrl, name, badges = [], soldOut = false, sizes, className }: CardImageProps) {
    // Agotado va primero; la especificación permite como máximo 2 badges.
    const visibleBadges: CardBadge[] = soldOut
        ? [{ label: "Agotado", variant: "outline" }, ...badges]
        : badges;

    return (
        <div className={`${styles.image} ${className}`}>
            {imageUrl ? (
                <Image src={imageUrl} alt={name} fill sizes={sizes} className={styles.photo} />
            ) : (
                // Sin foto: hueco con el "Icono caja" de Figma (pendiente de exportar)
                <span className={styles.noPhoto} aria-hidden="true" />
            )}

            {visibleBadges.length > 0 && (
                <div className={styles.badges}>
                    {visibleBadges.slice(0, 2).map((badge) => (
                        <Badge key={badge.label} label={badge.label} variant={badge.variant} />
                    ))}
                </div>
            )}
        </div>
    );
}

// ---------- Bloque de precio ----------

type CardPriceProps = {
    price: string;
    showFrom?: boolean;
    previousPrice?: string;
    unitPrice?: string;
};

export function CardPrice({ price, showFrom = false, previousPrice, unitPrice }: CardPriceProps) {
    return (
        <div>
            <p className={styles.prices}>
                {showFrom && <span className={styles.from}>desde</span>}
                <span className={styles.price}>{price}</span>
                {previousPrice && (
                    // <del> = texto que ya no vale: se ve tachado y los lectores
                    // de pantalla lo anuncian como eliminado.
                    <del className={styles.previousPrice}>
                        <span className={styles.visuallyHidden}>Antes </span>
                        {previousPrice}
                    </del>
                )}
            </p>
            {unitPrice && <p className={styles.secondary}>{unitPrice}</p>}
        </div>
    );
}

// ---------- Avisos ----------

export function CardNotice({ text }: { text: string }) {
    return <p className={styles.notice}>{text}</p>;
}

export function CardNote({ text }: { text: string }) {
    return <p className={styles.secondary}>{text}</p>;
}

// ---------- Compra: "+ Añadir" o stepper ----------

type CardPurchaseProps = {
    quantity: number;
    onQuantityChange?: (newQuantity: number) => void;
    addLabel: string;
    addQuantity: number;
    soldOut: boolean;
    name: string;
};

export function CardPurchase({ quantity, onQuantityChange, addLabel, addQuantity, soldOut, name }: CardPurchaseProps) {
    // Agotado: sin botón (propuesta de la especificación)
    if (soldOut) {
        return null;
    }

    if (quantity > 0) {
        return <Stepper quantity={quantity} onChange={onQuantityChange} fullWidth />;
    }

    function add() {
        if (onQuantityChange) {
            onQuantityChange(addQuantity);
        }
    }

    return (
        <Button
            size="small"
            fullWidth
            onClick={add}
            // "+ Añadir" solo no dice qué se añade: el nombre accesible lo completa
            ariaLabel={`Añadir ${name} al carrito`}
        >
            {addLabel}
        </Button>
    );
}
