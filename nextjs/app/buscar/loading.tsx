import SkeletonCards from "@/components/skeletons/SkeletonCards";
import SkeletonText from "@/components/skeletons/SkeletonText";
import skeleton from "@/components/skeletons/Skeleton.module.css";
import styles from "./page.module.css";

// Mientras /buscar pide los resultados a WordPress (bloque 9, decisión 8).
// Next envuelve la página en <Suspense fallback={<Loading />}>: esto se
// ve al instante al pulsar "Ver los N resultados" o cambiar de página.
// Mismas clases que la página (título y lista), así nada salta.
export default function Loading() {
    return (
        <main className={styles.main} aria-busy="true">
            <span className={skeleton.srOnly}>Buscando…</span>

            <p className={styles.title} aria-hidden="true">
                <SkeletonText width="12em" />
            </p>

            <div className={styles.list}>
                <SkeletonCards count={4} />
            </div>
        </main>
    );
}
