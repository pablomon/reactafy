import { toLocalPath } from "@/utils/security/toLocalPath";

// ---------- Seguridad: el origen guardado para "‹ Volver a…" ----------
//
// QUÉ PROTEGE: el link "‹ Volver a…" de la ficha. Se pinta con datos que
// leemos de sessionStorage: la URL del listado de donde viene el usuario
// y su nombre ("Agua natural", "los resultados de «san»").
//
// POR QUÉ DESCONFIAR DE ALGO QUE ESCRIBIMOS NOSOTROS: sessionStorage es
// del navegador, no del servidor. Lo puede cambiar una extensión, el
// propio usuario desde las herramientas de desarrollo, o un script
// ajeno si algún día hubiera un fallo de XSS en otra página de la web.
// Es como leer una cookie en ASP.NET: se valida igual que lo que llega
// de un formulario. Si no, el link podría acabar siendo
// href="javascript:…" o llevar a otra web.
//
// CÓMO:
//   - JSON.parse dentro de try: un texto roto no rompe la ficha;
//   - la URL pasa por toLocalPath (solo rutas de esta web, normalizadas);
//   - el nombre tiene que ser texto y corto. React lo escapa al pintarlo
//     (nunca es HTML), el límite solo evita textos absurdos en la ruta.
//
// Devuelve null ante cualquier cosa rara: entonces no sale el link.

export type ListingOrigin = {
    // Ruta + query del listado: "/tienda/bebidas/agua/?envase=lata"
    url: string;
    // Lo que va tras "Volver a ": "Agua natural", "los resultados de «san»"
    label: string;
};

const MAX_LABEL_LENGTH = 80;

export function toSafeListingOrigin(raw: string | null): ListingOrigin | null {
    if (!raw) return null;

    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return null;
    }

    // "typeof … object" incluye null: hay que descartarlo aparte
    if (typeof data !== "object" || data === null) return null;

    // Record<string, unknown>: un objeto cualquiera, como un
    // Dictionary<string, object> de C#, del que aún no sabemos nada
    const { url, label } = data as Record<string, unknown>;

    const safeUrl = toLocalPath(url);
    if (!safeUrl) return null;

    if (typeof label !== "string") return null;

    const safeLabel = label.trim();
    if (safeLabel === "" || safeLabel.length > MAX_LABEL_LENGTH) return null;

    return { url: safeUrl, label: safeLabel };
}
