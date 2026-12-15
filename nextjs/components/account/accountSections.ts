// Secciones de la zona de usuario (Figma "Aguafy v3 UX": D19-D21 en
// escritorio, 23-26 en móvil). Cuatro, cada una en su página (Pablo,
// 2026-12-15; antes eran tres, con entrega y facturación juntas).
//
// Una sola lista para el índice "Mi cuenta" y para el menú lateral, así
// no se desincronizan. Es como una lista de solo lectura en C#
// (IReadOnlyList<AccountSection>): "as const" hace que TypeScript la
// trate como constante y no deje cambiarla.

export type AccountSection = {
    href: string;
    label: string;
    // Línea gris bajo el nombre, solo en el índice
    description: string;
};

export const ACCOUNT_HOME = "/zona-de-usuario/";

export const ACCOUNT_SECTIONS: readonly AccountSection[] = [
    {
        href: "/zona-de-usuario/pedidos/",
        label: "Mis pedidos",
        description: "Repetir y ver el detalle",
    },
    {
        href: "/zona-de-usuario/direcciones/",
        label: "Direcciones de entrega",
        description: "Dónde te entregamos",
    },
    {
        href: "/zona-de-usuario/facturacion/",
        label: "Datos de facturación",
        description: "RFC, razón social y uso de CFDI",
    },
    {
        href: "/zona-de-usuario/cuenta/",
        label: "Datos de contacto",
        description: "Nombre, correo y contraseña",
    },
] as const;
