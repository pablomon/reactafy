import Image from "next/image";
import Link from "next/link";

import type { BrandGroup } from "@/utils/groupBrandsByType";
import { brandPath } from "@/utils/brandPath";
import styles from "./BrandsGrid.module.css";

type BrandsGridProps = {
    groups: BrandGroup[];
    // Al tocar una marca (para cerrar el panel que la contiene)
    onNavigate?: () => void;
};

// Marcas agrupadas por tipo, en cuadrícula de 3 columnas con su logo.
// La comparten el panel "Marcas ▾" (de la A a la Z) y el buscador
// (ordenadas por ventas): cada uno decide el orden y le pasa los grupos.
//
// Sin "use client": no tiene estado propio. Se ejecuta en el cliente
// porque lo importan dos componentes cliente, pero así sirve también
// desde el servidor si algún día hace falta.
export default function BrandsGrid({ groups, onNavigate }: BrandsGridProps) {
    return (
        <>
            {groups.map((group) => (
                <section key={group.slug} className={styles.group} aria-label={group.name ?? "Marcas"}>
                    {/* Sin tipos (plugin sin actualizar) hay un solo grupo sin título */}
                    {group.name && <h3 className={styles.groupTitle}>{group.name}</h3>}

                    <ul className={styles.grid}>
                        {group.brands.map((brand) => (
                            <li key={brand.id}>
                                <Link
                                    href={brandPath(brand.slug)}
                                    className={styles.brand}
                                    onClick={onNavigate}
                                >
                                    <span className={styles.logoBox}>
                                        {brand.image && (
                                            <Image
                                                src={brand.image}
                                                alt=""
                                                width={150}
                                                height={150}
                                                className={styles.logo}
                                            />
                                        )}
                                    </span>
                                    {brand.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </>
    );
}
