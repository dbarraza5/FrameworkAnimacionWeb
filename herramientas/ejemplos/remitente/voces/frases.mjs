// «Sin remitente», fase 7: arma voces/tomas/frases.json desde los tiempos por palabra de ElevenLabs (palabras_N.json).
// Una frase por subtitulo del narrador (asi cada parte espera a su imagen; si no hay que esperar, los clips quedan pegados y no se oye la union).
//   node herramientas/ejemplos/remitente/voces/frases.mjs   (despues de escenas.mjs, que da los subtitulos)
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(DIR, "..");
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const o = {};
for (let n = 1; n <= 7; n++) {
    const p = JSON.parse(fs.readFileSync(path.join(DIR, "tomas", `palabras_${n}.json`), "utf8"));
    const subs = JSON.parse(fs.readFileSync(path.join(RAIZ, `escena${n}.json`), "utf8")).dialogos.filter((d) => d.vertical === "abajo").map((d) => d.texto.replace(/\n/g, " "));
    const fr = []; let k = 0;
    for (const s of subs) { const meta = norm(s).length; let l = 0; const ws = [];
        while (l < meta && k < p.words.length) { ws.push(p.words[k]); l += norm(p.words[k][0]).length; k++; }
        if (l !== meta) throw new Error(`escena ${n}: "${s}" no coincide con las palabras`);
        fr.push([s, ws[0][1], ws[ws.length - 1][2]]); }
    if (k !== p.words.length) throw new Error(`escena ${n}: sobran palabras`);
    o[n] = {dur: p.dur, frases: fr};
}
fs.writeFileSync(path.join(DIR, "tomas", "frases.json"), "{\n" + Object.entries(o).map(([n, v]) => `"${n}": ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
for (const [n, v] of Object.entries(o)) console.log(n, v.frases.map(([s, a, b]) => `${a}-${b}`).join("  "));
