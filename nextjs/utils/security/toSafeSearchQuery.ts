// ---------- Seguridad: qué texto de búsqueda aceptamos ----------
//
// QUÉ PROTEGE: el buscador es la única caja de la tienda donde
// cualquiera escribe texto libre que acaba en el servidor. Sin límites:
//   - una consulta de miles de caracteres hace trabajar a WordPress
//     (compara cada palabra con todo el catálogo) para nada;
//   - cada variante ("Perrier", "perrier ", "PERRIER") sería una entrada
//     distinta en la caché de Next: alguien podría llenarla a propósito
//     con textos aleatorios;
//   - los caracteres invisibles (de control, de formato como U+200B) no
//     sirven para buscar y se usan para colar textos que parecen iguales
//     y no lo son.
//
// CÓMO: devuelve la consulta YA LIMPIA o null si no vale, como un
// int.TryParse de C#: quien llama no tiene que acordarse de limpiar.
// Se usa en tres sitios: el hook del panel (para no pedir), la ruta
// /api/search (la que cuenta, porque el navegador se puede saltar) y la
// página /buscar. WordPress repite la comprobación por su cuenta
// (reactafy_search_validate_query), porque su API también es pública.
//
// Qué NO hace: escapar HTML. Eso no toca aquí: React ya escapa todo lo
// que se pinta como {texto}. Escapar ahora ensuciaría la búsqueda
// ("&amp;" no aparece en ningún producto).

export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_MAX_LENGTH = 64;

// \p{Cc} = caracteres de control (tabulador, salto de línea, NUL…)
// \p{Cf} = de formato, invisibles (espacio de ancho cero, marcas de dirección…)
// La "u" final activa Unicode: sin ella \p{…} no existe.
const INVISIBLE_CHARACTERS = /[\p{Cc}\p{Cf}]/gu;

// Letras o números de cualquier idioma ("ñ", "é" cuentan)
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/gu;

export function toSafeSearchQuery(value: unknown): string | null {
    // Solo texto. ?q=a&q=b llega como array, y un número no es una búsqueda.
    if (typeof value !== "string") {
        return null;
    }

    // Se mira la longitud ANTES de limpiar, para no procesar textos
    // enormes. El doble del máximo deja margen a espacios repetidos.
    if (value.length > SEARCH_MAX_LENGTH * 2) {
        return null;
    }

    const cleaned = value
        // NFC: una "é" puede escribirse como 1 carácter o como "e" + tilde
        // (2). Normalizar hace que las dos sean el mismo texto.
        .normalize("NFC")
        .replace(INVISIBLE_CHARACTERS, " ")
        .replace(/\s+/g, " ")
        .trim()
        // WordPress no distingue mayúsculas: así "Perrier" y "perrier"
        // comparten la misma entrada de caché.
        .toLowerCase();

    if (cleaned.length > SEARCH_MAX_LENGTH) {
        return null;
    }

    // "%%" o "--" tienen 2 caracteres pero nada que buscar
    const meaningful = cleaned.match(LETTER_OR_DIGIT)?.length ?? 0;
    if (meaningful < SEARCH_MIN_LENGTH) {
        return null;
    }

    return cleaned;
}
