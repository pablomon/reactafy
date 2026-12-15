import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getMe } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import styles from "./account.module.css";

// Páginas privadas: fuera de Google
export const metadata: Metadata = {
    title: "Mi cuenta",
    robots: { index: false, follow: false },
};

// Layout de toda la zona de usuario (Server Component): índice "Mi
// cuenta" y secciones. La sesión se comprueba AQUÍ, en el servidor,
// antes de pintar nada: sin sesión (o con el token caducado) se va a
// /login/ sin enseñar ni un "Cargando…". Las páginas de dentro pueden
// dar por hecho que hay usuario.
//
// El menú lateral NO está aquí, sino en (secciones)/layout.tsx: el
// índice no lo lleva (Figma D21 y 26).
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
    const me = await getMe();

    if (!me.ok) {
        redirect(await loginUrl());
    }

    return (
        <main className={styles.page}>
            <div className={styles.container}>{children}</div>
        </main>
    );
}
