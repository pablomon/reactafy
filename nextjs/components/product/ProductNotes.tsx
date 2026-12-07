import styles from "./Product.module.css";

type ProductNotesProps = {
    // Etiqueta "alcohol" del producto en Woo
    isAlcohol: boolean;
};

// Aviso legal bajo el formato del producto. Server Component.
// (El aviso de pedido mínimo se quitó de la ficha: el carrito ya
// muestra cuánto falta para llegar a él.)
export default function ProductNotes({ isAlcohol }: ProductNotesProps) {
    if (!isAlcohol) {
        return null;
    }

    return (
        <p className={styles.note}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 3 2 21h20L12 3Z" strokeLinejoin="round" />
                <path d="M12 10v5M12 18h.01" strokeLinecap="round" />
            </svg>
            Venta de bebidas alcohólicas prohibida a menores de edad.
        </p>
    );
}
