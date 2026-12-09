"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import styles from "@/app/zona-de-usuario/account.module.css";

// Secciones de la zona de usuario. En la barra, la versión corta; el
// título de cada página dice el nombre completo de la spec (pantalla
// 26): "Dirección de entrega", "Datos de facturación"…
const SECTIONS = [
    { href: "/zona-de-usuario/pedidos/", label: "Pedidos" },
    { href: "/zona-de-usuario/entrega/", label: "Entrega" },
    { href: "/zona-de-usuario/facturacion/", label: "Facturación" },
    { href: "/zona-de-usuario/cuenta/", label: "Contacto" },
];

// Menú de texto con subrayado (Pablo, 2026-12-09). Componente de
// cliente porque necesita la URL actual (usePathname) para marcar la
// sección activa y llevarla a la vista.
//
// Accesibilidad: <nav> + aria-current="page", y NO role="tablist". Un
// tablist anuncia pestañas de un mismo panel que se manejan con las
// flechas; aquí cada sección es una página con su propia URL. (En C#
// sería como elegir un menú y no un TabControl.)
export default function AccountNav() {
    const pathname = usePathname();

    // useRef: una referencia al <a> activo que sobrevive a los renders
    // sin provocarlos (como un campo privado de la clase en C#)
    const activeRef = useRef<HTMLAnchorElement>(null);

    // Si la sección activa no cabe en la pantalla (móvil), la barra se
    // desliza sola hasta mostrarla. "nearest": solo se mueve si hace
    // falta, y nunca en vertical.
    useEffect(() => {
        activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }, [pathname]);

    return (
        <nav className={styles.nav} aria-label="Mi cuenta">
            <ul className={styles.navList}>
                {SECTIONS.map((section) => {
                    const active = pathname.startsWith(section.href);

                    return (
                        <li key={section.href}>
                            <Link
                                ref={active ? activeRef : undefined}
                                href={section.href}
                                className={styles.navLink}
                                // Copia del texto para el truco del ancho en bold (CSS)
                                data-label={section.label}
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
