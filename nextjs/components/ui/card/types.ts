// Datos que pinta una tarjeta de producto (mini o lista).
//
// Son componentes "de presentación": no piden nada a la API ni formatean
// dinero. Reciben los textos ya preparados ("$389", "$16.21 por botella")
// y quien los use (Home, Tienda…) se encarga de calcularlos. Así la misma
// tarjeta sirve para la página de muestra con datos inventados y para las
// pantallas reales.

export type CardBadge = {
    label: string;
    variant: "filled" | "outline";
};

export type ProductCardData = {
    name: string;
    format: string;              // "24 botellas de 355 ml"
    href?: string;               // ficha del producto
    imageUrl?: string;           // sin foto se muestra el hueco con el icono caja

    badges?: CardBadge[];        // máximo 2: se ignoran las demás
    kicker?: string;             // línea pequeña encima del nombre (solo tarjeta lista)

    // Bloque de precio
    price: string;               // el que se paga con la cantidad actual
    showFrom?: boolean;          // "desde" delante del precio
    previousPrice?: string;      // precio anterior, tachado
    unitPrice?: string;          // "$16.21 por botella"

    reserveNotice?: boolean;     // solo mientras se carga el precio
    notice?: string;             // aviso resaltado: "$120 añadiendo 15 más"
    note?: string;               // nota secundaria sin resaltar

    soldOut?: boolean;           // agotado: badge "Agotado" y sin botón
};

export type ProductCardProps = ProductCardData & {
    // Cajas en el carrito. 0 → botón "+ Añadir"; más de 0 → stepper.
    quantity: number;
    onQuantityChange?: (newQuantity: number) => void;
    addLabel?: string;           // "+ Añadir" o, en "Tus habituales", "+ Añadir 10"
    addQuantity?: number;        // cuántas añade el botón (1 por defecto)

    // Imagen que se ve sin hacer scroll (primeras tarjetas de la tienda):
    // se pide ya y con prioridad alta, porque es la LCP.
    eagerImage?: boolean;
};
