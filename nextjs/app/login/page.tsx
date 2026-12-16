import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import AuthLayout from "@/components/auth/AuthLayout";
import GoogleButton from "@/components/auth/GoogleButton";
import LoginForm from "@/components/auth/LoginForm";
import { isQuotePortal } from "@/config/mode";
import styles from "@/components/auth/Auth.module.css";
import { googleConfig, googleErrorMessage } from "@/services/googleAuth";
import { redirectIfLoggedIn } from "@/services/redirectIfLoggedIn";
import { isQuoterToken } from "@/services/staffSession";
import { AUTH_COOKIE } from "@/utils/security/cookieNames";
import { DEFAULT_AFTER_LOGIN, safeNext } from "@/utils/safeNext";

export const metadata: Metadata = {
    title: "Entra en tu cuenta",
    robots: { index: false, follow: false },
};

type LoginPageProps = {
    // google: código de error de la vuelta de Google (?google=failed)
    searchParams: Promise<{ next?: string; google?: string }>;
};

// Portal de cotizaciones: solo Google (cuenta de la empresa). Sin
// formulario de contraseña ni registro: las cuentas las da de alta un
// administrador en WordPress con el rol cotizador.
async function StaffLogin({ next, error }: { next: string; error: string | null }) {
    // Ya dentro: igual que redirectIfLoggedIn, pero preguntando si es
    // cotizador (no basta con "hay sesión": proxy.ts lo devolvería aquí).
    const token = (await cookies()).get(AUTH_COOKIE)?.value;

    if (token && (await isQuoterToken(token))) {
        redirect(next);
    }

    return (
        <AuthLayout
            title="Portal de cotizaciones"
            intro="Entra con tu cuenta de Google de Aguafy."
        >
            {error && (
                <p role="alert" className={styles.pageAlert}>{error}</p>
            )}

            {googleConfig() ? (
                <GoogleButton next={next} />
            ) : (
                <p role="alert" className={styles.pageAlert}>
                    El acceso no está configurado (faltan las variables de Google).
                </p>
            )}
        </AuthLayout>
    );
}

// /login/?next=/zona-de-usuario/pedidos/ → tras entrar, vuelve ahí
export default async function LoginPage({ searchParams }: LoginPageProps) {
    const params = await searchParams;
    const next = safeNext(params.next);

    if (isQuotePortal) {
        // La ruta por defecto tras entrar es la zona de cliente, que en el
        // portal no existe (404): ahí se va a la portada.
        const staffNext = next === DEFAULT_AFTER_LOGIN ? "/" : next;

        return <StaffLogin next={staffNext} error={googleErrorMessage(params.google)} />;
    }

    await redirectIfLoggedIn(next);

    // Solo se acepta un código conocido; el texto sale de nuestra lista
    const googleError = googleErrorMessage(params.google);

    return (
        <AuthLayout
            title="Entra en tu cuenta"
            links={
                // Comprar no exige cuenta: se crea con el primer pedido
                // (especificación). Por eso lo primero es invitar a
                // comprar, y crear la cuenta antes queda como segunda
                // opción, en pequeño.
                <div className={styles.newCustomer}>
                    <p>
                        ¿Primera vez? Haz tu pedido y creamos tu cuenta con tu correo.{" "}
                        <Link href="/tienda/">Ir a la tienda</Link>
                    </p>
                    <p className={styles.secondary}>
                        o <Link href={`/registro/?next=${encodeURIComponent(next)}`}>crea tu cuenta ahora</Link>
                    </p>
                </div>
            }
        >
            {googleError && (
                <p role="alert" className={styles.pageAlert}>{googleError}</p>
            )}

            {/* Sin GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET no se enseña */}
            {googleConfig() && <GoogleButton next={next} />}

            <LoginForm next={next} />
        </AuthLayout>
    );
}
