import { useId } from "react";
import styles from "./TextField.module.css";

// React.ComponentProps<"input"> es "todas las props que acepta un <input>
// normal" (type, name, placeholder, autoComplete, required…). Así no hay
// que repetirlas una a una. Omit<..., "id"> quita "id" de esa lista
// porque el id lo genera el componente. En C# sería como heredar de una
// clase y ocultar una de sus propiedades.
type TextFieldProps = Omit<React.ComponentProps<"input">, "id"> & {
    label: string;
    help?: string;
    error?: string;
};

export default function TextField({ label, help, error, ...inputProps }: TextFieldProps) {
    // `...inputProps` (rest) recoge en un objeto todas las props que no
    // hemos nombrado antes, para pasárselas tal cual al <input>.

    // useId da un id único y estable (igual en servidor y cliente) para
    // unir la etiqueta, la ayuda y el error con el campo.
    const id = useId();
    const helpId = `${id}-help`;
    const errorId = `${id}-error`;

    // aria-describedby: el lector de pantalla lee la ayuda y el error
    // al entrar en el campo.
    const describedBy = [
        help ? helpId : null,
        error ? errorId : null,
    ].filter(Boolean).join(" ");

    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>

            <input
                {...inputProps}
                id={id}
                className={styles.input}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy || undefined}
            />

            {help && (
                <p id={helpId} className={styles.help}>
                    {help}
                </p>
            )}

            {error && (
                <p id={errorId} className={styles.error}>
                    ⚠ {error}
                </p>
            )}
        </div>
    );
}
