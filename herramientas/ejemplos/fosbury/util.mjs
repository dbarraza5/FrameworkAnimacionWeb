// Ayudas comunes de las escenas de "El peor saltador" (escenas_a.mjs, escenas_b.mjs)
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {PX} from "./cuerpo.mjs";
import {salto, pz} from "./mundo.mjs";
import {cinta} from "../anime/dibujo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
export const r2 = (v) => Math.round(v * 100) / 100, M = (m) => Math.round(m * PX);
export const ESTILO = {papel: {intensidad: 0.16, fibras: 0.5, escala: 1}};
export const T = (texto, desde, hasta, fy = 0.13, tamano = 40, color = "#fbf6ea", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(31,35,38,0.9)", resplandor: 10, ...extra});
export const sub = (texto, desde, hasta) => T(texto, desde, hasta, 0.74, 34);
export const enMundo = (texto, x, y, desde, hasta, tamano = 40, color = "#fbf6ea") => ({estilo: "texto", texto, desde, hasta, en: [x, y], tamano, color, alinear: "centro", velocidad: 0, fuente: "sans", sombra: "rgba(31,35,38,0.9)", resplandor: 8});
// prefijo en todos los nombres (salto() repite nombres si se usa dos veces en la escena)
export const prefija = (o, p) => o && ({...o, nombre: p + o.nombre, ...(o.partes ? {partes: o.partes.map((q) => prefija(q, p))} : {})});
export const saltoP = (p, ...a) => { const S = salto(...a); return {...S, atras: S.atras.map((o) => prefija(o, p)), delante: S.delante.map((o) => prefija(o, p)), colchon: prefija(S.colchon, p)}; };
export const visible = (o, a, b) => ({...o, claves: {...(o.claves || {}), opacidad: [...(a > 0 ? [[0, 0, "mantener"]] : []), [a, 1, "mantener"], [b, 0, "mantener"]]}});
export function escribe(n, nombre, dur, cam, objetos, dialogos, camExtra = {}) {
    const escena = {tipo: "escena", nombre, duracion: dur, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: ESTILO,
        camara: {tamano: [720, 1280], centro: [360, 640], claves: cam, ...camExtra}, objetos, efectos: [], dialogos};
    fs.writeFileSync(path.join(DIR, `escena_${n}.json`), JSON.stringify(escena));
    console.log(`escena_${n}.json`, dur, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB");
}
// marcas de tiempo (ms de la escena) para poner los efectos de sonido (ambiente.mjs); se guardan en marcas.json
export function marca(n, m) { const f = path.join(DIR, "marcas.json"), t = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
    t[n] = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Array.isArray(v) ? v.map(Math.round) : Math.round(v)])); fs.writeFileSync(f, JSON.stringify(t, null, 1)); }
// un salto visto desde el reloj de la escena: empieza en s0, con la carrera desde r0 (ms reales) y lento veces mas lento
export function salto_en(S, s0, {r0 = 1500, lento = 1.3} = {}) {
    const real = (s) => r0 + (s - s0) / lento, esc = (r) => Math.round(s0 + (r - r0) * lento);
    return {pose: (s) => S.pose(real(s)), real, esc, cumbre: esc(S.APEX), cae: esc(S.TL), fin: esc(S.TL + 700)};
}
// camara: lista de [t, x, y, zoom, interp]
export const camara = (l) => ({x: l.map(([t, x, , , i]) => [t, r2(x), i || "suave"]), y: l.map(([t, , y, , i]) => [t, r2(y), i || "suave"]), zoom: l.map(([t, , , z, i]) => [t, z, i || "suave"])});
export const cruz = (n, x, y, t0, e = 1) => ({nombre: n, en: [x, y], pivote: [0, 0], plano: 4, claves: {escala_x: [[0, 0.01, "mantener"], [t0, 0.01, "salir"], [t0 + 200, 1]], escala_y: [[0, 0.01, "mantener"], [t0, 0.01, "salir"], [t0 + 200, 1]]},
    partes: [pz(n + "_a", cinta([[-26 * e, -26 * e], [26 * e, 26 * e]], () => 8 * e), "#c8402a"), pz(n + "_b", cinta([[26 * e, -26 * e], [-26 * e, 26 * e]], () => 8 * e), "#c8402a")]});


// ventanas de visibilidad para las piezas de una persona (saltador): respeta las que estan siempre ocultas (el lado de lejos).
// ventanas: [[a, b], ...]; fundido: ms de entrada y salida (0 = corte)
export function ventana(objs, ventanas, fundido = 0) {
    const k = [[0, 0, "mantener"]];
    for (const [a, b] of ventanas) { if (fundido) k.push([a, 0, "lineal"], [a + fundido, 1, "mantener"], [b - fundido, 1, "lineal"], [b, 0, "mantener"]); else k.push([a, 1, "mantener"], [b, 0, "mantener"]); }
    const l = []; for (const c of k) { if (l.length && l[l.length - 1][0] === c[0]) l[l.length - 1] = c; else l.push(c); }
    return objs.map((o) => { const op = o.claves && o.claves.opacidad;
        if (op && op.every(([, v]) => v === 0)) return o;
        if (op && op.some(([, v]) => v === 0)) throw new Error("ventana: " + o.nombre + " cambia de lado; no se puede");
        return {...o, claves: {...(o.claves || {}), opacidad: l}}; });
}
// texto de un globo de burla (tinta, sin sombra), centrado en el punto (x, y = centro del globo)
export const textoGlobo = (texto, x, y, desde, hasta, tamano = 26) => ({estilo: "texto", texto, desde, hasta, en: [x, y], tamano, color: "#1f2326", alinear: "centro", vertical: "centro", velocidad: 0, fuente: "sans"});
