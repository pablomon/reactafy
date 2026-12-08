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
    }>;
};

// Llega desde el enlace del correo de recuperación:
// /nueva-contrasena/?key=…&login=…
// Los parámetros se leen aquí, en el servidor, y se pasan al formulario.
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
    const { key, login } = await searchParams;

    if (!key || !login) {
        return (
            <AuthLayout
                title="Liga no válida"
                intro="La liga para crear una contraseña nueva no es válida o está incompleta."
                links={<Link href="/recuperar-contrasena/">Pedir una liga nueva</Link>}
            >
                {null}
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Crea tu contraseña nueva">
            <ResetPasswordForm resetKey={key} login={login} />
        </AuthLayout>
    );
}
