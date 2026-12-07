// ---------- Seguridad: límite de peticiones (rate limit) ----------
//
// QUÉ PROTEGE: que alguien use el buscador para machacar WordPress. Un
// script puede lanzar miles de búsquedas por minuto con textos distintos
// (así la caché de Next no le frena) y tumbar el hosting compartido, que
// es también donde vive el checkout.
//
// POR QUÉ AQUÍ Y NO EN WORDPRESS: WordPress solo ve la IP del servidor
// de Next, la misma para todos los clientes. Limitar ahí por IP
// bloquearía a toda la tienda a la vez. Next sí ve la IP de cada cliente.
//
// CÓMO: "ventana deslizante". Por cada IP se guardan las horas de sus
// últimas peticiones; si en el último minuto hay más de `limit`, se
// rechaza. Es lo mismo que el SlidingWindowRateLimiter de
// System.Threading.RateLimiting en .NET.
//
// LÍMITES CONOCIDOS (aceptables a esta escala):
//   - Vive en la memoria del proceso. Si Hostinger arranca varias
//     instancias, cada una cuenta por su lado; al reiniciar, se olvida.
//   - La IP sale de una cabecera (ver clientIp): solo es fiable si el
//     proxy del hosting la escribe. Hay que comprobarlo en staging.

type RateLimiterOptions = {
    // Peticiones permitidas por ventana
    limit: number;
    // Duración de la ventana en milisegundos
    windowMs: number;
    // Máximo de IPs recordadas a la vez. Sin tope, un atacante con
    // muchas IPs haría crecer el Map hasta agotar la memoria.
    maxKeys?: number;
};

export type RateLimitResult =
    | { allowed: true }
    // Segundos hasta que vuelva a poder (para la cabecera Retry-After)
    | { allowed: false; retryAfterSeconds: number };

export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }: RateLimiterOptions) {
    // Map y no {}: claves arbitrarias sin chocar con Object.prototype,
    // y recuerda el orden de inserción (lo usamos para echar la más vieja).
    // Es un Dictionary<string, List<long>> de C#.
    const hits = new Map<string, number[]>();

    // `now` se puede pasar para los tests; en la app es la hora real
    return function check(key: string, now: number = Date.now()): RateLimitResult {
        const windowStart = now - windowMs;
        const recent = (hits.get(key) ?? []).filter((time) => time > windowStart);

        if (recent.length >= limit) {
            hits.set(key, recent);
            // La más antigua de la ventana es la primera que caduca
            const retryAfterMs = recent[0] + windowMs - now;
            return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
        }

        recent.push(now);
        // delete + set la mueve al final: el orden queda de menos a más reciente
        hits.delete(key);
        hits.set(key, recent);

        if (hits.size > maxKeys) {
            // keys().next() = la primera clave = la que lleva más tiempo sin pedir
            const oldest = hits.keys().next().value;
            if (oldest !== undefined) {
                hits.delete(oldest);
            }
        }

        return { allowed: true };
    };
}

// IP del cliente para el rate limit.
//
// x-forwarded-for la va rellenando cada proxy: "cliente, proxy1, proxy2".
// El PRIMER valor lo puede escribir el propio cliente (basta con enviar
// la cabecera), así que no sirve: cambiándolo en cada petición se
// saltaría el límite. El ÚLTIMO lo añade el proxy que tenemos delante
// (el de Hostinger), que es el único en el que confiamos.
//
// Sin cabeceras (en local) todos comparten la clave "unknown".
export function clientIp(headers: Headers): string {
    const forwarded = headers.get("x-forwarded-for");

    if (forwarded) {
        const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
        const last = hops.at(-1);
        if (last) {
            return last;
        }
    }

    return headers.get("x-real-ip")?.trim() || "unknown";
}
