"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";

import styles from "./Header.module.css";
import { AuthContext } from "@/app/context/AuthContext";
import { isQuotePortal } from "@/config/mode";

// Cuenta en la cabecera. Cliente porque necesita saber si hay sesión
// (AuthContext) y la página actual.
// Especificación móvil: icono de persona sin texto, zona táctil de 44 × 44,
// etiqueta accesible "Cuenta". Con sesión, en vez del punto de acento que
// pide la especificación, un círculo con la inicial del nombre (decisión
// de Pablo 2026-12-08: el punto no se entendía). En escritorio se añade
// el texto "Accede" o "Mi cuenta".

// Primera letra del nombre, en mayúscula. Array.from recorre el texto por
// puntos de código y no por unidades UTF-16 (name[0] en JS es como
// name[0] en C#): así un emoji o un carácter fuera del plano básico no
// se parte por la mitad. "" si no hay nombre.
function getInitial(name: string): string {
    const firstChar = Array.from(name.trim())[0] ?? "";
    return firstChar.toLocaleUpperCase("es");
}

export default function HeaderAccount() {
    const { user } = useContext(AuthContext);
    const pathname = usePathname();

    // Sin sesión: al login, y tras entrar se vuelve a esta página
    const loginHref = `/login/?next=${encodeURIComponent(pathname)}`;

    // El punto de acento solo se ve; la etiqueta da la misma información
    // a quien usa lector de pantalla.
    const label = user ? `Cuenta, sesión iniciada como ${user.name}` : "Cuenta";

    const initial = user ? getInitial(user.name) : "";

    return (
        <Link
            // Portal de cotizaciones: no hay zona de cliente; el icono
            // lleva a las cotizaciones del empleado.
            href={isQuotePortal ? "/cotizaciones/" : user ? "/zona-de-usuario/" : loginHref}
            className={styles.account}
            aria-label={label}
        >
            {initial ? (
                // El nombre lo escribe el usuario, pero React escapa todo
                // texto entre llaves: no hay riesgo de inyección de HTML.
                <span className={styles.accountInitial} aria-hidden="true">
                    {initial}
                </span>
            ) : (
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

                    {/* Respaldo: sesión iniciada pero sin nombre */}
                    {user && <span className={styles.accountDot} aria-hidden="true" />}
                </span>
            )}

            {/* Solo en escritorio (ver CSS). aria-hidden porque el
                aria-label del enlace ya da el nombre completo */}
            <span className={styles.accountText} aria-hidden="true">
                {isQuotePortal ? "Cotizaciones" : user ? "Mi cuenta" : "Accede"}
            </span>
        </Link>
    );
}
