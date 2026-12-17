// Deja "inerte" toda la página menos el panel abierto (y lo que se le
// pida conservar, como el fondo oscuro que cierra al tocarlo).
//
// Por qué: los paneles (carrito, menú, marcas, buscador y filtros en
// móvil) dicen role="dialog" + aria-modal="true", pero eso solo es una
// PROMESA al lector de pantalla: no impide que el tabulador salga del
// panel y acabe en la página de detrás, que el usuario no ve
// (WCAG 2.4.3, orden del foco). El atributo `inert` sí lo impide: un
// elemento inerte no recibe foco ni clics y los lectores no lo leen.
// En C# es la diferencia entre form.Show() y form.ShowDialog(): con
// ShowDialog la ventana de detrás no acepta el foco hasta cerrar.
//
// Cómo: sube desde el panel hasta <body> y, en cada nivel, pone `inert`
// a los hermanos. Así no hace falta saber dónde vive el panel (los hay
// dentro de la cabecera, dentro de <main> o movidos a <body>).
//
// Devuelve la función que lo deshace (como un IDisposable). Hay que
// llamarla ANTES de devolver el foco al botón que abrió el panel: un
// botón inerte no puede recibir el foco.
export function inertOutside(panel: HTMLElement, keep: (HTMLElement | null)[] = []): () => void {
    // Solo los que inertizamos nosotros: si un elemento ya era inerte
    // (otro panel cerrado), al terminar debe seguir siéndolo
    const changed: HTMLElement[] = [];

    let current: HTMLElement = panel;
    while (current.parentElement !== null && current !== document.body) {
        const parent: HTMLElement = current.parentElement;
        for (const sibling of Array.from(parent.children)) {
            // instanceof: comprobación de tipo en tiempo de ejecución,
            // como "is HTMLElement" en C# (también descarta los <svg>)
            if (!(sibling instanceof HTMLElement)) continue;
            if (sibling === current || keep.includes(sibling)) continue;
            if (sibling.inert) continue;
            sibling.inert = true;
            changed.push(sibling);
        }
        current = parent;
    }

    return () => {
        for (const element of changed) {
            element.inert = false;
        }
    };
}
