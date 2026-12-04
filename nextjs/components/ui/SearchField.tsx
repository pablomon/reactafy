import styles from "./SearchField.module.css";

type SearchFieldProps = {
    placeholder?: string;
    name?: string;
    defaultValue?: string;
};

// Buscador redondeado de la cabecera. En el bloque 2 decidiremos si al
// tocarlo abre la pantalla de búsqueda (como pide la especificación) o
// busca aquí mismo; de momento es un campo de búsqueda normal.
export default function SearchField({
    placeholder = "Buscar producto o marca",
    name = "q",
    defaultValue,
}: SearchFieldProps) {
    return (
        // role="search" marca la zona como buscador para los lectores de pantalla
        <div role="search" className={styles.search}>
            <svg className={styles.icon} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M14.5 14.5 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
                type="search"
                name={name}
                defaultValue={defaultValue}
                placeholder={placeholder}
                aria-label={placeholder}
                className={styles.input}
            />
        </div>
    );
}
