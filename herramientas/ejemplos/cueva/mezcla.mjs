// Mezcla de prueba de todo el audio de "Trece" (las 10 escenas seguidas), para escucharla sin el editor y medir niveles.
// Lee los clips de escena_N.json y los WAV locales. Hace lo mismo que el editor con t, recorte, fundido y volumen.
//   node herramientas/ejemplos/cueva/mezcla.mjs  -> sonidos/mezcla_previa.wav + niveles de voz y fondo por escena
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), R = 44100;
const ARCH_EL = {"gota": "gota", "respiración": "respiracion", "salpicadura": "salpicadura", "lápiz": "lapiz", "corriente": "corriente", "burbujas": "burbujas", "lluvia": "lluvia", "trueno": "trueno", "aire": "aire", "bomba": "bomba", "viento": "viento", "grillos": "grillos", "ambiente": "cueva"};
const ARCH = {"Cueva: gota suave": "sonidos/gota_suave.wav", "Cueva: respiración suave": "sonidos/respiracion_suave.wav", "Cueva: salpicadura suave": "sonidos/salpicadura_suave.wav", "Cueva: lápiz suave": "sonidos/lapiz_suave.wav", "Cueva: corriente suave": "sonidos/corriente_suave.wav", "Cueva: burbujas suave": "sonidos/burbujas_suave.wav", "Cueva: ambiente": "sonidos/cueva.wav", "Cueva: respiración": "sonidos/respiracion.wav", "Cueva: lápiz": "sonidos/lapiz.wav", "Voz: niño": "voces/tomas/nino.wav", "Voz: buzo": "voces/tomas/buzo.wav", "Voz: escena 7b": "voces/tomas/escena_7.wav"};
const archivo = (s) => ARCH[s] || (s.startsWith("Cueva (EL): ") ? `sonidos_el_norm/${ARCH_EL[s.slice(12)]}.wav` : s.startsWith("Música (LD): escena ") ? `sonidos_el_norm/ld_${s.slice(20)}.wav` : s.startsWith("Voz: escena ") ? `voces/tomas/escena_${s.slice(12)}.wav` : s.startsWith("Música: escena ") ? `sonidos/musica_${s.slice(15)}.wav` : `sonidos/${s.slice(7)}.wav`);
const cache = {};
const leer = (s) => { if (cache[s]) return cache[s]; const b = fs.readFileSync(path.join(DIR, archivo(s)));
    let o = 12, sr = 0, d = null; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { d = b.subarray(o + 8, o + 8 + n); break; } o += 8 + n + (n % 2); }
    const m = d.length / 2, x = new Float32Array(Math.round(m * R / sr)); for (let i = 0; i < x.length; i++) { const p = i * sr / R, k = Math.floor(p), f = p - k; x[i] = ((k < m ? d.readInt16LE(k * 2) : 0) * (1 - f) + (k + 1 < m ? d.readInt16LE((k + 1) * 2) : 0) * f) / 32768; }
    return (cache[s] = x); };
const escenas = Array.from({length: 10}, (_, i) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${i + 1}.json`), "utf8")));
const total = escenas.reduce((a, e) => a + e.duracion, 0), V = new Float32Array(Math.ceil(total / 1000 * R)), F = new Float32Array(V.length);
let t0 = 0;
for (const e of escenas) {
    for (const c of e.sonidos || []) { const x = leer(c.sonido), [a, b] = c.recorte || [0, x.length / R * 1000], ia = Math.round(a / 1000 * R), ib = Math.min(x.length, Math.round(b / 1000 * R));
        const fe = ((c.fundido || {}).entrada || 0) / 1000 * R, fs_ = ((c.fundido || {}).salida || 0) / 1000 * R, ini = Math.round((t0 + c.t) / 1000 * R), fin = Math.round((t0 + e.duracion) / 1000 * R), dst = c.sonido.startsWith("Voz") ? V : F;
        for (let i = ia; i < ib; i++) { const k = ini + i - ia; if (k >= fin) break; const u = i - ia, w = ib - 1 - i; dst[k] += x[i] * (c.volumen ?? 1) * Math.min(1, fe ? u / fe : 1, fs_ ? w / fs_ : 1); } }
    t0 += e.duracion; }
const db = (x, a, b) => { let s = 0, n = 0; for (let i = a; i < b; i++) { s += x[i] * x[i]; n++; } return Math.round(20 * Math.log10(Math.sqrt(s / Math.max(1, n)) + 1e-9)); };
// voz: solo donde suena; fondo: medido en esos mismos tramos
t0 = 0; let pico = 0;
for (const e of escenas) { const a = Math.round(t0 / 1000 * R), b = Math.round((t0 + e.duracion) / 1000 * R); let sv = 0, sf = 0, n = 0;
    for (let i = a; i < b; i++) if (Math.abs(V[i]) > 0.02) { sv += V[i] * V[i]; sf += F[i] * F[i]; n++; }
    console.log(e.nombre.padEnd(20), "voz", Math.round(10 * Math.log10(sv / n)), "dB · fondo bajo la voz", Math.round(10 * Math.log10(sf / n)), "dB · fondo solo", db(F, a, b), "dB"); t0 += e.duracion; }
const M = V.map((v, i) => v + F[i]); for (const v of M) pico = Math.max(pico, Math.abs(v));
console.log("pico de la mezcla:", pico.toFixed(2), pico > 1 ? "(se satura: hay que bajar)" : "");
const g = 0.9 / Math.max(1, pico), buf = Buffer.alloc(44 + M.length * 2);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + M.length * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(M.length * 2, 40);
for (let i = 0; i < M.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, M[i] * g)) * 32767), 44 + i * 2);
fs.writeFileSync(path.join(DIR, "sonidos", "mezcla_previa.wav"), buf); console.log("sonidos/mezcla_previa.wav", (total / 1000).toFixed(1), "s");
