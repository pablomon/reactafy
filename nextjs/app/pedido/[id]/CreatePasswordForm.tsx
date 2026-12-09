"use client";

import { useActionState } from "react";

import SubmitButton from "@/components/forms/SubmitButton";
import { forgotPassword, type AuthFormState } from "@/services/authActions";
import styles from "./page.module.css";

type CreatePasswordFormProps = {
    // Correo del pedido (del propio cliente, leído en el servidor)
    email: string;
};

// [Crear contraseña] de "Pedido recibido" (pantalla 27), para quien
// acaba de crear la cuenta al pagar.
//
// Reutiliza la Server Action de "Recuperar contraseña": la spec dice que
// ese flujo sirve también si la contraseña nunca se creó. Así hereda sus
// protecciones: límite de intentos por IP y el mismo mensaje exista o
// no la cuenta.
//
// El correo va en un campo oculto del formulario y no en la URL (una
// URL queda en el historial y en los logs del servidor). Si alguien lo
// cambiara, sería lo mismo que escribir otro correo en "Recuperar
// contraseña": el link le llega al dueño de ese correo, no a quien lo
// pide.
export default function CreatePasswordForm({ email }: CreatePasswordFormProps) {
    const [state, formAction] = useActionState<AuthFormState, FormData>(forgotPassword, { status: "idle" });

    if (state.status === "done") {
        // role="status": el lector de pantalla lo anuncia al aparecer
        return <p role="status" className={styles.boxText}>{state.message}</p>;
    }

    return (
        <form action={formAction} className={styles.createPassword}>
            <input type="hidden" name="email" value={email} />

            {state.status === "error" && (
                <p role="alert" className={styles.boxText}>
                    {state.message ?? "No hemos podido enviarte el link. Inténtalo de nuevo."}
                </p>
            )}

            <SubmitButton pendingText="Enviando…" wide>
                Crear contraseña
            </SubmitButton>
        </form>
    );
}
