// ¿Qué web es este despliegue? Un mismo código, dos webs:
//
//   - "shop"   → la tienda (aguafy.com). Valor por defecto.
//   - "quotes" → el portal de cotizaciones de los empleados
//                (cotizaciones.aguafy.com): mismo catálogo y carrito, pero
//                sin pago; el carrito termina en "Generar cotización".
//
// En C# sería el mismo proyecto publicado dos veces con dos
// appsettings.{Entorno}.json. Aquí la variable se fija en el panel de
// Hostinger de cada app y Next la incrusta al compilar.
//
// POR QUÉ UNA VARIABLE Y NO EL DOMINIO DE LA PETICIÓN: la cabecera Host la
// escribe el navegador. Si el modo dependiera de ella, un fallo de
// configuración podría enseñar el portal (precios internos) a un cliente
// de la tienda. La variable la decide quien despliega y ningún visitante
// puede cambiarla.
//
// Lleva NEXT_PUBLIC_ porque el carrito (que vive en el navegador) tiene
// que saber qué botón poner. No es un secreto: solo dice qué web es.
//
// Sin variable → "shop": así las apps que ya existen (aguafy.mx) siguen
// igual sin tocar su panel. Un valor desconocido (una errata como
// "quote") para la compilación: mejor un error en el despliegue que una
// web a medias.

export type StorefrontMode = "shop" | "quotes";

export function parseStorefrontMode(value: string | undefined): StorefrontMode {
    if (value === undefined || value === "" || value === "shop") {
        return "shop";
    }

    if (value === "quotes") {
        return "quotes";
    }

    throw new Error(
        `NEXT_PUBLIC_STOREFRONT_MODE no válida: "${value}" (usa "shop" o "quotes")`
    );
}

// process.env.NEXT_PUBLIC_… escrito así, entero: Next solo sustituye el
// valor en el código del navegador si encuentra el nombre literal.
export const STOREFRONT_MODE: StorefrontMode =
    parseStorefrontMode(process.env.NEXT_PUBLIC_STOREFRONT_MODE);

export const isQuotePortal: boolean = STOREFRONT_MODE === "quotes";
