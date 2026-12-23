// "El tornillo": piezas de dibujo comunes (papel recortado). Las usan gancho.mjs, maquina.mjs, personajes.mjs, lugares.mjs y las escenas.
import {r1, T0} from "../enfield/base.mjs";
import {curva, cinta, pieza} from "../anime/dibujo.mjs";
export const PI = Math.PI, rad = (g) => g * PI / 180;

// ---------------------------------------------------------------- dibujo
export const R = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, rect: [r1(x0), r1(y0), r1(x1), r1(y1)], color, borde: T0, ...extra});
export const C = (n, x, y, r, color, lados = 24, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], circulo: {r: r1(r), lados}, color, borde: T0, ...extra});
export const E = (n, x, y, rx, ry, color, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], elipse: [r1(rx), r1(ry)], color, borde: T0, ...extra});
export const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);
export const G = (nombre, en, partes, extra = {}) => ({nombre, en: [r1(en[0]), r1(en[1])], partes, ...extra});
export const lin = (de, a, colores) => ({tipo: "lineal", de, a, colores});
export const rad2 = (r, colores) => ({tipo: "radial", centro: [0, 0], radio: r, colores});
// tubo de grosor parejo por una linea suave
export const tubo = (n, pts, g, color, extra = {}) => P(n, cinta(curva(pts, 6, false), () => g / 2), color, extra);
export const mezcla = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
export const muestras = (t0, t1, f, paso = 50) => { const l = []; for (let t = t0; t <= t1 + 0.1; t += paso) l.push([Math.round(t), r1(f(t)), "lineal"]); return l; };
export const tramoK = (pts) => pts.map(([t, v], i) => [t, v, i === pts.length - 1 ? undefined : "suave"].filter((x) => x !== undefined));
// sombra de papel (solo en E1): la misma figura oscura, corrida
export const oscura = (o, a = 0.34) => ({...o, nombre: o.nombre + "_som", ...(o.color ? {color: `rgba(16,10,6,${a})`, degradado: undefined} : {}), ...(o.partes ? {partes: o.partes.map((p) => oscura(p, a))} : {})});

// ---------------------------------------------------------------- colores
export const LATON = "#c0953e", LATON_O = "#8a6626", HIERRO = "#3e4a46", HIERRO_C = "#5a6862", COBRE = "#b0623a", ACERO = "#8e9a9e";
// sombras de papel para una lista de objetos: todos menos los fondos grandes
export const FONDOS = /^(chapa|escritorio|pared|piso|cerchas|armazon|fondo|oficina_pared|oficina_piso|porton_pared|recuerdo_pared|amb_piso|amb_alfombra|amb_planos)$/;
export const sombras = (objs, dx = 8, dy = 10) => { const tiene = new Set(objs.map((o) => o.nombre));
    return objs.flatMap((o) => (FONDOS.test(o.nombre) || o.nombre.endsWith("_som") || tiene.has(o.nombre + "_som") ? [o] : [{...oscura(o), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o])); };
