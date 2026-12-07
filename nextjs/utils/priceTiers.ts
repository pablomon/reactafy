import type { Money } from "@/types/money";
import type { PriceTier } from "@/types/productPrice";
import { moneyToNumber } from "@/utils/money";

// % que se ahorra pagando `price` en lugar de `base`: 1000 → 800 = 20
export function savingPercent(base: Money, price: Money): number {
    const baseValue = moneyToNumber(base);
    if (baseValue <= 0) return 0;

    return Math.round((1 - moneyToNumber(price) / baseValue) * 100);
}

// Como en el diseño: "1–14", "40+", "6" (tramo de una sola cantidad)
export function tierLabel(tier: PriceTier): string {
    if (tier.to === null) return `${tier.from}+`;
    if (tier.to === tier.from) return String(tier.from);

    return `${tier.from}–${tier.to}`;
}
