// "¿Es la misma página?" para el historial de la web.
//
// Normalmente cada URL es una página: /tienda/bebidas/ y
// /tienda/bebidas/?envase=lata son dos pasos distintos (filtrar añade un
// paso al historial). La excepción es la ficha: cambiar de presentación
// cambia la URL (/producto/agua-x/12-botellas/ → /producto/agua-x/24-botellas/)
// con history.replaceState, sin añadir paso. Para la ficha, la página es
// el GRUPO: /producto/agua-x/.
//
// Función pura (test en tests/integration/page-key.test.ts).
export function pageKey(pathname: string, search = ""): string {
    const product = pathname.match(/^\/producto\/[^/]+\//);

    if (product) {
        return product[0];
    }

    return pathname + search;
}
