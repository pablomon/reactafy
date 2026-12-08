// ---------- Seguridad: qué se enseña de un error ----------
//
// QUÉ PROTEGE: la fuga de información en las páginas de error. El
// mensaje de un error del servidor puede traer rutas de ficheros, SQL,
// HTML de WordPress o datos de otra petición. Enseñarlo ayuda a quien
// busca por dónde atacar y no le sirve de nada al cliente.
//
// POR QUÉ ASÍ: Next ya cambia el mensaje por uno genérico en producción
// y añade `digest`, un identificador que también escribe en el log del
// servidor. Del error SOLO enseñamos ese digest, como "código" que el
// cliente nos puede leer por teléfono para buscarlo en el log. Aun así
// lo validamos: el digest viaja del servidor al navegador y la página
// no debe fiarse de nada que no haya comprobado. Solo se acepta un
// texto corto de letras y números; cualquier otra cosa se descarta.
//
// En ASP.NET Core es la diferencia entre UseDeveloperExceptionPage
// (solo en Development) y UseExceptionHandler con un RequestId en la
// página de error.
//
// Devuelve el código listo para enseñar (como mucho 12 caracteres) o
// null si no hay digest válido.
const MAX_LENGTH = 12;
const SAFE_DIGEST = /^[0-9a-z]+$/i;

export function toSupportCode(digest: unknown): string | null {
    if (typeof digest !== "string" || !SAFE_DIGEST.test(digest)) {
        return null;
    }

    // Los digest de Next son largos (números de 10 cifras o hashes).
    // Con los primeros 12 caracteres basta para encontrarlo en el log,
    // y es corto para leerlo por teléfono.
    return digest.slice(0, MAX_LENGTH);
}
