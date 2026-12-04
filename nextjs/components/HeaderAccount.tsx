"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";

import styles from "./Header.module.css";
import { AuthContext } from "@/app/context/AuthContext";

// "Cuenta" en la cabecera. Cliente porque necesita saber si hay sesión
// (AuthContext) y la página actual.
export default function HeaderAccount() {
    const { user } = useContext(AuthContext);
    const pathname = usePathname();

    // Sin sesión: al login, y tras entrar se vuelve a esta página
    const loginHref = `/login/?next=${encodeURIComponent(pathname)}`;

    return (
        <Link
            href={user ? "/zona-de-usuario/pedidos/" : loginHref}
            className={styles.account}
            aria-label={user ? `Mi cuenta (${user.name})` : "Iniciar sesión"}
        >
            Cuenta
        </Link>
    );
}
