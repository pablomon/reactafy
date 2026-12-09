"use client";

import { usePathname } from "next/navigation";

import UnderlineNav from "@/components/ui/UnderlineNav";
import styles from "@/app/zona-de-usuario/account.module.css";

// Secciones de la zona de usuario (Pablo, 2026-12-09): tres, con
// entrega y facturación juntas en una página (Pablo la llama
// "Entrega y facturación"; la URL sigue siendo /direcciones/).
const SECTIONS = [
    { href: "/zona-de-usuario/pedidos/", label: "Pedidos" },
    { href: "/zona-de-usuario/direcciones/", label: "Entrega y facturación" },
    { href: "/zona-de-usuario/cuenta/", label: "Cuenta" },
];

// Menú de la cuenta: el aspecto y el comportamiento (subrayado,
// deslizamiento, accesibilidad) están en ui/UnderlineNav, compartido con
// la fila de departamentos de la cabecera. Aquí solo se decide qué
// sección está activa. Componente de cliente porque necesita la URL
// actual (usePathname).
export default function AccountNav() {
    const pathname = usePathname();

    const items = SECTIONS.map((section) => ({
        href: section.href,
        label: section.label,
        active: pathname.startsWith(section.href),
    }));

    return (
        <div className={styles.nav}>
            <UnderlineNav items={items} ariaLabel="Mi cuenta" />
        </div>
    );
}
