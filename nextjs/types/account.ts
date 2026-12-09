import type { Money } from "./money";
import type { Product } from "./product";

// Zona de usuario. Reflejan las respuestas de reactafy/v1:
// GET /me, GET /me/orders, GET /orders/{id} y /me/addresses.

export type AccountUser = {
    id: number;
    email: string;
    name: string;        // nombre visible ("Nombre Apellidos")
    firstName: string;
    lastName: string;
    // Empresa de facturación ("Hotel Marquis"). "" si no la tiene; puede
    // faltar si la API aún no está actualizada, por eso el "?".
    company?: string;
};

// Una fila del listado de pedidos
export type OrderSummary = {
    id: number;
    number: string;         // lo que ve el cliente: "#16398"
    date: string | null;    // ISO 8601
    status: string;         // código de Woo: "processing"
    statusLabel: string;    // nombre de Woo: "Procesando"
    total: Money;
    itemCount: number;
    // Las líneas, para el botón "Repetir" del listado. Opcional ("?")
    // mientras el plugin desplegado no las mande: sin ellas, el botón
    // no se pinta (y nada se rompe).
    items?: OrderDetailItem[];
};

export type OrdersPage = {
    orders: OrderSummary[];
    pagination: {
        page: number;
        perPage: number;
        total: number;
        totalPages: number;
    };
};

export type OrderDetailItem = {
    id: number;
    name: string;
    quantity: number;
    total: Money;
    image: string | null;

    // Para "Repetir pedido" (pantalla 25, bloque 9b). Opcionales ("?")
    // mientras el plugin desplegado no los mande: sin ellos, Repetir
    // funciona como antes, sin avisos de precio ni alternativas.

    // Precio por caja que se pagó (0 en líneas regalo)
    unitPrice?: Money;
    // false si hoy ya no se puede pedir (no se vende o sin stock)
    available?: boolean;
    // Lo que se propone en su lugar si no está disponible
    alternative?: Product | null;
};

// Una cuenta para pagar por transferencia, de los ajustes de Woo.
// Las etiquetas vienen ya traducidas por Woo ("Banco", "Número de cuenta"…).
export type BankTransferAccount = {
    name: string;   // titular; "" si no está puesto
    fields: { label: string; value: string }[];
};

export type OrderDetail = Omit<OrderSummary, "itemCount"> & {
    subtotal: Money;
    shipping: Money;
    discount: Money;
    tax: Money;
    paymentMethod: string;
    billingAddress: string[];   // líneas ya formateadas por Woo

    // Pedido recibido (pantalla 27, bloque 9b). Opcionales mientras el
    // plugin desplegado no los mande.
    email?: string;
    bankTransfer?: BankTransferAccount[] | null;   // solo si paga por transferencia
    isNewCustomer?: boolean;                       // cuenta creada en este checkout
    needsInvoice?: boolean;                        // marcó "Necesito factura"
    shippingAddress: string[];
    items: OrderDetailItem[];
};

// ---------- Direcciones (GET /me/addresses) ----------

// Un campo tal como lo define WooCommerce (el formulario se pinta
// a partir de esto: no hay campos escritos a mano en Next)
export type AddressField = {
    key: string;                    // "billing_postcode"
    label: string;                  // "Código postal"
    type: "text" | "email" | "tel" | "select" | "textarea";
    required: boolean;
    half: boolean;                  // media anchura (nombre, apellidos)
    placeholder: string;
    autocomplete: string;
    options: { value: string; label: string }[] | null;
    help?: string;                  // texto de ayuda (description del campo en Woo)
};

export type AddressType = "billing" | "shipping";

export type AddressBlock = {
    country: string;
    fields: AddressField[];
    values: Record<string, string>;
};

export type MyAddresses = {
    billing: AddressBlock;
    // null: la tienda no envía o envía siempre a la de facturación
    shipping: AddressBlock | null;
};

// ---------- Tus habituales (GET /me/usuals) ----------

// Un producto que el usuario pide a menudo y cuántas cajas suele pedir
export type UsualProduct = {
    product: Product;
    usualQuantity: number;
};
