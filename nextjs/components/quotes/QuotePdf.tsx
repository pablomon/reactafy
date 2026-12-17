import { Document, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

import type { Quote } from "@/types/quote";
import { formatDate } from "@/utils/formatDate";
import { formatPrice } from "@/utils/formatPrice";

// PDF de una cotización. SOLO SERVIDOR: lo usa
// app/api/quotes/[id]/pdf/route.ts.
//
// Se escribe con componentes de @react-pdf/renderer (<Page>, <View>,
// <Text>), no con HTML: la librería dibuja el PDF ella misma, sin abrir
// un navegador en el servidor. Por eso los estilos se parecen a CSS pero
// son un subconjunto (flexbox sí; clases y CSS Modules no). Sería como
// generar el PDF con QuestPDF en C#: describes el documento en código.
//
// Diseño: el de la cotización que ya usan hoy en WordPress (logo,
// "Cotización", fecha, líneas con foto, Subtotal, Tasas, Envío, nota y
// "Precio estimado"), más número, cliente y quién la hizo.

// Colores de globals.css (aquí no llegan las variables CSS)
const COLOR_MAIN = "#000d39";
const COLOR_SURFACE = "#ebf3ff";
const COLOR_MUTED = "#4b5263";
const COLOR_BORDER = "#c9d2e3";

const styles = StyleSheet.create({
    page: {
        paddingVertical: 40,
        paddingHorizontal: 48,
        fontFamily: "Helvetica",
        fontSize: 10,
        color: COLOR_MAIN,
    },
    header: { alignItems: "center", marginBottom: 16 },
    // 32 pt entre el logo y "Cotización" (Pablo, 2026-12-16: 16 se quedaba corto)
    logo: { width: 140, marginBottom: 32 },
    title: { fontSize: 22, fontFamily: "Helvetica-Bold", marginBottom: 4 },
    number: { fontSize: 12, fontFamily: "Helvetica-Bold", marginBottom: 2 },
    muted: { color: COLOR_MUTED },
    meta: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 8,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLOR_BORDER,
        marginBottom: 8,
    },
    line: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: COLOR_BORDER,
    },
    photo: { width: 44, height: 44, marginRight: 12, objectFit: "contain" },
    photoGap: { width: 44, marginRight: 12 },
    lineText: { flexGrow: 1, flexShrink: 1 },
    lineName: { fontSize: 11, fontFamily: "Helvetica-Bold" },
    lineAmount: { width: 90, textAlign: "right", fontSize: 11, fontFamily: "Helvetica-Bold" },
    totals: { marginTop: 16 },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 6,
        paddingHorizontal: 8,
        backgroundColor: COLOR_SURFACE,
        marginBottom: 2,
    },
    note: { marginTop: 10, marginBottom: 10, color: COLOR_MUTED, fontSize: 9 },
    grandTotal: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLOR_BORDER,
        fontSize: 12,
        fontFamily: "Helvetica-Bold",
    },
});

// Imágenes ya convertidas a PNG por la ruta (react-pdf no lee WebP)
export type QuotePdfImages = {
    logo: Buffer | null;
    // Por índice de línea; null si no hay foto o no se pudo leer
    lines: (Buffer | null)[];
};

type QuotePdfProps = {
    quote: Quote;
    images: QuotePdfImages;
    timeZone: string;
};

function QuotePdf({ quote, images, timeZone }: QuotePdfProps) {
    // Del texto "217700" + moneda al formato de la web: "$2,177"
    const money = (amount: string) =>
        formatPrice({ amount, currency: quote.currency, minorUnit: quote.minorUnit });

    return (
        <Document
            title={quote.customerName ? `${quote.number} · ${quote.customerName}` : quote.number}
            author="Aguafy"
        >
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    {/* eslint-disable-next-line jsx-a11y/alt-text -- <Image> de react-pdf no es un <img>: no lleva alt */}
                    {images.logo && <Image src={images.logo} style={styles.logo} />}
                    <Text style={styles.title}>Cotización</Text>
                    <Text style={styles.number}>{quote.number}</Text>
                    <Text style={styles.muted}>{formatDate(quote.createdAt, timeZone, true)}</Text>
                </View>

                <View style={styles.meta}>
                    {/* El nombre es opcional: sin él, no se pinta la línea */}
                    {quote.customerName ? (
                        <Text>
                            Cliente: <Text style={{ fontFamily: "Helvetica-Bold" }}>{quote.customerName}</Text>
                        </Text>
                    ) : null}
                    <Text style={styles.muted}>Atendido por {quote.employee.name}</Text>
                </View>

                {quote.lines.map((line, index) => {
                    const image = images.lines[index];

                    return (
                        // wrap={false}: una línea nunca se parte entre dos páginas
                        <View key={index} style={styles.line} wrap={false}>
                            {image ? (
                                // eslint-disable-next-line jsx-a11y/alt-text -- ver arriba
                                <Image src={image} style={styles.photo} />
                            ) : (
                                <View style={styles.photoGap} />
                            )}

                            <View style={styles.lineText}>
                                <Text style={styles.lineName}>{line.name}</Text>
                                {line.format !== "" && <Text style={styles.muted}>{line.format}</Text>}
                                <Text style={styles.muted}>
                                    {line.isGift
                                        ? `${line.quantity} × regalo`
                                        : `${line.quantity} × ${money(line.unitPrice)}`}
                                </Text>
                            </View>

                            <Text style={styles.lineAmount}>
                                {line.isGift ? "Regalo" : money(line.lineTotal)}
                            </Text>
                        </View>
                    );
                })}

                <View style={styles.totals} wrap={false}>
                    <View style={styles.totalRow}>
                        <Text>Subtotal</Text>
                        <Text>{money(quote.totals.subtotal)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                        <Text>Tasas</Text>
                        <Text>{money(quote.totals.tax)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                        <Text>Envío</Text>
                        <Text>Se calcula al hacer el pedido</Text>
                    </View>

                    <Text style={styles.note}>
                        Los gastos de envío y las promociones se calculan en el momento de pago.
                    </Text>

                    <View style={styles.grandTotal}>
                        <Text>Precio estimado</Text>
                        <Text>{money(quote.totals.total)}</Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
}

// Devuelve el PDF entero en memoria. Una cotización son unas pocas
// páginas: no hace falta ir mandándolo por trozos (stream).
export function renderQuotePdf(props: QuotePdfProps): Promise<Buffer> {
    return renderToBuffer(<QuotePdf {...props} />);
}
