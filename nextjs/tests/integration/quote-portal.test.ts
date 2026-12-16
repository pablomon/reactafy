import { describe, expect, it } from "vitest";

import { parseStorefrontMode } from "@/config/mode";
import type { Cart, CartLine } from "@/types/cart";
import { buildQuoteDraft } from "@/utils/quoteDraft";
import { isWordPressAsset } from "@/utils/security/isWordPressAsset";

// Portal de cotizaciones: las piezas puras (sin red) que deciden qué
// modo tiene la web, qué imágenes se descargan y qué se guarda en la
// cotización. Quién entra lo decide WordPress (staff.php).

describe("parseStorefrontMode (qué web es el despliegue)", () => {
    it.each([undefined, "", "shop"])("%j → tienda", (value) => {
        expect(parseStorefrontMode(value)).toBe("shop");
    });

    it("quotes → portal", () => {
        expect(parseStorefrontMode("quotes")).toBe("quotes");
    });

    it.each(["quote", "QUOTES", "portal", " quotes"])("una errata (%j) para la compilación", (value) => {
        expect(() => parseStorefrontMode(value)).toThrow();
    });
});

describe("isWordPressAsset (SSRF en las fotos del PDF)", () => {
    const wp = "https://wp.test";

    it("foto de uploads del mismo WordPress → sí", () => {
        expect(isWordPressAsset("https://wp.test/wp-content/uploads/2026/01/a.webp", wp)).toBe(true);
    });

    it.each([
        "http://wp.test/wp-content/uploads/a.webp",
        "https://wp.test.evil.com/wp-content/uploads/a.webp",
        "https://wp.test:8443/wp-content/uploads/a.webp",
        "https://wp.test/wp-admin/admin-ajax.php",
        "http://169.254.169.254/latest/meta-data/",
        "http://localhost:3000/api/quotes/",
        "file:///etc/passwd",
        "no es una url",
        "",
    ])("%j → no", (url) => {
        expect(isWordPressAsset(url, wp)).toBe(false);
    });

    it("sin URL de WordPress configurada → no", () => {
        expect(isWordPressAsset("https://wp.test/wp-content/uploads/a.webp", undefined)).toBe(false);
    });
});

const MXN = { currency: "MXN", minorUnit: 2 };

function line(overrides: Partial<CartLine>): CartLine {
    return {
        key: "k",
        id: 10,
        quantity: 7,
        name: "HEINZ aderezo de Mayonesa",
        images: [{ id: 1, src: "https://wp.test/wp-content/uploads/a.webp", thumbnail: "https://wp.test/wp-content/uploads/a-150.webp", alt: "" }],
        variation: [{ raw_attribute: "pa_envase", attribute: "Envase", value: "Sobre" }],
        prices: { price: { amount: "31100", ...MXN } },
        totals: {
            line_subtotal: { amount: "217700", ...MXN },
            line_total: { amount: "187672", ...MXN },
            line_total_tax: { amount: "30028", ...MXN },
        },
        isGift: false,
        promo: null,
        unitNoun: null,
        ...overrides,
    };
}

function cart(items: CartLine[]): Cart {
    return {
        items,
        items_count: items.length,
        crossSells: [],
        totals: {
            total_items: { amount: "187672", ...MXN },
            total_price: { amount: "217700", ...MXN },
            total_tax: { amount: "30028", ...MXN },
        },
    };
}

describe("buildQuoteDraft (carrito → cotización)", () => {
    it("carrito vacío o sin totales → nada que cotizar", () => {
        expect(buildQuoteDraft(null, "Hotel")).toBeNull();
        expect(buildQuoteDraft(cart([]), "Hotel")).toBeNull();
        expect(buildQuoteDraft({ ...cart([line({})]), totals: null }, "Hotel")).toBeNull();
    });

    it("copia totales, moneda y cliente", () => {
        const draft = buildQuoteDraft(cart([line({})]), "Hotel Marquis");

        expect(draft).toMatchObject({
            customerName: "Hotel Marquis",
            currency: "MXN",
            minorUnit: 2,
            totals: { subtotal: "187672", tax: "30028", total: "217700" },
        });
    });

    it("la línea lleva el total con tasas y el precio efectivo por unidad", () => {
        const [quoteLine] = buildQuoteDraft(cart([line({})]), "Hotel")!.lines;

        expect(quoteLine).toMatchObject({
            productId: 10,
            name: "HEINZ aderezo de Mayonesa",
            quantity: 7,
            isGift: false,
            lineTotal: "217700",       // 187672 + 30028
            unitPrice: "31100",        // 217700 / 7
            image: "https://wp.test/wp-content/uploads/a-150.webp",
        });
    });

    it("la unidad de regalo se marca como regalo", () => {
        const gift = line({
            quantity: 1,
            isGift: true,
            totals: {
                line_subtotal: { amount: "0", ...MXN },
                line_total: { amount: "0", ...MXN },
                line_total_tax: { amount: "0", ...MXN },
            },
        });

        const [, quoteGift] = buildQuoteDraft(cart([line({}), gift]), "Hotel")!.lines;

        expect(quoteGift).toMatchObject({ isGift: true, lineTotal: "0", unitPrice: "0" });
    });

    it("sin foto → imagen vacía", () => {
        const [quoteLine] = buildQuoteDraft(cart([line({ images: [] })]), "Hotel")!.lines;

        expect(quoteLine.image).toBe("");
    });
});
