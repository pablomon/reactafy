import { expect, test } from "@playwright/test";

import {
    accountLink,
    addProductFromPage,
    emptyCart,
    expectCartCount,
    expectOrderCompleted,
    login,
    newEmail,
    NEW_ACCOUNT_PASSWORD,
    openCart,
    placeOrderOnWordPress,
    readCart,
    requireTestAccount,
} from "./support";

// Compras de verdad en staging.aguafy.com, pagando por transferencia
// bancaria. Cada pedido lleva la nota "PEDIDO DE PRUEBA E2E — cancelar".

test("usuario con sesión: compra completa y vuelta a la tienda", async ({ page }) => {
    requireTestAccount();

    await login(page);
    await emptyCart(page);
    await addProductFromPage(page);

    const drawer = await openCart(page);
    await drawer.getByRole("button", { name: "Finalizar compra" }).click();

    // WordPress recibe la sesión: el checkout no pide login
    await page.waitForURL(/staging\.aguafy\.com\/finalizar-compra\//);
    await expect(page.locator("form.woocommerce-form-login")).toBeHidden();

    await placeOrderOnWordPress(page);

    const orderId = await expectOrderCompleted(page);

    // De vuelta en Next: sigue con sesión y el carrito queda vacío
    await expect(accountLink(page)).toBeVisible();
    await expectCartCount(page, 0);
    expect((await readCart(page)).items).toHaveLength(0);

    // El pedido aparece en la zona de usuario
    await page.goto("/zona-de-usuario/pedidos/");
    await expect(page.locator(`a[href="/zona-de-usuario/pedidos/${orderId}/"]`)).toBeVisible();

    await page.goto(`/zona-de-usuario/pedidos/${orderId}/`);
    await expect(page.getByText(/Acqua Panna|Producto/).first()).toBeVisible();
});

test("invitado: compra creando cuenta y vuelve con sesión al pedido", async ({ page, context }) => {
    const email = newEmail();

    await addProductFromPage(page);

    const drawer = await openCart(page);
    await drawer.getByRole("button", { name: "Finalizar compra" }).click();

    // Al checkout de WordPress con la sesión del carrito de invitado
    await page.waitForURL(/staging\.aguafy\.com\/finalizar-compra\/\?session=/);

    // Woo puede pedir crear cuenta (casilla y contraseña) o crearla solo
    const createAccount = page.locator("#createaccount");
    if (await createAccount.isVisible()) await createAccount.check();

    const accountPassword = page.locator("#account_password");
    if (await accountPassword.isVisible()) await accountPassword.fill(NEW_ACCOUNT_PASSWORD);

    await placeOrderOnWordPress(page, { email });

    // Vuelta por /api/auth/order-auth/: abre sesión y lleva al pedido
    await expectOrderCompleted(page);
    await expect(accountLink(page)).toBeVisible();
    expect((await context.cookies()).map((c) => c.name)).toContain("authToken");

    // El carrito de invitado ya pagado no reaparece
    await expectCartCount(page, 0);
});

test("sin sesión no se puede ver un pedido ajeno", async ({ page }) => {
    await page.goto("/pedido/1/");

    await expect(page.getByRole("heading", { name: "Pedido no disponible" })).toBeVisible();
});

test("la vuelta del pago con un código falso no abre sesión", async ({ page, context }) => {
    const response = await page.goto("/api/auth/order-auth/?code=falso&order=1");

    expect(response?.status()).toBeGreaterThanOrEqual(400);
    await expect(page.getByText("Tu compra está registrada.")).toBeVisible();
    await expect(page.getByText("ORDER_AUTH_REJECTED")).toBeVisible();
    expect((await context.cookies()).map((c) => c.name)).not.toContain("authToken");
});
