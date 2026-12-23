// "El traje nuevo del emperador", fase 7: la voz del narrador (ElevenLabs, una toma por escena: voces/tomas/escena_N.wav, subida como "Voz: escena N").
// Copia de cueva/voz.mjs con las frases de esta historia.
// Cada frase de la toma va como un clip con recorte que arranca donde empieza su subtitulo; los subtitulos se ajustan
// a cuando se dice cada parte (por la proporcion de letras dentro de la frase).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
export const FRASES = JSON.parse(fs.readFileSync(path.join(DIR, "voces", "tomas", "frases.json"), "utf8"));
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const NOMBRE = {};
const ANTES = 150, DESPUES = 550, HUECO = 250, PRE = 40, POS = 120;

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
    let fin = -1e9; const clips = [], T = [];
    fr.forEach(([, a, b], j) => {
        const hueco = j ? Math.max(80, Math.min(HUECO, (a - fr[j - 1][2]) * 1000)) : 0;
        let t = Math.max(viejo[subDe(RP[j][0])][0] + retraso, fin + hueco);
        for (const [o0, o1] of ocupado) if (t < o1 + HUECO && t + (b - a) * 1000 > o0 - HUECO) t = o1 + HUECO;
        t = Math.round(t); T.push(t); fin = t + (b - a) * 1000;
        clips.push({sonido: NOMBRE[n] || `Voz: escena ${n}`, t: Math.max(0, t - PRE), volumen, recorte: [Math.round(Math.max(0, a * 1000 - PRE, j ? fr[j - 1][2] * 1000 : 0)), Math.round(Math.min(b * 1000 + POS, fr[j + 1] ? fr[j + 1][1] * 1000 : 1e9))], fundido: {entrada: 20, salida: 80}});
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
