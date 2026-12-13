// Efectos y musica de "Cayo desde 10.000 metros" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, la explosion, el golpe en la nieve, el libro) y pone
// los clips. Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/vesna/sonido.mjs
// Musica: "Ice Flow" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video, baja
// (el tema es fuerte, -12 dB) y con fundido al final.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// leccion: bucle + recorte repite hasta el final de la escena; un tramo en bucle va como copias SIN bucle
const LARGO = {"Motor en altura": 7200, "Viento de caída": 7200, "Viento de montaña": 9200, "Monitor hospital": 5200};
const tramo = (sonido, t0, t1, volumen, entrada = 300, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
const seEnciende = (o, umbral = 0.99) => { const k = ((o && o.claves && o.claves.opacidad) || []).find((x) => x[1] >= umbral && x[0] > 0); return k ? k[0] : null; };
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };

const efectos = {
    1: (e) => { const [tB] = cortes(e), estalla = accion(obj(e, "avion"), "Estallar") || 3000;
        return [...tramo("Motor en altura", 0, estalla + 150, 0.4, 400, 120), clip("Explosión sorda", estalla - 50, 0.85), ...tramo("Viento de caída", tB, e.duracion, 0.45, 300, 400)]; },
    2: (e) => { const [tB] = cortes(e); return [clip("Libro se abre", tB + 900, 0.3)]; },     // (el boleto que pasa de mano: un roce de papel)
    3: (e) => { const [tB, tC] = cortes(e), parte = seEnciende(obj(e, "blanco3")) || 1500, golpe = seEnciende(obj(e, "rafaga")) || tC + 800;
        return [...tramo("Motor en altura", 0, parte + 100, 0.35, 300, 80), clip("Explosión sorda", parte - 40, 0.8),
            ...tramo("Viento de caída", tB, golpe, 0.55, 300, 60), clip("Golpe en la nieve", golpe - 60, 0.9), ...tramo("Viento de montaña", golpe, e.duracion, 0.3, 1200, 600)]; },
    4: (e) => { const [tB] = cortes(e);
        return [...tramo("Viento de montaña", 0, tB, 0.35, 300, 400), clip("Pasos en la nieve", 0, 0.6), ...tramo("Monitor hospital", tB, e.duracion, 0.35, 400, 400)]; },
    5: (e) => { const [tB] = cortes(e), abre = seEnciende(obj(e, "libro"), 0.99) || tB + 400;
        return [...tramo("Monitor hospital", 0, tB, 0.22, 200, 300), clip("Libro se abre", tB + 150, 0.6)]; },
    6: (e) => { const [tC] = cortes(e); return [clip("Libro se abre", 200, 0.3), ...tramo("Viento de montaña", tC, e.duracion, 0.35, 900, 1200)]; },
};

// musica continua de punta a punta, baja; fundido al final
const MUSICA = "Música: Ice Flow", VOL = 0.22;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5, 6]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    const musica = clip(MUSICA, 0, VOL, {recorte: [enTema, enTema + e.duracion], fundido: {entrada: n === 1 ? 600 : 60, salida: n === 6 ? 2200 : 60}});
    enTema += e.duracion;
    e.sonidos = [...voces, ...efectos[n](e), musica];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
