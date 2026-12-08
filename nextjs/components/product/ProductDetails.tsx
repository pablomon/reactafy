import Image from "next/image";

import type { ProductAttribute } from "@/types/product";
import { toTrustedWpHtml } from "@/utils/security/toTrustedWpHtml";
import styles from "./Product.module.css";

type ProductDetailsProps = {
    attributes: ProductAttribute[];
    sku: string;
    // HTML ya limpio en WordPress (ver toTrustedWpHtml)
    descriptionHtml: string;
    // image: logo de la marca (null si no tiene)
    brand: { name: string; descriptionHtml: string; image: string | null } | null;
};

// "Características" y "Sobre la marca" (especificación, pantalla 4,
// punto 7): desplegables cerrados.
//
// Con <details>/<summary>, HTML nativo: abre y cierra sin JavaScript, con
// teclado y lector de pantalla incluidos ("contraído / expandido"), y
// el texto está en el HTML aunque esté cerrado (Google lo lee).
// Por eso es un Server Component: no hay estado que guardar.
export default function ProductDetails({ attributes, sku, descriptionHtml, brand }: ProductDetailsProps) {
    return (
        <div className={styles.details}>
            <details className={styles.disclosure}>
                <summary className={styles.summary}>Características</summary>

                <div className={styles.disclosureBody}>
                    <dl className={styles.featureList}>
                        {attributes.map((attribute) => (
                            <div key={attribute.slug} className={styles.featureRow}>
                                <dt>{attribute.name}</dt>
                                <dd>{attribute.value}</dd>
                            </div>
                        ))}

                        {sku && (
                            <div className={styles.featureRow}>
                                <dt>SKU</dt>
                                <dd>{sku}</dd>
                            </div>
                        )}
                    </dl>

                    {descriptionHtml && (
                        <div
                            className={styles.richText}
                            dangerouslySetInnerHTML={toTrustedWpHtml(descriptionHtml)}
                        />
                    )}
                </div>
            </details>

            {/* "Sobre la marca" solo si la marca tiene descripción en Woo */}
            {brand?.descriptionHtml && (
                <details className={styles.disclosure}>
                    <summary className={styles.summary}>Sobre la marca</summary>

                    <div className={`${styles.disclosureBody} ${styles.brandBody}`}>
                        {brand.image && (
                            <Image
                                src={brand.image}
                                alt={`Logo de ${brand.name}`}
                                width={80}
                                height={80}
                                className={styles.brandLogo}
                            />
                        )}

                        <div
                            className={styles.richText}
                            dangerouslySetInnerHTML={toTrustedWpHtml(brand.descriptionHtml)}
                        />
                    </div>
                </details>
            )}
        </div>
    );
}
