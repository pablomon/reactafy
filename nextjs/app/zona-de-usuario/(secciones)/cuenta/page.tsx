import { redirect } from "next/navigation";

import AccountBreadcrumbs from "@/components/account/AccountBreadcrumbs";
import AccountDetailsForm from "@/components/account/AccountDetailsForm";
import PasswordForm from "@/components/account/PasswordForm";
import { getMe } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import styles from "@/app/zona-de-usuario/account.module.css";

// Datos de contacto (Figma: "Datos de contacto"): nombre, email y
// contraseña. La URL sigue siendo /cuenta/.
// (El layout ya pidió /me; getMe va con cache() de React, así que
// aquí no hay una segunda petición.)
export default async function AccountDetailsPage() {
    const me = await getMe();

    if (!me.ok) {
        redirect(await loginUrl());
    }

    return (
        <>
            <AccountBreadcrumbs items={[{ name: "Datos de contacto" }]} />

            <h1 className={styles.title}>Datos de contacto</h1>

            <AccountDetailsForm user={me.data} />
            <PasswordForm />
        </>
    );
}
