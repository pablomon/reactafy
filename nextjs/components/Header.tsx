import Link from "next/link";
import Image from "next/image";

import styles from "./Header.module.css";
import { siteConfig } from "@/config/site";
import { getAllCategories, getBrands } from "@/services/productService";
import { getStore } from "@/services/storeService";
import type { CategorySummary } from "@/types/category";
import { formatPrice } from "@/utils/formatPrice";
import HeaderAccount from "./HeaderAccount";
import HeaderCart from "./HeaderCart";
import HeaderSubnav from "./HeaderSubnav";
import Marquee, { type MarqueePart } from "./Marquee";
import MobileMenu, { type MenuDepartment } from "./MobileMenu";

// Departamentos (Bebidas, Alimentos…) = categorías raíz de Woo, cada una
// con sus subcategorías directas. Nada escrito a mano: si mañana se crea
// una categoría raíz nueva en Woo, aparece sola en la fila y en el menú.
function buildDepartments(categories: CategorySummary[]): MenuDepartment[] {
    const roots = categories.filter((category) => category.path.length === 1);

    return roots.map((root) => {
        const children = categories.filter(
            (category) =>
                category.path.length === 2 &&
                category.path[0].slug === root.slug
        );

        return {
            name: root.name,
            path: root.path,
            children: children.map((child) => ({
                name: child.name,
                path: child.path,
            })),
        };
    });
}

// Cabecera de todas las páginas (Server Component: pide los datos en el
// servidor y reparte las partes interactivas a componentes cliente).
export default async function Header() {
    // Las tres peticiones van en paralelo. Si fallan las marcas o las
    // categorías, la web sigue funcionando (panel y menú sin esa parte).
    const [store, brands, categories] = await Promise.all([
        getStore(),
        getBrands().catch(() => []),
        getAllCategories().catch(() => []),
    ]);

    const departments = buildDepartments(categories);

    // Iconos de la maqueta de Pablo (2026-12-09); el envío conserva
    // "sin costo" y "Zona Metropolitana" (Pablo)
    const marqueeParts: MarqueePart[] = [
        { icon: "truck", text: "Envío sin costo en CDMX y Zona Metropolitana" },
        { icon: null, text: `Pedido mínimo ${formatPrice(store.minOrder)}` },
        { icon: "whatsapp", text: `WhatsApp ${store.whatsapp}` },
    ];

    return (
        <>
            {/* Marquesina + barra: fijas arriba siempre (position: sticky) */}
            <header className={styles.header}>
                <Marquee parts={marqueeParts} />

                <div className={styles.bar}>
                    <MobileMenu departments={departments} brands={brands} store={store} />

                    <Link href="/" className={styles.logo}>
                        <Image
                            src={siteConfig.LOGO_URL}
                            alt="Aguafy - Tu distribuidor de bebidas"
                            width={170}
                            height={45}
                            priority
                        />
                    </Link>

                    <div className={styles.actions}>
                        <HeaderAccount />
                        <HeaderCart />
                    </div>
                </div>
            </header>

            {/* Buscador y departamentos: se esconden al bajar y vuelven al subir */}
            <HeaderSubnav departments={departments} brands={brands} whatsappUrl={store.whatsappUrl} />
        </>
    );
}
