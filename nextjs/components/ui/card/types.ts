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

    // Cómo se pide la foto (ver CardImageLoading). "lazy" por defecto.
    imageLoading?: CardImageLoading;
};

// Cómo se pide la foto de una tarjeta:
// - "high": ya y con prioridad alta. Solo las dos primeras tarjetas de
//   la tienda, las candidatas a LCP (ver ProductBatch). Si muchas piden
//   prioridad alta, se reparten la conexión y la LCP llega más tarde.
// - "eager": ya, con prioridad normal (el resto de lo que se ve sin
//   hacer scroll).
// - "lazy": cuando se acerca al hueco al hacer scroll.
// Union type: solo admite esos tres textos, como un enum de C#.
export type CardImageLoading = "high" | "eager" | "lazy";
