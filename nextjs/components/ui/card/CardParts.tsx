// Piezas comunes de las dos tarjetas (mini y lista). Cada tarjeta las
// coloca a su manera; aquí solo está lo que se repite.

import Image from "next/image";
import { createContext, useContext, useEffect, useRef } from "react";
import NoticeChip from "@/components/ui/NoticeChip";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Stepper from "@/components/ui/Stepper";
import type { CardBadge, CardImageLoading } from "./types";
import PriceSkeleton from "@/components/skeletons/PriceSkeleton";
import styles from "./Card.module.css";
import CartIcon from "../CartIcon";

// ---------- Imagen con badges ----------

type CardImageProps = {
    imageUrl?: string;
    badges?: CardBadge[];
    soldOut?: boolean;
    sizes: string;               // ancho de la imagen, para que Next elija el tamaño
    className: string;
    loading?: CardImageLoading;  // ver CardImageLoading en types.ts
};

export function CardImage({ imageUrl, badges = [], soldOut = false, sizes, className, loading = "lazy" }: CardImageProps) {
    // Agotado va primero; la especificación permite como máximo 2 badges.
    const visibleBadges: CardBadge[] = soldOut
        ? [{ label: "Agotado", variant: "outline" }, ...badges]
        : badges;

    return (
        <div className={`${styles.image} ${className}`}>
            {imageUrl ? (
                <Image
                    src={imageUrl}
                    // alt="": la foto es decorativa aquí. El nombre ya está
                    // justo al lado, en el link; con alt={name} el lector de
                    // pantalla lo leería dos veces. (En la ficha la foto sí
                    // lleva alt: allí es el contenido.)
                    alt=""
                    fill
                    sizes={sizes}
                    className={styles.photo}
                    // undefined = comportamiento por defecto (lazy y
                    // prioridad normal)
                    loading={loading === "lazy" ? undefined : "eager"}
                    fetchPriority={loading === "high" ? "high" : undefined}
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

export const PriceLoadingContext = createContext(false);

type CardPriceProps = {
    price: string;
    showFrom?: boolean;
    previousPrice?: string;
    unitPrice?: string;
};

export function CardPrice({ price, showFrom = false, previousPrice, unitPrice }: CardPriceProps) {
    const isLoading = useContext(PriceLoadingContext);

    if (isLoading) {
        return <PriceSkeleton />;
    }

    return (
        <div className={styles.priceBlock}>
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
            <p className={styles.secondary}>{unitPrice}</p>
        </div>
    );
}

// ---------- Avisos ----------

type CardOfferProps = {
    notice?: string;
    note?: string;
    reserveNotice?: boolean;
};

export function CardOffer({ notice, note, reserveNotice }: CardOfferProps) {
    const isLoading = useContext(PriceLoadingContext);
    const reserveSpace = isLoading && reserveNotice;

    if (!notice && !note && !reserveSpace) {
        return null;
    }

    return (
        <div className={styles.offer}>
            {notice && <NoticeChip text={notice} />}
            {note && <p className={styles.secondary}>{note}</p>}
        </div>
    );
}

// ---------- Compra: "+ Añadir" o stepper ----------

type CardPurchaseProps = {
    quantity: number;
    onQuantityChange?: (newQuantity: number) => void;
    addLabel: string;
    addQuantity: number;
    soldOut: boolean;
    name: string;
    // La ficha lo reutiliza con el botón grande; las tarjetas usan los
    // valores por defecto.
    size?: "small" | "large";
    // El número se puede escribir en todas partes, también en las
    // tarjetas (Pablo, 2026-12-14: quien pide 40 cajas no pulsa + 40 veces)
    editable?: boolean;
    bordered?: boolean;          // Stepper con línea (la ficha, fondo blanco)
    // Stepper con relleno azul suave: para tarjetas sobre fondo blanco,
    // como las líneas del carrito. Sobre fondo azul va en blanco (false).
    filled?: boolean;
};

export function CardPurchase({
    quantity,
    onQuantityChange,
    addLabel,
    addQuantity,
    soldOut,
    name,
    size = "small",
    editable = true,
    bordered = false,
    filled = false,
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
        return (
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
            />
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
            {/* Carrito delante del texto, como la maqueta de Pablo
                (2026-12-09); antes era "+ Añadir" */}
            <CartIcon size={size === "small" ? 16 : 20} />
            {addLabel}
        </Button>
    );
}
