// Voces de PRUEBA del narrador con el modelo local (Chatterbox, chatterbox_container:8881). Pedido del usuario, 2026-12-16.
// La voz final (ElevenLabs) va en la fase 6; esto es para escuchar los tiempos.
//   node voz_local.mjs generar        -> voces/local/<resumen>.wav, uno por subtitulo (reusa los que ya estan)
//   node voz_local.mjs armar          -> escena_N.voz.json: los subtitulos con su voz (sonidos "Voz local …")
// Los subtitulos son los textos "texto" pegados al cuadro en y = 0.74. Cada voz arranca en su subtitulo (o despues de la
// anterior, con un respiro); el subtitulo se ajusta a lo que dura su voz.
import fs from "fs"; import path from "path"; import crypto from "crypto"; import {fileURLToPath} from "url";
// VOZ_FUENTE=el: la voz final de ElevenLabs (Damián, 2026-12-21), cortada por subtitulo en voces/el (elegidas.json); sonidos "Voz EL …"
const FUENTE = process.env.VOZ_FUENTE === "el" ? "el" : "local", PREFIJO = FUENTE === "el" ? "Voz EL" : "Voz local";
const DIR = path.dirname(fileURLToPath(import.meta.url)), CACHE = path.join(DIR, "voces", FUENTE);
const VOZ = {referencia: "zorro.wav", exageracion: 0.55, cfg: 0.5, temperatura: 0.8};
const URL = process.env.CHATTERBOX || "http://chatterbox_container:8881";
const ESCENAS = Array.from({length: 10}, (_, i) => i + 1);
const esSub = (d) => d.estilo === "texto" && d.en && d.en.cuadro && d.en.cuadro[1] === 0.74;
const limpio = (t) => t.replace(/\n/g, " ").replace(/\s+/g, " ").trim();
const resumen = (t) => crypto.createHash("sha1").update(JSON.stringify([limpio(t), VOZ])).digest("hex").slice(0, 8);
const escena = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.json`), "utf8"));
const durWav = (f) => { const b = fs.readFileSync(f); let o = 12; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
    if (id === "fmt ") var sr = b.readUInt32LE(o + 12), ch = b.readUInt16LE(o + 10); if (id === "data") return k / 2 / ch / sr * 1000; o += 8 + k + (k % 2); } };

// voz dentro del WAV: inicio, fin y la pausa interna mas larga (ms), con una envolvente de 20 ms
function analizar(f) {
    const b = fs.readFileSync(f); let o = 12, sr, d; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") d = b.subarray(o + 8, o + 8 + k); o += 8 + k + (k % 2); }
    const n = d.length / 2, W = Math.round(sr * 0.02), env = [];
    for (let i = 0; i + W <= n; i += W) { let q = 0; for (let j = 0; j < W; j++) { const v = d.readInt16LE((i + j) * 2) / 32768; q += v * v; } env.push(Math.sqrt(q / W)); }
    const th = Math.max(...env) * 0.04, a = env.findIndex((v) => v > th), z = env.length - 1 - [...env].reverse().findIndex((v) => v > th);
    let pausa = 0, run = 0; for (let i = a; i <= z; i++) { if (env[i] < th) run++; else { pausa = Math.max(pausa, run * 20); run = 0; } }
    return {ini: a * 20, fin: (z + 1) * 20, pausa};
}
// una toma es mala si tiene una pausa larga adentro o si habla demasiado lento o rapido (letras por segundo)
const nota = (t, f) => { const x = analizar(f), cps = limpio(t).length / ((x.fin - x.ini) / 1000); return {...x, cps, mala: x.pausa >= 900 || cps < 9 || cps > 21}; };
const ELEGIDAS = path.join(CACHE, "elegidas.json"), elegidas = () => fs.existsSync(ELEGIDAS) ? JSON.parse(fs.readFileSync(ELEGIDAS, "utf8")) : {};
const archivoDe = (t) => path.join(CACHE, elegidas()[limpio(t)] || resumen(t) + ".wav");
async function tts(t, extra, f) { const r = await fetch(URL + "/tts", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({texto: limpio(t), ...VOZ, ...extra})});
    if (!r.ok) throw new Error(r.status + " " + await r.text()); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }

const modo = process.argv[2];
if (modo === "revisar") {
    // repite las tomas malas (hasta 2 veces, con otra temperatura) y elige la mejor
    const lineas = [...new Set(ESCENAS.flatMap((n) => escena(n).dialogos.filter(esSub).map((d) => limpio(d.texto))))], el = elegidas();
    for (const t of lineas) {
        const base = resumen(t) + ".wav", tomas = [base]; let mejor = nota(t, path.join(CACHE, base));
        if (mejor.mala) for (const [k, extra] of [[2, {temperatura: 0.6, cfg: 0.45}], [3, {temperatura: 0.7, cfg: 0.55}]]) {
            const f = `${resumen(t)}_t${k}.wav`; if (!fs.existsSync(path.join(CACHE, f))) await tts(t, extra, path.join(CACHE, f)); tomas.push(f); }
        const notas = tomas.map((f) => ({f, ...nota(t, path.join(CACHE, f))})), ok = notas.filter((x) => !x.mala);
        const elegida = (ok.length ? ok : notas).sort((a, b) => a.pausa - b.pausa)[0];
        el[t] = elegida.f; console.log(notas.map((x) => `${x.f.slice(0, 11)} pausa ${x.pausa} ${x.cps.toFixed(1)} l/s${x.mala ? " MALA" : ""}`).join(" | "), "->", elegida.f === base ? "la primera" : elegida.f, ok.length ? "" : "(ninguna buena)", "·", t.slice(0, 40));
    }
    fs.writeFileSync(ELEGIDAS, JSON.stringify(el, null, 1)); console.log("LISTO");
} else
 if (modo === "generar") {
    fs.mkdirSync(CACHE, {recursive: true});
    const lineas = ESCENAS.flatMap((n) => escena(n).dialogos.filter(esSub).map((d) => limpio(d.texto)));
    let i = 0;
    for (const t of lineas) {
        i++; const f = path.join(CACHE, resumen(t) + ".wav");
        if (fs.existsSync(f)) { console.log(`[${i}/${lineas.length}] ya está`, t.slice(0, 50)); continue; }
        const t0 = Date.now(), r = await fetch(URL + "/tts", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({texto: t, ...VOZ})});
        if (!r.ok) { console.log(`[${i}/${lineas.length}] ERROR`, r.status, await r.text()); continue; }
        fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
        console.log(`[${i}/${lineas.length}]`, Math.round((Date.now() - t0) / 1000), "s ->", Math.round(durWav(f)), "ms:", t.slice(0, 50));
    }
    console.log("LISTO");
} else if (modo === "armar") {
    const ANTES = 150, RESPIRO = 280, LEER = 450;
    for (const n of ESCENAS) {
        const e = escena(n), subs = e.dialogos.filter(esSub), clips = []; let fin = -1e9;
        subs.forEach((d, i) => {
            const f = archivoDe(d.texto), id = path.basename(f, ".wav");
            if (!fs.existsSync(f)) throw new Error(`falta la voz de "${limpio(d.texto)}" (corre generar)`);
            // solo la parte con voz (sin el silencio de las puntas)
            const x = analizar(f), a = Math.max(0, x.ini - 40), b = Math.min(durWav(f), x.fin + 100), dur = b - a, t = Math.round(Math.max(d.desde + ANTES, fin + RESPIRO));
            clips.push({sonido: `${PREFIJO} ${id}`, t, volumen: 1, recorte: [a, Math.round(b)], fundido: {entrada: 15, salida: 60}}); fin = t + dur;
            d.desde = t - ANTES; d._fin = Math.round(fin + LEER);
        });
        subs.forEach((d, i) => { d.hasta = Math.min(d._fin, subs[i + 1] ? subs[i + 1].desde : e.duracion); delete d._fin; });
        if (fin > e.duracion) console.log(`  AVISO escena ${n}: la voz termina en ${Math.round(fin)} ms y la escena dura ${e.duracion}`);
        e.sonidos = [...(e.sonidos || []).filter((s) => !/^Voz (local|EL) /.test(String(s.sonido))), ...clips]; e.sonido = "lleva";
        fs.writeFileSync(path.join(DIR, `escena_${n}.voz.json`), JSON.stringify(e));
        console.log(`escena_${n}.voz.json: ${clips.length} voces, la voz termina en ${Math.round(fin)} de ${e.duracion} ms`);
    }
    // lista de sonidos para subir
    const usados = [...new Set(ESCENAS.flatMap((n) => escena(n).dialogos.filter(esSub).map((d) => path.basename(archivoDe(d.texto), ".wav"))))];
    fs.writeFileSync(path.join(CACHE, "subir.txt"), usados.join("\n") + "\n");
    console.log(usados.length, "sonidos en voces/local/subir.txt");
} else console.log("uso: node voz_local.mjs generar | revisar | armar");
