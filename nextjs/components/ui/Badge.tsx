import styles from "./Badge.module.css";

type BadgeProps = {
    label: string;

    // "filled": promoción (−15 %). "outline": la segunda etiqueta (3×2, Top ventas).
    variant?: "filled" | "outline";
};

export default function Badge({ label, variant = "filled" }: BadgeProps) {
    return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}
