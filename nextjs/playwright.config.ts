import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

// Tests de punta a punta (login, carrito, checkout…) contra la tienda
// DESPLEGADA. Por defecto aguafy.space: al pagar, WordPress (staging)
// siempre vuelve a aguafy.space (GetReactafyBaseUrl en aguafy-core), así
// que contra localhost no se podría probar la vuelta del pago.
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
        baseURL: process.env.E2E_BASE_URL ?? "https://aguafy.space",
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
