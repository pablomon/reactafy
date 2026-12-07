import Link from "next/link";
import styles from "./Button.module.css";

// Las variantes son un "union type" de TypeScript: el valor solo puede ser
// uno de esos textos. Hace el papel de un enum de C#, pero sin declarar
// un tipo aparte: <Button variant="otro"> no compila.
type ButtonVariant = "primary" | "outline";

// "large": botón principal de página (pastilla).
// "small": el "+ Añadir" de las tarjetas (esquinas de 8 px, letra de 12).
type ButtonSize = "large" | "small";

type ButtonProps = {
    children: React.ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;

    // Si llega href, se pinta un enlace de Next en lugar de un <button>.
    // Navegar es tarea de un enlace, no de un botón: así funciona abrir en
    // otra pestaña y los lectores de pantalla lo anuncian bien.
    href?: string;

    // Solo para el <button>
    type?: "button" | "submit";
    disabled?: boolean;
    onClick?: () => void;

    // Nombre accesible cuando el texto visible no basta
    ariaLabel?: string;

    // Acceso al <button> real, para darle el foco desde fuera.
    // Desde React 19, "ref" es una prop más (antes hacía falta forwardRef).
    ref?: React.Ref<HTMLButtonElement>;
};

export default function Button({
    children,
    variant = "primary",
    size = "large",
    fullWidth = false,
    href,
    type = "button",
    disabled = false,
    onClick,
    ariaLabel,
    ref,
}: ButtonProps) {
    // Las clases se juntan en un array y luego en un texto separado por
    // espacios. filter(Boolean) quita los huecos que dejan las condiciones
    // falsas (como un Where(x => x != null) de LINQ).
    const className = [
        styles.button,
        styles[variant],
        styles[size],
        fullWidth ? styles.fullWidth : null,
    ].filter(Boolean).join(" ");

    // Enlaces fuera de la web: <a> normal. Link de Next solo sirve para
    // navegar dentro de la propia web.
    //  - http(s): otra web (WhatsApp). Se abre en otra pestaña; rel="noopener"
    //    impide que esa web controle la nuestra con window.opener.
    //  - tel: y mailto: abren la app del teléfono o del correo.
    if (href !== undefined && href.startsWith("http")) {
        return (
            <a href={href} className={className} aria-label={ariaLabel} target="_blank" rel="noopener noreferrer">
                {children}
            </a>
        );
    }

    if (href !== undefined && (href.startsWith("tel:") || href.startsWith("mailto:"))) {
        return (
            <a href={href} className={className} aria-label={ariaLabel}>
                {children}
            </a>
        );
    }

    if (href !== undefined) {
        return (
            <Link href={href} className={className} aria-label={ariaLabel}>
                {children}
            </Link>
        );
    }

    return (
        <button
            ref={ref}
            type={type}
            className={className}
            disabled={disabled}
            onClick={onClick}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    );
}
