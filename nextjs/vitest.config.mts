import { defineConfig } from "vitest/config";

// Tests de integración: rutas de la API, Server Actions y utilidades,
// con WordPress simulado (fetch falso). No tocan staging ni el navegador.
// Los de navegador (Playwright) están en tests/e2e y no pasan por aquí.
export default defineConfig({
    // Resuelve el alias "@/…" de tsconfig.json
    resolve: { tsconfigPaths: true },
    test: {
        environment: "node",
        include: ["tests/integration/**/*.test.ts"],
        // config/site.ts lee estas variables al importarse: valores
        // falsos y fijos para que ningún test hable con una web real.
        env: {
            NEXT_PUBLIC_WP_URL: "https://wp.test",
            NEXT_PUBLIC_SITE_URL: "https://shop.test",
            WP_SECRET: "test-secret",
        },
        restoreMocks: true,
        unstubGlobals: true,
    },
});
