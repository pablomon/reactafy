"use client";

import { usePathname } from "next/navigation";

import UnderlineNav from "@/components/ui/UnderlineNav";
import styles from "@/app/zona-de-usuario/account.module.css";

// Secciones de la zona de usuario. En la barra, la versión corta; el
// título de cada página dice el nombre completo de la spec (pantalla
// 26): "Dirección de entrega", "Datos de facturación"…
const SECTIONS = [
    { href: "/zona-de-usuario/pedidos/", label: "Pedidos" },
    { href: "/zona-de-usuario/entrega/", label: "Entrega" },
    { href: "/zona-de-usuario/facturacion/", label: "Facturación" },
    { href: "/zona-de-usuario/cuenta/", label: "Contacto" },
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
