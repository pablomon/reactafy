"use client";

import Link from "next/link";
import { useActionState } from "react";

import FormField from "@/components/forms/FormField";
import SubmitButton from "@/components/forms/SubmitButton";
import form from "@/components/forms/Form.module.css";
import { register, type AuthFormState } from "@/services/authActions";
import styles from "./Auth.module.css";
import { visibleErrors } from "./visibleErrors";
import { useSessionStarted } from "./useSessionStarted";

const PASSWORD_HELP = "Mínimo 8 caracteres, sin acentos, eñes ni emojis.";

export default function RegisterForm({ next }: { next: string }) {
    const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(register, { status: "idle" });

    useSessionStarted(state);

    // Cuenta creada pero sin sesión abierta
    if (state.status === "done") {
        return (
            <div role="status">
                <p className={styles.done}>{state.message}</p>
                <Link href={`/login/?next=${encodeURIComponent(next)}`} className={styles.inlineLink}>
                    Iniciar sesión
                </Link>
            </div>
        );
    }

    // Durante el envío no se enseña el error del intento anterior
    const errors = visibleErrors(state, isPending);

    return (
        <form action={formAction} className={`${form.form} ${form.stack}`} noValidate>
            <input type="hidden" name="next" value={next} />

            {errors.message && (
                <p role="alert" className={styles.alert}>{errors.message}</p>
            )}

            <FormField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={state.values?.email}
                error={errors.fields.email}
                required
            />

            <FormField
                label="Contraseña"
                name="password"
                type="password"
                autoComplete="new-password"
                help={PASSWORD_HELP}
                error={errors.fields.password}
                required
            />

            <FormField
                label="Repite la contraseña"
                name="confirm"
                type="password"
                autoComplete="new-password"
                error={errors.fields.confirm}
                required
            />

            <SubmitButton pendingText="Creando cuenta…" busy={state.status === "session"} wide>
                Crear cuenta
            </SubmitButton>
        </form>
    );
}
