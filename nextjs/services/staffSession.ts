import { siteConfig } from "@/config/site";

// ¿El token de la cookie es de un cotizador? Lo pregunta proxy.ts en el
// portal de cotizaciones antes de dejar pasar cualquier petición.
//
// Quien decide es WordPress (GET reactafy/v1/staff/me, ver staff.php en
// aguafy-core): token válido + rol cotizador + sin permisos de edición.
// Next no lee el rol del token: el JWT solo lleva el id del usuario, y
// un rol quitado en wp-admin tiene que notarse sin esperar a que el
// token caduque.
//
// CACHÉ DE 60 SEGUNDOS EN MEMORIA: cada página hace varias peticiones
// (la página, el carrito, la búsqueda…) y no merece la pena preguntar a
// WordPress en cada una. Se guarda el resultado por token durante un
// minuto, así que quitar el rol tarda como mucho un minuto en surtir
// efecto. En C# sería un IMemoryCache con AbsoluteExpiration.
//
// Se guarda solo el SÍ/NO y la hora, en la memoria del proceso de Node
// de este servidor: no sale a ningún sitio ni se comparte entre usuarios
// (la clave es el token de cada uno).

const CACHE_SECONDS = 60;

// Tope de entradas: si alguien mandara miles de tokens inventados, la
// memoria no crece sin límite. Al llegar, se vacía entera (lo sencillo:
// como mucho, unos cuantos empleados vuelven a preguntar a WordPress).
const MAX_ENTRIES = 500;

type Verdict = { isQuoter: boolean; checkedAt: number };

const verdicts = new Map<string, Verdict>();

async function askWordPress(token: string): Promise<boolean> {
    const secret = siteConfig.WORDPRESS_SECRET;

    if (!secret) {
        // Falla cerrado: sin secreto no hay portal (WordPress respondería
        // 403 de todas formas).
        console.error("staff/me: falta WP_SECRET");
        return false;
    }

    try {
        const response = await fetch(
            `${siteConfig.WORDPRESS_URL}/wp-json/reactafy/v1/staff/me`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "X-Reactafy-Secret": secret,
                },
                cache: "no-store",
            }
        );

        return response.ok;
    } catch (error) {
        // WordPress no responde: falla cerrado (y no se guarda en caché,
        // para que se recupere en cuanto vuelva).
        console.error("staff/me: WordPress no responde", error);
        throw error;
    }
}

export async function isQuoterToken(token: string, now: number = Date.now()): Promise<boolean> {
    const cached = verdicts.get(token);

    if (cached && now - cached.checkedAt < CACHE_SECONDS * 1000) {
        return cached.isQuoter;
    }

    let isQuoter: boolean;

    try {
        isQuoter = await askWordPress(token);
    } catch {
        return false;
    }

    if (verdicts.size >= MAX_ENTRIES) {
        verdicts.clear();
    }

    verdicts.set(token, { isQuoter, checkedAt: now });

    return isQuoter;
}
