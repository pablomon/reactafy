import type { CartLine } from "@/types/cart";
import type { Money } from "@/types/money";
import { moneyToNumber, numberToMoney } from "@/utils/money";

// Total de una línea del carrito TAL COMO LO CALCULA WOO (con el tramo de
// ADP), no precio × cantidad: Pablo prefiere esperar a Woo antes que
// enseñar un importe que luego cambia (2026-12-08).
// line_total va sin tasas en la Store API; se suman las de la línea para
// que cuadre con el precio por unidad, que sí las lleva.
// Lo usan la línea del carrito y la barra de compra de la ficha.
export function cartLineTotal(line: CartLine): Money {
    const total =
        moneyToNumber(line.totals.line_total) +
        moneyToNumber(line.totals.line_total_tax);
    return numberToMoney(total, line.totals.line_total);
}
