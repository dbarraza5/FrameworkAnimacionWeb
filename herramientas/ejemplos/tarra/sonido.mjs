// Efectos y musica de "Tarra y Bella" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, acciones, la lluvia y la noche) y pone los clips.
// Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/tarra/sonido.mjs
// Musica: "Heartwarming" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// leccion: bucle + recorte repite hasta el final de la escena; un tramo en bucle va como copias SIN bucle
const LARGO = {"Pájaros del prado": 5200, "Lluvia suave": 5200};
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
// tramo en que una capa esta visible (opacidad >= umbral): [primer t, ultimo t]
const visible = (o, umbral = 0.3) => { const k = ((o && o.claves && o.claves.opacidad) || []).filter((x) => x[1] >= umbral); return k.length ? [k[0][0], k[k.length - 1][0]] : null; };
const PAJ = 0.22;

const efectos = {
    1: (e) => [...tramo("Pájaros del prado", 0, e.duracion, PAJ, 600, 300), clip("Perrita feliz", 900, 0.45)],
    2: (e) => { const trompa = accion(obj(e, "tarra"), "Trompa arriba") || 2600;
        return [...tramo("Pájaros del prado", 0, e.duracion, PAJ, 200, 300), clip("Perrita feliz", trompa - 400, 0.4), clip("Barrito alegre", trompa, 0.45)]; },
    3: (e) => { const panza = accion(obj(e, "bella"), "Panza arriba") || 1200;
        return [...tramo("Pájaros del prado", 0, e.duracion, PAJ, 200, 400), clip("Perrita feliz", panza, 0.45)]; },
    4: (e) => { const [tB] = cortes(e), [ll0, ll1] = visible(obj(e, "lluvia")) || [tB + 2600, tB + 5000], [n0, n1] = visible(obj(e, "noche")) || [ll1, ll1 + 2400];
        // adentro: silencio (solo musica); afuera: pajaros -> lluvia -> noche (sin efecto) -> pajaros otra vez
        return [...tramo("Pájaros del prado", tB, ll0, PAJ, 300, 400), ...tramo("Lluvia suave", ll0 - 300, ll1 + 300, 0.4, 400, 500),
            ...tramo("Pájaros del prado", n1, e.duracion, PAJ, 600, 300)]; },
    5: (e) => { const [tB] = cortes(e), trompa = accion(obj(e, "tarra"), "Trompa arriba") || 1400, corre = accion(obj(e, "bella"), "Correr") || 1800;
        return [...tramo("Pájaros del prado", 0, e.duracion, PAJ * 0.8, 200, 2000), clip("Barrito alegre", trompa, 0.5), clip("Perrita feliz", corre, 0.5)]; },
};

// musica continua de punta a punta; fundido al final
const MUSICA = "Música: Heartwarming", VOL = 0.35;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    const musica = clip(MUSICA, 0, VOL, {recorte: [enTema, enTema + e.duracion], fundido: {entrada: n === 1 ? 600 : 60, salida: n === 5 ? 2500 : 60}});
    enTema += e.duracion;
    e.sonidos = [...voces, ...efectos[n](e), musica];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
