import { expect, test } from "@playwright/test";

import {
    accountLink,
    env,
    fillLogin,
    login,
    loginLink,
    logout,
    requireTestAccount,
} from "./support";

test.describe("Login y logout", () => {
    test.beforeEach(() => requireTestAccount());

    test("contraseña incorrecta: mensaje genérico y sin sesión", async ({ page }) => {
        await page.goto("/login/");
        await fillLogin(page, env.userEmail, "esta-no-es-la-clave");

        await expect(page.getByRole("alert")).toHaveText("El correo o la contraseña no son correctos.");
        await expect(page).toHaveURL(/\/login\//);
        // El email se conserva; la contraseña no
        await expect(page.getByLabel("Correo electrónico")).toHaveValue(env.userEmail);
        await expect(page.getByLabel("Contraseña")).toHaveValue("");
        await expect(loginLink(page)).toBeVisible();
    });

    test("email que no existe: el mismo mensaje (no revela qué cuentas hay)", async ({ page }) => {
        await page.goto("/login/");
        await fillLogin(page, "no-existe-nadie-asi@example.com", "loquesea123");

        await expect(page.getByRole("alert")).toHaveText("El correo o la contraseña no son correctos.");
    });

    test("campos vacíos: avisa sin enviar", async ({ page }) => {
        await page.goto("/login/");
        await page.getByRole("button", { name: "Entrar" }).click();

        await expect(page.getByText("Escribe tu email.")).toBeVisible();
        await expect(page.getByText("Escribe tu contraseña.")).toBeVisible();
    });

    test("login correcto → zona de usuario; logout → fuera de verdad", async ({ page, context }) => {
        await login(page);

        await expect(page.getByRole("heading", { name: "Pedidos" })).toBeVisible();
        expect((await context.cookies()).map((c) => c.name)).toContain("authToken");

        // La cookie de sesión no es accesible desde JavaScript
        const authCookie = (await context.cookies()).find((c) => c.name === "authToken")!;
        expect(authCookie.httpOnly).toBe(true);
        expect(authCookie.secure).toBe(true);
        // Persiste al cerrar el navegador (no es cookie de sesión)
        expect(authCookie.expires).toBeGreaterThan(Date.now() / 1000 + 60 * 60);

        await logout(page);

        expect((await context.cookies()).map((c) => c.name)).not.toContain("authToken");

        // Tras cerrar sesión, la zona de usuario vuelve a pedir login
        await page.goto("/zona-de-usuario/pedidos/");
        await expect(page).toHaveURL(/\/login\/\?next=/);
    });

    test("zona de usuario sin sesión → login → vuelve a la página pedida", async ({ page }) => {
        await page.goto("/zona-de-usuario/cuenta/");

        await expect(page).toHaveURL(/\/login\/\?next=%2Fzona-de-usuario%2Fcuenta%2F/);

        await fillLogin(page, env.userEmail, env.userPassword);

        await page.waitForURL("**/zona-de-usuario/cuenta/");
        await expect(accountLink(page)).toBeVisible();
    });

    test("con sesión, /login/ redirige en vez de enseñar el formulario", async ({ page }) => {
        await login(page);

        await page.goto("/login/");

        await expect(page).toHaveURL(/\/zona-de-usuario\/pedidos\//);
    });

    test("la sesión sobrevive a recargar la página", async ({ page }) => {
        await login(page);

        await page.goto("/tienda/");
        await page.reload();

        await expect(accountLink(page)).toBeVisible();
    });

    test("un enlace de login con next a otra web no saca al cliente de la tienda", async ({ page }) => {
        const baseHost = new URL(test.info().project.use.baseURL!).host;

        await page.goto(`/login/?next=${encodeURIComponent("https://example.org/phishing")}`);
        await fillLogin(page, env.userEmail, env.userPassword);

        await page.waitForURL("**/zona-de-usuario/pedidos/");
        expect(new URL(page.url()).host).toBe(baseHost);
    });

    test("cerrar sesión desde la zona de usuario no deja datos en otra pestaña", async ({ page, context }) => {
        await login(page);
        const other = await context.newPage();
        await other.goto("/zona-de-usuario/pedidos/");
        await expect(other.getByRole("heading", { name: "Pedidos" })).toBeVisible();

        await logout(page);

        await other.reload();
        await expect(other).toHaveURL(/\/login\//);
    });
});
