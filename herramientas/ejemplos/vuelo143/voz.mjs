// "Sin una gota" (Vuelo 143), fase 7: la voz del narrador (Damián, ElevenLabs eleven_v4, una toma por escena, 2026-12-23).
//   node voz.mjs   -> escenaN.voz.json (desde escenaN.json) y voces/el/subir.txt
// Basado en alcatraz/voz.mjs. Cada toma (voces/el/escena_N.wav, palabras.json con el tiempo de cada palabra) es UN sonido
// ("Vuelo 143 voz N"). La toma se corta solo donde empieza una oracion que coincide con el comienzo de un subtitulo: ese
// bloque no suena antes de que aparezca su subtitulo original (su imagen). Lo demas sigue el ritmo natural de la toma.
// Los cortes van en el silencio real entre palabras (lecciones, seccion 6). Los subtitulos de abajo aparecen con su primera palabra.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), VOZ = path.join(DIR, "voces", "el");
const P = JSON.parse(fs.readFileSync(path.join(VOZ, "palabras.json"), "utf8"));
const RETRASO = 0.04;   // los tiempos de palabra de ElevenLabs llegan ~40 ms tarde
const ANTES = 150, LEER = 600, ESPERA = 100, INICIO = 200;
// en los subtitulos hay cifras; la voz las dice en letras
const CIFRAS = {"767": "siete seis siete", "2008": "dos mil ocho", "1985": "mil novecientos ochenta y cinco"};
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const palabrasDe = (t) => t.replace(/\n/g, " ").split(/\s+/).flatMap((w) => { const c = CIFRAS[w.replace(/[^0-9]/g, "")]; return c && /^\d+[.,:;]?$/.test(w) ? c.split(" ") : [w]; }).map(norm).filter(Boolean);
const finOracion = (w) => /[.;:…?!]$/.test(w.text);

function leerWav(f) { const b = fs.readFileSync(f); let o = 12, sr, d; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") d = b.subarray(o + 8, o + 8 + k); o += 8 + k + (k % 2); } return {sr, d, n: d.length / 2}; }
// el punto mas silencioso (ventana de 30 ms) entre dos instantes, en segundos
function silencio(w, a, b) { const W = Math.round(w.sr * 0.03); let mejor = Infinity, tm = (a + b) / 2;
    for (let t = a; t <= b; t += 0.005) { const i0 = Math.round((t - 0.015) * w.sr); let q = 0; for (let j = 0; j < W; j++) { const i = i0 + j; if (i >= 0 && i < w.n) { const v = w.d.readInt16LE(i * 2) / 32768; q += v * v; } }
        if (q < mejor) { mejor = q; tm = t; } } return {t: tm, db: Math.round(10 * Math.log10(mejor / W + 1e-12))}; }

const usados = [];
for (let n = 1; n <= 8; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena${n}.json`), "utf8")), w = leerWav(path.join(VOZ, `escena_${n}.wav`)), pal = P[n];
    const durWav = w.n / w.sr * 1000, sonido = `Vuelo 143 voz ${n}`;
    const subs = e.dialogos.filter((d) => d.vertical === "abajo").sort((a, b) => a.desde - b.desde);
    // a que palabra de la toma corresponde el comienzo de cada subtitulo
    const sp = subs.map((d) => palabrasDe(d.texto)), total = sp.flat(), voz = pal.map((p) => norm(p.text));
    if (total.join(" ") !== voz.join(" ")) throw new Error(`escena ${n}: los subtitulos no dicen lo mismo que la voz\n${total.join(" ")}\n${voz.join(" ")}`);
    const ini = []; sp.reduce((c, l) => (ini.push(c), c + l.length), 0);
    // bloques: el primero, y cada subtitulo que empieza una oracion
    const bloques = ini.map((i, k) => ({i, k})).filter(({i}) => i === 0 || (finOracion(pal[i - 1]) && pal[i].start - pal[i - 1].end >= 0.12));   // solo donde hay silencio real
    // cortes en el silencio entre la ultima palabra de un bloque y la primera del siguiente (ms dentro de la toma)
    const cortes = [0], notas = [];
    for (let b = 1; b < bloques.length; b++) { const i = bloques[b].i, a = pal[i - 1].end + RETRASO - 0.03, z = pal[i].start + RETRASO + 0.02, s = silencio(w, a, Math.max(a, z));
        cortes.push(Math.round(s.t * 1000)); notas.push(`${s.db} dB`); }
    cortes.push(Math.round(durWav));
    // cuando suena cada bloque: el ritmo de la toma, pero la primera palabra nunca antes de su subtitulo original
    const clips = []; let t = null;
    bloques.forEach(({i, k}, b) => { const adelanto = (pal[i].start + RETRASO) * 1000 - cortes[b];
        const minimo = b === 0 ? Math.max(INICIO, subs[k].desde + ESPERA) : subs[k].desde + ESPERA;
        const natural = t === null ? minimo - adelanto : t + (cortes[b] - cortes[b - 1]);
        const tb = Math.round(Math.max(natural, minimo - adelanto));
        clips.push({sonido, t: tb, volumen: 1, recorte: [cortes[b], cortes[b + 1]], fundido: {entrada: b ? 10 : 0, salida: b < bloques.length - 1 ? 20 : 80}}); t = tb; });
    // momento de cada palabra en la escena
    const bloqueDe = (i) => bloques.reduce((m, x, b) => (x.i <= i ? b : m), 0);
    const cuando = (i, campo) => clips[bloqueDe(i)].t + ((pal[i][campo] + RETRASO) * 1000 - clips[bloqueDe(i)].recorte[0]);
    // subtitulos: aparecen con su primera palabra y se van cuando empieza el siguiente (o al terminar la escena)
    subs.forEach((d, k) => { d.desde = Math.max(0, Math.round(cuando(ini[k], "start") - ANTES)); });
    subs.forEach((d, k) => { const ultima = ini[k] + sp[k].length - 1, sig = subs[k + 1];
        d.hasta = Math.round(Math.min(sig ? sig.desde : e.duracion, cuando(ultima, "end") + (sig ? 2000 : LEER + 1500), e.duracion)); });
    const fin = Math.round(cuando(pal.length - 1, "end"));
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith("Vuelo 143 voz ")), ...clips]; e.sonido = "lleva";
    fs.writeFileSync(path.join(DIR, `escena${n}.voz.json`), JSON.stringify(e));
    usados.push(`voces/el/escena_${n}.wav|${sonido}`);
    console.log(`escena ${n}: bloques en ${clips.map((c) => c.t).join(", ")} ms · la voz termina en ${fin} de ${e.duracion}${fin > e.duracion - 150 ? "  <<< NO CABE" : ""} · cortes ${notas.join(", ") || "-"}`);
}
fs.writeFileSync(path.join(VOZ, "subir.txt"), usados.join("\n") + "\n");
console.log(usados.length, "voces en voces/el/subir.txt");
