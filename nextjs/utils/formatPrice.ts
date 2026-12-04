import type { Money } from "@/types/money";
import { moneyToNumber } from "@/utils/money";

export function formatPrice(money: Money) {

    const value = moneyToNumber(money);

    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: money.currency,
        // "$49.25" y "$85", como pide el diseño nuevo. "narrowSymbol" usa
        // el símbolo corto ($) en lugar de "MXN" o "MX$". La moneda para
        // Google va aparte, en el JSON-LD (priceCurrency: "MXN").
        currencyDisplay: "narrowSymbol",
        trailingZeroDisplay: "stripIfInteger",
    }).format(value);
}