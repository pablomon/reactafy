import type { ProductPrice } from "@/types/productPrice";

// Precios pedidos DESDE EL NAVEGADOR, a través de nuestra ruta
// /api/products/pricing (que llama a getProductPrices en el servidor con
// la cookie de sesión). El navegador nunca habla con WordPress ni ve el
// token: solo recibe los precios ya resueltos.
//
// La usan "Cargar más" (ProductGrid) y las líneas del carrito
// (useCartPrices). Antes vivía dentro de ProductGrid.
export async function getProductPricesClient(
    productIds: number[]
): Promise<Record<number, ProductPrice>> {
    if (productIds.length === 0) {
        return {};
    }

    const ids = productIds.join(",");

    const response = await fetch(
        `/api/products/pricing/?ids=${ids}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch prices");
    }

    return response.json();
}
