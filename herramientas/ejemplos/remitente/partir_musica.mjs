// «Sin remitente»: parte sonidos/musica.wav (125 s, estéreo) en un tramo por escena: sonidos/musica_N.wav ("Remitente: música N").
// Copia de rey/partir_musica.mjs. Se saltea el comienzo (SALTO_MUSICA) para que el final del tema caiga al final del video.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {DURACION, SALTO_MUSICA} from "./ambiente.mjs";
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "sonidos"), b = fs.readFileSync(path.join(DIR, "musica.wav"));
let o = 12, fmt = null, d = null;
while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), n = b.readUInt32LE(o + 4); if (id === "fmt ") fmt = b.subarray(o + 8, o + 8 + 16); if (id === "data") { d = b.subarray(o + 8, o + 8 + n); break; } o += 8 + n + (n % 2); }
const sr = fmt.readUInt32LE(4), bloque = fmt.readUInt16LE(12);
let desde = SALTO_MUSICA;
DURACION.forEach((dur, i) => {
    const a = Math.round(desde / 1000 * sr) * bloque, z = Math.min(d.length, Math.round((desde + dur) / 1000 * sr) * bloque), datos = d.subarray(a, z);
    const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + datos.length, 4); h.write("WAVE", 8); h.write("fmt ", 12); h.writeUInt32LE(16, 16); fmt.copy(h, 20); h.write("data", 36); h.writeUInt32LE(datos.length, 40);
    fs.writeFileSync(path.join(DIR, `musica_${i + 1}.wav`), Buffer.concat([h, datos])); console.log(`musica_${i + 1}.wav`, (datos.length / 1048576).toFixed(2), "MB", (datos.length / bloque / sr).toFixed(2), "s");
    desde += dur; });
