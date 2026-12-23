// "Sin una gota" (Vuelo 143), fase 7: efectos de ElevenLabs (eleven_text_to_sound_v3, 2026-12-23) y musica libre debajo de la voz.
//   node ambiente.mjs   -> escenaN.audio.json (desde escenaN.voz.json) y sonidos/subir.txt (archivo|nombre)
// Antes: node escenas1a4.mjs && node escenas5a8.mjs (escenaN.json) y node voz.mjs (escenaN.voz.json).
// Basado en alcatraz/ambiente.mjs. Los tiempos salen de los generadores (gancho_papel.mjs, escenas1a4.mjs, escenas5a8.mjs);
// si cambian alla, cambiarlos aca. Los WAV de sonidos/ estan normalizados a -20 dB RMS (pico <= 0,95), asi que el
// volumen de cada clip es directamente cuanto se oye: fondos 0,15-0,3, golpes 0,4-0,6.
// Musica: si existe sonidos/musica2_N.wav (musica.mjs; "musica_N" fue la primera version, con el bajo profundo) se agrega debajo de toda la escena (volumen MUSICA).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos");
const PREF = "Vuelo 143: ", S = (n) => PREF + n;
const MUSICA = 0.3;   // la musica2_N.wav ya viene a -20 dB RMS sin el bajo profundo (musica.mjs); medido con mezcla.mjs
// largo de los fondos (ms), para armar tramos con copias seguidas (sin bucle + recorte: ver lecciones)
const LARGO = {cabina: 10000, crucero: 10000, viento: 10000, aeropuerto: 8000, carreras: 10000, raspado: 6000};
const clip = (n, t, volumen, extra = {}) => ({sonido: S(n), t: Math.max(0, Math.round(t)), volumen, ...extra});
const tramo = (n, t0, t1, volumen, entrada = 500, salida = 600) => {
    const L = LARGO[n], r = [];
    for (let t = t0; t < t1 - 50; t += L) { const fin = Math.min(L, t1 - t), ultimo = t + L >= t1 - 50;
        r.push(clip(n, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: t === t0 ? entrada : 0, salida: ultimo ? salida : 0}})); }
    return r;
};

const E = {
    // gancho (gancho_papel.mjs): A 0-3500 crucero; B 3500 se para el motor izquierdo; C 6000 el derecho (+500); D 8600 indicadores en blanco
    1: (d) => [...tramo("crucero", 0, 6800, 0.15, 300, 1200), clip("motor_apaga", 3600, 0.35), clip("motor_apaga", 6400, 0.35),
        ...tramo("viento", 4500, d, 0.14, 1500, 800), clip("alarma", 8800, 0.3)],
    // A 0-1500 Montreal; B 1500-3200 panel; C 3200-7950 medicion a mano; D 7950-14500 balanza; E 14500 tanques
    2: (d) => [...tramo("aeropuerto", 0, 7950, 0.28, 300, 400), clip("combustible", 3500, 0.5), clip("combustible", 8100, 0.35),
        ...tramo("cabina", 14500, d, 0.12, 600, 800)],
    // A 0-2800 cabina (alarmas); B 2800-4800 motor izquierdo; C 4800-7200 el derecho; D 7200 cabina apagada (pantallas a +700);
    // E 11900-13900 turbina de emergencia (baja a +200); F 13900 planeando
    3: (d) => [...tramo("cabina", 0, 2800, 0.2, 200, 200), clip("alarma", 200, 0.25), ...tramo("crucero", 2800, 4800, 0.12, 200, 400),
        clip("motor_apaga", 2900, 0.35), clip("motor_apaga", 4900, 0.35), ...tramo("viento", 4800, d, 0.15, 800, 800),
        clip("pantallas", 7500, 0.4), clip("alarma", 8200, 0.18), clip("rat", 12000, 0.25, {fundido: {entrada: 0, salida: 400}, recorte: [0, 2200]})],
    // A 0-3000 mapa (circulo desde 300, cruz a 1500); B y C cabina; D 9200 mapa (Gimli a +300)
    4: (d) => [clip("marcador", 300, 0.35), clip("marcador", 1500, 0.4), ...tramo("viento", 3000, 9200, 0.15, 400, 400), clip("marcador", 9450, 0.4)],
    // A 0-2600 planeando; B 2600 la pista; C 5000 la jornada de carreras (los chicos se apartan)
    5: (d) => [...tramo("viento", 0, 2700, 0.22, 300, 400), ...tramo("carreras", 2600, d, 0.22, 1200, 600), clip("bicis", 5400, 0.4)],
    // un solo plano: la aproximacion de costado, con viento
    6: (d) => [...tramo("viento", 0, d, 0.3, 400, 800)],
    // A 0-3300 toque (300), se pliega la rueda (1500), cae la nariz (1850); B 3300-9600 de cerca, revientan (600 y 1050); D 9600 se para (1700)
    7: (d) => [clip("toque", 0, 0.45), clip("tren_cede", 1450, 0.5), ...tramo("raspado", 1850, 11300, 0.25, 100, 900),
        clip("neumaticos", 3850, 0.5), ...tramo("carreras", 9600, d, 0.15, 800, 800)],
    // A 0-7000 el avion parado (alivio); despues el cielo y las tiras de papel (TT en escenas5a8.mjs)
    8: (d) => [clip("gente", 300, 0.3, {fundido: {entrada: 300, salida: 800}}), ...tramo("viento", 7000, d, 0.15, 1500, 2500),
        ...[16200, 20300, 23400, 26300].map((t) => clip("tarjeta", t, 0.5))],
};

const usados = new Set(), voces = new Set();
for (let n = 1; n <= 8; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena${n}.voz.json`), "utf8")), d = e.duracion;
    const clips = E[n](d).filter((c) => c.t < d);
    if (fs.existsSync(path.join(SON, `musica2_${n}.wav`))) clips.push(clip(`musica2_${n}`, 0, MUSICA));
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith(PREF)), ...clips];
    e.sonido = "lleva";
    for (const s of e.sonidos) (String(s.sonido).startsWith("Vuelo 143 voz ") ? voces : usados).add(s.sonido);
    fs.writeFileSync(path.join(DIR, `escena${n}.audio.json`), JSON.stringify(e));
    console.log(`escena${n}.audio.json: ${clips.length} efectos, ${d} ms`);
}
const lista = [...[...usados].sort().map((s) => `sonidos/${s.slice(PREF.length)}.wav|${s}`),
    ...[...voces].sort().map((s) => `voces/el/escena_${s.slice("Vuelo 143 voz ".length)}.wav|${s}`)];
fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
console.log(lista.length, "sonidos en sonidos/subir.txt");
