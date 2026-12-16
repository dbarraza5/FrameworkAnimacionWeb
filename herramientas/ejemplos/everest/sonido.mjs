// Efectos, ambiente y musica de "La otra mitad del camino" (Everest 1996, fase 6), DESPUES de las voces
// (voces.mjs --reubicar corre los tiempos): lee cada escena_N.voces.json, saca los cortes de camara reales y pone los clips.
// Musica: "Lightless Dawn" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito al publicar). Suena continua
// en todo el video; la escena 9 se funde con el FINAL del tema, asi el video termina con el final real de la pieza.
// Efectos de ElevenLabs (efectos/*.wav): viento, ventisca, crampones, respiracion con oxigeno, radio, helicoptero y
// el campamento base. Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/everest/sonido.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});

// nombres de los sonidos del proyecto (subidos con autoria.mjs subir-sonido) y el largo de cada bucle
export const SONIDOS = {
    musica: "Música: Lightless Dawn", viento: "Viento en la cumbre", ventisca: "Ventisca", crampones: "Crampones en la nieve",
    respiracion: "Respiración con oxígeno", radio: "Radio", helicoptero: "Helicóptero", campamento: "Campamento base",
};
const LARGO = {viento: 15000, ventisca: 15000, crampones: 6000, respiracion: 6000, campamento: 10000};
// un sonido en bucle entre t0 y t1: copias seguidas SIN bucle, la ultima recortada (bucle + recorte repite el trozo
// hasta el final de la escena: ver lecciones, seccion 6)
const tramo = (k, t0, t1, volumen, entrada = 500, salida = 600) => {
    const L = LARGO[k], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(SONIDOS[k], t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
// cortes de la camara (clave "mantener" en t - 1 y salto en t): el comienzo de cada plano
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
const planos = (e) => { const c = cortes(e); return [0, ...c].map((t, i) => [t, i < c.length ? c[i] : e.duracion]); };

// musica: el tema sigue de escena en escena desde donde quedo; la ultima usa el final del tema
const VOL = 0.42, INICIO_TEMA = 2600, FIN_TEMA = 367000;
let enTema = INICIO_TEMA;
const sigue = (e) => { const c = clip(SONIDOS.musica, 0, VOL, {recorte: [enTema, enTema + e.duracion], fundido: {entrada: enTema === INICIO_TEMA ? 400 : 60, salida: 60}}); enTema += e.duracion; return c; };
const final = (e) => {
    // fundido cruzado: lo que seguia baja en 2 s mientras entra el final del tema
    const a = clip(SONIDOS.musica, 0, VOL, {recorte: [enTema, enTema + 2000], fundido: {entrada: 60, salida: 1900}});
    const b = clip(SONIDOS.musica, 0, VOL, {recorte: [FIN_TEMA - e.duracion, FIN_TEMA], fundido: {entrada: 1900, salida: 400}});
    return [a, b];
};

const efectos = {
    1: (e) => { const [[, tA], [tB, tF]] = planos(e);
        return [sigue(e), ...tramo("viento", 0, tA, 0.15), ...tramo("viento", tB, tF, 0.35, 300), ...tramo("crampones", tB, tF, 0.3, 300), ...tramo("respiracion", tB, tF, 0.22, 300)]; },
    2: (e) => [sigue(e), ...tramo("campamento", 0, e.duracion, 0.35)],
    3: (e) => { const [[a0, a1], [b0, b1], [c0, c1]] = planos(e);
        return [sigue(e), ...tramo("viento", a0, a1, 0.2), ...tramo("crampones", a0, a1, 0.35), ...tramo("respiracion", a0, a1, 0.3),
            ...tramo("viento", b0, b1, 0.3, 200), ...tramo("viento", c0, c1, 0.12, 200)]; },
    4: (e) => { const [[a0, a1], [b0, b1], [c0, c1]] = planos(e);
        return [sigue(e), ...tramo("viento", a0, a1, 0.15), ...tramo("viento", b0, b1, 0.35, 200), ...tramo("respiracion", b0, b1, 0.4, 200),
            ...tramo("viento", c0, c1, 0.4, 200), ...tramo("ventisca", c0 + (c1 - c0) / 2, c1, 0.25, 2500)]; },
    5: (e) => { const [[a0, a1], [b0, b1]] = planos(e);
        return [sigue(e), ...tramo("viento", a0, a1, 0.45), ...tramo("ventisca", a0 + (a1 - a0) / 2, a1, 0.3, 2000), ...tramo("ventisca", b0, b1, 0.55, 200)]; },
    6: (e) => { const [[a0], , [c0, c1]] = planos(e);
        return [sigue(e), ...tramo("ventisca", a0, c0, 0.5), ...tramo("ventisca", c0, c1, 0.35, 200)]; },
    7: (e) => { const [[a0], [, b1], [c0, c1], [d0, d1], [d20, d21], [e0, e1]] = planos(e);
        return [sigue(e), ...tramo("ventisca", a0, b1, 0.5), ...tramo("viento", c0, c1, 0.25, 300), ...tramo("viento", d0, d1, 0.2, 200),
            clip(SONIDOS.radio, d0 + 100, 0.5), clip(SONIDOS.radio, d20 + 100, 0.4), ...tramo("campamento", d20, d21, 0.25, 200),
            clip(SONIDOS.radio, e0 + 200, 0.35), ...tramo("viento", e0, e1, 0.22, 300)]; },
    8: (e) => { const [[a0], [, b1], [c0, c1]] = planos(e);
        return [sigue(e), ...tramo("viento", a0, b1, 0.25), clip(SONIDOS.helicoptero, c0, 0.65, {fundido: {entrada: 1500, salida: 800}}), ...tramo("viento", c0, c1, 0.12, 300)]; },
    9: (e) => [...final(e), ...tramo("viento", 0, e.duracion, 0.12, 800, 1500)],
};
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const e = leer(n);
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    e.sonidos = [...voces, ...efectos[n](e)];
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${(e.duracion / 1000).toFixed(1)} s, ${cortes(e).length + 1} planos): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).length + " clips; musica hasta " + (enTema / 1000).toFixed(1) + " s del tema");
}
