// Musica y efectos de "Hoja de viento", hechos por codigo (sin creditos ni licencias): escribe sonidos/*.wav y
// agrega los clips a escena.voces.json (correr despues de voces.mjs).
//   node herramientas/ejemplos/anime/sintetizar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), T = JSON.parse(fs.readFileSync(path.join(DIR, "tiempos.json"), "utf8"));
const R = 44100, PI2 = 2 * Math.PI, nuevo = (s) => new Float32Array(Math.round(s * R));
let sem = 12345; const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 1073741823.5 - 1; };
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const suma = (d, o, t, g = 1) => { const k = Math.round(t * R); for (let i = 0; i < o.length && k + i < d.length; i++) if (k + i >= 0) d[k + i] += o[i] * g; };
// cuerda pulsada (Karplus-Strong), como un koto
function cuerda(n, dur = 1.8, brillo = 0.5) {
    const P = Math.round(R / midi(n)), b = Float32Array.from({length: P}, azar), o = nuevo(dur); let y = 0;
    for (let i = 0; i < P; i++) { y += (b[i] - y) * (0.3 + brillo * 0.6); b[i] = y; }
    for (let i = 0, j = 0; i < o.length; i++, j = (j + 1) % P) { const s = b[j]; o[i] = s * Math.min(1, (o.length - i) / 2000); b[j] = 0.4985 * (s + b[(j + 1) % P]); }
    return o;
}
// colchon de cuerdas: sierras suaves desafinadas, con ataque y caida lentos
function colchon(notas, dur, ataque = 0.8, caida = 0.9, corte = 0.06) {
    const o = nuevo(dur); let lp = 0, lp2 = 0; const fs_ = notas.flatMap((n) => [-0.07, 0.05, 0.11].map((d) => ({f: midi(n + d), p: Math.abs(azar())})));
    for (let i = 0; i < o.length; i++) { const t = i / R; let s = 0; for (const v of fs_) { v.p = (v.p + v.f / R) % 1; s += 2 * v.p - 1; }
        lp += (s / fs_.length - lp) * corte; lp2 += (lp - lp2) * corte; o[i] = lp2 * Math.min(1, t / ataque) * Math.min(1, (dur - t) / caida); }
    return o;
}
function tambor(f0 = 95, dur = 0.7, golpe = 0.5) { const o = nuevo(dur); let p = 0, lp = 0; for (let i = 0; i < o.length; i++) { const t = i / R, f = f0 * (0.55 + 0.9 * Math.exp(-t * 28)); p += f / R; lp += (azar() - lp) * 0.18; o[i] = (Math.sin(PI2 * p) * Math.exp(-t * 6.5) + lp * golpe * Math.exp(-t * 45)) * Math.min(1, (dur - t) * 20); } return o; }
// ruido filtrado: f(t) = frecuencia de paso, g(t) = volumen, q = resonancia
function soplo(dur, f, g, q = 0.6) { const o = nuevo(dur); let a = 0, b = 0; for (let i = 0; i < o.length; i++) { const t = i / R, w = 2 * Math.sin(Math.PI * Math.min(0.15, f(t) / R)); a += w * b; const h = azar() - a - q * b; b += w * h; o[i] = b * g(t); } return o; }
function campana(f, dur, parciales = [1, 2.76, 5.4, 8.9]) { const o = nuevo(dur); for (let i = 0; i < o.length; i++) { const t = i / R; parciales.forEach((p, k) => { o[i] += Math.sin(PI2 * f * p * t) * Math.exp(-t * (2.2 + k * 2.4)) / (k + 1.4); }); o[i] *= Math.min(1, t * 400); } return o; }
function sala(x, mezcla = 0.3, cola = 0.82) {
    const o = Float32Array.from(x), n = x.length;
    for (const d of [1557, 1617, 1491, 1422, 1277, 1356]) { const b = new Float32Array(d); let j = 0, lp = 0; for (let i = 0; i < n; i++) { const s = b[j]; lp += (s - lp) * 0.55; b[j] = x[i] + lp * cola; j = (j + 1) % d; o[i] += s * mezcla / 3; } }
    return o;
}
function guardar(nombre, x, pico) {
    let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const g = pico / (m || 1), b = Buffer.alloc(44 + x.length * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
    for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), 44 + i * 2);
    fs.mkdirSync(path.join(DIR, "sonidos"), {recursive: true}); fs.writeFileSync(path.join(DIR, "sonidos", nombre + ".wav"), b);
}
const s = (ms) => ms / 1000, FIN = s(T.FIN);

// ---------------------------------------------------------------- musica: calma -> amenaza -> silencio -> carrera -> tajo -> amanecer
const m = nuevo(FIN + 0.1), kt = nuevo(FIN + 0.1), tb = nuevo(FIN + 0.1);
suma(m, colchon([45, 57, 60, 64], 4.4, 1.2, 1), 0, 0.9); suma(m, colchon([41, 53, 57, 60, 64], 4.6, 1, 1.2), 3.7, 0.9);
[[0.8, 69], [1.25, 71], [1.7, 72], [2.6, 76], [3.2, 71], [3.95, 72], [4.4, 69], [4.85, 65], [5.8, 76], [6.2, 77], [6.6, 76], [7.1, 71]].forEach(([t, n], i) => { suma(kt, cuerda(n, 2.4), t, 0.8); if (i % 3 === 0) suma(kt, cuerda(n - 24, 2.6, 0.2), t, 0.5); });
const k = s(T.coloso), o = s(T.ojos), c = s(T.corre), x = s(T.corte), f = s(T.fin);
suma(m, colchon([33, 34, 45, 51], o - k + 0.3, 0.3, 0.3, 0.05), k, 1.5);
[0, 0.62, 1.1, 1.45, 1.75, 2.0, 2.18].forEach((d, i) => suma(tb, tambor(70 + i * 3, 1), k + d, 0.8 + i * 0.05));
[0.05, 0.3, 0.75, 1.0].forEach((d, i) => suma(tb, tambor(48, 0.5, 0.05), o + d, i % 2 ? 0.5 : 0.8));   // latidos
const paso = (x - c) / 16;
for (let i = 0; i < 16; i++) { suma(tb, tambor(i % 4 ? 130 : 80, 0.4, 0.9), c + i * paso, [1, 0.35, 0.6, 0.45][i % 4] * (0.8 + i * 0.02)); suma(kt, cuerda([57, 64, 69, 64, 60, 67, 72, 67][i % 8] + (i > 7 ? 2 : 0), 0.6, 0.9), c + i * paso, 0.8); }
suma(m, colchon([33, 45, 52], x - c, 0.1, 0.05, 0.14), c, 1.1);
suma(m, colchon([41, 53, 60, 64, 69], 2.6, 1.2, 0.8), f + 1.0, 1); suma(m, colchon([36, 48, 55, 60, 64, 67], FIN - f - 3.1, 0.5, 1.4, 0.08), f + 3.1, 1.25);
[[1.7, 72], [2.0, 76], [2.3, 79], [2.7, 84], [3.2, 88], [3.65, 86], [4.1, 84]].forEach(([d, n]) => suma(kt, cuerda(n - 12 + (n > 80 ? 0 : 0), 2.2, 0.7), f + d, 0.8));
const mz = nuevo(FIN); const km = sala(kt, 0.5); for (let i = 0; i < mz.length; i++) mz[i] = m[i] * 1.5 + km[i] * 0.55 + tb[i] * 0.75;
guardar("musica", mz, 0.85);

// ---------------------------------------------------------------- efectos
guardar("viento", soplo(10, (t) => 420 + 260 * Math.sin(PI2 * t / 5) + 120 * Math.sin(PI2 * t / 2), (t) => 0.6 + 0.4 * Math.sin(PI2 * t / 5 - 0.6), 0.5), 0.5);
const tr = soplo(2.6, (t) => 900 * Math.exp(-t * 2) + 70, (t) => Math.exp(-t * 1.7) * (1 + 0.6 * Math.sin(t * 31) * Math.sin(t * 17)) * Math.min(1, t * 60), 0.7); guardar("trueno", sala(tr, 0.4), 0.9);
const gr = nuevo(2.4); for (let i = 0, p = 0; i < gr.length; i++) { const t = i / R; p += (58 - 12 * t + 5 * Math.sin(PI2 * 7 * t)) / R; const q = (p % 1) * 2 - 1; gr[i] = Math.tanh(2.2 * (q + 0.5 * Math.sin(PI2 * p * 1.51) + azar() * 0.25)) * Math.min(1, t * 3) * Math.min(1, (2.4 - t) * 1.2); } { let lp = 0; for (let i = 0; i < gr.length; i++) { lp += (gr[i] - lp) * 0.09; gr[i] = lp; } } guardar("coloso", sala(gr, 0.5), 0.85);
const br = campana(1760, 1.6); suma(br, campana(2637, 1.4), 0.06, 0.6); guardar("destello", sala(br, 0.4), 0.6);
const tj = nuevo(2.6); suma(tj, soplo(0.35, (t) => 500 + 9000 * t, (t) => Math.sin(Math.PI * t / 0.35) ** 2, 0.4), 0, 1.6); suma(tj, campana(3100, 2, [1, 1.48, 2.09, 2.7]), 0.18, 0.55); suma(tj, tambor(62, 1.6, 1.5), 0.2, 1.8); guardar("tajo", sala(tj, 0.35), 0.95);
const pa = nuevo(0.2); suma(pa, soplo(0.2, (t) => 900, (t) => Math.exp(-t * 34), 0.8), 0); guardar("paso", pa, 0.6);
const ab = nuevo(2.6); suma(ab, campana(2093, 2.4), 0, 0.5); suma(ab, tambor(45, 2.2, 1), 0.35, 1.6); suma(ab, soplo(2.4, (t) => 300 + 2600 * Math.exp(-t * 1.4), (t) => Math.exp(-t * 1.5) * Math.min(1, t * 8), 0.6), 0.3, 0.8); guardar("quiebre", sala(ab, 0.4), 0.9);

// ---------------------------------------------------------------- clips de la escena (despues de las voces)
const arch = path.join(DIR, "escena.voces.json");
if (fs.existsSync(arch)) {
    const e = JSON.parse(fs.readFileSync(arch, "utf8")), q = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.round(t), volumen, ...extra});
    const base = JSON.parse(fs.readFileSync(path.join(DIR, "escena.json"), "utf8"));
    e.dialogos = base.dialogos.map((d, i) => ({...d, hasta: Math.max(d.hasta, e.dialogos[i].hasta)}));
    const pasos = []; for (let t = T.corre + 60; t < T.corte - 100; t += 240) pasos.push(q("Paso", t, 0.5));
    e.sonidos = [...(e.sonidos || []).filter((z) => /^voz /.test(z.sonido)), q("Música: Hoja de viento", 0, 0.7), q("Viento", 0, 0.45, {recorte: [0, T.coloso], fundido: {entrada: 500, salida: 500}}), q("Viento", T.fin + 300, 0.4, {recorte: [0, T.FIN - T.fin - 300], fundido: {entrada: 800, salida: 900}}),
        q("Trueno", T.coloso + 330, 0.8), q("Trueno", T.coloso + 1080, 0.7), q("Coloso", T.coloso + 1000, 0.7, {recorte: [0, 1400], fundido: {entrada: 0, salida: 150}}), q("Destello", T.ojos + 480, 0.7), ...pasos, q("Tajo", T.corte - 200, 0.95), q("Quiebre", T.fin + 330, 0.75)];
    fs.writeFileSync(arch, JSON.stringify(e)); console.log("clips:", e.sonidos.length);
}
