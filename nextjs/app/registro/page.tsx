import type { Metadata } from "next";
import Link from "next/link";

import AuthLayout from "@/components/auth/AuthLayout";
import GoogleButton from "@/components/auth/GoogleButton";
import RegisterForm from "@/components/auth/RegisterForm";
import { googleConfig } from "@/services/googleAuth";
import { redirectIfLoggedIn } from "@/services/redirectIfLoggedIn";
import { safeNext } from "@/utils/safeNext";

export const metadata: Metadata = {
    title: "Crea tu cuenta",
    robots: { index: false, follow: false },
};

type RegisterPageProps = {
    searchParams: Promise<{ next?: string }>;
};

// Se mantiene aunque la cuenta se cree sola con el primer pedido: hay
// clientes que prefieren tenerla antes. Solo se llega desde el login.
export default async function RegisterPage({ searchParams }: RegisterPageProps) {
    const next = safeNext((await searchParams).next);

    await redirectIfLoggedIn(next);

    return (
        <AuthLayout
            title="Crea tu cuenta"
            intro="Guarda tus direcciones y repite tus pedidos en un toque."
            links={
                <p>
                    ¿Ya tienes cuenta?{" "}
                    <Link href={`/login/?next=${encodeURIComponent(next)}`}>Entra</Link>
                </p>
            }
        >
            {/* Con Google la cuenta se crea sola la primera vez */}
            {googleConfig() && <GoogleButton next={next} />}

            <RegisterForm next={next} />
        </AuthLayout>
    );
}
