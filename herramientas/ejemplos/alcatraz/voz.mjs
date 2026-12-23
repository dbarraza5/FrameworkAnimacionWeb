// "La fuga de Alcatraz": voz del narrador (Damián, ElevenLabs eleven_v4, 2026-12-21). Pedido del usuario: narrador + efectos + música.
//   node voz.mjs   -> escena_N.voz.json (desde escena_N.json) y voces/el/subir.txt
// Una toma por escena (voces/el/escena_N.wav, palabras.json con el tiempo de cada palabra). Cada toma es UN sonido ("Alcatraz voz N").
// Las frases siguen el ritmo natural de la toma; solo se separan cuando una frase tiene que esperar a su imagen
// (el subtitulo original marca cuando aparece). Los cortes van en el silencio real entre palabras (ver lecciones, seccion 6).
// Los subtitulos (y 0.8) se ajustan a la voz; los nombres y los titulos grandes ("ERA DE MENTIRA.", "¿ESCAPARON?") no se mueven.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), VOZ = path.join(DIR, "voces", "el");
const P = JSON.parse(fs.readFileSync(path.join(VOZ, "palabras.json"), "utf8"));
const RETRASO = 0.04;   // los tiempos de palabra de ElevenLabs llegan ~40 ms tarde
// por escena: [indice de la primera palabra, comienzo del texto del subtitulo, "sub" (se ajusta y no empieza antes de su subtitulo), "libre" (se ajusta y sigue el ritmo de la toma) o "fijo" (no se mueve)]
const FRASES = {
    1: [[0, "Un guardia", "sub"], [7, "y su cabeza", "sub"], [13, "ERA DE", "fijo"]],
    2: [[0, "Una de las", "sub"], [9, "Una isla", "libre"]],   // una sola toma de la isla: la frase sigue sin esperar
    3: [[0, "Cuatro presos", "sub"], [8, "Frank Morris", "fijo"], [10, "John Anglin", "fijo"], [12, "Clarence Anglin", "fijo"], [14, "Allen West", "fijo"]],
    4: [[0, "Al fondo", "sub"], [11, "Durante seis", "sub"], [18, "Morris tocaba", "sub"]],
    5: [[0, "Con jabón", "sub"], [11, "Pelo del piso", "sub"]],
    6: [[0, "Arriba de las", "sub"], [8, "Con más de", "sub"]],
    7: [[0, "Arriba de todo", "sub"], [6, "Noche tras", "sub"]],
    8: [[0, "Según West", "sub"], [12, "Después, llegar", "sub"]],
    9: [[0, "11 de junio", "sub"], [15, "Salieron", "sub"]],
    10: [[0, "Allen West no", "sub"], [9, "Los otros", "sub"]],
    11: [[0, "Cerca de las", "sub"], [15, "A la mañana", "sub"]],
    12: [[0, "Los buscaron", "sub"], [5, "por aire", "sub"]],
    13: [[0, "Encontraron", "sub"], [17, "La balsa", "sub"], [21, "El FBI", "sub"], [28, "Pero nunca", "sub"]],
    14: [[0, "Nueve meses", "sub"], [9, "Más de 60", "sub"], [18, "¿ESCAPARON?", "fijo"]],
};
const ANTES = 150, LEER = 600;

function leerWav(f) { const b = fs.readFileSync(f); let o = 12, sr, d; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") d = b.subarray(o + 8, o + 8 + k); o += 8 + k + (k % 2); } return {sr, d, n: d.length / 2}; }
// el punto mas silencioso (ventana de 30 ms) entre dos instantes, en segundos
function silencio(w, a, b) { const W = Math.round(w.sr * 0.03); let mejor = Infinity, tm = (a + b) / 2;
    for (let t = a; t <= b; t += 0.005) { const i0 = Math.round((t - 0.015) * w.sr); let q = 0; for (let j = 0; j < W; j++) { const i = i0 + j; if (i >= 0 && i < w.n) { const v = w.d.readInt16LE(i * 2) / 32768; q += v * v; } }
        if (q < mejor) { mejor = q; tm = t; } } return {t: tm, db: Math.round(10 * Math.log10(mejor / W + 1e-12))}; }
const limpio = (t) => t.replace(/\n/g, " ").replace(/\s+/g, " ").trim();

const usados = [];
for (let n = 1; n <= 14; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.json`), "utf8")), w = leerWav(path.join(VOZ, `escena_${n}.wav`)), pal = P[n], fr = FRASES[n];
    const durWav = w.n / w.sr * 1000, sonido = `Alcatraz voz ${n}`;
    // subtitulo de cada frase
    const subs = fr.map(([i, ini]) => { const d = e.dialogos.find((x) => limpio(x.texto).startsWith(ini)); if (!d) throw new Error(`escena ${n}: no hay subtitulo "${ini}"`); return d; });
    // cortes en el silencio entre la ultima palabra de una frase y la primera de la siguiente (ms dentro de la toma)
    const cortes = [0], notas = [];
    for (let k = 1; k < fr.length; k++) { const a = pal[fr[k][0] - 1].end + RETRASO - 0.03, b = pal[fr[k][0]].start + RETRASO + 0.02, s = silencio(w, a, Math.max(a, b));
        cortes.push(Math.round(s.t * 1000)); notas.push(`${s.db} dB`); }
    cortes.push(Math.round(durWav));
    // cuando suena cada frase: el ritmo de la toma, pero nunca antes de su imagen
    const clips = []; let t = null;
    // la comparacion es con la primera palabra de la frase (no con el corte, que va antes, en el silencio)
    fr.forEach(([i, , tipo], k) => { const d = subs[k], adelanto = (pal[i].start + RETRASO) * 1000 - cortes[k];
        const minimo = tipo === "sub" ? d.desde + 100 : tipo === "fijo" ? d.desde : -Infinity, natural = t === null ? Math.max(minimo, d.desde + 100) - adelanto : t + (cortes[k] - cortes[k - 1]);
        const tk = Math.round(Math.max(natural, minimo - adelanto)); clips.push({sonido, t: tk, volumen: 1, recorte: [cortes[k], cortes[k + 1]], fundido: {entrada: k ? 10 : 0, salida: k < fr.length - 1 ? 20 : 80}});
        t = tk; });
    // ultima palabra de cada frase -> fin de la voz en la escena
    const finFrase = clips.map((c, k) => c.t + ((pal[(fr[k + 1] ? fr[k + 1][0] : pal.length) - 1].end + RETRASO) * 1000 - c.recorte[0]));
    const inicioFrase = clips.map((c, k) => c.t + ((pal[fr[k][0]].start + RETRASO) * 1000 - c.recorte[0]));
    // subtitulos: aparecen con la voz y se van al empezar la frase siguiente (o al terminar la escena)
    fr.forEach(([, , tipo], k) => { if (tipo === "fijo") return; const d = subs[k], sig = subs[k + 1];
        const limite = sig ? (fr[k + 1][2] !== "fijo" ? inicioFrase[k + 1] - ANTES : sig.desde - 100) : e.duracion;
        d.desde = Math.max(0, Math.round(inicioFrase[k] - ANTES)); d.hasta = Math.round(Math.min(limite, Math.max(finFrase[k] + LEER, d.hasta))); });
    const fin = Math.round(finFrase[finFrase.length - 1]);
    e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith("Alcatraz voz ")), ...clips]; e.sonido = "lleva";
    fs.writeFileSync(path.join(DIR, `escena_${n}.voz.json`), JSON.stringify(e));
    usados.push(`voces/el/escena_${n}.wav|${sonido}`);
    console.log(`escena ${n}: ${clips.map((c) => c.t).join(", ")} ms · la voz termina en ${fin} de ${e.duracion}${fin > e.duracion - 150 ? "  <<< NO CABE" : ""} · cortes ${notas.join(", ") || "-"}`);
    fr.forEach(([i, ini], k) => { if (!limpio(pal[i].text).toLowerCase().replace(/[¿?,.…]/g, "").startsWith(limpio(ini).toLowerCase().split(" ")[0].replace(/[¿?,.]/g, "").replace("11", "once")))
        console.log(`   AVISO: la frase ${k + 1} empieza con "${pal[i].text}" y el subtitulo con "${ini}"`); });
}
fs.writeFileSync(path.join(VOZ, "subir.txt"), usados.join("\n") + "\n");
console.log(usados.length, "voces en voces/el/subir.txt");
