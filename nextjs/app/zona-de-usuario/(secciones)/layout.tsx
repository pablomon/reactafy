import AccountNav from "@/components/account/AccountNav";
import LogoutButton from "@/components/account/LogoutButton";
import { getMe } from "@/services/accountService";
import { accountGreetingName } from "@/utils/accountGreetingName";
import styles from "../account.module.css";

// Layout de las secciones (pedidos, direcciones, facturación, contacto).
//
// "(secciones)" con paréntesis es un "route group" de Next: agrupa
// carpetas para darles un layout común SIN añadir nada a la URL
// (/zona-de-usuario/pedidos/, no /zona-de-usuario/secciones/pedidos/).
// Así el índice /zona-de-usuario/ se queda sin menú lateral y las
// secciones lo tienen, sin preguntar la URL en cada render.
//
// Escritorio (≥992 px, Figma D19): menú de 240 px a la izquierda y la
// página a la derecha. Móvil: el menú se oculta y se vuelve con las
// migas al índice (Figma 23).
export default async function AccountSectionsLayout({ children }: { children: React.ReactNode }) {
    // El layout padre ya comprobó la sesión; cache() evita otra petición.
    // Si aun así falla, el saludo simplemente no sale.
    const me = await getMe();

    return (
        <div className={styles.sections}>
            <aside className={styles.sidebar}>
                {me.ok && (
                    <p className={styles.sidebarGreeting}>Hola, {accountGreetingName(me.data)}</p>
                )}

                <AccountNav />

                <div className={styles.sidebarFooter}>
                    <LogoutButton />
                </div>
            </aside>

            <div className={styles.content}>{children}</div>
        </div>
    );
}
