// ---------- Seguridad: límite de intentos en las páginas de acceso ----------
//
// QUÉ PROTEGE:
//   - Login: que un script pruebe miles de contraseñas contra una cuenta
//     (fuerza bruta) o una contraseña común contra muchas cuentas
//     ("password spraying"). WordPress no frena nada de eso por sí solo.
//   - Registro: que alguien cree cuentas falsas en masa.
//   - Acceso con Google: cada vuelta llama a Google y a WordPress (y
//     puede crear una cuenta).
//   - Recuperar contraseña: cada intento manda un correo. Sin límite,
//     se podría usar la web para llenar de correos el buzón de un
//     cliente (y que nuestro dominio acabe marcado como spam).
//
// POR QUÉ POR IP Y NO POR CUENTA: limitar por correo parece más
// directo, pero deja a cualquiera bloquear la cuenta de un cliente con
// solo fallar 10 veces a propósito con su correo (denegación de
// servicio contra esa persona). Por IP, el atacante solo se bloquea a
// sí mismo. Un ataque desde miles de IPs no se para así; para eso
// haría falta un CAPTCHA o un servicio externo, que a esta escala no
// compensa.
//
// POR QUÉ EN NEXT Y NO EN WORDPRESS: WordPress solo ve la IP del
// servidor de Next, la misma para todos (ver utils/security/rateLimit.ts).
//
// Los límites son generosos: una persona que se equivoca de contraseña
// varias veces seguidas no llega nunca a verlos.
//
// En C# sería registrar en ASP.NET Core tres políticas de
// AddRateLimiter (una por acción) y ponerlas con [EnableRateLimiting]
// en cada acción del controlador.

import { createRateLimiter } from "@/utils/security/rateLimit";

const MINUTE = 60_000;

// Record<AuthAttemptKind, …> obliga a que haya un limitador por cada
// tipo: si mañana se añade un tipo nuevo y se olvida aquí, no compila.
// Es como un Dictionary<enum, …> que el compilador comprueba completo.
export type AuthAttemptKind = "login" | "register" | "forgot" | "google";

// Se crean UNA vez, al cargar el módulo, para que los contadores
// sobrevivan entre peticiones (como un singleton en ASP.NET).
const limiters: Record<AuthAttemptKind, ReturnType<typeof createRateLimiter>> = {
    // 10 por minuto: de sobra para alguien que no recuerda su contraseña
    login: createRateLimiter({ limit: 10, windowMs: MINUTE }),
    // 5 cada 10 minutos: nadie crea más de una cuenta de verdad
    register: createRateLimiter({ limit: 5, windowMs: 10 * MINUTE }),
    // 5 cada 10 minutos: cada uno manda un correo
    forgot: createRateLimiter({ limit: 5, windowMs: 10 * MINUTE }),
    // 10 por minuto, como el login: un cliente que vuelve a probar no llega
    google: createRateLimiter({ limit: 10, windowMs: MINUTE }),
};

// null = puede seguir. Si no, el mensaje que se enseña en el formulario.
// `now` solo para los tests.
export function checkAuthAttempt(kind: AuthAttemptKind, ip: string, now?: number): string | null {
    const result = limiters[kind](ip, now);

    if (result.allowed) {
        return null;
    }

    return tooManyAttemptsMessage(result.retryAfterSeconds);
}

export function tooManyAttemptsMessage(seconds: number): string {
    if (seconds < 60) {
        return `Demasiados intentos seguidos. Espera ${seconds} ${seconds === 1 ? "segundo" : "segundos"} y vuelve a probar.`;
    }

    const minutes = Math.ceil(seconds / 60);
    return `Demasiados intentos seguidos. Espera ${minutes} ${minutes === 1 ? "minuto" : "minutos"} y vuelve a probar.`;
}
