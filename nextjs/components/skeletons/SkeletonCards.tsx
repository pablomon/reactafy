import card from "@/components/ui/card/Card.module.css";
import PriceSkeleton from "./PriceSkeleton";
import SkeletonText from "./SkeletonText";
import styles from "./Skeleton.module.css";

// "list": tarjeta lista (tienda, marcas): imagen 132 × 118 a la izquierda.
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

function PurchaseSkeleton() {
    return (
        <>
            <PriceSkeleton />
            <div className={card.offer} />
            <div className={card.purchase}>
                <div className={`${styles.block} ${styles.cardButton}`} />
            </div>
        </>
    );
}

function ListCardSkeleton() {
    return (
        <div className={`${card.card} ${card.list}`} aria-hidden="true">
            <div className={card.listLayout}>
                <div className={`${card.listImage} ${styles.block}`} />
                <div className={card.listInfo}>
                    <div className={card.listName}><SkeletonText width="80%" /></div>
                    <div className={card.listFormat}><SkeletonText width="65%" /></div>
                    <div className={card.listActions}>
                        <PurchaseSkeleton />
                    </div>
                </div>
            </div>
        </div>
    );
}

function MiniCardSkeleton() {
    return (
        <div className={`${card.card} ${card.mini}`} aria-hidden="true">
            <div className={`${card.miniImage} ${styles.block}`} />
            <div>
                <div className={card.miniName}><SkeletonText width="80%" /></div>
                <div className={card.secondary}><SkeletonText width="65%" /></div>
            </div>
            <PurchaseSkeleton />
        </div>
    );
}
