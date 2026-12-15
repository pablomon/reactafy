import { redirect } from "next/navigation";

import AccountBreadcrumbs from "@/components/account/AccountBreadcrumbs";
import AddressForm from "@/components/account/AddressForm";
import { getMyAddresses } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import styles from "@/app/zona-de-usuario/account.module.css";

// Datos de facturación: el bloque "billing" de Woo más razón social, RFC
// y uso de CFDI (los campos los define el plugin, AddressForm los pinta).
// Página propia desde el 2026-12-15 (antes compartía página con la
// entrega). /me/addresses trae los dos bloques; aquí se usa solo uno.
export default async function BillingPage() {
    const result = await getMyAddresses();

    if (!result.ok) {
        redirect(await loginUrl());
    }

    const { billing } = result.data;

    return (
        <>
            <AccountBreadcrumbs items={[{ name: "Datos de facturación" }]} />

            <h1 className={styles.title}>Datos de facturación</h1>
            <p className={styles.intro}>
                Se usan para tus facturas. Puedes cambiarlos también al pagar.
            </p>

            <section className={styles.card} aria-labelledby="billing-title">
                <h2 id="billing-title" className={styles.cardTitle}>
                    Datos de facturación
                </h2>

                <AddressForm type="billing" block={billing} />
            </section>
        </>
    );
}
