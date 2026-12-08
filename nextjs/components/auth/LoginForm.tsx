"use client";

import Link from "next/link";
import { useActionState } from "react";

import SubmitButton from "@/components/forms/SubmitButton";
import PasswordField from "@/components/ui/PasswordField";
import TextField from "@/components/ui/TextField";
import { login, type AuthFormState } from "@/services/authActions";
import styles from "./Auth.module.css";
import { visibleErrors } from "./visibleErrors";
import { useSessionStarted } from "./useSessionStarted";

// Formulario de login con Server Action (Figma "20 · Acceso").
// `next`: adónde volver (la página desde la que se vino).
//
// useActionState es lo más parecido a un POST de un formulario MVC con
// su modelo: el navegador envía, la acción del servidor devuelve un
// estado (errores, lo escrito) y React vuelve a pintar con él.
export default function LoginForm({ next }: { next: string }) {
    const [state, formAction, isPending] = useActionState<AuthFormState, FormData>(login, { status: "idle" });

    useSessionStarted(state);

    // Durante el envío no se enseña el error del intento anterior
    const errors = visibleErrors(state, isPending);

    return (
        <form action={formAction} className={styles.form} noValidate>
            <input type="hidden" name="next" value={next} />

            {errors.message && (
                <p role="alert" className={styles.alert}>{errors.message}</p>
            )}

            {/* type="text" y no "email": en WordPress también se puede
                entrar con el nombre de usuario. inputMode="email" saca
                igualmente el teclado con @ en el móvil. */}
            <TextField
                label="Correo electrónico"
                name="username"
                type="text"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="compras@tunegocio.mx"
                defaultValue={state.values?.username}
                error={errors.fields.username}
                required
            />

            <PasswordField
                label="Contraseña"
                name="password"
                autoComplete="current-password"
                error={errors.fields.password}
                required
            />

            <p className={styles.aside}>
                <Link href="/recuperar-contrasena/">¿Olvidaste tu contraseña?</Link>
            </p>

            <SubmitButton pendingText="Entrando…" busy={state.status === "session"} wide>
                Entrar
            </SubmitButton>
        </form>
    );
}
