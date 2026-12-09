import type { CategoryTab } from "@/utils/categoryTabs";
import UnderlineNav from "./ui/UnderlineNav";
import styles from "./CategoryNav.module.css";

type CategoryNavProps = {
    // Calculadas en la página con buildCategoryTabs (null: no hay fila)
    tabs: CategoryTab[] | null;
};

// Pestañas de tipo encima del listado ("Todas · Agua natural 28 · …").
// Antes eran chips; ahora el menú de texto común (ui/UnderlineNav),
// como los departamentos (Pablo, 2026-12-09). Son links normales:
// Google los sigue y cada uno es una URL indexable.
export default function CategoryNav({ tabs }: CategoryNavProps) {
    if (tabs === null) {
        return null;
    }

    return (
        <div className={styles.wrapper}>
            <UnderlineNav items={tabs} ariaLabel="Categorías" />
        </div>
    );
}
