"use client";

import { useFormStatus } from "react-dom";

import Button from "@/components/ui/Button";

type SubmitButtonProps = {
    children: string;       // "Guardar"
    pendingText: string;    // "Guardando…"
    wide?: boolean;         // ancho completo (login, registro…)
    // Seguir "ocupado" aunque la acción haya terminado (p. ej. mientras
    // se navega tras iniciar sesión)
    busy?: boolean;
};

// Botón de envío que se desactiva mientras la Server Action trabaja.
// useFormStatus solo funciona DENTRO del <form>: por eso es su propio
// componente.
//
// Por fuera es el botón principal de components/ui (pastilla azul),
// igual que el resto de la web desde el bloque 7.
export default function SubmitButton({ children, pendingText, wide, busy }: SubmitButtonProps) {
    const { pending: sending } = useFormStatus();
    const pending = sending || busy;

    return (
        <Button type="submit" disabled={pending} fullWidth={wide}>
            {pending ? pendingText : children}
        </Button>
    );
}
