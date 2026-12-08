import { createHash, timingSafeEqual } from "node:crypto";

// ---------- Seguridad: comparar secretos en tiempo constante ----------
//
// SOLO SERVIDOR: usa node:crypto (en el navegador no existe).
//
// QUÉ PROTEGE: el "timing attack". Un `given === expected` normal se
// para en el primer carácter distinto, así que tarda un poco más
// cuanto más se parece lo enviado al secreto. Midiendo muchas
// respuestas, un atacante puede ir adivinando el secreto carácter a
// carácter. timingSafeEqual recorre siempre todos los bytes y tarda lo
// mismo acierte o falle. En C# es CryptographicOperations.FixedTimeEquals.
//
// POR QUÉ SHA-256 ANTES: timingSafeEqual exige dos buffers de la misma
// longitud (si no, lanza una excepción, y ese "falla antes" ya
// revelaría la longitud del secreto). El hash de cualquier texto mide
// siempre 32 bytes, así que los dos lados tienen siempre la misma
// longitud y no se filtra nada.
//
// Se usa para la contraseña de Basic Auth (proxy.ts) y el secreto que
// envía WordPress a /api/revalidate/.
export function constantTimeEquals(given: string, expected: string): boolean {
    const givenHash = createHash("sha256").update(given).digest();
    const expectedHash = createHash("sha256").update(expected).digest();

    return timingSafeEqual(givenHash, expectedHash);
}
