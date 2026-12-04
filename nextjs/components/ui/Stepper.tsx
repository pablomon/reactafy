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

    fullWidth?: boolean;
};

export default function Stepper({
    quantity,
    onChange,
    unitName = "caja",
    fullWidth = false,
}: StepperProps) {
    function decrease() {
        // Al llegar a 0 el padre cambia el Stepper por "+ Añadir"
        if (quantity > 0 && onChange) {
            onChange(quantity - 1);
        }
    }

    function increase() {
        if (onChange) {
            onChange(quantity + 1);
        }
    }

    const className = fullWidth
        ? `${styles.stepper} ${styles.fullWidth}`
        : styles.stepper;

    return (
        <div className={className} role="group" aria-label="Cantidad">
            <button
                type="button"
                className={styles.button}
                onClick={decrease}
                aria-label={`Quitar una ${unitName}`}
            >
                −
            </button>

            {/* aria-live: el lector de pantalla lee la cantidad nueva al cambiar */}
            <span className={styles.quantity} aria-live="polite">
                {quantity}
            </span>

            <button
                type="button"
                className={styles.button}
                onClick={increase}
                aria-label={`Añadir una ${unitName}`}
            >
                +
            </button>
        </div>
    );
}
