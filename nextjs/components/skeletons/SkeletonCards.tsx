import styles from "./Skeleton.module.css";

// "list": tarjeta lista (tienda, marcas): imagen 116 × 104 a la izquierda.
// "mini": mini tarjeta de 188 px (carrusel "Te puede interesar").
// Misma forma que las tarjetas reales, así nada "salta" cuando llegan.
type SkeletonVariant = "list" | "mini";

type SkeletonCardsProps = {
    count: number;
    variant?: SkeletonVariant;
};

// N tarjetas vacías. Sin contenedor: se meten directamente dentro de un
// .grid o de la pista del carrusel, sea del esqueleto o la real.
export default function SkeletonCards({ count, variant = "list" }: SkeletonCardsProps) {
    // Array.from({ length: n }, fn): crea un array de n elementos con fn,
    // como Enumerable.Range(0, n).Select(fn) en C#.
    return Array.from({ length: count }, (_, index) => (
        variant === "list"
            ? <ListCardSkeleton key={index} />
            : <MiniCardSkeleton key={index} />
    ));
}

function ListCardSkeleton() {
    return (
        <div className={`${styles.skeletonCard} ${styles.skeletonList}`} aria-hidden="true">
            <div className={`${styles.block} ${styles.listImage}`} />

            <div className={styles.skeletonInfo}>
                <div className={`${styles.block} ${styles.cardLine}`} />
                <div className={`${styles.block} ${styles.cardLine} ${styles.cardLineShort}`} />
                <div className={`${styles.block} ${styles.cardPrice}`} />
                <div className={`${styles.block} ${styles.cardButton}`} />
            </div>
        </div>
    );
}

function MiniCardSkeleton() {
    return (
        <div className={`${styles.skeletonCard} ${styles.skeletonMini}`} aria-hidden="true">
            <div className={`${styles.block} ${styles.cardImage}`} />
            <div className={`${styles.block} ${styles.cardLine}`} />
            <div className={`${styles.block} ${styles.cardLine} ${styles.cardLineShort}`} />
            <div className={`${styles.block} ${styles.cardPrice}`} />
            <div className={`${styles.block} ${styles.cardButton}`} />
        </div>
    );
}
