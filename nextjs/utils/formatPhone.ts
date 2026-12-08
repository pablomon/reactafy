// Teléfono de México para leer: "5555379880" → "55 5537 9880".
//
// En México todos los números tienen 10 dígitos. Ciudad de México (55),
// Guadalajara (33) y Monterrey (81) tienen lada de 2 cifras y se agrupan
// 2-4-4; el resto, lada de 3 cifras, 3-3-4 ("222 123 4567").
//
// Solo cambia lo que se VE. En los enlaces tel: va el número sin
// espacios y con prefijo de país (`tel:${callingCode}${phone}`).
//
// Si no son 10 dígitos (otro país, dato raro en Woo) se devuelve tal
// cual: mejor sin formato que con los bloques mal puestos.
const TWO_DIGIT_AREA_CODES = ["55", "33", "81"];

export function formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");

    if (digits.length !== 10) {
        return phone;
    }

    const areaLength = TWO_DIGIT_AREA_CODES.includes(digits.slice(0, 2))
        ? 2
        : 3;

    const area = digits.slice(0, areaLength);
    const middle = digits.slice(areaLength, 6);
    const last = digits.slice(6);

    return `${area} ${middle} ${last}`;
}
