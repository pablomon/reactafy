import sharp from "sharp";

import { siteConfig } from "@/config/site";
import type { Quote } from "@/types/quote";
import type { QuotePdfImages } from "@/components/quotes/QuotePdf";
import { isWordPressAsset } from "@/utils/security/isWordPressAsset";

// Fotos del PDF de una cotización. SOLO SERVIDOR.
//
// react-pdf solo entiende JPG y PNG, y las fotos y el logo de WordPress
// son WebP. Se descargan y se convierten a PNG pequeño con sharp (la
// misma librería que usa Next para optimizar imágenes).
//
// Si una foto falla (borrada, WordPress lento…), el PDF sale igual sin
// esa foto: una cotización sin una imagen es mejor que no tener PDF.

const LINE_PHOTO_PX = 120;   // se pinta a 44 pt: ~2,7× para que no salga borrosa
const LOGO_PX = 420;
const FETCH_TIMEOUT_MS = 5000;

async function toPng(url: string, width: number): Promise<Buffer | null> {
    // SSRF: solo imágenes de nuestro WordPress (ver isWordPressAsset)
    if (!isWordPressAsset(url, siteConfig.WORDPRESS_URL)) {
        return null;
    }

    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
            // Las fotos cambian poco: que Next las guarde un día
            next: { revalidate: 86400 },
        });

        if (!response.ok) {
            return null;
        }

        const original = Buffer.from(await response.arrayBuffer());

        // fit "inside": cabe en width × width sin deformarse ni ampliarse
        return await sharp(original)
            .resize(width, width, { fit: "inside", withoutEnlargement: true })
            .png()
            .toBuffer();
    } catch (error) {
        console.error(`quotes: imagen del PDF ${url}`, error);
        return null;
    }
}

export async function loadQuotePdfImages(quote: Quote): Promise<QuotePdfImages> {
    // Todas a la vez (Promise.all), como Task.WhenAll en C#
    const [logo, ...lines] = await Promise.all([
        toPng(siteConfig.LOGO_URL, LOGO_PX),
        ...quote.lines.map((line) => toPng(line.image, LINE_PHOTO_PX)),
    ]);

    return { logo, lines };
}
