import { redirect } from "next/navigation";

import AccountBreadcrumbs from "@/components/account/AccountBreadcrumbs";
import AddressForm from "@/components/account/AddressForm";
import { getMyAddresses } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import styles from "@/app/zona-de-usuario/account.module.css";

// Direcciones de entrega: la dirección "shipping" de Woo. Los datos de
// facturación tienen su propia página desde el 2026-12-15 (Pablo, 4
// secciones como el Figma). Las dos se rellenan también en el checkout.
//
// /zona-de-usuario/entrega/ (ruta antigua) redirige aquí (next.config.ts).
export default async function AddressesPage() {
    const result = await getMyAddresses();

    if (!result.ok) {
        redirect(await loginUrl());
    }

    const { shipping } = result.data;

    return (
        <>
            <AccountBreadcrumbs items={[{ name: "Direcciones de entrega" }]} />

            <h1 className={styles.title}>Direcciones de entrega</h1>
            <p className={styles.intro}>
                Se usa para tus pedidos. Puedes cambiarla también al pagar.
            </p>

            <section className={styles.card} aria-labelledby="shipping-title">
                <h2 id="shipping-title" className={styles.cardTitle}>
                    Dirección de entrega
                </h2>

                {shipping ? (
                    <AddressForm type="shipping" block={shipping} />
                ) : (
                    // La tienda envía siempre a la dirección de facturación
                    <p className={styles.intro}>
                        Los pedidos se entregan en la dirección de tus datos de facturación.
                    </p>
                )}
            </section>
        </>
    );
}
