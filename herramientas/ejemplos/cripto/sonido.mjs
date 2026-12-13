// Efectos y musica de "¿Que son las criptomonedas?" (fase 6), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, acciones, claves, textos) y pone los clips. Se puede volver a correr.
//   node herramientas/ejemplos/cripto/sonido.mjs
// Musica: "Wallpaper" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), la misma del episodio 1, continua.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const objs = (e, re) => e.objetos.filter((o) => re.test(o.nombre));
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// un tramo en bucle va como copias SIN bucle (leccion de "dinero")
const LARGO = {"Pueblo antiguo": 5200, "Ciudad": 5200, "Futurista": 5200};
const tramo = (sonido, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
const cortes = (e) => [0, ...(e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0])];
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };
const acciones = (o, nombre) => ((o && o.acciones) || []).filter((x) => x[1] === nombre).map((x) => x[0]);
const llega = (o, v = 1) => { const k = ((o && o.claves && o.claves.opacidad) || []).find((k) => k[0] > 0 && Math.abs(k[1] - v) < 0.01); return k ? k[0] : null; };
const aterriza = (o) => { const y = (o && o.claves && o.claves.y) || [], i = y.findIndex((k) => k[2] === "entrar"); return i >= 0 && y[i + 1] ? y[i + 1][0] : null; };
const si = (t, f) => (t === null || t === undefined ? [] : f(t));

const efectos = {
    // la pantalla futurista; el rebobinado (dos pasadas); el pueblo al aterrizar (2,6 s despues del rebobinado si no se detecta el corte)
    1: (e) => { const [, tB, c2] = cortes(e), tC = c2 || tB + 2600; return [   // (sin el ambiente futurista: sonaba como un chillido molesto; pedido del usuario)
        clip("Rebobinado VHS", tB, 0.8), clip("Rebobinado VHS", tB + 1300, 0.7), ...tramo("Pueblo antiguo", tC, e.duracion, 0.4, 600, 400)]; },
    2: (e) => tramo("Pueblo antiguo", 0, e.duracion, 0.4, 200, 400),
    // la puerta: el pueblo de fondo y la multitud que asiente con "Testigos somos"
    3: (e) => [...tramo("Pueblo antiguo", 0, e.duracion, 0.3, 200, 400), ...si(accion(obj(e, "anciano0"), "Sentado mano arriba"), (t) => [clip("Multitud asiente", t - 200, 0.8)])],
    // la ciudad crece; la pluma del archivero
    4: (e) => { const [, , tC] = cortes(e); return [...tramo("Pueblo antiguo", 0, 1600, 0.35, 200, 900), ...tramo("Ciudad", 900, tC, 0.4, 900, 400),
        ...si(accion(obj(e, "libro"), "Anotar"), (t) => [clip("Pluma escribiendo", t, 0.8)])]; },
    // el primer bloque que se sella (sin ambiente: el zumbido futurista sonaba como un chillido molesto; pedido del usuario)
    5: (e) => [...si(accion(obj(e, "bloque"), "Sellar"), (t) => [clip("Sellar candado", t, 0.9)])],
    // la moneda que pasa, todos anotan, los bloques se sellan
    6: (e) => [...si(llega(obj(e, "moneda")), (t) => [clip("Monedas", t + 300, 0.6)]), ...si(accion(obj(e, "pc0"), "Anotar"), (t) => [clip("Pluma escribiendo", t, 0.7)]),
        ...si(accion(obj(e, "anillo"), "Anotar"), (t) => [clip("Pluma escribiendo", t, 0.5)]),
        ...objs(e, /^bloque\d/).flatMap((o) => si(accion(o, "Sellar"), (t) => [clip("Sellar candado", t, 0.8)]))],
    // el candado que no cede (la mano y Satoshi)
    7: (e) => acciones(obj(e, "cofre"), "Forcejear").map((t) => clip("Forcejear candado", t, 0.9)),
    // la montana rusa
    8: (e) => { const c = obj(e, "carrito"), x = c && c.claves && c.claves.x; return x ? [clip("Montaña rusa", x[0][0], 0.7)] : []; },
    // el tragamonedas, la llave, el cofre encadenado, el boton
    9: (e) => { const cont = e.dialogos.find((d) => /^\$/.test(d.texto)), cofre = obj(e, "cofre_b");
        return [...si(cont && cont.desde, (t) => [clip("Tragamonedas", t, 0.7)]), ...si(aterriza(obj(e, "llave")), (t) => [clip("Llave a la alcantarilla", t - 350, 0.9)]),
            ...si(accion(cofre, "Cerrar para siempre"), (t) => [clip("Forcejear candado", t, 0.6)]), ...si(llega(obj(e, "boton")), (t) => [clip("Pop de botón", t, 0.8)]),
            ...si(e.dialogos.find((d) => d.texto.startsWith("¡Suscrito")), (d) => [clip("Pop de botón", d.desde, 0.6)])]; },
};
// la musica de punta a punta (el tema dura 3:40; el episodio, menos)
const MUSICA = "Música: Wallpaper", LTEMA = 220056, VOL = 0.18;
const musica = (enTema, dur, primera, ultima) => enTema >= LTEMA ? [] : [clip(MUSICA, 0, VOL, {recorte: [enTema, Math.min(LTEMA, enTema + dur)],
    fundido: {entrada: primera ? 800 : 60, salida: ultima ? 3000 : 60}})];
// volumen general de los efectos (leccion de "dinero": a 1 tapan la voz)
const EFECTOS = 0.5;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    e.sonidos = [...voces, ...efectos[n](e).map((c) => ({...c, volumen: +(c.volumen * EFECTOS).toFixed(3)})), ...musica(enTema, e.duracion, n === 1, n === 9)];
    enTema += e.duracion;
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
console.log(`total: ${(enTema / 1000).toFixed(1)} s`);
