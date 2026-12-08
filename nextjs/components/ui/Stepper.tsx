"use client";

import { useState } from "react";
import styles from "./Stepper.module.css";

type StepperProps = {
    // Cajas que hay ahora en el carrito
    quantity: number;

    // El Stepper no guarda la cantidad: avisa al padre y el padre decide
    // (actualizar el carrito, volver a "+ Añadir" al llegar a 0…).
    // Es un "componente controlado": como una propiedad de solo lectura
    // más un evento ValueChanged en C#.
    onChange?: (newQuantity: number) => void;

    // Qué se cuenta, para los nombres accesibles ("Quitar una caja")
    unitName?: string;

    // Qué producto es. En una lista (el carrito) hay varios Stepper
    // seguidos y "Quitar una caja" no dice de cuál; con el nombre sí:
    // "Quitar una caja de Agua Ciel 600 ml".
    itemName?: string;

    // true: el número se puede escribir (un negocio que pide 30 cajas no
    // tiene que pulsar + 30 veces). Lo usa el carrito; las tarjetas no.
    editable?: boolean;

    // Acceso al botón + real, para que el padre le pase el foco (la
    // tarjeta lo hace al cambiar "+ Añadir" por el Stepper).
    increaseRef?: React.Ref<HTMLButtonElement>;

    // true: con línea alrededor. Solo el carrito (fondo blanco); en las
    // tarjetas el fondo azul ya hace de borde.
    bordered?: boolean;

    // true: relleno azul suave en vez de blanco. Para cuando va sobre
    // fondo blanco (líneas del carrito) y sin línea: así se distingue.
    filled?: boolean;

    fullWidth?: boolean;
};

export default function Stepper({
    quantity,
    onChange,
    unitName = "caja",
    itemName,
    editable = false,
    increaseRef,
    bordered = false,
    filled = false,
    fullWidth = false,
}: StepperProps) {
    function decrease() {
        // Al llegar a 0 el padre quita el producto (o vuelve a "+ Añadir")
        if (quantity > 0 && onChange) {
            onChange(quantity - 1);
        }
    }

    function increase() {
        if (onChange) {
            onChange(quantity + 1);
        }
    }

    // Texto que se añade a las etiquetas cuando sabemos el producto.
    // El operador ternario (condición ? a : b) es igual que en C#.
    const ofItem = itemName ? ` de ${itemName}` : "";

    // Con 1 caja, el − ya no resta: elimina el producto del carrito.
    // La etiqueta lo dice para que nadie lo borre sin saberlo.
    const decreaseLabel = quantity === 1
        ? `Quitar ${itemName ?? "el producto"} del carrito`
        : `Quitar una ${unitName}${ofItem}`;

    // Las clases se juntan en un array; filter(Boolean) quita los huecos
    // de las condiciones falsas (como un Where(x => x != null) de LINQ).
    const className = [
        styles.stepper,
        bordered ? styles.bordered : null,
        filled ? styles.filled : null,
        fullWidth ? styles.fullWidth : null,
    ].filter(Boolean).join(" ");

    return (
        <div className={className} role="group" aria-label={`Cantidad${ofItem}`}>
            <button
                type="button"
                className={styles.button}
                onClick={decrease}
                aria-label={decreaseLabel}
            >
                {/* Con 1 caja, papelera: se ve ANTES de pulsar que ese
                    toque quita el producto del carrito. En todos los
                    Stepper igual, por consistencia. */}
                {quantity === 1 ? <TrashIcon /> : "−"}
            </button>

            {editable ? (
                <QuantityInput
                    quantity={quantity}
                    onChange={onChange}
                    label={`Cantidad${ofItem}`}
                />
            ) : (
                // aria-live: el lector de pantalla lee la cantidad nueva al cambiar
                <span className={styles.quantity} aria-live="polite">
                    {quantity}
                </span>
            )}

            <button
                ref={increaseRef}
                type="button"
                className={styles.button}
                onClick={increase}
                aria-label={`Añadir una ${unitName}${ofItem}`}
            >
                +
            </button>
        </div>
    );
}

// ---------- Icono de papelera ----------

// aria-hidden: el icono es decoración; lo que lee el lector de pantalla
// es el aria-label del botón ("Quitar … del carrito").
// currentColor: toma el color del texto del botón, como el signo −.
function TrashIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 5.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M8 5.5V3.75h4V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M5 5.5l.8 11h8.4l.8-11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M8.5 8.5v5M11.5 8.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

// ---------- Número editable ----------

type QuantityInputProps = {
    quantity: number;
    onChange?: (newQuantity: number) => void;
    label: string;
};

// Mientras se escribe se guarda un borrador; la cantidad solo cambia al
// salir del campo o pulsar Enter. Si cambiara en cada tecla, al borrar
// "12" para escribir "20" pasaría por "" y "2", y con "" el producto
// se quitaría del carrito.
function QuantityInput({ quantity, onChange, label }: QuantityInputProps) {
    // null = no se está escribiendo: se muestra la cantidad real.
    // (string | null es como un string? en C#.)
    const [draft, setDraft] = useState<string | null>(null);

    function commit() {
        if (draft === null) {
            return;
        }

        const value = Number(draft);
        setDraft(null);

        const isValid = Number.isInteger(value) && value >= 0;
        if (isValid && value !== quantity && onChange) {
            onChange(value); // 0 quita el producto, igual que con el −
        }
    }

    return (
        <input
            className={styles.quantityInput}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            aria-label={label}
            // ?? devuelve el de la derecha si el de la izquierda es null,
            // como en C#.
            value={draft ?? quantity}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.currentTarget.blur(); // blur → commit
                }
            }}
        />
    );
}
