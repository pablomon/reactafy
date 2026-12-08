"use client";

import { toSupportCode } from "@/utils/security/toSupportCode";
import "./globals.css";

type GlobalErrorProps = {
    error: Error & { digest?: string };
    reset: () => void;
};

// Último recurso: solo salta si falla el propio app/layout.tsx (la
// cabecera, el pie o los ajustes de la tienda). Como lo que ha fallado
// es el layout, esta página sustituye a TODO, también a <html> y
// <body>, y no puede usar nada que dependa de él (ni StoreContext, ni
// la cabecera). Es el catch de más fuera, como el manejador de
// AppDomain.UnhandledException en .NET.
//
// Estilos en línea a propósito: es una página mínima que tiene que
// verse aunque no cargue nada más.
export default function GlobalError({ error }: GlobalErrorProps) {
    const supportCode = toSupportCode(error.digest);

    return (
        <html lang="es">
            <body>
                <main
                    style={{
                        maxWidth: "32rem",
                        margin: "0 auto",
                        padding: "64px 16px",
                        textAlign: "center",
                    }}
                >
                    <h1 style={{ fontSize: 20, fontWeight: 700 }}>
                        No hemos podido cargar Aguafy
                    </h1>

                    <p style={{ color: "var(--color-muted)", fontSize: 14 }}>
                        Suele arreglarse en unos segundos.
                    </p>

                    {/* Aquí no hay router ni layout que reutilizar: recargar
                        la página es lo único que la vuelve a pedir entera
                        al servidor (reset() solo repintaría en el navegador) */}
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: 16,
                            minHeight: 44,
                            padding: "0 24px",
                            border: 0,
                            borderRadius: 22,
                            background: "var(--color-accent)",
                            color: "var(--color-on-accent)",
                            fontSize: 16,
                            fontWeight: 700,
                        }}
                    >
                        Reintentar
                    </button>

                    {supportCode && (
                        <p style={{ marginTop: 16, color: "var(--color-muted)", fontSize: 12 }}>
                            Código: {supportCode}
                        </p>
                    )}
                </main>
            </body>
        </html>
    );
}
