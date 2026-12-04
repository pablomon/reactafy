import Link from "next/link";
import styles from "./Chip.module.css";

type ChipProps = {
    label: string;
    active?: boolean;

    // Los chips de departamento y tipo cambian de página: son enlaces.
    // Los filtros rápidos (Ofertas) filtran sin cambiar de página: son botones.
    href?: string;
    onClick?: () => void;
};

export default function Chip({ label, active = false, href, onClick }: ChipProps) {
    const className = active ? `${styles.chip} ${styles.active}` : styles.chip;

    if (href !== undefined) {
        return (
            <Link
                href={href}
                className={className}
                // aria-current: el lector de pantalla anuncia "página actual"
                aria-current={active ? "page" : undefined}
            >
                {label}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={className}
            onClick={onClick}
            // aria-pressed: botón que se activa y desactiva (como un checkbox)
            aria-pressed={active}
        >
            {label}
        </button>
    );
}
