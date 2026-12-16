// ---------- Seguridad: ¿esta URL es una imagen de nuestro WordPress? ----------
//
// QUÉ PROTEGE: el PDF de la cotización lleva fotos, y las descarga
// NUESTRO SERVIDOR. Si descargara cualquier URL que viniera en los
// datos, alguien que lograra meter una URL (por ejemplo
// http://169.254.169.254/… o http://localhost:3000/…) haría que el
// servidor pidiera cosas de la red interna en su nombre. Eso se llama
// SSRF (Server-Side Request Forgery).
//
// POR QUÉ ASÍ: solo se aceptan URLs https del MISMO origen que
// NEXT_PUBLIC_WP_URL (protocolo + dominio + puerto, comparados enteros)
// y dentro de /wp-content/uploads/, que es donde Woo guarda las fotos.
// Es la misma regla que ya aplica next.config.ts a next/image.
// Un "empieza por" no valdría: https://shop.aguafy.mx.evil.com también
// empieza por https://shop.aguafy.mx.
//
// Devuelve false ante cualquier cosa rara.
export function isWordPressAsset(url: string, wordpressUrl: string | undefined): boolean {
    if (!url || !wordpressUrl) {
        return false;
    }

    try {
        const asset = new URL(url);
        const wordpress = new URL(wordpressUrl);

        return asset.protocol === "https:"
            && asset.origin === wordpress.origin
            && asset.pathname.startsWith("/wp-content/uploads/");
    } catch {
        return false;
    }
}
