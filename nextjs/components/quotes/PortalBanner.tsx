import styles from "./PortalBanner.module.css";

// Franja fija arriba del todo en el portal de cotizaciones. Es la misma
// web que la tienda, con los mismos colores: sin esta franja un empleado
// (o alguien que reciba un pantallazo) podría confundir los precios
// internos con los de aguafy.com.
export default function PortalBanner() {
    return (
        <div className={styles.banner} role="note">
            Portal de cotizaciones · Uso interno de Aguafy
        </div>
    );
}
