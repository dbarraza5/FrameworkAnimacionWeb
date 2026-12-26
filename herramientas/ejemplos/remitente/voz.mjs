// «Sin remitente», fase 7: la voz del narrador (Damián, ElevenLabs; una toma por escena: voces/tomas/escena_N.wav, subida como "Voz: escena N").
// Copia de tornillo/voz.mjs. frases.json tiene una frase por subtitulo (voces/frases.mjs).
// Cada frase de la toma va como un clip con recorte que arranca donde empieza su subtitulo; los subtitulos se ajustan
// a cuando se dice cada parte (por la proporcion de letras dentro de la frase).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
export const FRASES = JSON.parse(fs.readFileSync(path.join(DIR, "voces", "tomas", "frases.json"), "utf8"));
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const NOMBRE = {};
const ANTES = 150, DESPUES = 550, HUECO = 250, PRE = 40, POS = 120, RETRASO = 0.04;
// los cortes entre frases van en el silencio real de la toma (lecciones, seccion 6): con margenes por tiempo de palabra,
// el final de una frase se llevaba el comienzo de la siguiente y se oia "o o esperando"
function leerWav(f) { const b = fs.readFileSync(f); let o = 12, sr, d; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
    if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") d = b.subarray(o + 8, o + 8 + k); o += 8 + k + (k % 2); } return {sr, d, n: d.length / 2}; }
function silencio(w, a, b) { const W = Math.round(w.sr * 0.03); let mejor = Infinity, tm = (a + b) / 2;
    for (let t = a; t <= b; t += 0.005) { const i0 = Math.round((t - 0.015) * w.sr); let q = 0; for (let j = 0; j < W; j++) { const i = i0 + j; if (i >= 0 && i < w.n) { const v = w.d.readInt16LE(i * 2) / 32768; q += v * v; } }
        if (q < mejor) { mejor = q; tm = t; } } return {t: tm, db: Math.round(10 * Math.log10(mejor / W + 1e-12))}; }
export const NIVEL_CORTES = {};
const cortesDe = (n, fr) => { const w = leerWav(path.join(DIR, "voces", "tomas", `escena_${n}.wav`)), c = [0], db = [];
    for (let j = 1; j < fr.length; j++) { const a = fr[j - 1][2] + RETRASO - 0.03, z = fr[j][1] + RETRASO + 0.02, q = silencio(w, a, Math.max(a, z)); c.push(Math.round(q.t * 1000)); db.push(q.db); }
    c.push(Math.round(w.n / w.sr * 1000)); NIVEL_CORTES[n] = db; return c; };

// subs: los textos del narrador en orden (se cambian desde/hasta). ocupado: tramos [t0, t1] donde no puede hablar
// (dialogos de otras voces). cortes: inicios de plano (para avisar si una frase cruza un corte)
export function ponerVoz(n, subs, {duracion, ocupado = [], cortes = [], volumen = 1, retraso = 120} = {}) {
    const fr = FRASES[n].frases, avisos = [];
    const S = subs.map((d) => norm(d.texto)), P = fr.map(([s]) => norm(s));
    if (S.join("") !== P.join("")) throw new Error(`escena ${n}: los subtitulos no dicen lo mismo que la voz\n${S.join("")}\n${P.join("")}`);
    // rangos de letras
    const rango = (l) => { let c = 0; return l.map((s) => [c, (c += s.length)]); };
    const RS = rango(S), RP = rango(P), viejo = subs.map((d) => [d.desde, d.hasta]);
    const subDe = (c) => RS.findIndex(([a, b]) => c >= a && c < b);
    let fin = -1e9; const clips = [], T = [], K = cortesDe(n, fr);
    fr.forEach(([, a, b], j) => {
        const hueco = j ? Math.max(80, Math.min(HUECO, (a - fr[j - 1][2]) * 1000)) : 0;
        let t = Math.max(viejo[subDe(RP[j][0])][0] + retraso, fin + hueco);
        for (const [o0, o1] of ocupado) if (t < o1 + HUECO && t + (b - a) * 1000 > o0 - HUECO) t = o1 + HUECO;
        // un trozo no empieza antes de que termine el anterior (no se pisan)
        if (j) t = Math.max(t, clips[j - 1].t + (K[j] - K[j - 1]) + (fr[j][1] + RETRASO) * 1000 - K[j]);
        // sin silencio real entre las dos frases (habla seguida): la frase sigue pegada a la anterior, como en la toma
        if (j && NIVEL_CORTES[n][j - 1] > -45) t = T[j - 1] + (a - fr[j - 1][1]) * 1000;
        t = Math.round(t); T.push(t); fin = t + (b - a) * 1000;
        const adelanto = (a + RETRASO) * 1000 - K[j];
        clips.push({sonido: NOMBRE[n] || `Voz: escena ${n}`, t: Math.max(0, Math.round(t - adelanto)), volumen, recorte: [K[j], K[j + 1]], fundido: {entrada: j ? 10 : 0, salida: fr[j + 1] ? 20 : 80}});
        const c = cortes.find((x) => x > t + 50 && x < fin - 50); if (c) avisos.push(`frase ${j + 1} cruza el corte de ${c} ms (${t}-${Math.round(fin)})`);
    });
    // momento en que se dice la letra c
    const dice = (c) => { const j = RP.findIndex(([a, b]) => c >= a && c < b), [p0, p1] = RP[j], [, a, b] = fr[j]; return T[j] + (c - p0) / (p1 - p0) * (b - a) * 1000; };
    subs.forEach((d, i) => { d.desde = Math.max(0, Math.round(dice(RS[i][0]) - ANTES)); });
    subs.forEach((d, i) => { const dicho = dice(RS[i][1] - 1) + DESPUES, sig = subs[i + 1] ? subs[i + 1].desde : duracion;
        const corte = cortes.find((x) => x > d.desde + 300) || duracion;
        d.hasta = Math.round(Math.min(Math.max(viejo[i][1], dicho), sig, corte, duracion)); if (dicho > duracion) avisos.push(`"${d.texto}" se sigue diciendo después del final (${Math.round(dicho)} > ${duracion})`); });
    if (fin > duracion) avisos.push(`la voz termina en ${Math.round(fin)} ms y la escena en ${duracion}`);
    return {clips, avisos, fin: Math.round(fin)};
}

// pone la voz en una escena montada: los subtitulos del narrador (vertical "abajo") se ajustan y se agregan los clips
import {ambiente} from "./ambiente.mjs";
export function conVoz(e, inicios = [0]) {
    const n = parseInt(e.nombre, 10), subs = e.dialogos.filter((d) => d.vertical === "abajo");
    const v = ponerVoz(n, subs, {duracion: e.duracion, cortes: inicios.slice(1)});
    for (const a of v.avisos) console.log(`  AVISO escena ${n}: ${a}`);
    return {...e, sonido: "lleva", sonidos: [...(e.sonidos || []), ...v.clips, ...ambiente(n, inicios, e.duracion)]};
}
