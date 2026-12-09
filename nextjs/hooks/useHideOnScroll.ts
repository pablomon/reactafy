import { useEffect, useState } from "react";

// Devuelve true cuando hay que esconder la franja del buscador: al bajar.
// Vuelve a false en cuanto se sube un poco (patrón Back Market).
//
// Un "hook" es una función que usa otros hooks de React (useState,
// useEffect…) para que varios componentes puedan reutilizar la misma
// lógica. Por convención su nombre empieza por "use".
export default function useHideOnScroll(): boolean {
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        // Variables del efecto: viven mientras el componente esté montado
        let lastY = window.scrollY;
        let frameRequested = false;

        // Cerca del principio de la página nunca se esconde
        const TOP_ZONE = 120;
        // Movimientos muy pequeños (temblor del dedo) no cuentan
        const MIN_DELTA = 8;

        // En escritorio la franja no se esconde nunca (Figma: cabecera
        // "fija al hacer scroll"; en pantalla grande sobra sitio).
        // matchMedia es la versión en JavaScript de un @media de CSS.
        const desktop = window.matchMedia("(min-width: 992px)");

        function update() {
            frameRequested = false;
            const y = window.scrollY;

            if (desktop.matches) {
                setHidden(false);
                lastY = y;
                return;
            }

            const delta = y - lastY;

            if (y < TOP_ZONE) {
                setHidden(false);
                lastY = y;
            } else if (Math.abs(delta) >= MIN_DELTA) {
                setHidden(delta > 0);   // bajando → esconder; subiendo → mostrar
                lastY = y;
            }
        }

        // El evento scroll salta decenas de veces por segundo. Con
        // requestAnimationFrame se calcula como mucho una vez por fotograma.
        function onScroll() {
            if (!frameRequested) {
                frameRequested = true;
                requestAnimationFrame(update);
            }
        }

        // passive: true promete que no llamaremos a preventDefault(), y
        // el navegador puede hacer scroll sin esperar a nuestro código.
        window.addEventListener("scroll", onScroll, { passive: true });

        // La función que devuelve el efecto es la "limpieza": se ejecuta
        // al desmontar. Como un Dispose() en C#.
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return hidden;
}
