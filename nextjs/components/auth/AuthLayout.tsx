import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./Auth.module.css";

type AuthLayoutProps = {
    title: string;
    intro?: string;
    children: ReactNode;
    // Enlaces bajo el formulario ("¿Primera vez?…", "¿Ya tienes cuenta?")
    links?: ReactNode;
    // "‹ Volver" encima del título (Figma 21, recuperar contraseña)
    back?: { href: string; label: string };
};

// Marco común de las páginas de acceso (Figma 20 y 21): columna sin
// borde, título grande y formulario a todo el ancho. La cabecera de la
// web se mantiene encima (decidido en el plan del bloque 7): por eso
// no hay ✕ como en los paneles.
//
// Es un Server Component: no tiene estado ni eventos, así que no manda
// JavaScript al navegador. Sería una "Layout page" de Razor con
// secciones (@RenderSection) para el título y los enlaces.
export default function AuthLayout({ title, intro, children, links, back }: AuthLayoutProps) {
    return (
        <main className={styles.page}>
            <div className={styles.column}>
                {back && (
                    <Link href={back.href} className={styles.back}>
                        ‹ {back.label}
                    </Link>
                )}

                <h1 className={styles.title}>{title}</h1>
                {intro && <p className={styles.intro}>{intro}</p>}

                {children}

                {links && <div className={styles.links}>{links}</div>}
            </div>
        </main>
    );
}
