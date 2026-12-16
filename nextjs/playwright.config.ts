import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

import { assertSafeE2eTarget } from "./utils/security/assertSafeE2eTarget";

// Tests de punta a punta (login, carrito, checkout…) contra la tienda
// DESPLEGADA en pruebas (aguafy.mx). Al pagar, WordPress vuelve a
// REACTAFY_FRONTEND_URL (aguafy.mx), así que contra localhost no se
// podría probar la vuelta del pago. Hacen pedidos reales: nunca contra
// aguafy.com (lo impide assertSafeE2eTarget).
//
// Credenciales y ajustes en .env.e2e (no se sube a git): ver .env.e2e.example
if (existsSync(".env.e2e")) {
    process.loadEnvFile(".env.e2e");
}

export default defineConfig({
    testDir: "tests/e2e",
    // Todos los tests comparten la cuenta de prueba y su carrito en
    // WooCommerce: en paralelo se pisarían.
    fullyParallel: false,
    workers: 1,
    // Staging va lento a ratos (WordPress, LiteSpeed frío)
    timeout: 90_000,
    expect: { timeout: 15_000 },
    retries: 0,
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        // Obligatoria y nunca la tienda real: ver assertSafeE2eTarget
        baseURL: assertSafeE2eTarget(process.env.E2E_BASE_URL),
        locale: "es-MX",
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        navigationTimeout: 45_000,
        actionTimeout: 20_000,
    },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    ],
});
