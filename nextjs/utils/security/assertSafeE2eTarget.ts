// ---------- Seguridad: los tests e2e nunca contra la tienda real ----------
//
// QUÉ PROTEGE: los tests de punta a punta (tests/e2e) hacen lo mismo que
// un cliente: crean cuentas, llenan el carrito y PAGAN. Lanzados contra
// aguafy.com serían pedidos reales: cobros con Openpay, stock
// descontado y correos al equipo y a "clientes" inventados.
//
// CÓMO:
//   1. La URL es obligatoria (E2E_BASE_URL). Antes había un valor por
//      defecto; un defecto que apunta a algo real es una trampa el día
//      que cambien los dominios.
//   2. Se compara el HOST ya interpretado por new URL(), no el texto: así
//      "https://AGUAFY.com." o "https://aguafy.com:443/" no se cuelan.
//      new URL() pasa el host a minúsculas; el punto final (FQDN) se
//      quita a mano.
//
// En C# sería un Guard.Against… al arrancar el test runner.
const PRODUCTION_HOSTS = new Set(["aguafy.com", "www.aguafy.com"]);

export function assertSafeE2eTarget(value: string | undefined): string {
    if (!value) {
        throw new Error(
            "Falta E2E_BASE_URL (en .env.e2e). Los e2e hacen pedidos reales: di a qué entorno de pruebas apuntan, p. ej. https://aguafy.mx",
        );
    }

    if (!URL.canParse(value)) {
        throw new Error(`E2E_BASE_URL no es una URL válida: ${value}`);
    }

    const host = new URL(value).hostname.replace(/\.$/, "");

    if (PRODUCTION_HOSTS.has(host)) {
        throw new Error(
            `E2E_BASE_URL apunta a la tienda real (${host}). Los e2e hacen pedidos y cobros reales: usa un entorno de pruebas.`,
        );
    }

    return value;
}
