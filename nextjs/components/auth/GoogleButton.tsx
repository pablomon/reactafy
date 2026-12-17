import { isQuotePortal } from "@/config/mode";
import styles from "./GoogleButton.module.css";

// Botón "Continuar con Google" del login y el registro.
//
// Es un <a> normal y NO un <Link> de Next a propósito: <Link> precarga
// (prefetch) las rutas que aparecen en pantalla, y precargar
// /api/auth/google/ ejecutaría la ruta: crearía un intento y pisaría la
// cookie sin que nadie haya pulsado. Un <a> solo navega al pulsar.
//
// Estilo según las normas de marca de Google (fondo blanco, borde gris,
// la "G" a color, texto "Continuar con Google"): no se puede cambiar el
// logo ni sus colores.
//
// Server Component: sin estado ni JavaScript en el navegador.
export default function GoogleButton({ next }: { next: string }) {
    const href = `/api/auth/google/?next=${encodeURIComponent(next)}`;

    return (
        <>
            <a href={href} className={styles.button}>
                <GoogleLogo />
                <span>Continuar con Google</span>
            </a>

            {/* En el portal solo se entra con Google: no hay formulario
                de correo debajo (Pablo, 2026-12-17) */}
            {!isQuotePortal && <p className={styles.divider}>o con tu correo</p>}
        </>
    );
}

// "G" oficial de Google en SVG (cuatro trazos con sus colores de marca)
function GoogleLogo() {
    return (
        <svg className={styles.logo} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
    );
}
