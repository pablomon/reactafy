"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Stepper.module.css";
import TrashIcon from "./TrashIcon";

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
    // tiene que pulsar + 30 veces). Carrito, ficha y tarjetas.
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

    // true: más alto y en forma de pastilla (líneas del carrito, maqueta
    // de Pablo 2026-12-08)
    large?: boolean;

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
    large = false,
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
        large ? styles.large : null,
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

// ---------- Número editable ----------

// Cuánto se espera tras la última tecla para aplicar el número: da tiempo
// a escribir "21" sin que se aplique el "2" (Pablo, 2026-12-14; Baymard
// recomienda 200–300 ms).
const APPLY_DELAY_MS = 300;

type QuantityInputProps = {
    quantity: number;
    onChange?: (newQuantity: number) => void;
    label: string;
};

// Convierte lo escrito en cantidad. null = no es una cantidad válida
// (vacío, decimales, negativo). Number("") vale 0 en JavaScript, por eso
// el vacío se comprueba aparte: si no, borrar el campo quitaría el
// producto. (number | null es como un int? en C#.)
function parseQuantity(text: string): number | null {
    if (text.trim() === "") {
        return null;
    }

    const value = Number(text);
    const isValid = Number.isInteger(value) && value >= 0;
    return isValid ? value : null;
}

// Mientras se escribe se guarda un borrador (draft) y el número se aplica
// 300 ms después de la última tecla, sin tener que salir del campo.
//
// Mientras se escribe solo se aplican cantidades de 1 en adelante: al
// borrar "12" para escribir "20" se pasa por "" y por "2", y el vacío o
// un 0 a medias no deben quitar el producto. El 0 solo se aplica al salir
// del campo o pulsar Enter, igual que el − con 1 caja.
function QuantityInput({ quantity, onChange, label }: QuantityInputProps) {
    // null = no se está escribiendo: se muestra la cantidad real.
    const [draft, setDraft] = useState<string | null>(null);

    // El temporizador pendiente. Es un ref y no un state porque cambiarlo
    // no tiene que volver a pintar nada (como un campo privado en C#).
    // ReturnType<typeof setTimeout>: "el tipo que devuelve setTimeout",
    // que es un número en el navegador y un objeto en Node.
    const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    function cancelPending() {
        if (pendingTimer.current !== null) {
            clearTimeout(pendingTimer.current);
            pendingTimer.current = null;
        }
    }

    // Si el Stepper desaparece (se quitó el producto, se cambió de página)
    // con un número pendiente, se cancela: no se aplica a ciegas.
    // La función que devuelve useEffect es la "limpieza" (como Dispose).
    useEffect(() => cancelPending, []);

    function handleTyping(text: string) {
        setDraft(text);

        // Cada tecla reinicia la cuenta: solo cuenta la última
        // (debounce; como reiniciar un Timer en cada KeyDown en C#).
        cancelPending();

        const value = parseQuantity(text);
        if (value === null || value === 0 || value === quantity || !onChange) {
            return;
        }

        pendingTimer.current = setTimeout(() => {
            pendingTimer.current = null;
            onChange(value);
        }, APPLY_DELAY_MS);
    }

    // Al salir del campo (o Enter): se aplica ya lo que haya, 0 incluido.
    // Si no es una cantidad válida (vacío, "2.5"), vuelve a la real.
    function commit() {
        cancelPending();

        if (draft === null) {
            return;
        }

        const value = parseQuantity(draft);
        setDraft(null);

        if (value !== null && value !== quantity && onChange) {
            onChange(value); // 0 quita el producto, igual que con el −
        }
    }

    return (
        <input
            className={styles.quantityInput}
            type="number"
            // inputMode: en el móvil sale el teclado de números
            inputMode="numeric"
            min={0}
            step={1}
            aria-label={label}
            // ?? devuelve el de la derecha si el de la izquierda es null,
            // como en C#.
            value={draft ?? quantity}
            onChange={(event) => handleTyping(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    // preventDefault: con 0 el Stepper se cambia por
                    // "Añadir" y el foco salta a ese botón; sin esto, el
                    // mismo Enter lo "pulsaba" y volvía a añadir 1 caja.
                    event.preventDefault();
                    event.currentTarget.blur(); // blur → commit
                }
            }}
        />
    );
}
