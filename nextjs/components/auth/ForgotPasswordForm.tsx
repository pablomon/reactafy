"use client";

import { useActionState } from "react";

import SubmitButton from "@/components/forms/SubmitButton";
import TextField from "@/components/ui/TextField";
import { forgotPassword, type AuthFormState } from "@/services/authActions";
import styles from "./Auth.module.css";
import { visibleErrors } from "./visibleErrors";

export default function ForgotPasswordForm() {
    const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(forgotPassword, { status: "idle" });

    // Mismo mensaje exista o no la cuenta
    if (state.status === "done") {
        return <p role="status" className={styles.done}>{state.message}</p>;
    }

    // Durante el envío no se enseña el error del intento anterior
    const errors = visibleErrors(state, isPending);

    return (
        <form action={formAction} className={styles.form} noValidate>
            {errors.message && (
                <p role="alert" className={styles.alert}>{errors.message}</p>
            )}

            <TextField
                label="Correo electrónico"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="compras@tunegocio.mx"
                defaultValue={state.values?.email}
                error={errors.fields.email}
                required
            />

            <SubmitButton pendingText="Enviando…" wide>
                Enviar enlace
            </SubmitButton>
        </form>
    );
}
