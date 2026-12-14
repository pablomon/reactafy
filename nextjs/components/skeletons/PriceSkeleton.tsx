import card from "@/components/ui/card/Card.module.css";
import styles from "./Skeleton.module.css";

// La misma pareja de barras en la carga de productos y en la de precios.
export default function PriceSkeleton() {
    return (
        <div className={card.priceBlock} aria-busy="true">
            <span className={styles.srOnly}>Cargando precio</span>
            <div className={card.price}>
                <div className={`${styles.block} ${styles.amount}`} />
            </div>
            <div className={card.secondary}>
                <div className={`${styles.block} ${styles.unit}`} />
            </div>
        </div>
    );
}
