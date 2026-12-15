import type { AccountUser } from "@/types/account";

// Nombre del "Hola, …" de la cuenta: la empresa si la hay ("Hola, Hotel
// Marquis", como en el Figma), si no el nombre de pila, y si tampoco, el
// nombre visible. Mismo criterio que el saludo de la home.
//
// "||" y no "??": "??" solo salta con null/undefined (como en C#), y aquí
// también queremos saltar el texto vacío "" que manda la API.
export function accountGreetingName(user: AccountUser): string {
    return user.company || user.firstName || user.name;
}
