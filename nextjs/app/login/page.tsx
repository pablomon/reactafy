import type { Metadata } from "next";
import Link from "next/link";

import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";
import styles from "@/components/auth/Auth.module.css";
import { redirectIfLoggedIn } from "@/services/redirectIfLoggedIn";
import { safeNext } from "@/utils/safeNext";

export const metadata: Metadata = {
    title: "Entra en tu cuenta",
    robots: { index: false, follow: false },
};

type LoginPageProps = {
    searchParams: Promise<{ next?: string }>;
};

// /login/?next=/zona-de-usuario/pedidos/ → tras entrar, vuelve ahí
export default async function LoginPage({ searchParams }: LoginPageProps) {
    const next = safeNext((await searchParams).next);

    await redirectIfLoggedIn(next);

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
            <LoginForm next={next} />
        </AuthLayout>
    );
}
