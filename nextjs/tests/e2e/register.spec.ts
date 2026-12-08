import { expect, test } from "@playwright/test";

import {
    accountLink,
    addProductFromPage,
    expectCartCount,
    fillLogin,
    logout,
    NEW_ACCOUNT_PASSWORD,
    newEmail,
} from "./support";

// Cada ejecución crea una cuenta nueva en staging (E2E_NEW_EMAIL).

async function fillRegister(page: import("@playwright/test").Page, email: string, password: string, confirm = password) {
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByLabel("Repite la contraseña").fill(confirm);
    await page.getByRole("button", { name: "Crear cuenta" }).click();
}

test("registro: contraseñas que no coinciden", async ({ page }) => {
    await page.goto("/registro/");
    await fillRegister(page, newEmail(), NEW_ACCOUNT_PASSWORD, "otra-distinta-123");

    await expect(page.getByText("Las contraseñas no coinciden.")).toBeVisible();
    await expect(page).toHaveURL(/\/registro\//);
});

test("registro: contraseña que WordPress no acepta", async ({ page }) => {
    await page.goto("/registro/");
    await fillRegister(page, newEmail(), "corta");

    await expect(page.getByLabel("Contraseña", { exact: true })).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/registro\//);
});

test.describe.serial("registro de una cuenta nueva", () => {
    const email = newEmail();

    test("como invitado con carrito: crea la cuenta, abre sesión y conserva el carrito", async ({ page }) => {
        await addProductFromPage(page, 1);
        await expectCartCount(page, 1);

        await page.goto(`/registro/?next=${encodeURIComponent("/carrito/")}`);
        await fillRegister(page, email, NEW_ACCOUNT_PASSWORD);

        await page.waitForURL("**/carrito/");
        await expect(accountLink(page)).toBeVisible();
        await expectCartCount(page, 1);
    });

    test("el mismo email no se puede registrar dos veces", async ({ page }) => {
        await page.goto("/registro/");
        await fillRegister(page, email, NEW_ACCOUNT_PASSWORD);

        await expect(page.getByLabel("Correo electrónico")).toHaveAttribute("aria-invalid", "true");
        await expect(page).toHaveURL(/\/registro\//);
        await expect(accountLink(page)).toHaveCount(0);
    });

    test("la cuenta nueva puede cerrar sesión y volver a entrar", async ({ page }) => {
        await page.goto("/login/");
        await fillLogin(page, email, NEW_ACCOUNT_PASSWORD);
        await page.waitForURL("**/zona-de-usuario/pedidos/");
        await expect(page.getByText("Todavía no tienes ningún pedido.")).toBeVisible();

        await logout(page);
    });
});
