import { redirect } from "next/navigation";

import AddressForm from "@/components/account/AddressForm";
import { getMyAddresses } from "@/services/accountService";
import { loginUrl } from "@/services/loginRedirect";
import styles from "../account.module.css";

// Entrega y facturación: la dirección de entrega ("shipping" de Woo) y los datos de
// facturación ("billing" más razón social, RFC y uso CFDI) en la misma
// página (Pablo, 2026-12-09). Las dos salen rellenadas en el checkout.
//
// Cada una con su formulario y su botón Guardar: un error en el RFC no
// impide guardar la entrega, y el "✓ Guardado" sale en la caja que se
// acaba de guardar. Como dos formularios con su propio [HttpPost] en C#.
//
// Las rutas antiguas /entrega/ y /facturacion/ redirigen aquí, a #entrega
// y #facturacion (next.config.ts).
export default async function AddressesPage() {
    const result = await getMyAddresses();

    if (!result.ok) {
        redirect(await loginUrl());
    }

    const { shipping, billing } = result.data;

    return (
        <>
            <h1 className={styles.title}>Entrega y facturación</h1>
            <p className={styles.intro}>
                Se usan para tus pedidos y facturas. Puedes cambiarlas también al pagar.
            </p>

            <section id="entrega" className={styles.card} aria-labelledby="shipping-title">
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

            <section id="facturacion" className={styles.card} aria-labelledby="billing-title">
                <h2 id="billing-title" className={styles.cardTitle}>
                    Datos de facturación
                </h2>

                <AddressForm type="billing" block={billing} />
            </section>
        </>
    );
}
