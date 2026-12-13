// Efectos y musica de "Sam, el gato insumergible" (fase 5), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (impactos, salpicadas, acciones, voces) y pone los clips.
// La musica es un solo tema de 77 s que sigue de escena en escena con `recorte` (desde donde quedo).
// Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/sam/sonido.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const efecto = (e, n) => (e.efectos || []).find((x) => x.nombre === n);
const accion = (o, ev) => (o.acciones || []).find((a) => a[1] === ev)?.[0];
// primer instante en que una pista de claves pasa de 0 (cuando "aparece": fogonazo, columna de agua)
const aparece = (o, prop = "opacidad") => (o.claves[prop] || []).find((k) => k[1] > 0.05)?.[0];
const voz = (e, rol) => (e.sonidos || []).find((c) => c.sonido.startsWith(`voz ${rol}`));
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
const ambiente = (sonido, volumen, extra = {}) => clip(sonido, 0, volumen, {bucle: true, fundido: {entrada: 600, salida: 900}, ...extra});
// un tramo de un sonido en bucle: suena entre t0 y t1
const tramo = (sonido, t0, t1, volumen) => clip(sonido, t0, volumen, {bucle: true, recorte: [0, t1 - t0], fundido: {entrada: 300, salida: 500}});
// los cortes de la camara (claves "mantener" seguidas de un salto): inicio de cada lugar
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);

const efectos = {
    1: (e) => {
        const tOla = efecto(e, "ola_salpica").inicio;
        return [ambiente("Tormenta en el mar", 0.4), ambiente("Oleaje", 0.35),
            clip("Chapuzón", tOla, 0.8), clip("Maullido", tOla + 700, 0.7)];        // el gag: lo vuelve a mojar y se queja
    },
    2: (e) => {
        const [tB] = cortes(e), bis = obj(e, "bismarck_b");
        const golpes = ["impacto_1", "impacto_2", "impacto_3"].map((n) => aparece(obj(e, n)));
        const agua = ["columna_1", "columna_2", "columna_3"].map((n) => aparece(obj(e, n)));
        return [tramo("Oleaje", 0, tB, 0.3), tramo("Tormenta en el mar", tB, e.duracion, 0.35),
            clip("Cañonazo", accion(bis, "Disparar") + 500, 0.75),
            ...agua.map((t) => clip("Chapuzón", t, 0.6)),
            ...golpes.map((t, i) => clip(i === 1 ? "Explosión de torpedo" : "Cañonazo", t, 0.8))];
    },
    3: (e) => {
        const [tB, tC, tD] = cortes(e);
        // (el balde cuelga de la mano: sale del agua cuando el marinero empieza a tirar, y llega arriba antes de su grito)
        const tSube = accion(obj(e, "marinero"), "Sacar"), tArriba = voz(e, "marinero").t;
        return [tramo("Oleaje", 0, tB, 0.35), tramo("Oleaje", tC, e.duracion, 0.3),
            clip("Chapuzón", tSube + 300, 0.55),                                    // el balde sale del agua
            clip("Maullido", tArriba - 250, 0.75),                                  // llega arriba: queja (antes del "¡Es un gato!")
            clip("Explosión de torpedo", aparece(obj(e, "impacto_c")), 0.9),
            clip("Maullido", tD + 700, 0.6)];                                       // otra vez en la tabla
    },
    4: (e) => {
        const [tA2, tB, tC] = cortes(e), bote = obj(e, "bote"), tLlega = accion(bote, "Quieto");
        const viejo = voz(e, "viejo");
        // los remos (un clip de 5,5 s) suenan mientras el bote se acerca, con salida suave al llegar
        const remadas = [clip("Remos", tC, 0.55, {recorte: [0, Math.min(5500, tLlega - tC + 400)], fundido: {entrada: 200, salida: 400}})];
        return [tramo("Oleaje", 0, tA2, 0.3), tramo("Oleaje", tB, e.duracion, 0.3),
            clip("Explosión de torpedo", aparece(obj(e, "impacto_b")), 0.9),
            ...remadas,
            clip("Maullido", viejo.t + 2500, 0.7)];                                 // responde al "¿Otra vez tú?"
    },
    5: (e) => [ambiente("Ronroneo", 0.45)],
};
// musica: volumen por escena (baja donde habla mucho el narrador, sube en el cierre)
const VOL_MUSICA = {1: 0.4, 2: 0.32, 3: 0.32, 4: 0.36, 5: 0.5};
const LARGO_MUSICA = 77000;
let ya = 0;
for (const n of [1, 2, 3, 4, 5]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    const dur = e.duracion, hasta = Math.min(LARGO_MUSICA, ya + dur);
    const musica = clip("Música: Sam", 0, VOL_MUSICA[n], {recorte: [ya, hasta], fundido: {entrada: n === 1 ? 300 : 80, salida: n === 5 ? 1800 : 80}});
    e.sonidos = [...voces, ...efectos[n](e), musica];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${dur} ms): musica ${ya} -> ${hasta}; ${e.sonidos.length - voces.length - 1} efecto(s): ` +
        e.sonidos.filter((c) => !/^voz |^Música/.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
    ya += dur;
}
