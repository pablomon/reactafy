import crumbs from "@/components/Breadcrumbs.module.css";
import categories from "@/components/CategoryNav.module.css";
import grid from "@/components/ProductGrid.module.css";
import shop from "@/components/shop/Shop.module.css";
import SkeletonCards from "@/components/skeletons/SkeletonCards";
import SkeletonText from "@/components/skeletons/SkeletonText";
import skeleton from "@/components/skeletons/Skeleton.module.css";
import styles from "./page.module.css";

// La rejilla necesita el mismo ancho que al aparecer los filtros.
// Esto determina también si la tarjeta coloca la foto arriba o a la izquierda.
export default function Loading() {
    return (
        <main className={styles.main} aria-busy="true">
            <span className={skeleton.srOnly}>Cargando productos…</span>
            <div className={crumbs.breadcrumbs} aria-hidden="true">
                <div className={crumbs.item}><SkeletonText width="10em" /></div>
            </div>
            <div className={styles.title} aria-hidden="true">
                <SkeletonText width="60%" />
            </div>
            <div className={categories.chips} aria-hidden="true">
                <div className={categories.list}>
                    <div className={`${categories.chip} ${skeleton.block}`} style={{ width: "65%" }} />
                </div>
            </div>
            <div className={styles.layout}>
                <aside className={styles.pendingFilters} aria-hidden="true" />
                <div className={shop.toolbar} aria-hidden="true">
                    <div className={`${skeleton.block} ${skeleton.pill}`} style={{ width: 160, height: 44 }} />
                </div>
                <div className={styles.results}>
                    <div className={grid.grid}>
                        <SkeletonCards count={8} />
                    </div>
                </div>
            </div>
        </main>
    );
}
