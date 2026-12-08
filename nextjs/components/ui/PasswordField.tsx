"use client";

import { useEffect, useId, useRef, useState } from "react";

import field from "./TextField.module.css";
import styles from "./PasswordField.module.css";

// Las mismas props que TextField, salvo `type` (siempre contraseña,
// o texto mientras se muestra) e `id` (lo genera el componente).
type PasswordFieldProps = Omit<React.ComponentProps<"input">, "id" | "type"> & {
    label: string;
    help?: string;
    error?: string;
};

// Campo de contraseña con botón "Mostrar".
//
// POR QUÉ: en el móvil es fácil teclear mal una contraseña sin verla, y
// la guía de contraseñas del NIST (SP 800-63B) recomienda dejar verla.
// No está en Figma; se añadió en el plan del bloque 7.
//
// Es Client Component porque guarda en estado si se ve o no (useState).
// En C# sería un UserControl con una propiedad privada que, al cambiar,
// vuelve a pintar el control.
export default function PasswordField({ label, help, error, ...inputProps }: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const id = useId();
    const helpId = `${id}-help`;
    const errorId = `${id}-error`;

    const describedBy = [
        help ? helpId : null,
        error ? errorId : null,
    ].filter(Boolean).join(" ");

    // Al enviar el formulario se vuelve a ocultar. Así la contraseña no
    // se queda a la vista en la pantalla siguiente ni en el error, y el
    // navegador la trata como contraseña al guardarla.
    // useEffect con [] se ejecuta una vez al montar (como OnLoad) y la
    // función que devuelve, al desmontar (como Dispose).
    useEffect(() => {
        const form = inputRef.current?.form;

        if (!form) {
            return;
        }

        const hide = () => setVisible(false);
        form.addEventListener("submit", hide);

        return () => form.removeEventListener("submit", hide);
    }, []);

    return (
        <div className={field.field}>
            <label htmlFor={id} className={field.label}>
                {label}
            </label>

            <div className={styles.control}>
                <input
                    {...inputProps}
                    ref={inputRef}
                    id={id}
                    type={visible ? "text" : "password"}
                    className={`${field.input} ${styles.input}`}
                    // Sin autocorrección ni mayúscula inicial mientras se ve
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy || undefined}
                />

                {/* type="button": si no, al pulsarlo enviaría el formulario.
                    aria-pressed: el lector de pantalla anuncia "Mostrar,
                    botón conmutador, activado/desactivado". */}
                <button
                    type="button"
                    className={styles.toggle}
                    aria-controls={id}
                    aria-pressed={visible}
                    onClick={() => setVisible((current) => !current)}
                >
                    {visible ? "Ocultar" : "Mostrar"}
                </button>
            </div>

            {help && (
                <p id={helpId} className={field.help}>
                    {help}
                </p>
            )}

            {error && (
                <p id={errorId} className={field.error}>
                    ⚠ {error}
                </p>
            )}
        </div>
    );
}
