// Sonido provisional del gancho: sintetizado, sin creditos. Las voces van en la fase 6.
import path from "path"; import {fileURLToPath} from "url";
import {nuevo, suma, colchon, tambor, soplo, campana, sala, guardar} from "../comun/sintesis.mjs";
const SON = path.join(path.dirname(fileURLToPath(import.meta.url)), "sonidos"), lim = (v) => Math.max(0, Math.min(1, v));
// cueva: aire grave y un acorde muy bajo que crece al final
const a = nuevo(17); suma(a, soplo(17, (t) => 150 + 40 * Math.sin(t * 0.7), (t) => 0.5 + 0.2 * Math.sin(t * 0.5), 0.7), 0, 0.9);
suma(a, colchon([33, 40, 45], 10, 3, 3, 0.04), 1.2, 1.1); suma(a, colchon([33, 41, 48], 6.5, 2.5, 2, 0.05), 10.4, 1.4); suma(a, tambor(48, 2, 0.4), 14.5, 0.8);
guardar(SON, "cueva", sala(a, 0.3), 0.6);
const g = nuevo(1.6); suma(g, campana(1250, 0.35, [1, 1.52]), 0, 0.8); suma(g, campana(1750, 0.3, [1, 1.4]), 0.045, 0.6); guardar(SON, "gota", sala(g, 0.8, 0.88), 0.6);
const s = nuevo(2.2); suma(s, soplo(1.6, (t) => 500 + 2600 * Math.exp(-t * 3), (t) => lim(t * 12) * Math.exp(-t * 2.6), 0.9), 0, 1.5); suma(s, tambor(70, 0.5, 1), 0.02, 0.5);
for (let i = 0; i < 14; i++) suma(s, campana(700 + (i * 377) % 1300, 0.12, [1, 1.6]), 0.3 + i * 0.085, 0.12); guardar(SON, "salpicadura", sala(s, 0.4), 0.8);
// respiracion por el regulador: inspira (agudo y parejo), exhala (grave, con burbujeo)
const r = nuevo(3.6); suma(r, soplo(1.3, () => 2300, (t) => Math.sin(Math.PI * t / 1.3) ** 0.7, 0.5), 0, 0.5); suma(r, soplo(1.8, (t) => 420 + 160 * Math.sin(t * 60), (t) => Math.sin(Math.PI * t / 1.8) * (0.7 + 0.3 * Math.sin(t * 75)), 0.5), 1.6, 1.1); guardar(SON, "respiracion", sala(r, 0.25), 0.5);

// ---------------------------------------------------------------- fase 6: efectos de las escenas 2 a 10
// los bucles (lluvia, corriente, aire, bomba, viento, grillos) tienen volumen parejo de punta a punta: se ponen en copias seguidas
const P2 = 2 * Math.PI, R0 = 44100;
const ll = nuevo(8); suma(ll, soplo(8, () => 4200, () => 0.7, 0.25), 0, 1); suma(ll, soplo(8, () => 1100, () => 0.5, 0.4), 0, 0.7);
for (let i = 0; i < 90; i++) suma(ll, campana(1800 + (i * 733) % 2600, 0.05, [1]), (i * 0.0887) % 7.9, 0.05); guardar(SON, "lluvia", ll, 0.5);
const tr = nuevo(5); suma(tr, soplo(5, (t) => 60 + 240 * Math.exp(-t * 1.4), (t) => Math.min(1, t * 25) * Math.exp(-t * 0.8) * (0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 2.3)), 0.7), 0, 1); guardar(SON, "trueno", sala(tr, 0.3), 0.8);
const co = nuevo(6); suma(co, soplo(6, (t) => 520 + 160 * Math.sin(P2 * t / 3), () => 0.8, 0.5), 0, 1); suma(co, soplo(6, (t) => 1700 + 400 * Math.sin(P2 * t / 2), (t) => 0.5 + 0.2 * Math.sin(P2 * t / 1.5), 0.6), 0, 0.5); guardar(SON, "corriente", co, 0.6);
const ai = nuevo(8); suma(ai, soplo(8, (t) => 170 + 40 * Math.sin(P2 * t / 8), (t) => 0.8 + 0.2 * Math.sin(P2 * t / 4), 0.7), 0, 1); guardar(SON, "aire", ai, 0.5);
const bo = nuevo(4); for (let i = 0; i < bo.length; i++) { const t = i / R0, am = 0.75 + 0.25 * Math.sin(P2 * 2 * t); bo[i] = am * (Math.sin(P2 * 50 * t) * 0.6 + Math.sin(P2 * 100 * t) * 0.35 + Math.sin(P2 * 150 * t) * 0.2); }
suma(bo, soplo(4, () => 900, (t) => 0.4 + 0.3 * Math.max(0, Math.sin(P2 * 4 * t)), 0.5), 0, 0.5); guardar(SON, "bomba", bo, 0.5);
const bu = nuevo(3); for (let i = 0; i < 26; i++) { const t0 = (i * 0.1137) % 2.7, f0 = 350 + (i * 211) % 700, d = 0.05 + (i % 4) * 0.02, o = nuevo(d); let p = 0;
    for (let k = 0; k < o.length; k++) { const t = k / R0; p += (f0 * (1 + 2.5 * t / d)) / R0; o[k] = Math.sin(P2 * p) * Math.sin(Math.PI * t / d); } suma(bu, o, t0, 0.5); } guardar(SON, "burbujas", sala(bu, 0.3), 0.6);
const la = nuevo(2.6); suma(la, soplo(2.6, (t) => 2800 + 900 * Math.sin(t * 31), (t) => Math.max(0, Math.sin(P2 * 3.7 * t)) ** 0.6 * (t < 2.4 ? 1 : (2.6 - t) * 5) * (0.6 + 0.4 * Math.sin(t * 13)), 0.5), 0, 1); guardar(SON, "lapiz", la, 0.5);
const gr = nuevo(6); for (let i = 0; i < gr.length; i++) { const t = i / R0, ciclo = t % 1.5, on = ciclo < 0.42 && (ciclo * 1000) % 60 < 30 ? 1 : 0, ciclo2 = (t + 0.7) % 2, on2 = ciclo2 < 0.3 && (ciclo2 * 1000) % 50 < 24 ? 0.6 : 0;
    gr[i] = Math.sin(P2 * 4400 * t) * on + Math.sin(P2 * 5100 * t) * on2; } guardar(SON, "grillos", gr, 0.3);
const vi = nuevo(8); suma(vi, soplo(8, (t) => 420 + 220 * Math.sin(P2 * t / 8), (t) => 0.55 + 0.35 * Math.sin(P2 * t / 8 + 1), 0.8), 0, 1); guardar(SON, "viento", vi, 0.5);
