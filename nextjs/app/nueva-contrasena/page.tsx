import type { Metadata } from "next";
import Link from "next/link";

import AuthLayout from "@/components/auth/AuthLayout";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
    title: "Nueva contraseña",
    robots: { index: false, follow: false },
};

type ResetPasswordPageProps = {
    searchParams: Promise<{
        key?: string;
        login?: string;
        action?: string;
    }>;
};

// Llega desde dos correos:
// - Recuperar contraseña:  /nueva-contrasena/?key=…&login=…
// - Cuenta nueva (WooCommerce, al comprar creando cuenta, registrarse o
//   entrar con Google): /nueva-contrasena/?action=newaccount&key=…&login=…
//   (ver new-account-email.php en aguafy-core). El formulario es el
//   mismo; solo cambian los textos, porque esa persona aún no tiene
//   contraseña que "restablecer".
// Los parámetros se leen aquí, en el servidor, y se pasan al formulario.
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
    const { key, login, action } = await searchParams;
    const isNewAccount = action === "newaccount";

    if (!key || !login) {
        return (
            <AuthLayout
                title="Link no válido"
                intro="El link para crear una contraseña nueva no es válido o está incompleto."
                links={<Link href="/recuperar-contrasena/">Pedir un link nuevo</Link>}
            >
                {null}
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title={isNewAccount ? "Elige tu contraseña" : "Crea tu contraseña nueva"}
            intro={isNewAccount ? "Tu cuenta ya está creada. Elige una contraseña para entrar cuando quieras." : undefined}
        >
            <ResetPasswordForm resetKey={key} login={login} />
        </AuthLayout>
    );
}
