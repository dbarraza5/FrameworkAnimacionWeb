// Efectos y musica de "Se lo devolvieron" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos): lee cada
// escena_N.voces.json, saca los momentos reales (cortes de camara, la luz de la radio, la puerta, el refrigerador, el mazo,
// el texto final) y pone los clips. Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/dahmer/sonido.mjs
// Musica: "Darkest Child" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video;
// la ultima escena usa el FINAL del tema (fundido cruzado), asi el video termina con el cierre real de la pieza.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// OJO (leccion): bucle + recorte REPITE el trozo hasta el final de la escena. Un sonido en bucle entre t0 y t1 va como
// copias seguidas SIN bucle, la ultima recortada.
const LARGO = {"Noche ciudad": 9200, "Sirena lejana": 7200, "Moscas": 5200, "Latido": 7200};
const tramo = (sonido, t0, t1, volumen, entrada = 400, salida = 600) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
// cortes de camara (clave "mantener" en t - 1 y la siguiente en t)
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
// primer instante en que una clave de opacidad pasa a 1
const seEnciende = (o) => { const k = ((o && o.claves && o.claves.opacidad) || []).find((x) => x[1] >= 0.99 && x[0] > 0); return k ? k[0] : null; };
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };
// el instante del corte a negro (el objeto "negro_..." pasa a 1)
const corteNegro = (e) => { const o = e.objetos.find((x) => /^negro_/.test(x.nombre || "")); return (o && seEnciende(o)) || e.duracion; };
const dialogo = (e, re) => e.dialogos.find((d) => re.test(d.texto) && d.estilo !== "narrador");

const efectos = {
    1: (e) => [...tramo("Noche ciudad", 0, e.duracion, 0.35), ...tramo("Sirena lejana", 0, e.duracion, 0.12, 1500)],
    2: (e) => { const [tB, tC] = cortes(e); const llega = accion(obj(e, "patrulla"), "Andar") || tC;
        return [...tramo("Noche ciudad", 0, e.duracion, 0.32), ...tramo("Sirena lejana", llega, e.duracion, 0.28, 1200)]; },
    3: (e) => { const [tB] = cortes(e), luz = seEnciende(obj(e, "radio_luz")) || tB + 1200;
        return [...tramo("Noche ciudad", 0, tB, 0.32), ...tramo("Sirena lejana", 0, tB, 0.15),
            ...tramo("Noche ciudad", tB, e.duracion, 0.15),            // dentro del auto, la calle se oye apagada
            clip("Radio policial", tB + 200, 0.4), clip("Radio policial", luz, 0.55)]; },
    4: (e) => { const [tB, tC] = cortes(e);
        return [...tramo("Moscas", 0, tB, 0.25, 800, 200), ...tramo("Moscas", tB, tC, 0.6, 200, 80),   // crecen al entrar en el negro
            ...tramo("Latido", tC, e.duracion, 0.55, 600, 900)]; },
    5: (e) => { const c = cortes(e), [tB, tC] = c, tCara = c[c.length - 1];
        const abre = accion(obj(e, "puerta"), "Abrir"), refri = accion(obj(e, "refri"), "Abrir");
        return [...tramo("Noche ciudad", 0, tB, 0.3), ...tramo("Sirena lejana", 0, tB, 0.35, 600),
            clip("Pasos escalera", tB, 0.6), ...(abre != null ? [clip("Puerta abre", abre - 150, 0.7)] : []),
            ...(refri != null ? [clip("Refrigerador", refri - 100, 0.75)] : []),
            ...tramo("Latido", tC, e.duracion, 0.45, 800, 900)]; },
    6: (e) => { const [tB, tC] = cortes(e), m = obj(e, "martillo");
        const golpes = ((m && m.acciones) || []).filter((a) => a[1] === "Golpe").map((a) => clip("Mazo", a[0] + 300, 0.8));
        const luz = seEnciende(obj(e, "radio_luz6")) || tC + 150, corte = corteNegro(e);
        // el destello de la radio y, en el corte a negro, silencio total
        return [...golpes, ...tramo("Noche ciudad", tC, corte, 0.12, 100, 30), clip("Radio policial", luz, 0.55, {recorte: [0, corte - luz], fundido: {entrada: 0, salida: 30}})]; },
};

// musica continua; la ultima escena, con el final del tema
const MUSICA = "Música: Darkest Child", VOL = 0.42, FIN_TEMA = 237500;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5, 6]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido) && c.sonido !== "voz narrador konerak14");
    const musica = n < 6
        ? clip(MUSICA, 0, VOL, {recorte: [enTema, enTema + e.duracion], fundido: {entrada: n === 1 ? 400 : 60, salida: 60}})
        : clip(MUSICA, 0, VOL, {recorte: [FIN_TEMA - e.duracion, FIN_TEMA - e.duracion + corteNegro(e)], fundido: {entrada: 1500, salida: 30}});   // se corta en seco con el negro
    enTema += e.duracion;
    e.sonidos = [...voces, ...efectos[n](e), musica];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz narrador [0-9a-f]{8}$/.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
