// Icono shopping-cart de Lucide (el que usa Figma): la cabecera y el
// botón "Añadir" de las tarjetas y la ficha.
//
// aria-hidden: es decoración; lo que lee el lector de pantalla es el
// texto o el aria-label del botón. currentColor: toma el color del texto.
export default function CartIcon({ size = 20 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
    );
}
