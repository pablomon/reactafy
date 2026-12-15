import type { AccountUser } from "@/types/account";

// Nombre del "Hola, …" de la cuenta y de la home: el nombre de pila y, si no lo hay,
// el nombre visible. NO la empresa: en Woo "company" es la razón social
// de la factura ("DISTRIBUIDORA X S.A. DE C.V."), que suena raro en un
// saludo (Pablo, 2026-12-15).
//
// "||" y no "??": "??" solo salta con null/undefined (como en C#), y aquí
// también queremos saltar el texto vacío "" que manda la API.
export function accountGreetingName(user: AccountUser): string {
    return user.firstName || user.name;
}
