import styles from "./NoticeChip.module.css";

type NoticeChipProps = {
    text: string;

    // true: no se parte en dos líneas. Para avisos cortos como el del
    // tramo ("$120 añadiendo 15 más"); el de una promoción es largo y
    // tiene que poder partirse.
    oneLine?: boolean;
};

// Aviso resaltado de un producto: promoción, siguiente tramo…
// Lo usan las líneas del carrito, las tarjetas y la ficha. Al ser un
// componente (y no una clase de CSS copiada en cada sitio), cambiarlo
// aquí lo cambia en toda la web: como un UserControl en C#.
export default function NoticeChip({ text, oneLine = false }: NoticeChipProps) {
    const className = oneLine ? `${styles.chip} ${styles.oneLine}` : styles.chip;

    return (
        <p className={className}>
            <TagIcon />
            {text}
        </p>
    );
}

// Icono de etiqueta de precio. Decorativo: el texto del aviso ya lo dice
// todo (aria-hidden), así el lector de pantalla no lee nada de más.
function TagIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
        </svg>
    );
}
