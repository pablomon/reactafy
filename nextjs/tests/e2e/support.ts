import { expect, test, type Page } from "@playwright/test";

// Ajustes y pasos comunes de los tests de punta a punta.
// Los valores salen de .env.e2e (ver .env.e2e.example).

export const env = {
    userEmail: process.env.E2E_USER_EMAIL ?? "",
    userPassword: process.env.E2E_USER_PASSWORD ?? "",
    newEmailTemplate: process.env.E2E_NEW_EMAIL ?? "e2e-{id}@example.com",
    productPath: process.env.E2E_PRODUCT_PATH ?? "/producto/acqua-panna/15-vidrio-750-ml/",
    productQuantity: Number(process.env.E2E_PRODUCT_QUANTITY ?? 2),
};

// Contraseña de las cuentas que se crean en cada ejecución. Cumple las
// reglas de WordPress: 8+ caracteres, sin acentos ni eñes.
export const NEW_ACCOUNT_PASSWORD = "E2e-prueba-2026";

// Marca que llevan todos los pedidos de los tests, para encontrarlos y
// cancelarlos en WooCommerce (Pedidos → buscar "E2E").
export const ORDER_NOTE = "PEDIDO DE PRUEBA E2E — cancelar";

// Email único: e2e-20261107-183012-ab12@example.com
export function newEmail() {
    const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    const id = `${stamp}-${Math.random().toString(36).slice(2, 6)}`;

    return env.newEmailTemplate.replace("{id}", id);
}

// Los tests que necesitan la cuenta fija se saltan (con aviso) si no hay
// credenciales, en vez de fallar con un error confuso.
export function requireTestAccount() {
    test.skip(
        !env.userEmail || !env.userPassword,
        "Faltan E2E_USER_EMAIL y E2E_USER_PASSWORD en .env.e2e"
    );
}

// ---------- Cabecera ----------

export function accountLink(page: Page) {
    return page.getByRole("banner").getByRole("link", { name: /^Mi cuenta/ });
}

export function loginLink(page: Page) {
    return page.getByRole("banner").getByRole("link", { name: "Iniciar sesión" });
}

export function cartButton(page: Page) {
    return page.getByRole("banner").getByRole("button", { name: /^Abrir la cesta/ });
}

// "Abrir la cesta (3 productos)" → espera a que el contador diga `count`
export async function expectCartCount(page: Page, count: number) {
    await expect(cartButton(page)).toHaveAccessibleName(`Abrir la cesta (${count} productos)`);
}

// ---------- Sesión ----------

// La cookie de sesión se llama "__Host-authToken" en un build de
// producción (staging, aguafy.mx) y "authToken" con `npm run dev`
// (ver utils/security/cookieNames.ts). Los tests valen para los dos.
export function isAuthCookie(cookie: { name: string }) {
    return cookie.name === "__Host-authToken" || cookie.name === "authToken";
}

export async function fillLogin(page: Page, email: string, password: string) {
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
}

// Login por la interfaz. Termina cuando la cabecera ya sabe quién es.
export async function login(page: Page, email = env.userEmail, password = env.userPassword) {
    await page.goto("/login/");
    await fillLogin(page, email, password);
    await page.waitForURL("**/zona-de-usuario/pedidos/");
    await expect(accountLink(page)).toBeVisible();
}

export async function logout(page: Page) {
    await page.goto("/zona-de-usuario/pedidos/");
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await expect(loginLink(page)).toBeVisible();
}

// ---------- Carrito ----------

type CartLine = { key: string; id: number; quantity: number; name: string };

// El carrito tal como lo ve el servidor (con las cookies del navegador)
export async function readCart(page: Page): Promise<{ items: CartLine[] }> {
    const response = await page.request.get("/api/cart/");
    expect(response.ok()).toBe(true);

    return response.json();
}

// Vacía el carrito por la API: así cada test empieza de cero aunque uno
// anterior se quedara a medias.
export async function emptyCart(page: Page) {
    const cart = await readCart(page);

    for (const line of cart.items) {
        const response = await page.request.delete("/api/cart/", { data: { key: line.key } });
        expect(response.ok()).toBe(true);
    }

    expect((await readCart(page)).items).toHaveLength(0);
}

// Añade el producto de prueba desde su ficha, como lo haría un cliente
export async function addProductFromPage(page: Page, quantity = env.productQuantity) {
    await page.goto(env.productPath);

    const quantityInput = page.getByRole("spinbutton", { name: /^Cantidad de/ });
    await quantityInput.fill(String(quantity));
    await quantityInput.blur();

    await page.getByRole("button", { name: "Añadir al carrito" }).click();
    await expect(page.getByRole("button", { name: "Añadido ✓" })).toBeVisible();
}

export async function openCart(page: Page) {
    await cartButton(page).click();
    const drawer = page.getByRole("dialog", { name: "Cesta" });
    await expect(drawer).toBeVisible();

    return drawer;
}

// ---------- Checkout (WordPress) ----------

type BillingDetails = { email?: string };

// Rellena en el checkout clásico de WooCommerce los campos obligatorios
// que estén vacíos (la cuenta fija ya trae su dirección), elige
// transferencia bancaria y realiza el pedido.
export async function placeOrderOnWordPress(page: Page, billing: BillingDetails = {}) {
    await page.waitForURL(/\/finalizar-compra\//);
    await expect(page.locator("form.checkout")).toBeVisible();

    const fillIfEmpty = async (selector: string, value: string) => {
        const field = page.locator(selector);
        if ((await field.inputValue()) === "") await field.fill(value);
    };

    await fillIfEmpty("#billing_first_name", "E2E");
    await fillIfEmpty("#billing_last_name", "Prueba automática");
    await fillIfEmpty("#billing_address_1", "Calle de Prueba 123");
    await fillIfEmpty("#billing_city", "Ciudad de México");
    await fillIfEmpty("#billing_postcode", "06700");
    await fillIfEmpty("#billing_phone", "5555555555");

    if (billing.email) {
        await page.locator("#billing_email").fill(billing.email);
    }

    if ((await page.locator("#billing_state").inputValue()) === "") {
        await page.locator("#billing_state").selectOption("DF");
    }

    await page.locator("#order_comments").fill(ORDER_NOTE);

    // Woo recalcula el resumen por AJAX tras cambiar la dirección y
    // vuelve a pintar los métodos de pago: esperar a que termine.
    await waitForCheckoutIdle(page);

    await page.locator("#payment_method_bacs").check();

    const terms = page.locator("#terms");
    if (await terms.isVisible()) await terms.check();

    await page.locator("#place_order").click();
}

async function waitForCheckoutIdle(page: Page) {
    await expect(page.locator(".blockUI")).toHaveCount(0);
}

// Página de "Pedido completado" en Next. Devuelve el número de pedido.
export async function expectOrderCompleted(page: Page): Promise<string> {
    await page.waitForURL(/\/pedido\/\d+\//, { timeout: 60_000 });
    await expect(page.getByRole("heading", { name: "Pedido completado" })).toBeVisible();

    const orderId = page.url().match(/\/pedido\/(\d+)\//)![1];
    await expect(page.getByText(`Pedido #${orderId}`)).toBeVisible();

    return orderId;
}
