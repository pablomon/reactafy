"use client";

import Image from "next/image";
import { useState } from "react";

import useHasMouse from "@/hooks/useHasMouse";
import type { Store } from "@/types/store";
import { formatPhone } from "@/utils/formatPhone";
import styles from "./FloatingContact.module.css";

// Botones flotantes de WhatsApp y Llamar, abajo a la derecha. Solo en la
// home (los pinta app/page.tsx). Los números salen de Ajustes → Tienda en
// WordPress (/store).
//
// En un ordenador (Pablo, 2026-12-14):
//   - "Llamar" casi nunca sirve (tel: abre FaceTime o Teams, si acaso).
//     Al pasar el ratón, o al llegar con Tab, se abre una etiqueta con el
//     número y un botón "Copiar".
//   - WhatsApp va directo a WhatsApp Web, sin la página intermedia de
//     wa.me ("¿Abrir la app o la web?").
// En el móvil los dos se quedan como siempre: llamar y abrir la app.
//
// Es un componente de cliente porque copiar (portapapeles) y saber si
// hay ratón solo se pueden hacer en el navegador.
export default function FloatingContact({ store }: { store: Store }) {
    const { whatsappUrl, phone, callingCode } = store;

    if (!whatsappUrl && !phone) {
        return null;
    }

    return (
        <div className={styles.floating}>
            {whatsappUrl && <WhatsAppButton whatsappUrl={whatsappUrl} />}
            {phone && <PhoneButton phone={phone} callingCode={callingCode} />}
        </div>
    );
}

// ---------- WhatsApp ----------

// "https://wa.me/525542406506" → "https://web.whatsapp.com/send?phone=525542406506".
// Si el link no tiene la forma esperada, se deja tal cual: mejor la
// página intermedia que un link roto.
function toWhatsAppWebUrl(whatsappUrl: string): string {
    const match = whatsappUrl.match(/wa\.me\/(\d+)/);

    if (!match) {
        return whatsappUrl;
    }

    // match[1]: lo que capturó el primer paréntesis, los dígitos
    return `https://web.whatsapp.com/send?phone=${match[1]}`;
}

function WhatsAppButton({ whatsappUrl }: { whatsappUrl: string }) {
    const hasMouse = useHasMouse();
    const href = hasMouse ? toWhatsAppWebUrl(whatsappUrl) : whatsappUrl;

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escribir por WhatsApp"
            className={styles.button}
        >
            {/* SVG estático: se sirve tal cual (unoptimized) */}
            <Image src="/icons/whatsapp.svg" alt="" width={56} height={56} unoptimized />
        </a>
    );
}

// ---------- Llamar ----------

type PhoneButtonProps = {
    phone: string;
    callingCode: string;
};

function PhoneButton({ phone, callingCode }: PhoneButtonProps) {
    const [copied, setCopied] = useState(false);

    // Esc oculta la etiqueta aunque el ratón siga encima (WCAG 1.4.13:
    // lo que aparece al pasar el ratón se tiene que poder cerrar). Vuelve
    // a salir al sacar el ratón o el foco y volver a entrar.
    const [dismissed, setDismissed] = useState(false);

    const readable = formatPhone(phone); // "55 5537 9880"

    async function copy() {
        try {
            // El portapapeles solo funciona en https (o localhost) y tras
            // un gesto del usuario, como este clic.
            await navigator.clipboard.writeText(`${callingCode} ${readable}`);
            setCopied(true);
        } catch {
            // Sin permiso: el número sigue a la vista para copiarlo a mano
            setCopied(false);
        }
    }

    // Al salir: se olvida el "Copiado" y el Esc, para la próxima vez
    function reset() {
        setCopied(false);
        setDismissed(false);
    }

    return (
        <div
            className={styles.phoneWrap}
            data-dismissed={dismissed}
            onMouseLeave={reset}
            onBlur={(event) => {
                // relatedTarget: a dónde va el foco. Si sigue dentro (del
                // link al botón Copiar), no se cierra nada.
                if (!event.currentTarget.contains(event.relatedTarget)) {
                    reset();
                }
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape") {
                    setDismissed(true);
                }
            }}
        >
            <a
                href={`tel:${callingCode}${phone}`}
                aria-label={`Llamar a Aguafy, ${readable}`}
                className={`${styles.button} ${styles.phone}`}
            >
                <Image src="/icons/phone.svg" alt="" width={56} height={56} unoptimized />
            </a>

            {/* Solo con ratón (el CSS la esconde en pantallas táctiles).
                Va DESPUÉS del link en el HTML: con Tab se llega primero
                al link y luego a "Copiar". */}
            <div className={styles.phoneCard}>
                <span className={styles.phoneNumber}>{readable}</span>
                <button type="button" className={styles.copyButton} onClick={copy}>
                    {copied ? "Copiado" : "Copiar"}
                </button>
                {/* Lo lee el lector de pantalla al copiar */}
                <span className={styles.visuallyHidden} aria-live="polite">
                    {copied ? "Número copiado" : ""}
                </span>
            </div>
        </div>
    );
}
