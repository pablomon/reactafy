import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import TextField from "@/components/ui/TextField";
import SearchField from "@/components/ui/SearchField";
import Chip from "@/components/ui/Chip";
import EmptyState, { emptyStateStyles } from "@/components/ui/EmptyState";
import { ChipsDemo, StepperDemo, CardsDemo } from "./Demos";
import styles from "./page.module.css";

// Página interna para que el equipo revise la base visual del diseño
// nuevo (bloque 1). No es una página de la tienda.

export const metadata: Metadata = {
    title: "Muestra del diseño · uso interno",
    // Que no salga en buscadores aunque alguien la enlace
    robots: { index: false, follow: false },
};

const COLORS = [
    { token: "--color-text", figma: "texto/principal" },
    { token: "--color-muted", figma: "texto/secundario" },
    { token: "--color-on-accent", figma: "texto/sobre-acento" },
    { token: "--color-border", figma: "borde" },
    { token: "--color-background", figma: "fondo/base" },
    { token: "--color-surface", figma: "fondo/suave" },
    { token: "--color-accent", figma: "acento" },
];

const TEXT_STYLES = [
    { className: styles.display, name: "Display", spec: "28 · Bold" },
    { className: styles.titulo, name: "Título", spec: "20 · Bold" },
    { className: styles.subtitulo, name: "Subtítulo", spec: "16 · Bold" },
    { className: styles.destacado, name: "Destacado", spec: "14 · Bold" },
    { className: styles.textoFuerte, name: "Texto fuerte", spec: "14 · Semi Bold" },
    { className: styles.texto, name: "Texto", spec: "14 · Regular" },
    { className: styles.etiqueta, name: "Etiqueta", spec: "12 · Semi Bold" },
    { className: styles.pequeno, name: "Pequeño", spec: "12 · Regular" },
    { className: styles.minimo, name: "Mínimo", spec: "10 · Regular" },
];

const SPACINGS = [
    { token: "--spacing-xs", px: 4 },
    { token: "--spacing-sm", px: 8 },
    { token: "--spacing-md", px: 12 },
    { token: "--spacing-lg", px: 16 },
    { token: "--spacing-lg-xl", px: 20 },
    { token: "--spacing-xl", px: 24 },
    { token: "--spacing-2xl", px: 32 },
    { token: "--spacing-3xl", px: 48 },
];

const RADII = [
    { token: "--radius-sm", px: 8 },
    { token: "--radius-md", px: 12 },
    { token: "--radius-pill", px: 22 },
    { token: "--radius-xl", px: 24 },
];

export default function MuestraPage() {
    // Seguridad: en el dominio de producción esta página no existe (404).
    // Se ve en aguafy.space y en local, que ya van con noindex.
    if (siteConfig.INDEXABLE) {
        notFound();
    }

    return (
        <main className={styles.page}>
            <h1 className={styles.display}>Muestra del diseño</h1>
            <p className={styles.texto}>
                Base visual del rediseño: tokens y componentes. Los colores son los
                actuales de la marca; los nombres de Figma van al lado.
            </p>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Colores</h2>
                <ul className={styles.swatches}>
                    {COLORS.map((color) => (
                        <li key={color.token} className={styles.swatch}>
                            {/* Variable CSS en línea: el color sale del token, no se repite aquí */}
                            <span className={styles.swatchColor} style={{ background: `var(${color.token})` }} />
                            <code className={styles.pequeno}>{color.token}</code>
                            <span className={styles.pequeno}>{color.figma}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Estilos de texto</h2>
                <ul className={styles.list}>
                    {TEXT_STYLES.map((textStyle) => (
                        <li key={textStyle.name} className={styles.textRow}>
                            <span className={textStyle.className}>{textStyle.name}: Agua natural 24 × 500 ml</span>
                            <span className={styles.pequeno}>{textStyle.spec}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Espaciado</h2>
                <ul className={styles.list}>
                    {SPACINGS.map((spacing) => (
                        <li key={spacing.token} className={styles.scaleRow}>
                            <span className={styles.spacingBar} style={{ width: `var(${spacing.token})` }} />
                            <code className={styles.pequeno}>{spacing.token} · {spacing.px} px</code>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Radios</h2>
                <ul className={styles.radii}>
                    {RADII.map((radius) => (
                        <li key={radius.token} className={styles.radiusItem}>
                            <span className={styles.radiusBox} style={{ borderRadius: `var(${radius.token})` }} />
                            <code className={styles.pequeno}>{radius.token} · {radius.px}</code>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Botones</h2>
                <div className={styles.row}>
                    <Button>Añadir al carrito</Button>
                    <Button variant="outline">Ver detalle</Button>
                    <Button disabled>Continuar a envío y pago</Button>
                    <Button href="/tienda">Enlace con aspecto de botón</Button>
                </div>
                <div className={styles.row}>
                    <Button size="small">+ Añadir</Button>
                    <Button size="small" variant="outline">Repetir</Button>
                </div>
                <Button fullWidth>Botón a todo el ancho</Button>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Stepper</h2>
                <StepperDemo />
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Chips</h2>
                <ChipsDemo />
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Badges</h2>
                <div className={styles.row}>
                    <Badge label="−15%" />
                    <Badge label="3×2" variant="outline" />
                    <Badge label="Top ventas" variant="outline" />
                    <Badge label="Agotado" variant="outline" />
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Campos</h2>
                <SearchField />
                <div className={styles.fields}>
                    <TextField label="Nombre del negocio (opcional)" placeholder="Hotel, restaurante…" />
                    <TextField
                        label="Correo electrónico *"
                        type="email"
                        autoComplete="email"
                        help="Crearemos tu cuenta con este correo para que puedas repetir pedidos"
                    />
                    <TextField
                        label="Correo electrónico *"
                        type="email"
                        defaultValue="compras.hotel.com"
                        error="Falta la @. Ejemplo: compras@hotel.com"
                    />
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Tarjetas</h2>
                <p className={styles.pequeno}>
                    Datos de ejemplo. El botón y el stepper funcionan aquí, pero no tocan el carrito.
                </p>
                <CardsDemo />
            </section>

            {/* Bloque 9: los estados, para revisarlos sin tener que
                provocarlos (apagar WordPress, quitar la conexión…) */}
            <section className={styles.section}>
                <h2 className={styles.subtitulo}>Estados</h2>
                <p className={styles.pequeno}>
                    Cada uno es el componente ui/EmptyState con los textos reales. La 404
                    de verdad se ve en cualquier URL que no exista (por ejemplo /no-existe/).
                </p>

                <EmptyState
                    icon="search"
                    title="No encontramos esta página"
                    text="Puede que el producto ya no se venda o que el enlace esté mal."
                >
                    <ul className={emptyStateStyles.chips}>
                        <li><Chip label="Bebidas" href="/tienda/bebidas/" /></li>
                        <li><Chip label="Alimentos" href="/tienda/alimentos/" /></li>
                    </ul>
                    <a href="#" className={emptyStateStyles.link}>¿Buscas algo? Escríbenos por WhatsApp</a>
                </EmptyState>

                <EmptyState
                    icon="alert"
                    title="No hemos podido cargar esta página"
                    text="Suele arreglarse en unos segundos."
                >
                    <Button>Reintentar</Button>
                    <a href="#" className={emptyStateStyles.link}>Si sigue fallando, escríbenos por WhatsApp</a>
                    <p className={styles.pequeno}>Código: 2847561930</p>
                </EmptyState>

                <EmptyState
                    icon="search"
                    title="Ningún producto cumple estos filtros"
                    text="Quita alguno para ver más productos."
                >
                    <Button>Borrar filtros</Button>
                </EmptyState>

                <EmptyState
                    icon="box"
                    title="Todavía no tienes pedidos"
                    text="Cuando hagas tu primer pedido, aquí podrás repetirlo en un toque."
                >
                    <Button>Ir a la tienda</Button>
                </EmptyState>

                <p className={styles.pequeno}>
                    Aviso del carrito sin conexión: «Sin conexión. Revisa tu internet y vuelve a intentarlo.»
                </p>
            </section>
        </main>
    );
}
