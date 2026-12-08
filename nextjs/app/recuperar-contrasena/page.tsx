import type { Metadata } from "next";

import AuthLayout from "@/components/auth/AuthLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
    title: "Recupera tu contraseña",
    robots: { index: false, follow: false },
};

// Figma "21 · Recuperar contraseña". Sirve también a quien nunca creó
// contraseña (la cuenta se creó con su primer pedido).
export default function ForgotPasswordPage() {
    return (
        <AuthLayout
            title="Recupera tu contraseña"
            intro="Te enviamos un enlace para crear una contraseña nueva."
            back={{ href: "/login/", label: "Volver" }}
        >
            <ForgotPasswordForm />
        </AuthLayout>
    );
}
