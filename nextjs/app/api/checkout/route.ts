import { cookies } from "next/headers";

import { isQuotePortal } from "@/config/mode";
import { siteConfig } from "@/config/site";
import { AUTH_COOKIE, CART_COOKIE } from "@/utils/security/cookieNames";
const WORDPRESS_URL = siteConfig.WORDPRESS_URL;

export async function POST() {

    // Portal de cotizaciones: no se paga. proxy.ts ya da 404 a esta ruta;
    // se repite aquí por si un día cambia el proxy (defensa en
    // profundidad: el pago es lo último que debe quedar abierto por error).
    if (isQuotePortal) {
        return new Response("No encontrado.", { status: 404 });
    }

    const cookieStore =
        await cookies();

    const authToken =
        cookieStore.get(AUTH_COOKIE)?.value;

    const cartToken =
        cookieStore.get(CART_COOKIE)?.value;

    // Usuario autenticado
    if (authToken) {

        const response =
            await fetch(
                `${WORDPRESS_URL}/wp-json/reactafy/v1/checkout-handoff`,
                {
                    method: "POST",
                    headers: {
                        Authorization:
                            `Bearer ${authToken}`,
                    },
                }
            );

        const data =
            await response.json();

        if (!response.ok) {
            return Response.json(
                data,
                {
                    status:
                        response.status,
                }
            );
        }

        return Response.json({
            code: data.code,
        });
    }

    // Usuario invitado
    if (cartToken) {

        const checkoutUrl =
            `${WORDPRESS_URL}/finalizar-compra/?session=${encodeURIComponent(cartToken)}`;

        return Response.json({
            checkoutUrl,
        });
    }

    // No hay usuario ni carrito
    return Response.json(
        {
            message:
                "No checkout session available",
        },
        {
            status: 400,
        }
    );
}