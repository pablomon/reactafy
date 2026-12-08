"use client";

import { useEffect, useState } from "react";

import type { CartLine } from "@/types/cart";
import type { ProductPrice } from "@/types/productPrice";
import { getProductPricesClient } from "@/services/pricingClient";

// Tramos de precio de los productos del carrito, para el aviso
// "$120 añadiendo 15 más" de cada línea.
//
// Solo se piden cuando cambia QUÉ productos hay, no cuántas cajas: los
// tramos dependen del producto y del rol del usuario, no de la cantidad.
// Así, pulsar + o − no lanza ninguna petición; el texto del aviso se
// recalcula en local con los tramos ya guardados (en C#, como cachear un
// Dictionary<int, ProductPrice> y recalcular solo la cadena).
//
// Si la petición falla, devuelve {} y las líneas salen sin aviso: el
// aviso es una ayuda, no algo de lo que dependa la compra.
export function useCartPrices(lines: CartLine[]): Record<number, ProductPrice> {
    const [prices, setPrices] = useState<Record<number, ProductPrice>>({});

    // La "huella" de la lista: ids únicos y ordenados, en un string.
    // useEffect compara sus dependencias con ===; un array nuevo en cada
    // render sería siempre distinto, un string con el mismo contenido no.
    const idsKey = [...new Set(lines.map((line) => line.id))]
        .sort((a, b) => a - b)
        .join(",");

    useEffect(() => {
        // Carrito vacío: nada que pedir. Los precios viejos se quedan
        // guardados, pero no se pintan porque no hay líneas.
        if (idsKey === "") {
            return;
        }

        // Si la lista cambia antes de que llegue la respuesta, la
        // respuesta vieja se descarta (si no, podría pisar a la nueva).
        let cancelled = false;

        getProductPricesClient(idsKey.split(",").map(Number))
            .then((result) => {
                if (!cancelled) setPrices(result);
            })
            .catch(() => {
                if (!cancelled) setPrices({});
            });

        // Esta función la llama React al cambiar idsKey o al desmontar
        return () => {
            cancelled = true;
        };
    }, [idsKey]);

    return prices;
}
