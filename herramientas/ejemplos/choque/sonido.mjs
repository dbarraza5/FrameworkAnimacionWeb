// Musica y efectos de "Choque en el cañón", hechos por codigo. Escribe sonidos/*.wav y pone los clips en escena.voces.json.
//   node herramientas/ejemplos/choque/sonido.mjs        (despues de generar.mjs; otra vez despues de voces.mjs)
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, nuevo, suma, cuerda, colchon, tambor, soplo, campana, sala, guardar} from "../comun/sintesis.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url)), T = JSON.parse(fs.readFileSync(path.join(DIR, "tiempos.json"), "utf8")), SON = path.join(DIR, "sonidos");
const s = (ms) => ms / 1000, FIN = s(T.FIN);
// bajo electrico distorsionado
const bajo = (n, dur) => { const o = nuevo(dur), f = 440 * 2 ** ((n - 69) / 12); let p = 0, lp = 0; for (let i = 0; i < o.length; i++) { p = (p + f / R) % 1; const t = i / R; lp += (Math.tanh(3 * (2 * p - 1) + Math.sin(p * 6.2832)) - lp) * (0.05 + 0.14 * Math.exp(-t * 9)); o[i] = lp * Math.min(1, t * 300) * Math.min(1, (dur - t) * 40); } return o; };
const caja = () => { const o = soplo(0.2, () => 3200, (t) => Math.exp(-t * 22), 0.9); suma(o, tambor(190, 0.2, 0.4), 0, 0.7); return o; };

// ---------------------------------------------------------------- musica (mi menor, 152 pulsos por minuto en la pelea)
const m = nuevo(FIN), k = nuevo(FIN), b = nuevo(FIN), P = 60 / 152 / 2;
suma(m, colchon([40, 47, 52, 55], 6.3, 1.5, 0.4), 0, 1);
[[0.7, 64], [1.5, 67], [2.2, 66], [2.9, 59], [3.45, 64], [4.75, 71], [5.2, 70]].forEach(([t, n]) => suma(k, cuerda(n, 2.4, 0.6), t, 0.9));
[[3.4, 60], [4.7, 60], [5.6, 75], [5.8, 80], [6.0, 85]].forEach(([t, f]) => suma(b, tambor(f, 1), t, 0.9));
const ritmo = (a, z, notas, fuerza) => { let i = 0; for (let t = s(a); t < s(z) - 0.05; t += P, i++) { const c = i % 8; suma(m, bajo(notas[Math.floor(i / 8) % notas.length] + (c === 3 || c === 6 ? 12 : c === 7 ? 10 : 0), P * 0.9), t, 0.55 * fuerza); if (c === 0 || c === 3 || c === 5) suma(b, tambor(78, 0.4, 0.8), t, fuerza); if (c === 2 || c === 6) suma(b, caja(), t, 0.8 * fuerza); suma(k, cuerda([64, 67, 71, 74, 71, 67, 76, 71][c] + (Math.floor(i / 16) % 2 ? 2 : 0), 0.4, 1), t, 0.55 * fuerza); } };
ritmo(T.carga, T.vuela, [40, 40, 36, 38], 1);
suma(m, colchon([40, 41, 52], s(T.magma - T.vuela) + 0.5, 0.4, 0.8, 0.05), s(T.hit), 1.1);
suma(m, colchon([40, 47, 52, 59, 64], s(T.hielo - T.magma), 2.2, 0.2, 0.1), s(T.magma), 1.2);
for (let i = 0; i < 12; i++) suma(b, tambor(60 + i * 4, 0.6), s(T.magma) + 0.3 + i * 0.105 * (1 + i * 0.005), 0.25 + i * 0.06);
ritmo(T.enc, T.hielo, [40], 0.8);
suma(m, colchon([39, 46, 51, 58, 66], s(T.duelo - T.hielo) + 0.1, 0.2, 0.2, 0.12), s(T.hielo), 1.1); for (let i = 0; i < 9; i++) suma(k, cuerda([70, 75, 78, 82, 87, 82, 90, 87, 94][i] - 5, 1.2, 1), s(T.hielo) + 0.35 + i * 0.09, 0.7);
ritmo(T.duelo, T.impacto, [40, 43], 1.15);
suma(m, colchon([36, 48, 55, 59, 64], 3, 1.4, 1), s(T.fin) + 0.6, 1); suma(m, colchon([40, 52, 56, 59, 64, 68], FIN - s(T.fin) - 3.4, 0.3, 1.5, 0.1), s(T.fin) + 3.4, 1.3); suma(b, tambor(55, 1.4), s(T.fin) + 3.5, 1);
[[1.6, 64], [2.1, 67], [2.6, 71], [3.5, 76], [3.8, 80], [4.2, 83]].forEach(([t, n]) => suma(k, cuerda(n, 2.2, 0.7), s(T.fin) + t, 0.9));
const ks = sala(k, 0.45), z = nuevo(FIN); for (let i = 0; i < z.length; i++) z[i] = Math.tanh((m[i] * 1.3 + ks[i] * 0.5 + b[i] * 0.7) * 0.8);
guardar(SON, "musica", z, 0.82);

// ---------------------------------------------------------------- efectos
guardar(SON, "viento", soplo(10, (t) => 500 + 280 * Math.sin(0.6283 * t * 2), (t) => 0.6 + 0.4 * Math.sin(0.6283 * t * 2 - 0.6), 0.45), 0.45);
const gp = nuevo(0.5); suma(gp, soplo(0.12, (t) => 2600 * Math.exp(-t * 18) + 200, (t) => Math.exp(-t * 40), 0.8), 0, 1.4); suma(gp, tambor(120, 0.4, 1.4), 0.004, 1.1); guardar(SON, "golpe", gp, 0.9);
guardar(SON, "silbido", soplo(0.4, (t) => 600 + 5200 * Math.sin(Math.PI * t / 0.4), (t) => Math.sin(Math.PI * t / 0.4) ** 2, 0.4), 0.6);
const dr = nuevo(2.6); suma(dr, tambor(46, 1.6, 2), 0, 1.6); suma(dr, soplo(2.4, (t) => 240 + 1300 * Math.exp(-t * 2), (t) => Math.exp(-t * 1.6), 0.8), 0, 1.5); for (let i = 0; i < 16; i++) suma(dr, tambor(85 + (i * 37) % 90, 0.25, 1.6), 0.15 + i * 0.09 + (i * 13 % 7) * 0.012, 0.55 * (1 - i / 20)); guardar(SON, "derrumbe", sala(dr, 0.3), 0.95);
const mg = nuevo(2.4); suma(mg, soplo(2.4, (t) => 130 + 900 * Math.min(1, t / 0.5) * Math.exp(-Math.max(0, t - 0.5) * 1.2), (t) => Math.min(1, t * 2) * Math.min(1, (2.4 - t)), 0.6), 0, 1.6); suma(mg, tambor(42, 1.8, 1.5), 0.5, 1.6); guardar(SON, "magma", sala(mg, 0.3), 0.9);
const hl = nuevo(1.8); for (let i = 0; i < 7; i++) suma(hl, campana(1900 + (i * 431) % 1700, 0.9, [1, 1.71, 2.43, 3.9]), i * 0.09, 0.6); suma(hl, soplo(0.9, (t) => 5200, (t) => Math.exp(-t * 4), 0.5), 0, 0.3); guardar(SON, "hielo", sala(hl, 0.4), 0.6);
const fi = nuevo(3.4); suma(fi, tambor(38, 3, 3), 0, 2.4); suma(fi, soplo(3.2, (t) => 180 + 6500 * Math.exp(-t * 2.4), (t) => Math.exp(-t * 1.3), 0.7), 0, 1.6); suma(fi, campana(2400, 1.6, [1, 1.5, 2.2]), 0.02, 0.4); guardar(SON, "choque", sala(fi, 0.45), 0.98);

// ---------------------------------------------------------------- clips
const arch = path.join(DIR, "escena.voces.json");
if (fs.existsSync(arch)) {
    const e = JSON.parse(fs.readFileSync(arch, "utf8")), base = JSON.parse(fs.readFileSync(path.join(DIR, "escena.json"), "utf8"));
    const q = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.round(t), volumen, ...extra});
    e.dialogos = base.dialogos;   // las voces entran en el tiempo de cada subtitulo
    e.sonidos = [...(e.sonidos || []).filter((x) => /^voz /.test(x.sonido)), q("Música: Choque en el cañón", 0, 0.6), q("Viento de sal", 0, 0.45, {recorte: [0, T.carga], fundido: {entrada: 400, salida: 300}}), q("Viento de sal", T.fin, 0.4, {recorte: [0, T.FIN - T.fin], fundido: {entrada: 900, salida: 900}}),
        q("Silbido", T.carga + 40, 0.7), q("Golpe", T.choque, 1), ...T.golpesEn.flatMap((t, i) => [q("Silbido", t - 190, 0.5), q("Golpe", t, i % 2 ? 0.95 : 0.8)]), q("Silbido", T.vuela + 100, 0.7), q("Derrumbe", T.hit, 0.95), q("Magma", T.enc - 500, 0.85), q("Hielo negro", T.hielo + 350, 0.75), q("Silbido", T.duelo, 0.8), q("Choque final", T.impacto, 1)];
    fs.writeFileSync(arch, JSON.stringify(e)); console.log("clips:", e.sonidos.length);
}
