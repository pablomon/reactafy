import Link from "next/link";

import { ACCOUNT_HOME } from "@/components/account/accountSections";
import styles from "@/components/Breadcrumbs.module.css";

type AccountBreadcrumbsProps = {
    // Después de "Mi cuenta". El último es la página actual (sin link).
    // href opcional ("?"): la página actual no lo necesita.
    items: { name: string; href?: string }[];
};

// Migas de la zona de usuario: "Mi cuenta › Mis pedidos". Mismo aspecto
// que las de la tienda (Breadcrumbs.module.css), pero:
//  - empiezan en "Mi cuenta", no en "Inicio" (Figma D19/D20 y móvil 23);
//  - sin JSON-LD: son páginas privadas con noindex, Google no las ve.
// En móvil son la forma de volver al índice (no hay menú lateral).
export default function AccountBreadcrumbs({ items }: AccountBreadcrumbsProps) {
    const all = [{ name: "Mi cuenta", href: ACCOUNT_HOME }, ...items];

    return (
        <nav aria-label="Migas de pan" className={styles.breadcrumbs}>
            <ol className={styles.list}>
                {all.map((item, index) => {
                    const isCurrent = index === all.length - 1;

                    return (
                        <li key={item.name} className={styles.item}>
                            {isCurrent || !item.href ? (
                                <span aria-current="page" className={styles.current}>{item.name}</span>
                            ) : (
                                <Link href={item.href} className={styles.link}>{item.name}</Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
