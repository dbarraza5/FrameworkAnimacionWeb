// Sintesis de sonido por codigo (musica y efectos originales, sin creditos ni licencias). Salen del ejemplo "anime".
import fs from "fs";
import path from "path";
const PI2 = 2 * Math.PI;
export const R = 44100, nuevo = (s) => new Float32Array(Math.round(s * R));
let sem = 12345; const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 1073741823.5 - 1; };
export const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
export const suma = (d, o, t, g = 1) => { const k = Math.round(t * R); for (let i = 0; i < o.length && k + i < d.length; i++) if (k + i >= 0) d[k + i] += o[i] * g; };
// cuerda pulsada (Karplus-Strong), como un koto
export function cuerda(n, dur = 1.8, brillo = 0.5) {
    const P = Math.round(R / midi(n)), b = Float32Array.from({length: P}, azar), o = nuevo(dur); let y = 0;
    for (let i = 0; i < P; i++) { y += (b[i] - y) * (0.3 + brillo * 0.6); b[i] = y; }
    for (let i = 0, j = 0; i < o.length; i++, j = (j + 1) % P) { const s = b[j]; o[i] = s * Math.min(1, (o.length - i) / 2000); b[j] = 0.4985 * (s + b[(j + 1) % P]); }
    return o;
}
// colchon de cuerdas: sierras suaves desafinadas, con ataque y caida lentos
export function colchon(notas, dur, ataque = 0.8, caida = 0.9, corte = 0.06) {
    const o = nuevo(dur); let lp = 0, lp2 = 0; const fs_ = notas.flatMap((n) => [-0.07, 0.05, 0.11].map((d) => ({f: midi(n + d), p: Math.abs(azar())})));
    for (let i = 0; i < o.length; i++) { const t = i / R; let s = 0; for (const v of fs_) { v.p = (v.p + v.f / R) % 1; s += 2 * v.p - 1; }
        lp += (s / fs_.length - lp) * corte; lp2 += (lp - lp2) * corte; o[i] = lp2 * Math.min(1, t / ataque) * Math.min(1, (dur - t) / caida); }
    return o;
}
export function tambor(f0 = 95, dur = 0.7, golpe = 0.5) { const o = nuevo(dur); let p = 0, lp = 0; for (let i = 0; i < o.length; i++) { const t = i / R, f = f0 * (0.55 + 0.9 * Math.exp(-t * 28)); p += f / R; lp += (azar() - lp) * 0.18; o[i] = (Math.sin(PI2 * p) * Math.exp(-t * 6.5) + lp * golpe * Math.exp(-t * 45)) * Math.min(1, (dur - t) * 20); } return o; }
// ruido filtrado: f(t) = frecuencia de paso, g(t) = volumen, q = resonancia
export function soplo(dur, f, g, q = 0.6) { const o = nuevo(dur); let a = 0, b = 0; for (let i = 0; i < o.length; i++) { const t = i / R, w = 2 * Math.sin(Math.PI * Math.min(0.15, f(t) / R)); a += w * b; const h = azar() - a - q * b; b += w * h; o[i] = b * g(t); } return o; }
export function campana(f, dur, parciales = [1, 2.76, 5.4, 8.9]) { const o = nuevo(dur); for (let i = 0; i < o.length; i++) { const t = i / R; parciales.forEach((p, k) => { o[i] += Math.sin(PI2 * f * p * t) * Math.exp(-t * (2.2 + k * 2.4)) / (k + 1.4); }); o[i] *= Math.min(1, t * 400); } return o; }
export function sala(x, mezcla = 0.3, cola = 0.82) {
    const o = Float32Array.from(x), n = x.length;
    for (const d of [1557, 1617, 1491, 1422, 1277, 1356]) { const b = new Float32Array(d); let j = 0, lp = 0; for (let i = 0; i < n; i++) { const s = b[j]; lp += (s - lp) * 0.55; b[j] = x[i] + lp * cola; j = (j + 1) % d; o[i] += s * mezcla / 3; } }
    return o;
}
export function guardar(carpeta, nombre, x, pico) {
    let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const g = pico / (m || 1), b = Buffer.alloc(44 + x.length * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
    for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), 44 + i * 2);
    fs.mkdirSync(carpeta, {recursive: true}); fs.writeFileSync(path.join(carpeta, nombre + ".wav"), b);
}
