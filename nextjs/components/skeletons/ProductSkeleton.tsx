import page from "@/components/product/ProductPage.module.css";
import product from "@/components/product/Product.module.css";
import SkeletonPill from "./SkeletonPill";
import SkeletonText from "./SkeletonText";
import styles from "./Skeleton.module.css";

// Esqueleto de la ficha con las MISMAS clases que la página (media,
// info, selectors, bulk…): mismos márgenes y alturas de línea. Solo
// cambia el contenido por bloques grises, así nada salta al llegar.
export default function ProductSkeleton() {
    return (
        <div aria-hidden="true">
            <div className={page.media}>
                <div className={`${styles.block} ${page.noImage}`} />
            </div>

            <div className={page.container}>
                <div className={page.info}>
                    <span className={page.brand}><SkeletonText width="6em" /></span>
                    <p className={page.title}><SkeletonText width="9em" /></p>
                    <p className={page.format}><SkeletonText width="12em" /></p>
                </div>

                <div className={product.selectors}>
                    <div>
                        <p className={product.selectorLabel}><SkeletonText width="7em" /></p>
                        <div className={product.selectorOptions}>
                            <SkeletonPill width={62} height={34} />
                            <SkeletonPill width={62} height={34} />
                            <SkeletonPill width={62} height={34} />
                        </div>
                    </div>
                </div>

                {/* Hueco de la tabla "Precio por cantidad" (3 tramos) */}
                <div className={`${styles.block} ${product.bulk}`} style={{ height: 207 }} />

                <div className={product.details}>
                    <div className={product.disclosure}>
                        <p className={product.summary}><SkeletonText width="8em" /></p>
                    </div>
                </div>
            </div>
        </div>
    );
}
