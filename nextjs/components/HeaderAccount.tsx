"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";

import styles from "./Header.module.css";
import { AuthContext } from "@/app/context/AuthContext";

// Cuenta en la cabecera. Cliente porque necesita saber si hay sesión
// (AuthContext) y la página actual.
// Especificación móvil: icono de persona sin texto, zona táctil de 44 × 44,
// etiqueta accesible "Cuenta" y un punto de acento con sesión iniciada.
// En escritorio se añade el texto "Accede" o "Mi cuenta".
export default function HeaderAccount() {
    const { user } = useContext(AuthContext);
    const pathname = usePathname();

    // Sin sesión: al login, y tras entrar se vuelve a esta página
    const loginHref = `/login/?next=${encodeURIComponent(pathname)}`;

    // El punto de acento solo se ve; la etiqueta da la misma información
    // a quien usa lector de pantalla.
    const label = user ? `Cuenta, sesión iniciada como ${user.name}` : "Cuenta";

    return (
        <Link
            href={user ? "/zona-de-usuario/pedidos/" : loginHref}
            className={styles.account}
            aria-label={label}
        >
            <span className={styles.accountIcon}>
                {/* Icono user de Lucide, misma familia que el del carrito */}
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>

                {user && <span className={styles.accountDot} aria-hidden="true" />}
            </span>

            {/* Solo en escritorio (ver CSS). aria-hidden porque el
                aria-label del enlace ya da el nombre completo */}
            <span className={styles.accountText} aria-hidden="true">
                {user ? "Mi cuenta" : "Accede"}
            </span>
        </Link>
    );
}
