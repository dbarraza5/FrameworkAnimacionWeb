// Monta una escena con varios planos. Cada plano se arma con tiempos propios (desde 0) y en el cuadro 0..720;
// aca se corre a su momento y a su lugar, y la camara salta de uno a otro.
//   plano: {dur, objs: (dur) => [objetos], de: [x, y, zoom], a: [x, y, zoom], claves_cam?: {x, y, zoom}}
import {mudar, LUGAR} from "./lugares.mjs";
// corre las claves en el tiempo; las que hacen bucle quedan como estan (arrancan en 0)
const corre = (o, t0) => ({...o,
    ...(o.claves && !o.bucle && t0 ? {claves: Object.fromEntries(Object.entries(o.claves).map(([p, l]) => [p, [[0, l[0][1], "mantener"], ...l.map(([t, v, i]) => [Math.round(t + t0), v, i || "lineal"])]]))} : {}),
    ...(o.partes ? {partes: o.partes.map((p) => corre(p, t0))} : {})});
const limpia = (o, fin) => ({...o,
    ...(o.claves && !o.bucle ? {claves: Object.fromEntries(Object.entries(o.claves).map(([p, l]) => [p, l.filter((c, i) => c[0] <= fin && (!i || c[0] > l[i - 1][0]))]))} : {}),
    ...(o.partes ? {partes: o.partes.map((p) => limpia(p, fin))} : {})});
export function montar(nombre, planos, {dialogos = () => [], ...extra} = {}) {
    const objetos = [], textos = [], K = {x: [], y: [], zoom: []}, inicios = [];
    let t = 0;
    planos.forEach((p, k) => {
        inicios.push(t);
        objetos.push(...mudar(p.objs(p.dur), k).map((o) => corre(o, t)));
        textos.push(...dialogos(p, t, k));
        const ult = k === planos.length - 1;
        ["x", "y", "zoom"].forEach((q, j) => {
            const dx = j ? 0 : k * LUGAR, l = p.claves_cam ? p.claves_cam[q] : [[0, p.de[j], "suave"], [p.dur - 1, p.a[j]]];
            l.forEach(([u, v, i], n) => K[q].push([Math.round(t + Math.min(u, p.dur - 1)), v + dx, n === l.length - 1 && !ult ? "mantener" : i || "suave"]));
        });
        t += p.dur;
    });
    const escena = {tipo: "escena", nombre, duracion: t, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: {papel: {intensidad: 0.12, fibras: 0.6, escala: 1}},
        camara: {tamano: [720, 1280], centro: [360, 640], claves: K}, objetos: objetos.map((o) => limpia(o, t)), efectos: [], dialogos: textos, ...extra};
    return {escena, inicios};
}
