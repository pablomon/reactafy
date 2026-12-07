import type { AuthFormState } from "@/services/authActions";

export type VisibleErrors = {
    message?: string;               // aviso rojo general
    fields: Record<string, string>; // error bajo cada campo
};

// Errores que se enseñan en un formulario de acceso.
//
// Mientras el formulario se envía (isPending), `state` sigue siendo el
// resultado del intento ANTERIOR. Si se enseñara, el aviso rojo no se
// movería nunca y el usuario no sabría si el reintento se ha enviado.
// Ocultándolo durante el envío, el aviso desaparece y vuelve a aparecer:
// se ve (y el lector de pantalla anuncia otra vez, por role="alert")
// que ha habido una respuesta nueva.
export function visibleErrors(state: AuthFormState, isPending: boolean): VisibleErrors {
    if (isPending || state.status !== "error") {
        return { fields: {} };
    }

    return {
        message: state.message,
        fields: state.fields ?? {},
    };
}
