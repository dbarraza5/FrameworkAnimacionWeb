// Efectos y musica de "La ballena explosiva" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, acciones, claves) y pone los clips. Se puede volver a correr.
//   node herramientas/ejemplos/ballena/sonido.mjs
// Musica: "Fluffing a Duck" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// un tramo en bucle va como copias SIN bucle (leccion de "dinero")
const LARGO = {"Olas de playa": 5200, "Palas en la arena": 2250};
const tramo = (sonido, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };
// cuando un objeto que cae llega al suelo: la clave de y que sigue a la de "entrar"
const aterriza = (o) => { const y = (o && o.claves && o.claves.y) || [], i = y.findIndex((k) => k[2] === "entrar"); return i >= 0 && y[i + 1] ? y[i + 1][0] : null; };
const si = (t, f) => (t === null || t === undefined ? [] : f(t));

const efectos = {
    // la ballena en la playa: olas; la explosion; la pausa (cuando la ballena vuelve a "Quieta", al congelarse)
    1: (e) => [...tramo("Olas de playa", 0, e.duracion, 0.3, 300, 300),
        ...si(accion(obj(e, "explosion"), "Estallar"), (t) => [clip("Explosión cercana", t - 40, 1)]),
        ...si(accion(obj(e, "ballena"), "Quieta"), (t) => [clip("Pausa VHS", t, 0.8)])],
    // el rebobinado y la playa
    2: (e) => [clip("Rebobinado VHS", 0, 0.8), ...tramo("Olas de playa", 200, e.duracion, 0.3, 600, 400)],
    3: () => [],
    // la explosion lejana, la lluvia de trozos sobre el publico y en el estacionamiento, el golpe sobre el auto
    4: (e) => { const [tB] = cortes(e), lluvia = e.objetos.filter((o) => /^lluvia\d/.test(o.nombre)).map(aterriza).filter((t) => t !== null).sort((a, b) => a - b),
            lluviaB = e.objetos.filter((o) => /^lluviaB/.test(o.nombre)).map(aterriza).filter((t) => t !== null).sort((a, b) => a - b);
        return [...si(accion(obj(e, "explosion_lejos"), "Estallar"), (t) => [clip("Explosión lejana", t - 40, 0.9)]),
            ...(lluvia.length ? [clip("Lluvia de trozos", lluvia[0] - 60, 0.8), clip("Lluvia de trozos", lluvia[0] + 2300, 0.6, {recorte: [0, Math.max(300, Math.min(2446, tB - lluvia[0] - 2300))], fundido: {entrada: 0, salida: 300}})] : []),
            ...(lluviaB.length ? [clip("Lluvia de trozos", lluviaB[0] - 60, 0.45)] : []),
            ...si(accion(obj(e, "auto"), "Aplastarse"), (t) => [clip("Auto aplastado", t - 30, 1)])]; },
    // las gaviotas que huyen, las olas de la playa y las palas
    5: (e) => { const [tB] = cortes(e), palea = accion(obj(e, "pala_a"), "Palear");
        return [...tramo("Olas de playa", 0, tB, 0.3, 300, 500), ...si(accion(obj(e, "gaviota0"), "Volar"), (t) => [clip("Gaviotas huyen", t - 100, 0.9)]),
            ...(palea !== null ? tramo("Palas en la arena", palea, tB, 0.7, 200, 400) : [])]; },
};
// la musica de punta a punta (el tema dura 67 s; si el video fuera mas largo, recorta lo que falte al final)
const MUSICA = "Música: Fluffing a Duck", LTEMA = 67368, VOL = 0.18;
const musica = (enTema, dur, primera, ultima) => enTema >= LTEMA ? [] : [clip(MUSICA, 0, VOL, {recorte: [enTema, Math.min(LTEMA, enTema + dur)],
    fundido: {entrada: primera ? 600 : 60, salida: ultima || enTema + dur >= LTEMA ? 2500 : 60}})];
// volumen general de los efectos (leccion de "dinero": a 1 tapan la voz)
const EFECTOS = 0.5;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    e.sonidos = [...voces, ...efectos[n](e).map((c) => ({...c, volumen: +(c.volumen * EFECTOS).toFixed(3)})), ...musica(enTema, e.duracion, n === 1, n === 5)];
    enTema += e.duracion;
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
console.log(`total: ${(enTema / 1000).toFixed(1)} s`);
