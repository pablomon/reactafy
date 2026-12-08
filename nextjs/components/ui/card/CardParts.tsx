// Piezas comunes de las dos tarjetas (mini y lista). Cada tarjeta las
// coloca a su manera; aquí solo está lo que se repite.

import Image from "next/image";
import { useEffect, useRef } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Stepper from "@/components/ui/Stepper";
import TrashIcon from "@/components/ui/TrashIcon";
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
    eager?: boolean;             // ver eagerImage en types.ts
};

export function CardImage({ imageUrl, name, badges = [], soldOut = false, sizes, className, eager = false }: CardImageProps) {
    // Agotado va primero; la especificación permite como máximo 2 badges.
    const visibleBadges: CardBadge[] = soldOut
        ? [{ label: "Agotado", variant: "outline" }, ...badges]
        : badges;

    return (
        <div className={`${styles.image} ${className}`}>
            {imageUrl ? (
                <Image
                    src={imageUrl}
                    alt={name}
                    fill
                    sizes={sizes}
                    className={styles.photo}
                    // undefined = comportamiento por defecto (lazy)
                    loading={eager ? "eager" : undefined}
                    fetchPriority={eager ? "high" : undefined}
                />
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

// El aviso resaltado ("$120 añadiendo 15 más") es ui/NoticeChip,
// compartido con el carrito y la ficha.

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
    // La ficha lo reutiliza con el botón grande y el número editable;
    // las tarjetas usan los valores por defecto.
    size?: "small" | "large";
    editable?: boolean;
    bordered?: boolean;          // Stepper con línea (la ficha, fondo blanco)
    // Stepper con relleno azul suave: para tarjetas sobre fondo blanco,
    // como las líneas del carrito. Sobre fondo azul va en blanco (false).
    filled?: boolean;
    // Papelera en un círculo a la derecha del Stepper (tarjeta lista,
    // captura de Pablo 2026-12-08). El Stepper deja entonces de poner la
    // papelera en el − con 1 caja; el − sigue funcionando y vuelve a
    // "+ Añadir", igual que la papelera con cualquier cantidad.
    separateTrash?: boolean;
};

export function CardPurchase({
    quantity,
    onQuantityChange,
    addLabel,
    addQuantity,
    soldOut,
    name,
    size = "small",
    editable = false,
    bordered = false,
    filled = false,
    separateTrash = false,
}: CardPurchaseProps) {
    const addButtonRef = useRef<HTMLButtonElement>(null);
    const increaseButtonRef = useRef<HTMLButtonElement>(null);

    // true cuando el Stepper acaba de bajar a 0 / cuando se acaba de
    // pulsar "+ Añadir". Son refs y no states porque cambiarlos no tiene
    // que volver a pintar nada.
    const cameFromStepper = useRef(false);
    const cameFromAdd = useRef(false);

    // Al cambiar entre "+ Añadir" y el Stepper, el botón que tenía el
    // foco desaparece y el teclado volvería al principio de la página.
    // Este efecto, que corre después de pintar, pasa el foco al botón
    // nuevo: a "+ Añadir" al bajar a 0, y al + del Stepper al añadir
    // (así, pulsando otra vez, se siguen sumando cajas).
    // Los hooks van antes de los "return": React exige que se llamen
    // siempre en el mismo orden.
    useEffect(() => {
        if (quantity === 0 && cameFromStepper.current) {
            cameFromStepper.current = false;
            addButtonRef.current?.focus();
        }

        if (quantity > 0 && cameFromAdd.current) {
            cameFromAdd.current = false;
            increaseButtonRef.current?.focus();
        }
    }, [quantity]);

    // Agotado: sin botón (propuesta de la especificación)
    if (soldOut) {
        return null;
    }

    function changeFromStepper(newQuantity: number) {
        if (newQuantity === 0) {
            cameFromStepper.current = true;
        }
        if (onQuantityChange) {
            onQuantityChange(newQuantity);
        }
    }

    if (quantity > 0) {
        const stepper = (
            <Stepper
                quantity={quantity}
                onChange={changeFromStepper}
                itemName={name}
                increaseRef={increaseButtonRef}
                editable={editable}
                bordered={bordered}
                filled={filled}
                // Pastilla en todas partes, como en el carrito (Pablo, 2026-12-08)
                large
                fullWidth
                trashOutside={separateTrash}
            />
        );

        if (!separateTrash) {
            return stepper;
        }

        // Stepper a lo ancho y, a su derecha, la papelera en su círculo.
        // Quitar pasa por changeFromStepper(0): así el foco vuelve a
        // "+ Añadir", igual que al bajar a 0 con el −.
        return (
            <div className={styles.purchaseRow}>
                {stepper}
                <button
                    type="button"
                    className={styles.trashButton}
                    onClick={() => changeFromStepper(0)}
                    aria-label={`Quitar ${name} del carrito`}
                >
                    <TrashIcon size={20} />
                </button>
            </div>
        );
    }

    function add() {
        cameFromAdd.current = true;
        if (onQuantityChange) {
            onQuantityChange(addQuantity);
        }
    }

    return (
        <Button
            ref={addButtonRef}
            size={size}
            fullWidth
            onClick={add}
            // "+ Añadir" solo no dice qué se añade: el nombre accesible lo completa
            ariaLabel={`Añadir ${name} al carrito`}
        >
            {addLabel}
        </Button>
    );
}
