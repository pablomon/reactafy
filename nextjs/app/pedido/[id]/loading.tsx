import SkeletonText from "@/components/skeletons/SkeletonText";
import skeleton from "@/components/skeletons/Skeleton.module.css";
import styles from "./page.module.css";

// Mientras se pide el pedido a WordPress (bloque 9, decisión 8). Justo
// después de pagar: mejor ver la forma de la página que una pantalla en
// blanco. Mismas clases que la página, así nada salta al llegar.
export default function Loading() {
    return (
        <main className={styles.page} aria-busy="true">
            <span className={skeleton.srOnly}>Cargando tu pedido…</span>

            <div className={styles.check} aria-hidden="true" />

            <p className={styles.title} aria-hidden="true">
                <SkeletonText width="9em" />
            </p>
            <p className={styles.meta} aria-hidden="true">
                <SkeletonText width="12em" />
            </p>

            <div className={styles.thanks} aria-hidden="true">
                <p className={styles.boxTitle}>
                    <SkeletonText width="14em" />
                </p>
                <p className={styles.boxText}>
                    <SkeletonText width="90%" />
                </p>
            </div>
        </main>
    );
}
