// "Sin una gota" (Vuelo 143), fase 7: la musica, desde la muestra "Suspenso electronico" (ElevenLabs Music v2.5, 30 s,
// generada 2026-12-23, elegida por el usuario). musica/s.wav = esa muestra en WAV 44,1 kHz mono.
//   node musica.mjs   -> musica/tema.wav (todo el video) y sonidos/musica2_N.wav (un tramo por escena; ambiente.mjs los agrega)
// La muestra tiene un pulso de 0 a 22,5 s y despues un colchon en calma que se apaga. Se arma un tema de 139,5 s:
//  - el pulso se repite en bucles de L = 14,128 s (10 compases de 4 pulsos de ~353 ms; medido por correlacion) con
//    fundidos cruzados de igual potencia, y su paso natural al colchon (22,5 s) cae justo al empezar la escena 8;
//  - el colchon (23-27,5 s) se repite hasta el final, mas fuerte (+COLCHON dB) para que se oiga en el cierre, y termina con la cola original.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), R = 44100;
const ESCENAS = [13400, 19900, 16900, 13700, 11600, 13400, 14600, 36000];   // duraciones (ms); si cambian en los generadores, cambiarlas aca
const L = 14.128, A = 1.5, PASO = 22.5, CRUCE = 0.5, COLCHON = 16;
function leer(f) { const b = fs.readFileSync(f); let o = 12; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
    if (id === "data") { const x = new Float32Array(k / 2); for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(o + 8 + i * 2) / 32768; return x; } o += 8 + k + (k % 2); } }
function escribir(f, x) { const buf = Buffer.alloc(44 + x.length * 2); buf.write("RIFF", 0); buf.writeUInt32LE(36 + x.length * 2, 4); buf.write("WAVEfmt ", 8);
    buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write("data", 36); buf.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); fs.writeFileSync(f, buf); }
const s = leer(path.join(DIR, "musica", "s.wav"));
const total = ESCENAS.reduce((a, b) => a + b, 0) / 1000, ini8 = (total * 1000 - ESCENAS[7]) / 1000;
const y = new Float32Array(Math.round(total * R));
// pega s[a..b) (segundos de la muestra) en el tema desde g, con fundidos de entrada/salida (igual potencia) y ganancia
const pegar = (g, a, b, fe, fs_, gan = 1) => { const n = Math.round((b - a) * R), i0 = Math.round(a * R), k0 = Math.round(g * R), Fe = fe * R, Fs = fs_ * R;
    for (let i = 0; i < n; i++) { const k = k0 + i; if (k < 0 || k >= y.length || i0 + i >= s.length) continue;
        const w = Math.min(1, Fe ? Math.sin(Math.PI / 2 * Math.min(1, i / Fe)) : 1, Fs ? Math.sin(Math.PI / 2 * Math.min(1, (n - 1 - i) / Fs)) : 1);
        y[k] += s[i0 + i] * w * gan; } };
// 1) el pulso: la ultima copia es la muestra original, alineada para que su paso al colchon caiga al empezar la escena 8
const desp = ini8 - PASO, finBucles = desp + A;             // desde finBucles suena la muestra tal cual (A .. PASO)
pegar(finBucles - CRUCE / 2, A - CRUCE / 2, PASO, CRUCE, 0);   // corta en PASO: el colchon sigue de corrido
// hacia atras, bucles de L terminados en finBucles (cada uno A .. A+L de la muestra), cruzados en las uniones
for (let g1 = finBucles; g1 > 0; g1 -= L) { const g0 = g1 - L, primero = g0 <= 0;
    pegar(g0 - CRUCE / 2, A - CRUCE / 2, A + L + CRUCE / 2, primero ? 1.0 : CRUCE, CRUCE); }
// la entrada: los primeros 1,2 s suben desde cero
for (let i = 0; i < 1.2 * R; i++) y[i] *= Math.sin(Math.PI / 2 * i / (1.2 * R));
// 2) el colchon: desde la escena 8, copias de 23-27,5 s (+COLCHON dB) cruzadas 1,5 s; al final, la cola original que se apaga
const gan = Math.pow(10, COLCHON / 20), C0 = 23, C1 = 27.5, CC = 1.5, cola = 6;
pegar(ini8, PASO, C1, 0, CC, 1);           // el paso natural (contiguo al pulso) y sube el colchon
const subida = (t) => 1 + (gan - 1) * Math.min(1, Math.max(0, (t - ini8 - 0.5) / 3));
for (let g = ini8 + (C1 - PASO) - CC; g < total - cola; g += (C1 - C0) - CC) pegar(g, C0, C1, CC, CC, 1);
pegar(total - cola - CC, 30 - cola - CC, 30, CC, 0, 1);
for (let k = Math.round(ini8 * R); k < y.length; k++) y[k] *= subida(k / R);
// la muestra es casi toda bajo profundo (< 150 Hz), que en parlantes chicos no suena y queda tapado por la voz (el usuario no la oia,
// 2026-12-23): paso alto de 2 polos (biquad) en PASO_ALTO Hz, y despues el nivel a -20 dB RMS en el pulso, como los efectos
const PASO_ALTO = 140; { const w = 2 * Math.PI * PASO_ALTO / R, al = Math.sin(w) / (2 * Math.SQRT1_2), c = Math.cos(w), a0 = 1 + al;
    const b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, b2 = (1 + c) / 2 / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let k = 0; k < y.length; k++) { const v = y[k], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[k] = o; } }
let q = 0; const nP = Math.round(ini8 * R); for (let k = 0; k < nP; k++) q += y[k] * y[k];
let g = Math.pow(10, -20 / 20) / Math.sqrt(q / nP), pico = 0; for (const v of y) pico = Math.max(pico, Math.abs(v * g)); if (pico > 0.95) g *= 0.95 / pico;
for (let k = 0; k < y.length; k++) y[k] *= g;
escribir(path.join(DIR, "musica", "tema.wav"), y);
fs.mkdirSync(path.join(DIR, "sonidos"), {recursive: true});
let t = 0; ESCENAS.forEach((d, i) => { escribir(path.join(DIR, "sonidos", `musica2_${i + 1}.wav`), y.subarray(Math.round(t / 1000 * R), Math.round((t + d) / 1000 * R))); t += d; });
console.log(`musica/tema.wav ${total.toFixed(1)} s (pulso hasta ${ini8.toFixed(1)} s, colchon despues) · 8 tramos en sonidos/musica2_N.wav`);
