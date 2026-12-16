// Efectos de dentro de la cueva, suavizados (2026-12-15).
// Al usuario le sonaban "chillones" o "a lija": tenían demasiados agudos.
// Lee los WAV de sonido.mjs, les corta los agudos con un pasa bajos de 4 polos y los guarda como "<nombre>_suave.wav".
// La gota se rehace más grave: un "plop" corto en vez de dos campanas agudas.
//   node herramientas/ejemplos/cueva/suave.mjs
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {R, nuevo, suma, sala, guardar} from "../comun/sintesis.mjs";
const SON = path.join(path.dirname(fileURLToPath(import.meta.url)), "sonidos");

function leer(nombre) {
    const b = fs.readFileSync(path.join(SON, nombre + ".wav"));
    let o = 12, ch = 1, data = null;
    while (o < b.length) { const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") ch = b.readUInt16LE(o + 10); if (id === "data") { data = b.subarray(o + 8, o + 8 + n); break; } o += 8 + n + (n & 1); }
    const N = data.length / 2 / ch, x = new Float32Array(N);
    for (let i = 0; i < N; i++) x[i] = data.readInt16LE(i * 2 * ch) / 32768;
    return x;
}
// pasa bajos Butterworth (biquad), aplicado dos veces = 4 polos
function pasaBajos(x, fc, veces = 2) {
    const w = 2 * Math.PI * fc / R, al = Math.sin(w) / Math.SQRT2, c = Math.cos(w), a0 = 1 + al;
    const b0 = (1 - c) / 2 / a0, b1 = (1 - c) / a0, b2 = b0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
    let y = x;
    for (let v = 0; v < veces; v++) { const s = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        for (let i = 0; i < y.length; i++) { const o = b0 * y[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = o; s[i] = o; } y = s; }
    return y;
}
// [archivo de sonido.mjs, corte en Hz, pico]
const LISTA = [["respiracion", 1600, 0.5], ["salpicadura", 1800, 0.8], ["lapiz", 1300, 0.45], ["corriente", 1400, 0.6], ["burbujas", 1700, 0.6]];
for (const [n, fc, pico] of LISTA) guardar(SON, n + "_suave", pasaBajos(leer(n), fc), pico);

// gota: "plop" grave (el tono sube rápido, como una gota que cae en agua quieta), con eco de cueva
const g = nuevo(1.6);
const plop = (f0, f1, d) => { const o = nuevo(d); let p = 0; for (let i = 0; i < o.length; i++) { const t = i / R, u = t / d; p += (f0 + (f1 - f0) * Math.min(1, u * 3)) / R; o[i] = Math.sin(2 * Math.PI * p) * Math.min(1, t * 2000) * Math.exp(-t * 38); } return o; };
suma(g, plop(380, 760, 0.16), 0, 0.9); suma(g, plop(300, 520, 0.12), 0.05, 0.25);
guardar(SON, "gota_suave", pasaBajos(sala(g, 0.6, 0.84), 2200), 0.55);
