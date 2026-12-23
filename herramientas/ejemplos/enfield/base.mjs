// Enfield: ayudas comunes (tiempo, claves, azar, camara 3D en primera persona)
export {curva} from "../anime/dibujo.mjs";
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, T0 = "rgba(0,0,0,0)";
export const P2 = (l) => l.map(([x, y]) => [r1(x), r1(y)]);
export const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export const tramo = (t, a, b) => sv((t - a) / (b - a));
// se pasa un poco y vuelve (una cabeza que gira)
export const pasa = (t, a, b, c = 1.2) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))), v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
export const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// claves muestreadas de f(t) entre 0 y dur cada `paso` ms (quita las repetidas)
export const pistaDe = (dur) => (f, d = 100, paso = 50) => {
    const l = Array.from({length: Math.floor(dur / paso) + 1}, (_, i) => { const t = i * paso; return [t, Math.round(f(t) * d) / d, "lineal"]; });
    return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]);
};
// claves por tramos [t, valor, interp?]: atajo
export const K = (...l) => l.map(([t, v, i]) => (i ? [t, v, i] : [t, v]));
// camara: campo de vision fijo; D = distancia focal para 720 px de ancho
export const FOV = 62, D = 360 / Math.tan(FOV / 2 * Math.PI / 180), OJO = -330;
export const camZ = (z) => r2(z + D);              // z de la camara para que el ojo este en z
export const ANCHO_P = 720, ALTO_P = 1280;
// texto pegado a la pantalla (rotulos)
export const texto = (texto, desde, hasta, fy, tamano, extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color: "#e8e2d4", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 300, fuente: "serif", sombra: "rgba(0,0,0,0.9)", resplandor: 6, ...extra});
// estilo de pelicula vieja
export const PELICULA = {barrido: 0, curvatura: 0.03, aberracion: 1.2, ruido: 0.07, vineta: 0.45, parpadeo: 0.035};
