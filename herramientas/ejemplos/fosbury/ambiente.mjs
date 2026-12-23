// "El peor saltador", fase 6 (audio, 2026-12-21): efectos de ElevenLabs (eleven_text_to_sound_v3) y musica libre sobre la voz.
//   node ambiente.mjs   -> escena_N.audio.json (desde escena_N.voz.json) y sonidos/subir.txt (archivo|nombre)
// Antes: los generadores (gancho, escenas_a, escenas_b) escriben escena_N.json y marcas.json; VOZ_FUENTE=el node voz_local.mjs armar
// escribe escena_N.voz.json con la voz de Damian. Los tiempos de los efectos salen de marcas.json (despegue, caida, barra, globos).
// Musica: un tramo por escena en sonidos/musica_N.wav (si existe), muy baja, debajo de la voz.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos");
const M = JSON.parse(fs.readFileSync(path.join(DIR, "marcas.json"), "utf8"));
const S = (n) => `Fosbury: ${n}`;
const MUSICA = 0.18; // "The Builder" (Kevin MacLeod, CC BY 4.0): medido con mezcla.mjs
// largo de los fondos (ms), para armar tramos con copias seguidas (sin bucle + recorte: ver lecciones)
const LARGO = {estadio: 10000, colegio: 10000, viento: 8000, latido: 4000};
const clip = (n, t, volumen, extra = {}) => ({sonido: S(n), t: Math.max(0, Math.round(t)), volumen, ...extra});
const tramo = (n, t0, t1, volumen, entrada = 500, salida = 600) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(n, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};
// un salto: pasos de la carrera, el impulso y la caida (arena, virutas o espuma)
const salto = (cae, caida, {pasos = true, v = 1} = {}) => [...(pasos ? [clip("pasos", cae - 2700, 0.35 * v, {fundido: {entrada: 300, salida: 200}})] : []),
    clip("impulso", cae - 950, 0.4 * v), clip(caida, cae - 30, (caida === "espuma" ? 0.5 : 0.55) * v)];

const E = {
    1: (d) => { const {despega, medalla} = M[1]; return [...tramo("estadio", 0, medalla, 0.35, 300, 200), clip("pasos", despega - 2000, 0.35, {fundido: {entrada: 200, salida: 150}}),
        clip("impulso", despega - 50, 0.45), clip("plop", 2300, 0.3), clip("plop", 2900, 0.3), clip("medalla", medalla, 0.5), clip("ovacion", medalla + 300, 0.18, {fundido: {entrada: 400, salida: 1500}})]; },
    2: (d) => [...tramo("estadio", 0, d, 0.22), ...salto(M[2].cae[0], "arena"), ...salto(M[2].cae[1], "arena")],
    3: (d) => [...tramo("colegio", 0, d, 0.3), ...salto(M[3].cae[0], "arena", {pasos: false}), clip("barra", M[3].barra[0], 0.45), clip("risas", M[3].cae[0] + 500, 0.4)],
    4: (d) => { const m = M[4]; return [...tramo("colegio", 0, m.miedo[0], 0.25, 500, 300), ...m.cae.flatMap((c) => salto(c, "arena")), clip("barra", m.barra[0], 0.45),
        ...tramo("latido", m.miedo[0], d, 0.55, 300, 400)]; },
    5: (d) => [...tramo("colegio", 0, d, 0.28), clip("arrastre", M[5].empuja[0], 0.45, {fundido: {entrada: 200, salida: 400}}), ...salto(M[5].cae[0], "espuma")],
    6: (d) => { const m = M[6]; return [clip("papel", m.papel[0] - 120, 0.5), clip("papel", m.papel[1] - 120, 0.5), clip("tiza", m.tiza[0] + 300, 0.45),
        ...tramo("estadio", m.salta[0], d, 0.22), ...salto(m.cae[0], "espuma"), ...m.globos.map((t) => clip("plop", t, 0.3))]; },
    7: (d) => { const m = M[7]; return [...tramo("estadio", 0, d, 0.4), ...m.cae.flatMap((c) => [...salto(c, "espuma"), clip("ovacion", c + 250, 0.16, {recorte: [0, 2500], fundido: {entrada: 200, salida: 800}})])]; },
    8: (d) => { const m = M[8]; return [...tramo("estadio", 0, m.miedo[0], 0.4, 300, 300),
        ...[0, 1].flatMap((i) => [...salto(m.cae[i], "espuma", {pasos: true}), clip("barra", m.barra[i], 0.5), clip("decepcion", m.cae[i] + 250, 0.4)]),
        clip("respira", m.respira[0] + 300, 0.55), ...tramo("latido", m.miedo[0], m.salta[2], 0.6, 300, 100), ...tramo("viento", m.miedo[0] + 1900, m.salta[2], 0.3, 800, 100),
        clip("impulso", m.salta[2], 0.45), clip("explota", m.pop[0], 0.5), clip("ovacion", m.pop[0] + 80, 0.45, {fundido: {entrada: 50, salida: 1500}}),
        clip("espuma", m.cae[2] - 30, 0.45), ...tramo("estadio", m.salta[2], d, 0.4, 100, 800)]; },
    9: (d) => [clip("tiza", 300, 0.35), clip("tiza", 3300, 0.35), ...[8600, 11400, 12600].map((t) => clip("calendario", t, 0.45)), clip("tic", 13200, 0.45)],
    10: (d) => [...tramo("colegio", 0, 10500, 0.2, 500, 1500), ...tramo("latido", 0, 5000, 0.4, 300, 700), clip("respira", 5600, 0.55),
        ...tramo("estadio", 9000, 15600, 0.25, 2000, 1000), clip("ovacion", 10500, 0.2, {fundido: {entrada: 800, salida: 2500}})],
};

const usados = new Set(), voces = new Set();
for (let n = 1; n <= 10; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voz.json`), "utf8")), d = e.duracion;
    const clips = E[n](d).filter((c) => c.t < d);
    if (fs.existsSync(path.join(SON, `musica_${n}.wav`))) clips.push(clip(`musica_${n}`, 0, MUSICA));
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith("Fosbury: ")), ...clips];
    e.sonido = "lleva";
    for (const s of e.sonidos) (String(s.sonido).startsWith("Voz ") ? voces : usados).add(s.sonido);
    fs.writeFileSync(path.join(DIR, `escena_${n}.audio.json`), JSON.stringify(e));
    console.log(`escena_${n}.audio.json: ${clips.length} efectos, ${d} ms`);
}
const lista = [...[...usados].sort().map((s) => `sonidos/${s.slice(9)}.wav|${s}`),
    ...[...voces].sort().map((s) => { const [pref, id] = s.startsWith("Voz EL ") ? ["el", s.slice(7)] : ["local", s.slice(10)]; return `voces/${pref}/${id}.wav|${s}`; })];
fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
console.log(lista.length, "sonidos en sonidos/subir.txt");
