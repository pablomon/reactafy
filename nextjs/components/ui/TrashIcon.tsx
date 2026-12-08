// Icono de papelera: el Stepper a 1 caja y el botón de quitar de cada
// línea del carrito.
//
// aria-hidden: el icono es decoración; lo que lee el lector de pantalla
// es el aria-label del botón ("Quitar … del carrito").
// currentColor: toma el color del texto del botón, como el signo −.
export default function TrashIcon({ size = 20 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3.5 5.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M8 5.5V3.75h4V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M5 5.5l.8 11h8.4l.8-11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M8.5 8.5v5M11.5 8.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}
