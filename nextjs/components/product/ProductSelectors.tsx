import Link from "next/link";

import type { ProductGroup } from "@/types/product";
import type { Selector } from "@/utils/productSelectors";
import { productPath } from "@/utils/productPath";
import OptionPending from "./OptionPending";
import styles from "./Product.module.css";

type ProductSelectorsProps = {
    selectors: Selector[];
    group: ProductGroup;
};

// "Presentación: [355 ml] [500 ml]" y "Unidades por caja: [12] [24]".
// Cada opción es un ENLACE al otro producto del grupo: tiene su propia
// URL (Google la sigue, se puede abrir en otra pestaña). Server Component.
// Se ven como los Chip del bloque 1 (ver .selectorOption en el CSS).
export default function ProductSelectors({ selectors, group }: ProductSelectorsProps) {
    if (selectors.length === 0) {
        return null;
    }

    return (
        <div className={styles.selectors}>
            {selectors.map((selector) => (
                <div key={selector.slug}>
                    <p className={styles.selectorLabel} id={`selector-${selector.slug}`}>
                        {selector.name}
                    </p>

                    {/* aria-labelledby: el lector de pantalla dice
                        "Presentación, lista, 6 elementos" */}
                    <ul className={styles.selectorOptions} aria-labelledby={`selector-${selector.slug}`}>
                        {selector.options.map((option) => (
                            <li key={option.value}>
                                <Link
                                    href={productPath({ group, slug: option.productSlug })}
                                    className={styles.selectorOption}
                                    data-state={option.state}
                                    aria-current={option.state === "active" ? "true" : undefined}
                                    scroll={false}
                                    // replace: cambiar de presentación no añade una
                                    // entrada al historial. Así "‹ Volver" (y el
                                    // botón atrás del móvil) llevan a la tienda o
                                    // la marca, no a la presentación anterior.
                                    replace
                                    title={
                                        option.state === "out"
                                            ? "Sin stock"
                                            : option.state === "other"
                                                ? "Cambia también otras opciones"
                                                : undefined
                                    }
                                >
                                    {option.value}
                                    <OptionPending />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
