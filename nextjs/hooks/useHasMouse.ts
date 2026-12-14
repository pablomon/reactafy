import { useSyncExternalStore } from "react";

// ¿Se maneja la página con ratón (o trackpad)?
//
// No es lo mismo que "escritorio": un portátil táctil o una tablet con
// teclado pueden tener la pantalla ancha y no tener ratón. Lo que importa
// para "pasar el ratón por encima" o "esto es un ordenador, no un móvil"
// es el puntero:
//   - hover: hover → el puntero principal puede quedarse encima de algo
//     sin pulsar (un dedo no puede);
//   - pointer: fine → es preciso (ratón), no un dedo.
//
// Mismo patrón que hooks/useIsDesktop.ts (useSyncExternalStore: leer un
// @media desde React y repintar cuando cambia). En el servidor no hay
// puntero: se devuelve false (móvil primero) y el navegador lo corrige
// en el primer pintado.

const MOUSE_QUERY = "(hover: hover) and (pointer: fine)";

function subscribe(onChange: () => void): () => void {
    const media = window.matchMedia(MOUSE_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
    return window.matchMedia(MOUSE_QUERY).matches;
}

function getServerSnapshot(): boolean {
    return false;
}

export default function useHasMouse(): boolean {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
