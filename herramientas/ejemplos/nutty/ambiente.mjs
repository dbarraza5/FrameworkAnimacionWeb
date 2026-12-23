// "27 horas" (Nutty Putty), audio (2026-12-21): efectos de ElevenLabs (eleven_text_to_sound_v3) y música libre debajo de la voz.
//   node ambiente.mjs   -> escena_N.audio.json (desde escena_N.voz.json) y sonidos/subir.txt (archivo|nombre)
// Antes: node escenas.mjs (escena_N.json) y node voz.mjs (escena_N.voz.json). Copia adaptada de alcatraz/ambiente.mjs.
// Los tiempos salen de los generadores (gancho_papel.mjs, escenas.mjs: "dur" de cada plano); si cambian allá, cambiarlos acá.
// Música: "Lightless Dawn" (Kevin MacLeod, CC BY 4.0), de 160 s a 313,5 s (+6 dB), un tramo seguido por escena en sonidos/musica_N.wav.
// Trece usa el comienzo de la misma pieza; aquí va otro tramo para que no suene repetida.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos");
const PREF = "Nutty: ", S = (n) => PREF + n, VOZ = "Nutty voz ";
const MUSICA = 0.23;
// largo de los fondos (ms), para armar tramos con copias seguidas (sin bucle + recorte: ver lecciones)
const LARGO = {cueva: 10000, afuera: 10000, gateo: 5000, respiracion: 6000, latido: 6000};
const clip = (n, t, volumen, extra = {}) => ({sonido: S(n), t: Math.max(0, Math.round(t)), volumen, ...extra});
const tramo = (n, t0, t1, volumen, entrada = 500, salida = 600) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(n, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};

const E = {
    // gancho: la linterna de Josh encuentra las botas (0-5,2 s); el cerro cortado y los rescatistas que bajan (5,2-12 s); título a 9,3 s
    1: (d) => [...tramo("cueva", 0, d, 0.35, 300, 800), ...tramo("respiracion", 300, 5200, 0.35, 400, 500), clip("clic", 300, 0.4),
        clip("piedras", 1900, 0.3), clip("gota", 3600, 0.35), ...tramo("gateo", 6100, 9300, 0.15, 600, 500), clip("golpe", 9300, 0.5)],
    // afuera de tarde (0-7,9 s), el cerro por dentro (7,9-11,7 s), el pasaje con alguien que gatea (11,7-15,4 s)
    2: (d) => [...tramo("afuera", 0, 7900, 0.3, 600, 600), ...tramo("cueva", 7500, d, 0.3, 600), ...tramo("gateo", 11700, d, 0.3, 300, 400), clip("gota", 9200, 0.3)],
    // John afuera (todo el día); la linterna se enciende al entrar con el grupo (11,1 s)
    3: (d) => [...tramo("afuera", 0, d, 0.3, 600, 600), clip("pasos", 11300, 0.3), clip("clic", 12400, 0.35)],
    // pasaje (0-2,9 s), el hueco (2,9-7,2 s, baja 0,9-4,1 s), "No era ese" (7,2-9,1 s), la curva (9,1-16,4 s)
    4: (d) => [...tramo("cueva", 0, d, 0.3), ...tramo("gateo", 0, 7200, 0.3, 200, 500), clip("piedras", 4300, 0.35), clip("gota", 7400, 0.3),
        ...tramo("respiracion", 9100, d, 0.3, 800)],
    // atascado: respira con esfuerzo; Josh solo le ve los pies (6,7 s)
    5: (d) => [...tramo("cueva", 0, d, 0.3), ...tramo("respiracion", 0, d, 0.4, 300), clip("piedras", 600, 0.3), clip("gota", 7200, 0.3)],
    // Josh vuelve por el pasaje (0-2,8 s), llegan los rescatistas (2,8-7,1 s), el corte con las luces que bajan (7,1-12,3 s)
    6: (d) => [...tramo("cueva", 0, 2800, 0.3, 200, 300), ...tramo("gateo", 0, 2800, 0.35, 200, 300), ...tramo("afuera", 2800, 7100, 0.3, 300, 400),
        clip("llegada", 3000, 0.45), ...tramo("cueva", 7100, d, 0.3, 400), ...tramo("gateo", 7300, d, 0.15, 600)],
    // las horas: respira (0-3,6 s); después el corte, con la luz que late cada vez más lento (latido)
    7: (d) => [...tramo("cueva", 0, d, 0.3), ...tramo("respiracion", 0, 3800, 0.4, 200, 500), ...tramo("latido", 3600, d, 0.4, 800, 800)],
    // poleas: taladro y cuerdas (0-8,2 s); "creyeron que lo sacaban" (8,2-12,4 s); el equipo falla a 13,3 s; vuelve a caer a 15,35 s; silencio
    8: (d) => [...tramo("cueva", 0, d, 0.25), clip("taladro", 200, 0.35), clip("cuerda", 3200, 0.4), clip("cuerda", 5700, 0.45),
        ...tramo("latido", 8200, 12400, 0.3, 600, 400), clip("falla", 13250, 0.5), clip("piedras", 15350, 0.35)],
    // afuera, toda la noche (0-3,8 s); el corte: el latido se apaga con la luz de John (12,6 s), después solo la cueva
    9: (d) => [...tramo("afuera", 0, 3800, 0.3, 300, 400), ...tramo("cueva", 3600, d, 0.3, 400, 1500), ...tramo("latido", 3800, 12600, 0.35, 800, 1200)],
    // el derrumbe (6,8 s), el concreto (9,6-13,2 s) y la placa al atardecer, que se funde a negro (19,8-21,6 s)
    10: (d) => [...tramo("cueva", 0, 9600, 0.3, 300, 400), clip("derrumbe", 6800, 0.5), ...tramo("afuera", 9600, d, 0.3, 400, 1800), clip("concreto", 9800, 0.4)],
};

const usados = new Set(), voces = new Set();
for (let n = 1; n <= 10; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voz.json`), "utf8")), d = e.duracion;
    const clips = E[n](d).filter((c) => c.t < d);
    if (fs.existsSync(path.join(SON, `musica_${n}.wav`))) clips.push(clip(`musica_${n}`, 0, MUSICA));
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith(PREF)), ...clips];
    e.sonido = "lleva";
    for (const s of e.sonidos) (String(s.sonido).startsWith(VOZ) ? voces : usados).add(s.sonido);
    fs.writeFileSync(path.join(DIR, `escena_${n}.audio.json`), JSON.stringify(e));
    console.log(`escena_${n}.audio.json: ${clips.length} efectos, ${d} ms`);
}
const lista = [...[...usados].sort().map((s) => `sonidos/${s.slice(PREF.length)}.wav|${s}`),
    ...[...voces].sort().map((s) => `voces/el/escena_${s.slice(VOZ.length)}.wav|${s}`)];
fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
console.log(lista.length, "sonidos en sonidos/subir.txt");
