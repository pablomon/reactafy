import { useSyncExternalStore } from "react";

// ¿Estamos en escritorio (≥ 992 px, el mismo corte que el CSS)?
//
// Casi todo el cambio de móvil a escritorio se hace con @media en CSS,
// que es lo preferible: no necesita JavaScript y no hay parpadeo. Este
// hook es para lo poco que el CSS no puede cambiar: atributos de
// accesibilidad. Ejemplo: en móvil los filtros son un panel modal
// (role="dialog", aria-modal) y en escritorio una columna fija de la
// página; si el atributo no cambiara, el lector de pantalla trataría la
// columna como un diálogo cerrado y no la leería.
//
// useSyncExternalStore es el hook de React para leer algo que vive
// FUERA de React (aquí, el resultado de un @media) y repintar cuando
// cambia. Recibe tres funciones:
//   - subscribe: cómo enterarse de los cambios (como suscribirse a un
//     evento en C#: media.Changed += callback) y cómo darse de baja;
//   - getSnapshot: el valor actual en el navegador;
//   - getServerSnapshot: el valor al pintar en el servidor, donde no hay
//     pantalla. Se devuelve false (móvil primero): en escritorio, el
//     primer pintado en el navegador lo corrige al momento.

const DESKTOP_QUERY = "(min-width: 992px)";

function subscribe(onChange: () => void): () => void {
    const media = window.matchMedia(DESKTOP_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
    return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot(): boolean {
    return false;
}

export default function useIsDesktop(): boolean {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
