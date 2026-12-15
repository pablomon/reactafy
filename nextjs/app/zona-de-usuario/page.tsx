import Link from "next/link";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/account/LogoutButton";
import { ACCOUNT_SECTIONS } from "@/components/account/accountSections";
import { getMe } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import { accountGreetingName } from "@/utils/accountGreetingName";
import styles from "./account.module.css";

// Índice "Mi cuenta" (Figma: 26 en móvil, D21 en escritorio): saludo,
// las cuatro secciones con su descripción y "Cerrar sesión".
// En móvil es la puerta de entrada a todo; en escritorio también existe
// (es adonde lleva "Mi cuenta" de la cabecera), en una columna estrecha
// y sin menú lateral, que aquí repetiría la misma lista.
export default async function AccountHomePage() {
    // Ya pedido por el layout: cache() lo reutiliza, no hay 2.ª petición
    const me = await getMe();

    if (!me.ok) {
        redirect(await loginUrl());
    }

    return (
        <div className={styles.home}>
            <h1 className={styles.homeTitle}>Hola, {accountGreetingName(me.data)}</h1>

            <ul className={styles.homeList}>
                {ACCOUNT_SECTIONS.map((section) => (
                    <li key={section.href}>
                        <Link href={section.href} className={styles.homeLink}>
                            <span className={styles.homeLabel}>{section.label}</span>
                            <span className={styles.homeDescription}>{section.description}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <LogoutButton />
        </div>
    );
}
