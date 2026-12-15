"use client";

import { useContext, useState } from "react";

import { AuthContext } from "@/app/context/AuthContext";
import styles from "@/app/zona-de-usuario/account.module.css";

// "Cerrar sesión" bajo el menú de la cuenta (índice y menú lateral).
// Fuera de la lista de secciones: es una acción, no una página. Por eso
// es un <button> aunque se vea como texto gris (Figma D19/D21/26).
// (También está en el menú ≡.)
export default function LogoutButton() {
    const { logout } = useContext(AuthContext);
    const [loggingOut, setLoggingOut] = useState(false);

    async function handleLogout() {
        setLoggingOut(true);

        try {
            await logout();
            // Recarga completa: no queda nada de la sesión en el navegador
            // (caché de páginas, usuario, carrito). Más lento que navegar,
            // pero cerrar sesión es raro y así es imposible ver datos viejos
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga completa a propósito
            window.location.assign("/");
        } catch {
            setLoggingOut(false);
        }
    }

    return (
        <button type="button" className={styles.logout} onClick={handleLogout} disabled={loggingOut}>
            {loggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
    );
}
