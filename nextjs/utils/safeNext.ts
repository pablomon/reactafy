import { toLocalPath } from "@/utils/security/toLocalPath";

// Flujo de la app: adónde volver tras iniciar sesión (?next=…).
// La parte de seguridad (que la ruta no lleve a otra web) está en
// utils/security/toLocalPath.ts; aquí solo van las reglas de Aguafy.
export const DEFAULT_AFTER_LOGIN = "/zona-de-usuario/pedidos/";

export function safeNext(value: unknown): string {
    const path = toLocalPath(value);

    // No es una ruta de esta web (o no venía nada): zona de usuario
    if (path === null) {
        return DEFAULT_AFTER_LOGIN;
    }

    // Volver al login o al registro no tiene sentido (regla de UX, no
    // de seguridad)
    if (path.startsWith("/login") || path.startsWith("/registro")) {
        return DEFAULT_AFTER_LOGIN;
    }

    return path;
}
