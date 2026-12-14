import type { CardBadge, ProductCardData } from "@/components/ui/card/types";
import type { Money } from "@/types/money";
import type { Product } from "@/types/product";
import type { PriceTier, ProductPrice } from "@/types/productPrice";
import { formatPrice } from "@/utils/formatPrice";
import { moneyToNumber, numberToMoney } from "@/utils/money";
import { productPath } from "@/utils/productPath";
import { productFormat, productQuantity, productUnitNoun } from "@/utils/productFormat";

// Convierte un producto de la API (y su precio) en los textos que pinta
// una tarjeta (MiniCard o ListCard).
//
// Es una función PURA: mismo producto, precio y cantidad → mismo
// resultado, sin pedir nada a nadie. Por eso se puede testear sin
// navegador ni WordPress (tests/integration/product-card-data.test.ts),
// como un método estático sin dependencias en C#.
//
// Depende de la cantidad que ya hay en el carrito porque la
// especificación manda: "el precio que se muestra en grande es siempre
// el que se paga con la cantidad actual".

// Tramo que se aplica al comprar `quantity` cajas. null si no hay tramos.
export function tierForQuantity(tiers: PriceTier[], quantity: number): PriceTier | null {
    const found = tiers.find(
        (tier) => quantity >= tier.from && (tier.to === null || quantity <= tier.to)
    );

    // `?? null`: si find no encuentra nada devuelve undefined; lo pasamos
    // a null para tener un solo "no hay". Es el ?? de C#.
    return found ?? null;
}

// El siguiente tramo más barato a partir de `quantity`. null si ya estás
// en el último (o no hay tramos).
export function nextTier(tiers: PriceTier[], quantity: number): PriceTier | null {
    const found = tiers.find((tier) => tier.from > quantity);
    return found ?? null;
}

// Aviso del siguiente tramo: "$120 añadiendo 15 más". null si no hay un
// tramo más barato por delante. Lo usan las tarjetas y las líneas del
// carrito, así el texto es el mismo en toda la web.
// 0 cajas cuenta como 1 para buscar el tramo (es lo que tendrías al
// tocar "+ Añadir"), pero lo que falta se cuenta desde lo que ya hay.
export function nextTierNotice(tiers: PriceTier[], quantityInCart: number): string | null {
    const next = nextTier(tiers, Math.max(quantityInCart, 1));

    if (!next) {
        return null;
    }

    return `${formatPrice(next.price)} añadiendo ${next.from - quantityInCart} más`;
}

// Precio de una unidad de la caja: $389 / 24 botellas = $16.21
// (también lo usa la barra de compra de la ficha)
export function unitPrice(boxPrice: Money, units: number): Money {
    return numberToMoney(moneyToNumber(boxPrice) / units, boxPrice);
}

// Badges que salen de los datos del producto (la especificación prohíbe
// mantenerlos a mano). Los de promoción ("3×2") llegarán cuando la API
// exponga las reglas de Advanced Dynamic Pricing.
function productBadges(product: Product): CardBadge[] {
    const badges: CardBadge[] = [];

    if (product.editorial.isNew) {
        badges.push({ label: "Nuevo", variant: "outline" });
    }

    return badges;
}

export function toCardData(
    product: Product,
    price: ProductPrice | undefined,
    quantityInCart: number
): ProductCardData {
    const base: ProductCardData = {
        name: product.title,
        format: productFormat(product),
        href: productPath(product),
        // "|| undefined": la API manda "" cuando no hay foto, y la tarjeta
        // espera undefined para pintar el hueco con el icono caja
        imageUrl: product.image || undefined,
        badges: productBadges(product),
        // La API manda "out_of_stock" (ver reactafy_get_stock en el plugin).
        // Antes ponía "outofstock" (el valor interno de Woo) y el badge
        // "Agotado" no salía nunca.
        soldOut: product.stock.status === "out_of_stock",
        price: "",
    };

    // Sin indicador (caché anterior) conservamos la reserva durante la carga.
    // Una vez resuelto el precio manda el aviso calculado para este carrito.
    if (!price) {
        base.reserveNotice = product.hasVolumeDiscount !== false;
        return base;
    }

    // `?? []`: una respuesta antigua de la caché puede no traer tiers
    const tiers = price.tiers ?? [];
    const units = productQuantity(product);
    const noun = productUnitNoun(product);

    // Para calcular el precio, 0 cajas cuenta como 1: es lo que pagarías
    // al tocar "+ Añadir"
    const quantity = Math.max(quantityInCart, 1);
    // "?.": si tierForQuantity devuelve null, no lee .price y da undefined
    // (igual que el ?. de C#); entonces "??" usa el precio de 1 caja.
    const currentPrice = tierForQuantity(tiers, quantity)?.price ?? price.price;

    const data: ProductCardData = { ...base };
    // ↑ "Spread": copia todas las propiedades de base en un objeto nuevo.
    // En C# sería como un record con "base with { }".

    if (quantityInCart === 0 && price.fromPrice) {
        // Aún no está en el carrito: "desde" + el precio del último tramo,
        // y debajo lo que sale cada botella A ESE precio: "($13.70 por
        // botella)". Pablo (2026-12-09) quitó la línea "1 caja $389": el
        // precio por unidad acompaña al número grande, no a otro precio.
        data.showFrom = true;
        data.price = formatPrice(price.fromPrice);

        if (units) {
            data.unitPrice = `(${formatPrice(unitPrice(price.fromPrice, units))} por ${noun})`;
        }
    } else {
        data.price = formatPrice(currentPrice);

        if (units) {
            data.unitPrice = `(${formatPrice(unitPrice(currentPrice, units))} por ${noun})`;
        }
    }

    // Aviso del siguiente tramo: "$120 añadiendo 15 más"
    const notice = nextTierNotice(tiers, quantityInCart);

    if (notice) {
        data.notice = notice;
    }

    return data;
}
