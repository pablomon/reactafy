import Link from "next/link";

import styles from "./CategoryShortcuts.module.css";

// Los dos departamentos de la tienda. Son los mismos que la fila de la
// cabecera: si algún día se deducen del catálogo, cambian los dos.
const SHORTCUTS = [
    { label: "Bebidas", href: "/tienda/bebidas/" },
    { label: "Alimentos", href: "/tienda/alimentos/" },
];

// "¿Qué necesitas hoy?": dos accesos grandes. La imagen de cada uno la ponen
// los diseñadores; mientras, un fondo suave con el nombre.
export default function CategoryShortcuts() {
    return (
        <section className={styles.section}>
            <h2 className={styles.title}>¿Qué necesitas hoy?</h2>

            <ul className={styles.grid}>
                {SHORTCUTS.map((shortcut) => (
                    <li key={shortcut.href}>
                        <Link href={shortcut.href} className={styles.tile}>
                            {shortcut.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
