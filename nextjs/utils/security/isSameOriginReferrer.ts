// ---------- Seguridad: ¿la página anterior es de Aguafy? ----------
//
// QUÉ PROTEGE: el botón "‹ Volver" de la ficha. Solo debe usar el
// historial del navegador (router.back()) si lo anterior es nuestra
// propia web; si no, va a un enlace fijo (la categoría del producto).
//
// POR QUÉ: nunca navegamos A document.referrer. Esa cabecera la decide
// la web de la que vienes: si la usáramos como destino, una web
// cualquiera podría enlazar a nuestra ficha y convertir "Volver" en una
// puerta hacia donde ella quisiera (una "redirección abierta", útil para
// phishing: el cliente confía en el botón porque está en aguafy.mx).
// Aquí solo la LEEMOS para decidir, y comparamos el origen completo
// (protocolo + dominio + puerto), no un "empieza por", que se burla con
// dominios como aguafy.mx.evil.com.
//
// Devuelve false ante cualquier cosa rara (referrer vacío o mal formado).
export function isSameOriginReferrer(referrer: string, currentOrigin: string): boolean {
    if (!referrer) return false;

    try {
        return new URL(referrer).origin === currentOrigin;
    } catch {
        return false;
    }
}
