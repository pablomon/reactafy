"use client";

// Partes interactivas de la página de muestra. Van aparte porque usan
// estado (useState) y eso solo existe en el navegador: "use client" marca
// la frontera. La página en sí sigue siendo de servidor.

import { useState } from "react";
import Chip from "@/components/ui/Chip";
import Stepper from "@/components/ui/Stepper";
import MiniCard from "@/components/ui/card/MiniCard";
import ListCard from "@/components/ui/card/ListCard";
import type { ProductCardData } from "@/components/ui/card/types";
import styles from "./page.module.css";

export function StepperDemo() {
    const [quantity, setQuantity] = useState(2);
    return <Stepper quantity={quantity} onChange={setQuantity} />;
}

export function ChipsDemo() {
    const [active, setActive] = useState("Todo");
    const [offersOnly, setOffersOnly] = useState(false);
    const types = ["Todo", "Agua natural", "Agua mineral", "Refrescos"];

    return (
        <div className={styles.row}>
            {types.map((type) => (
                <Chip key={type} label={type} active={active === type} onClick={() => setActive(type)} />
            ))}
            <Chip label="Ofertas" active={offersOnly} onClick={() => setOffersOnly(!offersOnly)} />
        </div>
    );
}

// Productos inventados con los textos de la especificación
const SAMPLE_PRODUCTS: ProductCardData[] = [
    {
        name: "Sta. María natural",
        format: "24 botellas de 355 ml",
        price: "$389",
        unitPrice: "$16.21 por botella",
        notice: "$370 añadiendo 15 más",
    },
    {
        name: "Mayonesa Heinz",
        format: "12 frascos de 397 g",
        price: "$389",
        previousPrice: "$458",
        unitPrice: "$32.42 por frasco",
        badges: [
            { label: "−15%", variant: "filled" },
            { label: "Top ventas", variant: "outline" },
        ],
    },
    {
        name: "Agua mineral con gas",
        format: "24 latas de 500 ml",
        showFrom: true,
        price: "$110.75",
        unitPrice: "$4.61 por lata",
        badges: [{ label: "3×2", variant: "outline" }],
        notice: "Falta 1 para llevarte otra gratis",
    },
    {
        name: "Refresco de cola sin azúcar",
        format: "24 latas de 355 ml",
        price: "$298",
        unitPrice: "$12.42 por lata",
        soldOut: true,
    },
];

export function CardsDemo() {
    // Cantidad de cada producto, por nombre. Record<string, number> es como
    // un Dictionary<string, int> de C#.
    const [quantities, setQuantities] = useState<Record<string, number>>({
        "Mayonesa Heinz": 2,
    });

    function changeQuantity(name: string, newQuantity: number) {
        // Nunca se modifica el estado a mano: se crea un objeto nuevo
        // copiando el anterior ({ ...quantities }) y cambiando una clave.
        // Así React sabe que ha cambiado y vuelve a pintar.
        setQuantities({ ...quantities, [name]: newQuantity });
    }

    return (
        <>
            <h3 className={styles.etiqueta}>Mini tarjeta</h3>
            <div className={styles.carousel}>
                {SAMPLE_PRODUCTS.map((product) => (
                    <MiniCard
                        key={product.name}
                        {...product}
                        // ?? = "si es null o undefined, usa esto" (igual que en C#)
                        quantity={quantities[product.name] ?? 0}
                        onQuantityChange={(newQuantity) => changeQuantity(product.name, newQuantity)}
                    />
                ))}
            </div>

            <h3 className={styles.etiqueta}>Tarjeta lista</h3>
            <div className={styles.cardList}>
                {SAMPLE_PRODUCTS.map((product) => (
                    <ListCard
                        key={product.name}
                        {...product}
                        quantity={quantities[product.name] ?? 0}
                        onQuantityChange={(newQuantity) => changeQuantity(product.name, newQuantity)}
                    />
                ))}
            </div>
        </>
    );
}
