// "La fuga de Alcatraz", audio (2026-12-21): efectos de ElevenLabs (eleven_text_to_sound_v3) y música libre debajo de la voz.
//   node ambiente.mjs   -> escena_N.audio.json (desde escena_N.voz.json) y sonidos/subir.txt (archivo|nombre)
// Antes: node escenas.mjs && node escenas2.mjs (escena_N.json) y node voz.mjs (escena_N.voz.json).
// Los tiempos salen de los generadores (gancho3d.mjs, escenas.mjs, escenas2.mjs); si cambian alla, cambiarlos aca.
// Musica: "Hitman" (Kevin MacLeod, CC BY 4.0), un tramo seguido por escena en sonidos/musica_N.wav.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos");
const PREF = "Alcatraz: ", S = (n) => PREF + n;
const MUSICA = 0.12;   // medido con mezcla.mjs: con 0.2 el fondo quedaba a 9-13 dB de la voz
// largo de los fondos (ms), para armar tramos con copias seguidas (sin bucle + recorte: ver lecciones)
const LARGO = {bloque: 10000, mar: 10000, taller: 10000, viento: 10000, bahia: 10000, remos: 6000, raspado: 5000};
const clip = (n, t, volumen, extra = {}) => ({sonido: S(n), t: Math.max(0, Math.round(t)), volumen, ...extra});
const tramo = (n, t0, t1, volumen, entrada = 500, salida = 600) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(n, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
const corto = (n, t, volumen, largo, salida = 300) => clip(n, t, volumen, {recorte: [0, largo], fundido: {entrada: 0, salida}});

const E = {
    // gancho: el guardia toca (1,3 s), la cabeza cae (2,5 s) y "ERA DE MENTIRA." (4,7 s)
    1: (d) => [...tramo("bloque", 0, d, 0.35, 200), clip("cabeza", 2450, 0.6), clip("golpe", 4700, 0.45)],
    2: (d) => [...tramo("mar", 0, d, 0.25, 600), ...tramo("viento", 0, d, 0.1, 800), clip("sirena", 1500, 0.25)],
    // los nombres: la luz de cada celda se enciende (n3 en escenas.mjs)
    3: (d) => [...tramo("bloque", 0, d, 0.28), ...[4180, 5460, 6660, 8180].map((t) => clip("clic", t, 0.35))],
    // A4 = 4700, B4 = 9300: cuchara, taladro, carton y la concertina
    4: (d) => [...tramo("bloque", 0, d, 0.25), ...tramo("raspado", 300, 4700, 0.4, 200, 300), corto("taladro", 5400, 0.4, 2300, 400),
        clip("carton", 8600, 0.5), corto("acordeon", 9600, 0.3, 4400, 600)],
    5: (d) => [...tramo("taller", 0, d, 0.35), corto("modelar", 200, 0.5, 2500, 400), corto("pincel", 3000, 0.35, 1800, 300)],
    // los impermeables se juntan desde 5,8 s; la concertina hace de fuelle desde 9,3 s
    6: (d) => [...tramo("taller", 0, d, 0.28), clip("tela", 5800, 0.45), clip("tela", 7300, 0.35), clip("fuelle", 9300, 0.5)],
    // 12 remaches desde 4,4 s (cada 250 ms); la tapa se levanta a 7,6 s y cae a 8,8 s
    7: (d) => [...tramo("viento", 0, d, 0.25), ...Array.from({length: 12}, (_, i) => clip("remache", 4400 + i * 250, 0.4)), clip("tapa", 7700, 0.5)],
    // la ruta se dibuja (R1 1,2-3,8 s; R2 5,6-7,4 s) y aparece el auto (7,5 s)
    8: (d) => [clip("marcador", 1200, 0.4), corto("marcador", 5600, 0.4, 1800), clip("auto", 7600, 0.3)],
    9: (d) => [...tramo("bloque", 0, 6300, 0.35, 300, 600)],
    10: (d) => [...tramo("bloque", 0, d, 0.3), clip("rejilla", 600, 0.55)],
    // A9 = 6500: de la balsa en el agua a la mañana en la celda
    11: (d) => [...tramo("mar", 0, 6500, 0.4, 300, 500), ...tramo("remos", 300, 6500, 0.4, 400, 500), ...tramo("bloque", 6500, d, 0.3, 400)],
    12: (d) => [...tramo("bahia", 0, d, 0.15), clip("lancha", 0, 0.22), clip("lancha", 1800, 0.16), clip("avion", 500, 0.2)],
    // AE = 9800: el agua de dia; despues, las cabezas sobre negro (solo voz y musica)
    13: (d) => [...tramo("bahia", 0, 9800, 0.4, 500, 800)],
    // las luces se apagan (ORDEN_LUZ en escenas2.mjs); la isla desde arriba; "¿ESCAPARON?" a 12 s
    14: (d) => [...tramo("bloque", 0, 8000, 0.35, 300, 400), ...[1600, 2400, 3200, 4000, 4800, 5400, 6000].map((t) => clip("clic", t, 0.3)),
        ...tramo("mar", 8000, d, 0.3, 600, 2000), ...tramo("viento", 8000, d, 0.2, 600, 2000), clip("golpe", 12000, 0.45)],
};

const usados = new Set(), voces = new Set();
for (let n = 1; n <= 14; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voz.json`), "utf8")), d = e.duracion;
    const clips = E[n](d).filter((c) => c.t < d);
    if (fs.existsSync(path.join(SON, `musica_${n}.wav`))) clips.push(clip(`musica_${n}`, 0, MUSICA));
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith(PREF)), ...clips];
    e.sonido = "lleva";
    for (const s of e.sonidos) (String(s.sonido).startsWith("Alcatraz voz ") ? voces : usados).add(s.sonido);
    fs.writeFileSync(path.join(DIR, `escena_${n}.audio.json`), JSON.stringify(e));
    console.log(`escena_${n}.audio.json: ${clips.length} efectos, ${d} ms`);
}
const lista = [...[...usados].sort().map((s) => `sonidos/${s.slice(PREF.length)}.wav|${s}`),
    ...[...voces].sort().map((s) => `voces/el/escena_${s.slice("Alcatraz voz ".length)}.wav|${s}`)];
fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
console.log(lista.length, "sonidos en sonidos/subir.txt");
