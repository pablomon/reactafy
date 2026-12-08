"use client";

// "use client": un error boundary tiene que vivir en el navegador,
// porque recibe reset(), una función que vuelve a pintar la página sin
// recargar. Las funciones no viajan del servidor al navegador.

import { useRouter } from "next/navigation";
import { startTransition } from "react";

import { useStore } from "@/app/context/StoreContext";
import Button from "@/components/ui/Button";
import EmptyState, { emptyStateStyles } from "@/components/ui/EmptyState";
import { toSupportCode } from "@/utils/security/toSupportCode";
import styles from "./error.module.css";

type ErrorPageProps = {
    // Error & { digest?: string }: el tipo Error ampliado con una
    // propiedad opcional. El "&" junta dos tipos en uno, como una clase
    // que hereda de Error y añade Digest.
    error: Error & { digest?: string };
    reset: () => void;
};

// Error al cargar una página (bloque 9, decisión 2): WordPress caído,
// una respuesta rara, un fallo en el servidor…
//
// Es el try/catch de React (un "error boundary"): envuelve a todas las
// páginas que cuelgan de app/, pero va DENTRO del layout, así que la
// cabecera y el pie siguen ahí y el cliente puede seguir navegando. Si
// falla el propio layout, salta global-error.tsx.
export default function ErrorPage({ error, reset }: ErrorPageProps) {
    const router = useRouter();
    const store = useStore();

    // Nunca error.message: solo el digest, validado (ver toSupportCode)
    const supportCode = toSupportCode(error.digest);

    function retry() {
        // reset() solo vuelve a pintar lo que hay en el navegador. Si lo
        // que falló fue un Server Component (lo normal: WordPress no
        // respondió), hay que pedir otra vez la página al servidor con
        // router.refresh(). startTransition junta las dos cosas para que
        // la página no parpadee mientras llega la respuesta.
        startTransition(() => {
            router.refresh();
            reset();
        });
    }

    return (
        <main className={styles.page}>
            <EmptyState
                icon="alert"
                titleAs="h1"
                title="No hemos podido cargar esta página"
                text="Suele arreglarse en unos segundos."
            >
                <Button onClick={retry}>Reintentar</Button>

                {store.whatsappUrl && (
                    <a
                        href={store.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={emptyStateStyles.link}
                    >
                        Si sigue fallando, escríbenos por WhatsApp
                    </a>
                )}

                {supportCode && (
                    <p className={styles.code}>Código: {supportCode}</p>
                )}
            </EmptyState>
        </main>
    );
}
