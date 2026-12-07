// Texto del resultado de "Repetir pedido" (RepeatOrderButton).
// Función pura aparte para poder testearla sin navegador.
// "Añadimos 5 productos. 1 ya no está disponible."
export function repeatOrderMessage(added: number, missing: number): string {
    const addedText =
        added === 0
            ? "No se pudo añadir ningún producto."
            : `Añadimos ${added} ${added === 1 ? "producto" : "productos"}.`;

    if (missing === 0) {
        return addedText;
    }

    const missingText =
        missing === 1
            ? "1 ya no está disponible."
            : `${missing} ya no están disponibles.`;

    return `${addedText} ${missingText}`;
}
