// Fase 6 (audio): parte una toma de ElevenLabs (varias frases seguidas, en WAV 24 kHz mono 16 bits) en una
// frase por archivo, en la cache de voces.mjs (voces/elevenlabs_<resumen>.wav).
//   node cortar_voces.mjs <toma.wav> <escena> <rol> <cortes en s, separados por coma>
// Las frases de la escena y su rol salen de voces/todas.json (las pendientes de voces.mjs --pendientes, en orden).
// Los cortes van en el silencio entre frases (los tiempos de las palabras que devuelve ElevenLabs).
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const [archivo, escena, rol, cortesTxt = ""] = process.argv.slice(2);
const buf = fs.readFileSync(archivo);
let o = 12, fmt = null, datos = null;
while (o + 8 <= buf.length) {
    const id = buf.toString("ascii", o, o + 4), n = buf.readUInt32LE(o + 4);
    if (id === "fmt ") fmt = {canales: buf.readUInt16LE(o + 10), muestreo: buf.readUInt32LE(o + 12), bits: buf.readUInt16LE(o + 22)};
    if (id === "data") { datos = buf.subarray(o + 8, Math.min(buf.length, o + 8 + n)); break; }
    o += 8 + n + (n % 2);
}
if (!fmt || !datos || fmt.bits !== 16 || fmt.canales !== 1) throw new Error("se espera WAV PCM 16 bits mono");
const todas = JSON.parse(fs.readFileSync(path.join(DIR, "voces", "todas.json")));
const lineas = todas.find((e) => e.escena === Number(escena)).lineas.filter((l) => l.rol === rol);
const cortes = cortesTxt ? cortesTxt.split(",").map(Number) : [];
if (cortes.length !== lineas.length - 1) throw new Error(`${lineas.length} frases de ${rol} en la escena ${escena}: hacen falta ${lineas.length - 1} cortes`);
const muestras = datos.length / 2;
// cada corte se corre al tramo de 30 ms mas silencioso a menos de 0,3 s (los tiempos de las palabras son aproximados)
const energia = (a) => { let e = 0; for (let k = a; k < a + VENT && k < muestras; k++) { const v = datos.readInt16LE(k * 2); e += v * v; } return e; };
const VENT = Math.round(0.03 * fmt.muestreo), RADIO = Math.round(0.3 * fmt.muestreo), PASO = Math.round(0.005 * fmt.muestreo);
const ajustar = (s) => {
    const c = Math.round(s * fmt.muestreo); let mejor = c, emin = Infinity;
    for (let a = Math.max(0, c - RADIO); a <= Math.min(muestras - VENT, c + RADIO); a += PASO) { const e = energia(a); if (e < emin) { emin = e; mejor = a + Math.round(VENT / 2); } }
    return mejor;
};
const bordes = [0, ...cortes.map(ajustar), muestras];
const wav = (pcm) => {
    const b = Buffer.alloc(44 + pcm.length);
    b.write("RIFF", 0); b.writeUInt32LE(36 + pcm.length, 4); b.write("WAVE", 8); b.write("fmt ", 12);
    b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(fmt.muestreo, 24);
    b.writeUInt32LE(fmt.muestreo * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(pcm.length, 40);
    pcm.copy(b, 44); return b;
};
lineas.forEach((l, i) => {
    const pcm = datos.subarray(bordes[i] * 2, bordes[i + 1] * 2);
    fs.writeFileSync(path.join(DIR, "voces", l.archivo), wav(pcm));
    console.log(`${l.archivo}  ${(pcm.length / 2 / fmt.muestreo).toFixed(2)} s  "${l.texto}"`);
});
