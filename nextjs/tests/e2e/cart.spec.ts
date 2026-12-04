import { expect, test } from "@playwright/test";

import {
    addProductFromPage,
    emptyCart,
    env,
    expectCartCount,
    login,
    logout,
    openCart,
    readCart,
    requireTestAccount,
} from "./support";

test.describe("Carrito de invitado", () => {
    test("vacío: no deja finalizar la compra", async ({ page }) => {
        await page.goto("/tienda/");
        await expectCartCount(page, 0);

        const drawer = await openCart(page);

        await expect(drawer.getByText("Tu carrito está vacío.")).toBeVisible();
        await expect(drawer.getByRole("button", { name: "Finalizar compra" })).toBeDisabled();
    });

    test("añadir desde la ficha: contador, línea y precio", async ({ page }) => {
        await addProductFromPage(page);

        await expectCartCount(page, env.productQuantity);

        const drawer = await openCart(page);
        await expect(drawer.getByRole("spinbutton", { name: /^Cantidad de/ })).toHaveValue(String(env.productQuantity));
        await expect(drawer.getByText("Precio estimado")).toBeVisible();
        await expect(drawer.getByText("¡Ya puedes realizar tu pedido!")).toBeVisible();
        await expect(drawer.getByRole("button", { name: "Finalizar compra" })).toBeEnabled();

        // El servidor tiene lo mismo que enseña la pantalla
        const cart = await readCart(page);
        expect(cart.items).toHaveLength(1);
        expect(cart.items[0].quantity).toBe(env.productQuantity);
    });

    test("por debajo del pedido mínimo no deja finalizar", async ({ page }) => {
        await addProductFromPage(page, 1);

        const drawer = await openCart(page);

        await expect(drawer.getByText(/^Te faltan .+ para poder realizar el pedido\.$/)).toBeVisible();
        await expect(drawer.getByRole("button", { name: "Finalizar compra" })).toBeDisabled();
    });

    test("cambiar cantidades y eliminar: se guarda en el servidor", async ({ page }) => {
        await addProductFromPage(page, 1);
        const drawer = await openCart(page);

        await drawer.getByRole("button", { name: /^Añadir una unidad de/ }).click();
        await drawer.getByRole("button", { name: /^Añadir una unidad de/ }).click();
        await expectCartCount(page, 3);

        // Espera al debounce y a que Woo confirme
        await expect(drawer.getByRole("button", { name: "Finalizar compra" })).toBeEnabled();
        await expect.poll(async () => (await readCart(page)).items[0]?.quantity).toBe(3);

        await drawer.getByRole("button", { name: /^Quitar una unidad de/ }).click();
        await expectCartCount(page, 2);
        await expect.poll(async () => (await readCart(page)).items[0]?.quantity).toBe(2);

        await drawer.getByRole("button", { name: "Eliminar" }).click();
        await expectCartCount(page, 0);
        await expect(drawer.getByText("Tu carrito está vacío.")).toBeVisible();
        await expect.poll(async () => (await readCart(page)).items.length).toBe(0);
    });

    test("escribir la cantidad a mano", async ({ page }) => {
        await addProductFromPage(page, 1);
        const drawer = await openCart(page);

        const input = drawer.getByRole("spinbutton", { name: /^Cantidad de/ });
        await input.fill("4");
        await input.press("Enter");

        await expectCartCount(page, 4);
        await expect.poll(async () => (await readCart(page)).items[0]?.quantity).toBe(4);
    });

    test("el carrito sobrevive a recargar la página", async ({ page }) => {
        await addProductFromPage(page);

        await page.goto("/tienda/");
        await page.reload();

        await expectCartCount(page, env.productQuantity);
    });

    test("la página /carrito/ muestra lo mismo que el panel", async ({ page }) => {
        await addProductFromPage(page);

        await page.goto("/carrito/");

        await expect(page.getByRole("heading", { name: "Cesta", level: 1 })).toBeVisible();
        await expect(page.getByRole("main").getByRole("spinbutton", { name: /^Cantidad de/ }))
            .toHaveValue(String(env.productQuantity));
    });
});

test.describe("Carrito con sesión", () => {
    test.beforeEach(() => requireTestAccount());

    test("el carrito del usuario se guarda entre sesiones", async ({ page }) => {
        await login(page);
        await emptyCart(page);
        await addProductFromPage(page);
        await expectCartCount(page, env.productQuantity);

        await logout(page);
        await expectCartCount(page, 0);

        await login(page);
        await expectCartCount(page, env.productQuantity);

        await emptyCart(page);
    });

    test("al entrar se descarta el carrito de invitado (no se mezclan)", async ({ page }) => {
        await login(page);
        await emptyCart(page);
        await logout(page);

        await addProductFromPage(page, 1);
        await expectCartCount(page, 1);

        await login(page);

        await expectCartCount(page, 0);
        expect((await readCart(page)).items).toHaveLength(0);
    });
});
