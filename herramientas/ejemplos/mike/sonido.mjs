// Efectos y musica de "Mike, el pollo sin cabeza" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, el hachazo, los flashes, las monedas, el fundido) y pone
// los clips. Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/mike/sonido.mjs
// Musica: "Sneaky Snitch" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video;
// baja (sin cortarse) en la muerte de Mike y vuelve en la fiesta de Fruita.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// leccion: bucle + recorte repite hasta el final de la escena; un tramo en bucle va como copias SIN bucle
const LARGO = {"Gallinas del corral": 5200, "Bullicio de feria": 5200, "Noche en el desierto": 5200, "Fiesta del pueblo": 5200};
const tramo = (sonido, t0, t1, volumen, entrada = 300, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };
// instantes en que la opacidad de un objeto llega a un valor (los flashes, las monedas, el negro)
const llega = (o, v) => ((o && o.claves && o.claves.opacidad) || []).filter((k) => k[0] > 0 && Math.abs(k[1] - v) < 0.01).map((k) => k[0]);

const efectos = {
    1: (e) => tramo("Gallinas del corral", 0, e.duracion, 0.35, 400, 400),
    2: (e) => { const [tB] = cortes(e), golpe = accion(obj(e, "olsen_b"), "Hachazo") || e.duracion - 1400;
        // las gallinas siguen bajito hasta el golpe; el "¡TOC!" y despues silencio (la pantalla en negro)
        return [...tramo("Gallinas del corral", 0, golpe + 150, 0.3, 300, 80), clip("Hachazo", golpe + 120, 0.95)]; },
    3: (e) => { const [tB] = cortes(e); return tramo("Gallinas del corral", tB, e.duracion, 0.25, 500, 500); },
    4: (e) => { const [tB, tC] = cortes(e), flashes = llega(obj(e, "flash4"), 0.85), monedas = ["moneda1", "moneda2", "moneda3", "moneda4", "moneda5"].map((n) => llega(obj(e, n), 1)[0]).filter(Boolean);
        return [...flashes.map((t) => clip("Flash de cámara", t - 30, 0.7)), ...tramo("Bullicio de feria", tC, e.duracion, 0.32, 400, 500),
            ...monedas.map((t) => clip("Moneda", t + 260, 0.6))]; },
    5: (e) => { const [tB, tC, tD] = cortes(e);
        return [...tramo("Noche en el desierto", 0, tC, 0.35, 400, 300), clip("Atragantarse", tB + 250, 0.6), clip("Atragantarse", tB + 2600, 0.5),
            ...tramo("Fiesta del pueblo", tD, e.duracion, 0.35, 800, 1500)]; },
};

// musica continua de punta a punta; en la escena 5 baja en la feria vacia (la muerte) y vuelve en Fruita
const MUSICA = "Música: Sneaky Snitch", VOL = 0.26, VOL_BAJO = 0.06;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    let musica;
    if (n === 5) {
        const [, tC, tD] = cortes(e);
        musica = [clip(MUSICA, 0, VOL, {recorte: [enTema, enTema + tC], fundido: {entrada: 60, salida: 600}}),
            clip(MUSICA, tC, VOL_BAJO, {recorte: [enTema + tC, enTema + tD], fundido: {entrada: 600, salida: 300}}),
            clip(MUSICA, tD, VOL, {recorte: [enTema + tD, enTema + e.duracion], fundido: {entrada: 1200, salida: 2500}})];
    } else musica = [clip(MUSICA, 0, VOL, {recorte: [enTema, enTema + e.duracion], fundido: {entrada: n === 1 ? 600 : 60, salida: 60}})];
    enTema += e.duracion;
    e.sonidos = [...voces, ...efectos[n](e), ...musica];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
