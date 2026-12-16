"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { AuthContext } from "@/app/context/AuthContext";
import usePanelHistory from "@/hooks/usePanelHistory";
import type { Cart, CartLine } from "@/types/cart";
import type { Money } from "@/types/money";
import { toSafeCartMessage } from "@/utils/security/toSafeCartMessage";
import type { RepeatNoticeData } from "@/types/repeatOrder";

import {
    CartError,
    getCart,
    addItem as addCartItem,
    updateItem as updateCartItem,
    removeItem as removeCartItem,
} from "@/services/cartService";

// Lo que la tarjeta ya sabe del producto y sirve para pintar una línea
// provisional en el carrito antes de que Woo conteste.
export type CartItemPreview = {
    name: string;
    image: string;
    // Precio de 1 caja. Sin precio no se pinta línea provisional (no
    // hay nada fiable que enseñar) y se espera a Woo.
    price: Money | null;
};

// Aviso flotante del carrito (components/cart/CartNotice). Un solo aviso
// a la vez: si un añadido falla, el error sustituye al "Añadido".
//   - "added": confirmación de que algo entró en el carrito.
//   - "error": Woo rechazó un cambio (texto ya traducido y seguro).
export type CartNoticeMessage = {
    kind: "added" | "error";
    text: string;
};

type CartContextType = {
    cart: Cart | null;
    addItem: (
        id: number,
        quantity: number,
        preview?: CartItemPreview
    ) => Promise<void>;
    updateItem: (key: string, quantity: number) => Promise<void>;
    changeQuantity: (key: string, delta: number) => void;
    setQuantity: (key: string, quantity: number) => void;
    removeItem: (key: string) => Promise<void>;
    refreshCart: () => Promise<void>;
    // true mientras haya cambios sin confirmar por Woo (clics en
    // debounce o peticiones en la cola).
    isSyncing: boolean;
    // Aviso para el usuario: "Añadido al carrito" o un error de Woo.
    // null si no hay nada que avisar.
    notice: CartNoticeMessage | null;
    dismissNotice: () => void;
    // Panel del carrito
    isOpen: boolean;
    openCart: () => void;
    // Cierra el carrito (X, Escape, fondo). Si su paso del historial
    // sigue arriba, lo quita con atrás (hooks/usePanelHistory).
    closeCart: () => void;
    // Cierra para navegar por código a otra página. Devuelve true si
    // hay que navegar con router.replace (ver usePanelHistory).
    closeCartForNavigation: () => boolean;
    // Aviso de arriba del carrito tras "Repetir pedido" (especificación,
    // pantalla 25). null si no hay. Se borra al cerrar el carrito.
    repeatNotice: RepeatNoticeData | null;
    showRepeatNotice: (notice: RepeatNoticeData) => void;
    dismissRepeatNotice: () => void;
};

type CartProviderProps = {
    children: ReactNode;
};

const QUANTITY_DEBOUNCE_MS = 400;

// Las líneas provisionales aún no tienen la `key` que da Woo. Se les
// pone una inventada con este prefijo y el id del producto; nunca se
// envía a Woo (ver toWooKey).
const PROVISIONAL_KEY_PREFIX = "provisional-";

export const CartContext = createContext<CartContextType>({
    cart: null,
    addItem: async () => { },
    updateItem: async () => { },
    changeQuantity: () => { },
    setQuantity: () => { },
    removeItem: async () => { },
    refreshCart: async () => { },
    isSyncing: false,
    notice: null,
    dismissNotice: () => { },
    isOpen: false,
    openCart: () => { },
    closeCart: () => { },
    closeCartForNavigation: () => false,
    repeatNotice: null,
    showRepeatNotice: () => { },
    dismissRepeatNotice: () => { },
});

// Importe de una línea provisional: precio de 1 caja × cantidad. Es
// solo una estimación para no dejar el hueco vacío: con los tramos de
// ADP el precio real puede bajar, y la respuesta de Woo lo sustituye en
// cuanto llega (mientras tanto isSyncing marca los totales como
// pendientes). `amount` va en unidades mínimas ("4925" = 49,25), así que
// la multiplicación es entera y no tiene errores de redondeo.
function multiplyMoney(money: Money, quantity: number): Money {
    return {
        ...money,
        amount: String(Number(money.amount) * quantity),
    };
}

// Función pura (no toca estado): recibe el carrito y devuelve otro con
// el producto añadido. Fuera del componente para poder probarla sola.
function withAddedItem(
    cart: Cart,
    id: number,
    quantity: number,
    preview: CartItemPreview | undefined
): Cart {
    // La línea pagada: la del regalo de ADP (mismo id) no se toca
    const isPaidLine = (item: CartLine) => item.id === id && !item.isGift;
    const existing = cart.items.find(isPaidLine);

    // Ya está en el carrito: Woo sumará la cantidad, aquí también.
    if (existing) {
        return {
            ...cart,
            items_count: cart.items_count + quantity,
            items: cart.items.map((item) =>
                isPaidLine(item)
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            ),
        };
    }

    if (!preview || !preview.price) {
        return cart;
    }

    const lineTotal = multiplyMoney(preview.price, quantity);

    const provisionalLine: CartLine = {
        key: `${PROVISIONAL_KEY_PREFIX}${id}`,
        id,
        quantity,
        name: preview.name,
        images: preview.image
            ? [{ id: 0, src: preview.image, thumbnail: preview.image, alt: "" }]
            : [],
        variation: [],
        prices: {
            price: preview.price,
        },
        totals: {
            line_subtotal: lineTotal,
            // Estimación con el precio de la tarjeta (ya con tasas) hasta
            // que conteste Woo
            line_total: lineTotal,
            line_total_tax: { ...lineTotal, amount: "0" },
        },
        // Lo que no sabemos hasta que conteste Woo
        isGift: false,
        promo: null,
        unitNoun: null,
    };

    return {
        ...cart,
        items_count: cart.items_count + quantity,
        items: [...cart.items, provisionalLine],
    };
}

export default function CartProvider(props: CartProviderProps) {
    const [cart, setCart] = useState<Cart | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [notice, setNotice] = useState<CartNoticeMessage | null>(null);
    const [repeatNotice, setRepeatNotice] = useState<RepeatNoticeData | null>(null);

    // useCallback: la misma función en cada render. CartDrawer las usa
    // en las dependencias de sus efectos; si cambiaran en cada render,
    // esos efectos se repetirían sin parar.
    const openCart = useCallback(() => setIsOpen(true), []);
    const closeCartNow = useCallback(() => {
        setIsOpen(false);
        // El aviso de "Repetir pedido" es de ESE momento: si vuelves a
        // abrir el carrito más tarde, ya no tiene sentido
        setRepeatNotice(null);
    }, []);

    // Atrás cierra el carrito, como el resto de paneles
    const { dismiss: closeCart, closeForNavigation: closeCartForNavigation } =
        usePanelHistory({ isOpen, onClose: closeCartNow });
    const dismissNotice = useCallback(() => setNotice(null), []);
    const showRepeatNotice = useCallback((notice: RepeatNoticeData) => setRepeatNotice(notice), []);
    const dismissRepeatNotice = useCallback(() => setRepeatNotice(null), []);
    // Cambios pendientes: peticiones en la cola + clics en debounce.
    const [pending, setPending] = useState(0);

    // Último carrito conocido (incluye los cambios optimistas), sin esperar al render.
    const cartRef = useRef<Cart | null>(null);
    // Último carrito que ha devuelto Woo, se haya pintado o no. De aquí
    // salen las `key` reales de las líneas que eran provisionales.
    const serverCartRef = useRef<Cart | null>(null);
    // Cola: las peticiones a Woo van de una en una para no pisar la sesión.
    const queueRef = useRef<Promise<void>>(Promise.resolve());
    const lastRequestRef = useRef(0);
    // Clics pendientes de enviar, por línea del carrito.
    const timersRef = useRef(
        new Map<string, ReturnType<typeof setTimeout>>()
    );

    function applyCart(next: Cart) {
        cartRef.current = next;
        setCart(next);
    }

    // Encola una petición y solo aplica su respuesta si es la más reciente
    // y no hay clics pendientes (si no, borraría el cambio optimista).
    function enqueue(request: () => Promise<Cart>): Promise<void> {
        const requestId = ++lastRequestRef.current;
        setPending((n) => n + 1);

        const run = async () => {
            try {
                const next = await request();
                serverCartRef.current = next;

                if (
                    requestId === lastRequestRef.current &&
                    timersRef.current.size === 0
                ) {
                    applyCart(next);
                }
            } catch (error) {
                console.error("Cart request failed:", error);

                // Al usuario, solo el texto seguro (ver toSafeCartMessage).
                const code =
                    error instanceof CartError
                        ? error.code
                        : null;
                setNotice({ kind: "error", text: toSafeCartMessage(code) });

                // Rollback: volvemos a lo que diga Woo. Esto también quita
                // la línea provisional de un añadido rechazado.
                const fresh = await getCart().catch(() => null);
                if (fresh) {
                    serverCartRef.current = fresh;
                    applyCart(fresh);
                }

                throw error;
            } finally {
                setPending((n) => n - 1);
            }
        };

        const result = queueRef.current.then(run);
        queueRef.current = result.catch(() => { });
        return result;
    }

    // Traduce la key de una línea a la que conoce Woo. Se llama DENTRO de
    // la petición encolada, cuando ya han terminado las anteriores (entre
    // ellas el add-item de una línea provisional), y no al hacer clic.
    // null si la línea ya no existe en Woo (por ejemplo, el añadido falló).
    function toWooKey(key: string): string | null {
        if (!key.startsWith(PROVISIONAL_KEY_PREFIX)) {
            return key;
        }

        const id = Number(key.slice(PROVISIONAL_KEY_PREFIX.length));
        const line = serverCartRef.current?.items.find(
            (item) => item.id === id && !item.isGift
        );

        return line?.key ?? null;
    }

    function updateOnServer(key: string, quantity: number): Promise<Cart> {
        const wooKey = toWooKey(key);

        // Nada que cambiar en Woo: se relee el carrito para quitar la línea.
        if (wooKey === null) {
            return getCart();
        }

        return updateCartItem(wooKey, quantity);
    }

    function removeOnServer(key: string): Promise<Cart> {
        const wooKey = toWooKey(key);

        if (wooKey === null) {
            return getCart();
        }

        return removeCartItem(wooKey);
    }

    function cancelPending(key: string) {
        const timer = timersRef.current.get(key);

        if (timer) {
            clearTimeout(timer);
            timersRef.current.delete(key);
            setPending((n) => n - 1);
        }
    }

    useEffect(() => {
        refreshCart();

        const timers = timersRef.current;
        return () => timers.forEach(clearTimeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // El carrito sigue al usuario: cuando cambia quién ha iniciado sesión
    // (el login descarta el carrito de invitado y trae el guardado del
    // usuario), se vuelve a leer. La primera vez que se sabe si hay
    // sesión solo se apunta: el carrito ya se pidió al cargar.
    const { user, isLoading } = useContext(AuthContext);
    const userId = user?.id ?? null;
    const lastUserId = useRef<number | null | undefined>(undefined);

    useEffect(() => {
        if (isLoading) {
            return;
        }

        if (lastUserId.current !== undefined && lastUserId.current !== userId) {
            refreshCart();
        }

        lastUserId.current = userId;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, isLoading]);

    async function refreshCart() {
        try {
            await enqueue(getCart);
        } catch (error) {
            console.error("Failed to load cart:", error);
        }
    }

    // Optimista: el carrito cambia al momento y Woo confirma después.
    // Si Woo lo rechaza, enqueue vuelve al carrito real y deja un aviso.
    function addItem(
        id: number,
        quantity: number,
        preview?: CartItemPreview
    ) {
        const current = cartRef.current;

        if (current) {
            applyCart(withAddedItem(current, id, quantity, preview));
        }

        // Confirmación al momento, como el resto del añadido optimista.
        // Si Woo lo rechaza, enqueue la cambia por el aviso de error.
        setNotice({ kind: "added", text: "Añadido al carrito" });

        return enqueue(() => addCartItem(id, quantity));
    }

    function updateItem(key: string, quantity: number) {
        cancelPending(key);
        return enqueue(() => updateOnServer(key, quantity));
    }

    function removeItem(key: string) {
        cancelPending(key);

        const current = cartRef.current;
        if (current) {
            applyCart({
                ...current,
                items: current.items.filter((i) => i.key !== key),
            });
        }

        return enqueue(() => removeOnServer(key));
    }

    // +1 / −1 sobre la cantidad más reciente.
    function changeQuantity(key: string, delta: number) {
        const item = cartRef.current?.items.find((i) => i.key === key);
        if (!item) return;

        setQuantity(key, item.quantity + delta);
    }

    // Cantidad exacta (campo numérico o botones), optimista y con
    // debounce por línea: solo se envía a Woo el último valor.
    function setQuantity(key: string, quantity: number) {
        const current = cartRef.current;
        const item = current?.items.find((i) => i.key === key);
        if (!current || !item) return;

        if (quantity < 1) {
            removeItem(key).catch(() => { });
            return;
        }

        applyCart({
            ...current,
            items: current.items.map((i) =>
                i.key === key ? { ...i, quantity } : i
            ),
        });

        cancelPending(key);
        setPending((n) => n + 1);
        timersRef.current.set(
            key,
            setTimeout(() => {
                timersRef.current.delete(key);
                setPending((n) => n - 1);
                enqueue(() => updateOnServer(key, quantity)).catch(() => { });
            }, QUANTITY_DEBOUNCE_MS)
        );
    }

    return (
        <CartContext.Provider
            value={{
                cart,
                addItem,
                updateItem,
                changeQuantity,
                setQuantity,
                removeItem,
                refreshCart,
                isSyncing: pending > 0,
                notice,
                dismissNotice,
                isOpen,
                openCart,
                closeCart,
                closeCartForNavigation,
                repeatNotice,
                showRepeatNotice,
                dismissRepeatNotice,
            }}
        >
            {props.children}
        </CartContext.Provider>
    );
}
