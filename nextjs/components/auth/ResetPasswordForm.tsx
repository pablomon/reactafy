"use client";

import Link from "next/link";
import { useActionState } from "react";

import SubmitButton from "@/components/forms/SubmitButton";
import PasswordField from "@/components/ui/PasswordField";
import { resetPassword, type AuthFormState } from "@/services/authActions";
import styles from "./Auth.module.css";
import { visibleErrors } from "./visibleErrors";
import { useSessionStarted } from "./useSessionStarted";

type ResetPasswordFormProps = {
    // "key" es un nombre reservado en React, por eso resetKey
    resetKey: string;
    login: string;
};

// La clave y el login del enlace van "atados" a la acción con bind:
// no son campos del formulario.
export default function ResetPasswordForm({ resetKey, login }: ResetPasswordFormProps) {
    const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(
        resetPassword.bind(null, { key: resetKey, login }),
        { status: "idle" }
    );

    useSessionStarted(state);

    if (state.status === "done") {
        return (
            <div role="status">
                <p className={styles.done}>{state.message}</p>
                <Link href="/login/" className={styles.inlineLink}>Entrar</Link>
            </div>
        );
    }

    // Durante el envío no se enseña el error del intento anterior
    const errors = visibleErrors(state, isPending);

    return (
        <form action={formAction} className={styles.form} noValidate>
            {errors.message && (
                <p role="alert" className={styles.alert}>
                    {errors.message}{" "}
                    {state.invalidLink && (
                        <Link href="/recuperar-contrasena/" className={styles.inlineLink}>
                            Pedir un enlace nuevo
                        </Link>
                    )}
                </p>
            )}

            <PasswordField
                label="Contraseña nueva"
                name="password"
                autoComplete="new-password"
                help="Mínimo 8 caracteres, sin acentos, eñes ni emojis."
                error={errors.fields.password}
                required
            />

            <PasswordField
                label="Repite la contraseña"
                name="confirm"
                autoComplete="new-password"
                error={errors.fields.confirm}
                required
            />

            <SubmitButton pendingText="Guardando…" busy={state.status === "session"} wide>
                Guardar contraseña
            </SubmitButton>
        </form>
    );
}
