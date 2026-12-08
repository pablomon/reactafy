import styles from "./TotalsList.module.css";

// Lista de importes de un resumen: filas con fondo azul suave y el
// Total aparte, sin fondo y en bold (estilo del carrito, Pablo
// 2026-12-08). La usan el resumen del carrito y el detalle de pedido:
// como un UserControl de C#, cambiarla aquí la cambia en los dos.
//
// Se compone con dos piezas en lugar de pasar un array de filas:
//   <TotalsList>
//       <TotalsRow label="Subtotal">$1,200</TotalsRow>
//       <TotalsRow label="Total" final>$1,392</TotalsRow>
//   </TotalsList>
// Así cada sitio decide qué pinta en el importe (un texto, un chip, un
// importe "pendiente" del carrito…) sin que este componente lo sepa.

type TotalsListProps = {
    children: React.ReactNode;
    // true mientras los importes se recalculan (carrito): el lector de
    // pantalla espera al importe nuevo en vez de leer el viejo
    busy?: boolean;
};

export function TotalsList({ children, busy = false }: TotalsListProps) {
    return (
        <dl className={styles.totals} aria-busy={busy}>
            {children}
        </dl>
    );
}

type TotalsRowProps = {
    label: string;
    children: React.ReactNode;
    // La fila del Total: separada del resto, sin fondo y en bold
    final?: boolean;
    // Clase extra para el importe (p. ej. el brillo del carrito mientras
    // recalcula, o la nota del envío en varias líneas)
    valueClassName?: string;
    // Se copia como data-pending en el importe (lo usa el CSS del carrito)
    pending?: boolean;
};

export function TotalsRow({ label, children, final = false, valueClassName, pending }: TotalsRowProps) {
    const rowClassName = final ? `${styles.row} ${styles.final}` : styles.row;

    return (
        <div className={rowClassName}>
            <dt>{label}</dt>
            <dd className={valueClassName} data-pending={pending}>
                {children}
            </dd>
        </div>
    );
}
