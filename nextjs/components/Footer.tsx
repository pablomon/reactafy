import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import styles from "./Footer.module.css";

const { FACEBOOK, INSTAGRAM } = siteConfig.SOCIAL;

// Las imágenes del pie viven en WordPress, como el logo del header.
// next/image las optimiza (tamaño y formato) desde ahí.
const UPLOADS_URL = `${siteConfig.WORDPRESS_URL}/wp-content/uploads`;

// Bloques de valor (copiados del pie de aguafy.com).
// Provisional: más adelante, del mismo menú de WordPress que el header.
const VALUE_BLOCKS = [
    { title: "Reparto especializado", cta: "Contacta con nosotros", href: "/contacto/" },
    { title: "Rutas semanales por todo CDMX", cta: "Contacta a nuestro equipo", href: "/contacto/" },
    { title: "Trato directo y personalizado", cta: "Pregúntanos", href: "/contacto/" },
    { title: "Los mejores proveedores", cta: "Ver todo el producto", href: "/tienda/" },
];

// Logos de "Nuestros clientes", en el mismo orden que aguafy.com.
// El alt es el nombre del cliente: en aguafy.com va vacío y un lector
// de pantalla no sabe qué empresas son.
const CLIENTS = [
    { name: "Yves Saint Laurent", file: "yves-saint-laurent" },
    { name: "Restaurante Suntory", file: "suntory" },
    { name: "Louis Vuitton", file: "louis-vuitton" },
    { name: "Gucci", file: "gucci" },
    { name: "Danubio", file: "danubio" },
    { name: "St. Regis Mexico City", file: "st.-regis" },
    { name: "Inditex", file: "inditex" },
    { name: "Hilton", file: "hilton" },
    { name: "Four Seasons", file: "four-seasons" },
    { name: "El Palacio de Hierro", file: "el-palacio-de-hierro" },
    { name: "Osteria del Becco", file: "becco" },
    { name: "Cartier", file: "cartier" },
];

// Páginas de WordPress: <a> normales (no <Link>). Cuando Reactafy esté en
// aguafy.com, WordPress las servirá en estas mismas rutas.
// Usamos anclajes (#…) y no el ?tab=brxe-… de aguafy.com: ese id lo genera
// Bricks y cambia en cuanto alguien edita la página.
const HELP_LINKS = [
    { label: "Contacto", href: "/contacto/" },
    { label: "Preguntas frecuentes", href: "/faq/#preguntas-frecuentes" },
    { label: "Política de privacidad", href: "/faq/#politica-de-privacidad" },
    { label: "Política de devolución", href: "/faq/#politica-de-devolucion" },
];

// Pie, copia del de aguafy.com. Server Component: sin estado ni JavaScript.
// WhatsApp y teléfono no van aquí: son los botones flotantes (FloatingContact).
export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.top}>
                    <ul className={styles.values}>
                        {VALUE_BLOCKS.map((block) => (
                            <li key={block.title} className={styles.value}>
                                <p className={styles.valueTitle}>{block.title}</p>
                                {block.href === "/tienda/" ? (
                                    <Link href={block.href} className={styles.valueLink}>
                                        {block.cta}
                                    </Link>
                                ) : (
                                    <a href={block.href} className={styles.valueLink}>
                                        {block.cta}
                                    </a>
                                )}
                            </li>
                        ))}
                    </ul>

                    <div className={styles.badge}>
                        <Image
                            src={`${UPLOADS_URL}/2025/05/circulo-proveedores.webp`}
                            alt=""
                            width={100}
                            height={100}
                        />
                        <p className={styles.badgeText}>
                            Distintivo platino
                            <br />
                            Círculo de proveedores
                        </p>
                    </div>
                </div>

                <div className={styles.middle}>
                    <section className={styles.clients} aria-labelledby="footer-clients">
                        <h2 id="footer-clients" className={styles.clientsTitle}>
                            Nuestros clientes
                        </h2>
                        <ul className={styles.logos}>
                            {CLIENTS.map((client) => (
                                <li key={client.file}>
                                    <Image
                                        src={`${UPLOADS_URL}/2025/03/${client.file}.webp`}
                                        alt={client.name}
                                        width={100}
                                        height={70}
                                        className={styles.logo}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>

                    <nav className={styles.help} aria-labelledby="footer-help">
                        <h2 id="footer-help" className={styles.title}>
                            ¿Necesitas ayuda?
                        </h2>
                        <ul className={styles.helpLinks}>
                            {HELP_LINKS.map((link) => (
                                <li key={link.label}>
                                    <a href={link.href} className={styles.helpLink}>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <div className={styles.bottom}>
                    <p className={styles.copy}>
                        {new Date().getFullYear()} © Aguafy. Todos los derechos reservados
                    </p>

                    <div className={styles.social}>
                        <ul className={styles.socialIcons}>
                            <li>
                                <a href={FACEBOOK} aria-label="Aguafy en Facebook" className={styles.icon}>
                                    <svg width="44" height="44" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                        <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" />
                                    </svg>
                                </a>
                            </li>
                            <li>
                                <a href={INSTAGRAM} aria-label="Aguafy en Instagram" className={styles.icon}>
                                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                        <rect x="3" y="3" width="18" height="18" rx="5" />
                                        <circle cx="12" cy="12" r="4" />
                                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                                    </svg>
                                </a>
                            </li>
                        </ul>
                        <p className={styles.socialText}>Síguenos en nuestras redes sociales</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
