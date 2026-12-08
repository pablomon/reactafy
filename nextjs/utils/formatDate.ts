// Fecha de WordPress (ISO 8601, en UTC) → texto en español en la zona
// horaria de la tienda: "25 de septiembre de 2026".
// timeZone sale de /store (Ajustes → Generales → Zona horaria), no se
// escribe aquí. Si WordPress tuviera un valor que el navegador no
// entiende, se usa UTC antes que romper la página.
export function formatDate(
    iso: string | null,
    timeZone: string,
    withTime = false
): string {
    if (!iso) return "";

    const options: Intl.DateTimeFormatOptions = {
        day: "numeric",
        month: "long",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    };

    try {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone }).format(new Date(iso));
    } catch {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" }).format(new Date(iso));
    }
}


// Fecha corta para tarjetas: "12 nov". Misma zona horaria que formatDate.
export function formatShortDate(iso: string | null, timeZone: string): string {
    if (!iso) return "";

    const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

    try {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone }).format(new Date(iso));
    } catch {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" }).format(new Date(iso));
    }
}

// Solo la hora: "14:32". Misma zona horaria que formatDate.
export function formatTime(iso: string | null, timeZone: string): string {
    if (!iso) return "";

    const options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

    try {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone }).format(new Date(iso));
    } catch {
        return new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" }).format(new Date(iso));
    }
}
