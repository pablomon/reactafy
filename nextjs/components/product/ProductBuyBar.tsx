"use client";

import { Suspense, use, useContext } from "react";

import { CartContext } from "@/app/context/CartContext";

import Button from "@/components/ui/Button";
import { CardPurchase } from "@/components/ui/card/CardParts";
import { useSafePrices } from "@/components/PricedCartCard";
import { useCartLine } from "@/hooks/useCartLine";
import type { ProductPrice } from "@/types/productPrice";
import { cartLineTotal } from "@/utils/cartLineTotal";
import { formatPrice } from "@/utils/formatPrice";
import ProductPriceInfo from "./ProductPriceInfo";
import styles from "./ProductBuyBar.module.css";

type Prices = Record<number, ProductPrice>;

type ProductBuyBarProps = {
    productId: number;
    title: string;
    image: string;
    // Unidades de la caja (24) y cómo se llama una ("botella"), para
    // "$5.46 por botella". units null = el producto no tiene cantidad.
    units: number | null;
    unitNoun: string;
    outOfStock: boolean;
    pricesPromise: Promise<Prices>;
};

// Barra fija abajo de la ficha (especificación, pantalla 4, punto 10):
// a la izquierda el precio por caja y por unidad (ProductPrice), a la
// derecha "Añadir" o el Stepper. Es el ÚNICO sitio de la ficha para añadir.
//
// Isla de cliente dentro de una página de servidor: lee la promesa de
// precios que crea page.tsx (la misma que la tabla y los carruseles) y
// la cantidad del CartContext.
export default function ProductBuyBar(props: ProductBuyBarProps) {
    const safePrices = useSafePrices(props.pricesPromise);

    return (
        // <aside> con nombre: el lector de pantalla puede saltar a
        // "Comprar" desde su lista de regiones.
        // data-bottom-bar: avisa a globals.css para dejar hueco abajo.
        <aside className={styles.bar} aria-label="Comprar" data-bottom-bar="">
            <InCartSummary productId={props.productId} />

            <div className={styles.inner}>
                {/* En escritorio se esconde: el precio va bajo el título
                    (ver ProductPriceInfo y la ficha) */}
                <ProductPriceInfo
                    variant="bar"
                    className={styles.price}
                    productId={props.productId}
                    units={props.units}
                    unitNoun={props.unitNoun}
                    pricesPromise={props.pricesPromise}
                />

                <div className={styles.purchase}>
                    {props.outOfStock ? (
                        // Sin "Avisarme cuando vuelva" (decidido): solo se dice
                        <Button disabled fullWidth>
                            Agotado
                        </Button>
                    ) : (
                        // Mientras llegan los precios ya se puede añadir; el
                        // precio solo hace falta para la línea provisional.
                        <Suspense fallback={<BuyControl {...props} />}>
                            <BuyControlWithPrice {...props} pricesPromise={safePrices} />
                        </Suspense>
                    )}
                </div>
            </div>
        </aside>
    );
}

// ---------- "En tu carrito: 2 cajas · $262" ----------

// Segundo estado de la barra (Pablo, 2026-12-14): antes de añadir, el
// botón "Añadir al carrito"; después, esta línea y el Stepper. Así se ve
// que el producto ya está en el carrito y cuánto suma, sin abrirlo.
//
// El importe es el de Woo (con el tramo de ADP), igual que la línea del
// carrito: mientras Woo recalcula se queda el anterior con el brillo de
// "pendiente" en vez de enseñar una cuenta propia que luego cambie.
function InCartSummary({ productId }: { productId: number }) {
    const { cart, isSyncing } = useContext(CartContext);

    // La línea pagada, no la del regalo de una promo (ver useCartLine)
    const line = cart?.items.find((item) => item.id === productId && !item.isGift);

    return (
        // aria-live en un contenedor que SIEMPRE existe: si el contenedor
        // apareciera a la vez que el texto, el lector de pantalla no lo
        // leería (solo anuncia cambios dentro de una región ya pintada).
        <p className={styles.inCart} aria-live="polite" aria-atomic="true">
            {line && (
                <>
                    En tu carrito: {line.quantity} {line.quantity === 1 ? "caja" : "cajas"}
                    {" · "}
                    <span className={styles.inCartAmount} data-pending={isSyncing}>
                        {formatPrice(cartLineTotal(line))}
                    </span>
                </>
            )}
        </p>
    );
}

// ---------- "+ Añadir" / Stepper ----------

type BuyControlProps = {
    productId: number;
    title: string;
    image: string;
    price?: ProductPrice;
};

function BuyControlWithPrice(props: ProductBuyBarProps) {
    const price = use(props.pricesPromise)[props.productId];

    return (
        <BuyControl
            productId={props.productId}
            title={props.title}
            image={props.image}
            price={price}
        />
    );
}

function BuyControl({ productId, title, image, price }: BuyControlProps) {
    // El mismo hook que las tarjetas: busca la línea en el carrito y
    // sabe añadir (optimista) o cambiar la cantidad.
    const { quantity, changeQuantity } = useCartLine({ id: productId, title, image }, price);

    return (
        <CardPurchase
            quantity={quantity}
            onQuantityChange={changeQuantity}
            // Texto completo: en la ficha hay sitio y no hay duda de qué
            // hace (Pablo, 2026-12-14). Las tarjetas dicen solo "Añadir".
            addLabel="Añadir al carrito"
            addQuantity={1}
            soldOut={false}
            name={title}
            size="large"
            // El número se puede escribir: en B2B se piden muchas cajas
            editable
            // Relleno azul suave y sin línea, como en el carrito: la barra
            // también es blanca (antes llevaba línea; Pablo, 2026-12-08)
            filled
        />
    );
}
