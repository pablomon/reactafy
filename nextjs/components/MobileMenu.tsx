"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useRef, useState } from "react";

import usePanelHistory from "@/hooks/usePanelHistory";
import { inertOutside } from "@/utils/inertOutside";
import { AuthContext } from "@/app/context/AuthContext";
import Button from "@/components/ui/Button";
import type { BrandSummary } from "@/types/brand";
import type { CategoryPathItem } from "@/types/category";
import type { Store } from "@/types/store";
import { brandPath } from "@/utils/brandPath";
import { categoryPath } from "@/utils/categoryPath";
import CloseButton from "./CloseButton";
import styles from "./MobileMenu.module.css";

// Un departamento (categoría raíz de Woo) con sus subcategorías.
// Lo construye el Header a partir de las categorías de la API.
export type MenuDepartment = {
    name: string;
    path: CategoryPathItem[];
    children: { name: string; path: CategoryPathItem[] }[];
};

type MobileMenuProps = {
    departments: MenuDepartment[];
    brands: BrandSummary[];
    store: Store;
};

// Páginas de información: son páginas fijas de la web, no datos del
// catálogo, así que aquí sí van escritas.
const INFO_LINKS = [
    { label: "Preguntas frecuentes", href: "/faq/" },
    { label: "Blog", href: "/blog/" },
];

// Menú ≡: panel lateral desde la izquierda. Figma: "11 · Menú (hamburguesa)".
export default function MobileMenu({ departments, brands, store }: MobileMenuProps) {
    const [open, setOpen] = useState(false);
    const closeRef = useRef<HTMLButtonElement>(null);
    const drawerRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const { user, logout } = useContext(AuthContext);
    const pathname = usePathname();

    const close = () => setOpen(false);

    // Atrás cierra el menú. La X, el fondo, Escape y "Cerrar sesión"
    // usan dismiss para quitar también el paso del historial; los links
    // pueden usar close (usePanelHistory ya navega con replace).
    const { dismiss } = usePanelHistory({ isOpen: open, onClose: close });

    // Con el panel abierto: foco en la X, Escape lo cierra, la página
    // no hace scroll y el resto de la página queda inerte (el tabulador
    // no sale del menú; el fondo se conserva: tocarlo cierra).
    useEffect(() => {
        if (!open) return;

        closeRef.current?.focus();

        const restoreInert = drawerRef.current
            ? inertOutside(drawerRef.current, [overlayRef.current])
            : null;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") dismiss();
        }

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
            restoreInert?.();
        };
    }, [open, dismiss]);

    // Igual que LogoutButton: recarga completa a la home. Sin ella, la
    // página seguía a la vista con los datos de la sesión y parecía que
    // no se había salido (Pablo, 2026-12-17). En el portal, la home sin
    // sesión lleva sola al login (proxy.ts).
    async function handleLogout() {
        dismiss();

        try {
            await logout();
        } catch {
            // Si falla, la sesión sigue: se queda donde está
            return;
        }

        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga completa a propósito
        window.location.assign("/");
    }

    const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name, "es"));
    const loginHref = `/login/?next=${encodeURIComponent(pathname)}`;

    return (
        <>
            <button
                type="button"
                className={styles.trigger}
                aria-label="Abrir menú"
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen(true)}
            >
                <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
                    <path d="M1 1h18M1 8h18M1 15h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
            </button>

            {/* Siempre montado (no {open && …}) para que el CSS pueda animar
                la entrada y la salida según data-open. Cerrado lleva `inert`:
                no se puede tabular dentro ni lo leen los lectores. */}
            <div
                ref={overlayRef}
                className={styles.overlay}
                data-open={open}
                onClick={dismiss}
                aria-hidden="true"
            />

            <div
                ref={drawerRef}
                id="mobile-menu"
                className={styles.drawer}
                data-open={open}
                role="dialog"
                aria-modal="true"
                aria-label="Menú"
                inert={!open}
            >
                <CloseButton
                    ref={closeRef}
                    className={styles.close}
                    aria-label="Cerrar menú"
                    onClick={dismiss}
                />

                {/* ---- Cuenta ---- */}
                <section className={styles.section}>
                    {user ? (
                        <>
                            <p className={styles.greeting}>Hola, {user.name}</p>
                            <Link href="/zona-de-usuario/pedidos/" className={styles.link} onClick={close}>
                                Mis pedidos
                            </Link>
                            {/* "Repetir último pedido" llegará con la zona de usuario (bloque 8) */}
                        </>
                    ) : (
                        <Link href={loginHref} className={styles.strongLink} onClick={close}>
                            Iniciar sesión
                        </Link>
                    )}
                </section>

                {/* ---- Departamentos ---- */}
                <nav className={styles.section} aria-label="Departamentos">
                    {departments.map((department) =>
                        department.children.length > 0 ? (
                            // <details>/<summary>: desplegable nativo de HTML.
                            // Se abre y cierra sin JavaScript ni estado, y los
                            // lectores de pantalla ya lo anuncian como desplegable.
                            <details key={department.name} className={styles.group}>
                                <summary className={styles.summary}>{department.name}</summary>
                                <ul className={styles.subList}>
                                    <li>
                                        <Link
                                            href={categoryPath(department.path)}
                                            className={styles.mutedLink}
                                            onClick={close}
                                        >
                                            Ver todo en {department.name}
                                        </Link>
                                    </li>
                                    {department.children.map((child) => (
                                        <li key={child.name}>
                                            <Link href={categoryPath(child.path)} className={styles.link} onClick={close}>
                                                {child.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        ) : (
                            <Link
                                key={department.name}
                                href={categoryPath(department.path)}
                                className={styles.strongLink}
                                onClick={close}
                            >
                                {department.name}
                            </Link>
                        )
                    )}

                    {/* Ofertas irá aquí cuando exista su página */}

                    {sortedBrands.length > 0 && (
                        <details className={styles.group}>
                            <summary className={styles.summary}>Marcas</summary>
                            <ul className={styles.subList}>
                                {sortedBrands.map((brand) => (
                                    <li key={brand.id}>
                                        <Link href={brandPath(brand.slug)} className={styles.link} onClick={close}>
                                            {brand.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}
                </nav>

                {/* ---- Información ---- */}
                <nav className={styles.section} aria-label="Información">
                    {INFO_LINKS.map((link) => (
                        <Link key={link.href} href={link.href} className={styles.mutedLink} onClick={close}>
                            {link.label}
                        </Link>
                    ))}
                    <p className={styles.inline}>
                        <Link href="/about/" className={styles.mutedLink} onClick={close}>Somos</Link>
                        <span aria-hidden="true"> · </span>
                        <Link href="/contacto/" className={styles.mutedLink} onClick={close}>Contacto</Link>
                    </p>
                </nav>

                {/* ---- Contacto y salir ---- */}
                <section className={styles.section}>
                    <div className={styles.contact}>
                        {store.whatsappUrl && (
                            <Button href={store.whatsappUrl} fullWidth ariaLabel="Escribir por WhatsApp">
                                WhatsApp
                            </Button>
                        )}
                        {store.phone && (
                            <Button href={`tel:${store.callingCode}${store.phone}`} fullWidth ariaLabel="Llamar a Aguafy">
                                Llamar
                            </Button>
                        )}
                    </div>

                    {user && (
                        <button type="button" className={styles.logout} onClick={handleLogout}>
                            Cerrar sesión
                        </button>
                    )}
                </section>
            </div>
        </>
    );
}
