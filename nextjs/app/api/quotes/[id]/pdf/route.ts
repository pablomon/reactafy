import { renderQuotePdf } from "@/components/quotes/QuotePdf";
import { isQuotePortal } from "@/config/mode";
import { getQuote } from "@/services/quoteService";
import { loadQuotePdfImages } from "@/services/quotePdfImages";
import { getStore } from "@/services/storeService";

// GET /api/quotes/123/pdf/ → el PDF de la cotización 123.
//
// Se genera cada vez a partir de la cotización GUARDADA (sus precios de
// ese día), no del carrito: el mismo PDF siempre sale igual.
// WordPress solo la devuelve si es del empleado de la sesión; si no,
// 404 (ver quotes.php).

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
    if (!isQuotePortal) {
        return new Response("No encontrado.", { status: 404 });
    }

    const { id: rawId } = await context.params;

    // Solo dígitos: nada de "12abc" ni "../"
    if (!/^[0-9]{1,10}$/.test(rawId)) {
        return new Response("No encontrado.", { status: 404 });
    }

    const result = await getQuote(Number(rawId));

    if (!result.ok) {
        return new Response(
            result.reason === "unauthorized" ? "Inicia sesión." : "No encontrado.",
            { status: result.reason === "unauthorized" ? 401 : 404 }
        );
    }

    const quote = result.data;

    const [images, store] = await Promise.all([loadQuotePdfImages(quote), getStore()]);

    const pdf = await renderQuotePdf({ quote, images, timeZone: store.timezone });

    // Nombre del fichero: solo el número (COT-2026-0001.pdf). El nombre
    // del cliente no va en la cabecera: puede traer caracteres que
    // romperían Content-Disposition.
    //
    // new Uint8Array(pdf): Response acepta Uint8Array; Buffer de Node lo
    // es, pero TypeScript no lo da por bueno sin la conversión.
    const filename = quote.number.replace(/[^A-Za-z0-9-]/g, "");

    return new Response(new Uint8Array(pdf), {
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}.pdf"`,
            // Datos de un cliente: que nadie lo guarde por el camino
            "Cache-Control": "private, no-store",
        },
    });
}
