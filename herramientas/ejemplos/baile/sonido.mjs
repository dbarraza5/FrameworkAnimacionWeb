// Efectos, ambientacion y musica de "La epidemia de baile" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre
// los tiempos): lee cada escena_N.voces.json, saca los momentos reales (cortes de camara, acciones, caidas, la sombra) y
// pone los clips. Musica de relato de terror: "Darkest Child" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle
// credito). La musica NO se detiene en todo el video: suena continua desde el inicio del tema; mientras tocan los musicos
// del escenario baja (su tamboril y flauta van encima y se cortan en seco cuando paran) y, al parar, se funde con el
// FINAL del tema, de modo que el video termina con el final real de la pieza.
// La "Ambientacion oscura" (zumbido grave con susurros) va debajo de todo: el mal rollo de fondo.
// Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/baile/sonido.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
const ambiente = (sonido, volumen, extra = {}) => clip(sonido, 0, volumen, {bucle: true, fundido: {entrada: 800, salida: 900}, ...extra});
// un sonido en bucle entre t0 y t1
// OJO: en el motor, bucle + recorte REPITE el trozo recortado hasta el final de la escena (el recorte no corta el clip en
// el tiempo). Para que un sonido en bucle suene solo entre t0 y t1 se ponen copias seguidas SIN bucle, la ultima recortada.
const LARGO = {"Pasos de baile": 8000, "Viento nocturno": 10000, "Multitud bailando": 10000, "Carretas": 8000, "Gruta": 8000, "Ambientación oscura": 20000};
const tramo = (sonido, t0, t1, volumen, entrada = 300, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
// cortes de la camara (clave "mantener" en t - 1 y salto en t): el comienzo de cada lugar de la escena
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
// instantes en que alguien cae (cualquier accion "Caer…"): el golpe suena cuando el cuerpo toca el suelo
const caidas = (e) => e.objetos.filter((o) => !/_sombra$/.test(o.nombre)).flatMap((o) => (o.acciones || []).filter((a) => /^Caer/.test(a[1])).map((a) => a[0] + (a[1] === "Caer títere" ? 230 : 620)));

// musica de los musicos: un bucle de 10 s; la escena 5 sigue desde donde quedo la 4 y se corta en seco cuando paran
const MUSICOS = "Tamboril y flauta", VOL_MUSICOS = 0.5;
const musicos = (t, desde, hasta, entrada) => clip(MUSICOS, t, VOL_MUSICOS, {recorte: [desde, hasta], fundido: {entrada, salida: 40}});
let tocado = 0;   // ms de tamboril que ya sonaron en la escena 4

const MUSICA = "Música: Darkest Child", VOL = 0.6, VOL_BAJO = 0.3, FIN_TEMA = 237500;   // fin del tema (su fundido natural termina ~236 s)
let enTema = 0;    // ms del tema ya usados en las escenas 1-4
// tramo del tema [desde, desde + (t1 - t0)] puesto en t0 de la escena
const tema = (t0, t1, desde, entrada = 60, salida = 60, vol = VOL) => clip(MUSICA, t0, vol, {recorte: [desde, desde + (t1 - t0)], fundido: {entrada, salida}});
const sigue = (e, t1 = e.duracion, salida = 60) => { const c = tema(0, t1, enTema, enTema ? 60 : 300, salida); enTema += t1; return c; };

const efectos = {
    1: (e) => [sigue(e), ambiente("Ambientación oscura", 0.2), ambiente("Viento nocturno", 0.35), ambiente("Pasos de baile", 0.4)],
    2: (e) => [sigue(e), ambiente("Ambientación oscura", 0.2), ambiente("Viento nocturno", 0.18), ambiente("Pasos de baile", 0.38)],
    3: (e) => [sigue(e), ambiente("Ambientación oscura", 0.2), ...tramo("Pasos de baile", 0, 4500, 0.35), ...tramo("Multitud bailando", 2500, e.duracion, 0.55, 2500)],
    4: (e) => {
        const [tB] = cortes(e);
        const golpes = [0, 1, 2].map((k) => clip("Martillazos", tB + 300 + k * 1500, 0.45)).filter((c) => c.t + 2100 <= e.duracion);
        tocado = e.duracion - tB;
        const desde = enTema, bajo = tema(tB, e.duracion, desde + tB, 500, 60, VOL_BAJO);   // baja con los musicos (fundido cruzado)
        const alto = sigue(e, tB + 500, 500);
        enTema = desde + e.duracion;
        return [alto, bajo, ambiente("Ambientación oscura", 0.2), ...tramo("Multitud bailando", tB, e.duracion, 0.45, 600), ...golpes, musicos(tB, 0, tocado, 400)];
    },
    5: (e) => {
        const [tB, tC] = cortes(e);
        const tCorte = (obj(e, "tambor").acciones.find((a) => a[1] === "Quieto") || [tB])[0];      // los musicos se quedan quietos: el tamboril se corta en seco
        return [...tramo("Multitud bailando", 0, tCorte, 0.6, 200), musicos(0, tocado, tocado + tCorte, 60),
            ...caidas(e).map((t) => clip("Caída", t, 0.75)),
            ...tramo("Ambientación oscura", tCorte, e.duracion, 0.3, 400), tema(0, tCorte + 1500, enTema, 60, 1500, VOL_BAJO), tema(tCorte, e.duracion, FIN_TEMA - 14000 - (e.duracion - tCorte), 1200),   // al parar: fundido cruzado al final del tema
            ...tramo("Carretas", tB, tC, 0.5), ...tramo("Gruta", tC, e.duracion, 0.55)];
    },
    6: (e) => {
        // la sombra vuelve a bailar en la pared sin nadie: se oyen pasos de baile... y nada mas
        const op = obj(e, "sombra_pared").claves.opacidad, tSombra = op.find((k) => k[1] > 0.1)[0], tFin = op.filter((k) => k[1] > 0.1).pop()[0];
        return [tema(0, e.duracion, FIN_TEMA - e.duracion, 60, 1500), ambiente("Ambientación oscura", 0.2), ambiente("Viento nocturno", 0.3), ...tramo("Pasos de baile", tSombra, tFin + 200, 0.55, 150)];
    },
};
for (const n of [1, 2, 3, 4, 5, 6]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    e.sonidos = [...voces, ...efectos[n](e)];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}${c.recorte ? "[" + c.recorte + "]" : ""}`).join(", "));
}
