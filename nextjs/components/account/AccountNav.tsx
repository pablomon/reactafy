"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ACCOUNT_SECTIONS } from "@/components/account/accountSections";
import styles from "@/app/zona-de-usuario/account.module.css";

// Menú lateral de la cuenta (solo escritorio; en móvil se navega desde
// el índice "Mi cuenta" y las migas). Componente de cliente porque
// necesita la URL actual (usePathname) para marcar la sección activa.
//
// aria-current="page" es lo que anuncia el lector de pantalla ("página
// actual"); el fondo gris es solo la versión visual de lo mismo, y el
// CSS se engancha a ese atributo para que no puedan ir por separado.
export default function AccountNav() {
    const pathname = usePathname();

    return (
        <nav aria-label="Mi cuenta">
            <ul className={styles.navList}>
                {ACCOUNT_SECTIONS.map((section) => {
                    // startsWith: el detalle de un pedido
                    // (/pedidos/123/) también marca "Mis pedidos"
                    const active = pathname.startsWith(section.href);

                    return (
                        <li key={section.href}>
                            <Link
                                href={section.href}
                                className={styles.navLink}
                                aria-current={active ? "page" : undefined}
                            >
                                {section.label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
