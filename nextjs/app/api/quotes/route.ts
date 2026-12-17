import { isQuotePortal } from "@/config/mode";
import { createQuote, emptyStaffCart, readStaffCart } from "@/services/quoteService";
import { buildQuoteDraft } from "@/utils/quoteDraft";

// POST /api/quotes/  { customerName }  →  { id }
//
// "Generar cotización" del carrito, en el portal de cotizaciones:
//   1. Lee el carrito del empleado en Woo (precios de su rol, ADP).
//   2. Lo convierte en un borrador (utils/quoteDraft.ts).
//   3. WordPress lo guarda, le da número y comprueba el rol.
//   4. Vacía el carrito para el siguiente cliente.
//
// Del navegador solo se acepta el nombre del cliente. Las líneas y los
// precios salen del paso 1, nunca de la petición.
//
// CSRF: la cookie de sesión es sameSite "lax", así que una web ajena no
// puede hacer este POST con la sesión del empleado. Además proxy.ts ya
// exigió una sesión de cotizador antes de llegar aquí.

const NO_STORE = { "Cache-Control": "private, no-store" };

const MAX_NAME_LENGTH = 120;   // el mismo tope que quotes.php

function error(message: string, status: number) {
    return Response.json({ message }, { status, headers: NO_STORE });
}

export async function POST(request: Request) {
    // En la tienda esta ruta no existe
    if (!isQuotePortal) {
        return new Response("No encontrado.", { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const customerName =
        typeof body?.customerName === "string" ? body.customerName.trim() : "";

    // Opcional (Pablo, 2026-12-17): solo se limita la longitud
    if (customerName.length > MAX_NAME_LENGTH) {
        return error("El nombre del cliente admite 120 caracteres como máximo.", 400);
    }

    const cart = await readStaffCart();
    const draft = buildQuoteDraft(cart, customerName);

    if (!draft) {
        return error("El carrito está vacío.", 400);
    }

    const result = await createQuote(draft);

    if (!result.ok) {
        // Textos fijos: nunca se reenvía el mensaje de WordPress
        if (result.reason === "unauthorized") {
            return error("Tu sesión ha caducado. Vuelve a entrar.", 401);
        }

        return error("No se pudo generar la cotización. Vuelve a intentarlo.", 502);
    }

    await emptyStaffCart();

    return Response.json({ id: result.data.id }, { status: 201, headers: NO_STORE });
}
