import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

// "Atrás" cierra el panel abierto (filtros, marcas, buscador, menú, carrito).
//
// En móvil el gesto o el botón de atrás del teléfono es la forma normal
// de salir de un panel. Sin esto, atrás saldría de la PÁGINA y el
// usuario perdería la tienda con sus filtros.
//
// CÓMO: al abrir el panel se añade al historial un paso con la MISMA URL
// y una marca nuestra en history.state. Así:
//   - atrás vuelve al paso anterior (misma página) → evento "popstate"
//     → cerramos el panel;
//   - cerrar con la X, Esc o el fondo (dismiss) hace history.back(), para
//     no dejar ese paso de sobra en el historial;
//   - si dentro del panel se pulsa un link a otra página, se navega con
//     replace: la página nueva sustituye al paso del panel. Si no,
//     habría que pulsar atrás dos veces para volver.
//
// Next.js y el historial: Next 14.1+ deja usar window.history.pushState
// y copia en el paso nuevo sus datos internos (__NA, el árbol de rutas).
// Sin ellos, al volver a ese paso Next recargaría la página entera.
// Next solo conserva nuestra marca en los pasos que no son navegaciones
// suyas, que es justo lo que queremos: si se navega, la marca desaparece.

const STATE_KEY = "aguafyPanel";

// Cada panel abierto lleva su número, para no cerrar uno con el paso de otro
let nextPanelId = 1;

// ¿El paso actual del historial es el de un panel abierto? Para quien
// navega por código con un panel abierto (el buscador con Enter): debe
// usar router.replace en vez de push, por lo mismo que los links.
export function isPanelHistoryEntry(): boolean {
    return typeof window !== "undefined" && window.history.state?.[STATE_KEY] !== undefined;
}

type UsePanelHistoryOptions = {
    isOpen: boolean;
    // Cierra el panel (solo cambia el estado de React)
    onClose: () => void;
    // false: el panel no toca el historial (el buscador de escritorio
    // es un desplegable bajo la barra, no un panel a pantalla completa)
    enabled?: boolean;
};

export default function usePanelHistory({ isOpen, onClose, enabled = true }: UsePanelHistoryOptions) {
    const router = useRouter();

    // El id del paso de ESTE panel. useRef: sobrevive a los repintados
    // sin provocarlos (como un campo privado de la clase en C#).
    const panelIdRef = useRef<number | null>(null);

    // La última onClose, para usarla dentro del efecto sin que cambiar
    // de función vuelva a ejecutarlo (y a añadir otro paso)
    const onCloseRef = useRef(onClose);
    const enabledRef = useRef(enabled);
    useEffect(() => {
        onCloseRef.current = onClose;
        enabledRef.current = enabled;
    });

    useEffect(() => {
        if (!isOpen || !enabled) return;

        // En desarrollo React ejecuta cada efecto dos veces (StrictMode).
        // Si el paso de este panel ya está arriba, no se añade otro.
        if (panelIdRef.current === null || window.history.state?.[STATE_KEY] !== panelIdRef.current) {
            panelIdRef.current = nextPanelId++;
            // Sin URL (tercer argumento): el paso nuevo tiene la misma
            window.history.pushState({ [STATE_KEY]: panelIdRef.current }, "");
        }

        const panelId = panelIdRef.current;

        // Atrás (o adelante) a un paso que no es el de este panel → cerrar
        function handlePopState() {
            if (window.history.state?.[STATE_KEY] !== panelId) {
                onCloseRef.current();
            }
        }

        // Link a otra página pulsado con el panel abierto → replace.
        // En fase de captura: antes que el onClick de <Link>, que ve
        // defaultPrevented y ya no navega por su cuenta.
        function handleClick(event: MouseEvent) {
            if (event.defaultPrevented) return;
            // Ctrl/Cmd/Shift/Alt o botón central: nueva pestaña, lo hace el navegador
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (window.history.state?.[STATE_KEY] !== panelId) return;

            const target = event.target instanceof Element ? event.target : null;
            const link = target?.closest("a");

            if (!link || link.target || link.hasAttribute("download")) return;

            const destination = new URL(link.href, window.location.href);

            // Otra web (el pago de Woo, WhatsApp…): que la siga el navegador
            if (destination.origin !== window.location.origin) return;

            // Solo cambia el #: no es otra página
            if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

            event.preventDefault();
            router.replace(destination.pathname + destination.search + destination.hash);

            // El paso del panel ya no es de este panel: lo va a ocupar la
            // página nueva. Así, si el link además llama a dismiss() (casi
            // todos cierran el panel al pulsarlos), no se hace un back()
            // que desharía la navegación.
            panelIdRef.current = null;
            onCloseRef.current();
        }

        window.addEventListener("popstate", handlePopState);
        document.addEventListener("click", handleClick, true);

        return () => {
            window.removeEventListener("popstate", handlePopState);
            document.removeEventListener("click", handleClick, true);
        };
    }, [isOpen, enabled, router]);

    // Para la X, Escape y el fondo oscuro. Si el paso del panel sigue
    // arriba, se quita con atrás (y popstate cierra el panel); si no
    // (ya se filtró con replace, o el historial no se usa), solo se cierra.
    // useCallback: la misma función en cada pintado (va en dependencias
    // de efectos de los paneles).
    const dismiss = useCallback(() => {
        const panelId = panelIdRef.current;

        if (enabledRef.current && panelId !== null && window.history.state?.[STATE_KEY] === panelId) {
            window.history.back();
        } else {
            onCloseRef.current();
        }
    }, []);

    // Para quien cierra el panel y navega por código (router.push) a otra
    // página: cierra sin back() (desharía la navegación) y dice si hay
    // que navegar con replace para que la página nueva ocupe el paso
    // del panel. Devuelve true si el paso del panel estaba arriba.
    const closeForNavigation = useCallback((): boolean => {
        const panelId = panelIdRef.current;
        const panelStepOnTop = panelId !== null && window.history.state?.[STATE_KEY] === panelId;

        panelIdRef.current = null;
        onCloseRef.current();

        return panelStepOnTop;
    }, []);

    return { dismiss, closeForNavigation };
}
