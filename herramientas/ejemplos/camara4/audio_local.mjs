// Cámara 4, fase 7: audio de PRUEBA, todo local (sin creditos). Efectos sintetizados por codigo y las dos lineas del guardia
// con Chatterbox (chatterbox_container:8881). Sin musica: zumbido, golpes, telefono, respiracion y estatica (guion_camara4.md).
//   node audio_local.mjs voces     -> voces/<id>.wav (reusa las que ya estan)
//   node audio_local.mjs efectos   -> sonidos/<nombre>.wav
//   node audio_local.mjs armar     -> escena_N.audio.json (escena_N.json + sonidos) y sonidos/subir.txt (archivo|nombre)
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {R, nuevo, suma, colchon, tambor, soplo, campana, sala, guardar} from "../comun/sintesis.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos"), VOC = path.join(DIR, "voces"), P2 = 2 * Math.PI;
const lim = (v) => Math.max(0, Math.min(1, v));
let sem = 777; const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 1073741823.5 - 1; };
// filtros de un polo
const pb = (x, a) => { const o = new Float32Array(x.length); let y = 0; for (let i = 0; i < x.length; i++) { y += (x[i] - y) * a; o[i] = y; } return o; };
const pa = (x, a) => { const l = pb(x, a); return x.map((v, i) => v - l[i]); };
const banda = (x, alto, bajo) => pb(pa(x, alto), bajo);   // quita graves (alto) y agudos (bajo): suena "por un parlante"

// ---------------------------------------------------------------- voces (las dos lineas del guardia)
const VOZ = {referencia: "narrador.wav", exageracion: 0.35, cfg: 0.5, temperatura: 0.7};
const URL = process.env.CHATTERBOX || "http://chatterbox_container:8881";
const LINEAS = {hola: "¿Hola?", central: "Central, habla la caseta… ¿me copian?"};
async function voces() {
    fs.mkdirSync(VOC, {recursive: true});
    for (const [id, texto] of Object.entries(LINEAS)) {
        const f = path.join(VOC, id + ".wav"); if (fs.existsSync(f)) { console.log("ya está", id); continue; }
        const r = await fetch(URL + "/tts", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({texto, ...VOZ})});
        if (!r.ok) throw new Error(r.status + " " + await r.text());
        fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); const x = analizar(f); console.log(id, "voz de", x.ini, "a", x.fin, "ms, pausa", x.pausa);
    }
}
// donde esta la voz dentro del WAV (ms), con una envolvente de 20 ms
function analizar(f) {
    const b = fs.readFileSync(f); let o = 12, sr, ch = 1, d; while (o + 8 <= b.length) { const id = b.toString("ascii", o, o + 4), k = b.readUInt32LE(o + 4);
        if (id === "fmt ") { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); } if (id === "data") d = b.subarray(o + 8, o + 8 + k); o += 8 + k + (k % 2); }
    const n = d.length / 2 / ch, W = Math.round(sr * 0.02), env = [];
    for (let i = 0; i + W <= n; i += W) { let q = 0; for (let j = 0; j < W; j++) { const v = d.readInt16LE((i + j) * 2 * ch) / 32768; q += v * v; } env.push(Math.sqrt(q / W)); }
    const th = Math.max(...env) * 0.04, a = env.findIndex((v) => v > th), z = env.length - 1 - [...env].reverse().findIndex((v) => v > th);
    let pausa = 0, run = 0; for (let i = a; i <= z; i++) { if (env[i] < th) run++; else { pausa = Math.max(pausa, run * 20); run = 0; } }
    // fin1: donde termina la voz antes del primer silencio de 1 s (lo que sigue suele ser un chasquido del modelo)
    let fin1 = (z + 1) * 20; run = 0; for (let i = a; i <= z; i++) { if (env[i] < th) { if (++run >= 50) { fin1 = (i - run + 1) * 20; break; } } else run = 0; }
    return {ini: a * 20, fin: (z + 1) * 20, fin1, pausa, dur: n / sr * 1000};
}

// ---------------------------------------------------------------- efectos
const LARGO = {zumbido: 8, cctv: 8, viento: 8, reloj: 2, respira: 4, dron: 12};
function efectos() {
    const g = (n, x, pico) => guardar(SON, n, x, pico);
    // zumbido de los monitores: 60 Hz y armonicos, un siseo y el pito agudo del tubo, apenas
    const zu = nuevo(8); suma(zu, soplo(8, () => 5200, () => 1, 0.3), 0, 0.05);
    for (let i = 0; i < zu.length; i++) { const t = i / R; zu[i] += 0.05 * Math.sin(P2 * 60 * t) + 0.08 * Math.sin(P2 * 120 * t) + 0.03 * Math.sin(P2 * 180 * t) + 0.02 * Math.sin(P2 * 240 * t) + 0.004 * Math.sin(P2 * 7800 * t); }
    g("zumbido", zu, 0.3);
    // la señal de las camaras: siseo de cinta y un zumbido fino
    const cc = nuevo(8); suma(cc, soplo(8, () => 3200, () => 1, 0.25), 0, 0.12); for (let i = 0; i < cc.length; i++) cc[i] += 0.02 * Math.sin(P2 * 60 * i / R) + 0.012 * Math.sin(P2 * 15 * i / R) * Math.sin(P2 * 120 * i / R);
    g("cctv", cc, 0.25);
    // viento afuera
    const vi = nuevo(8); suma(vi, soplo(8, (t) => 300 + 140 * Math.sin(P2 * t / 8), (t) => 0.5 + 0.35 * Math.sin(P2 * t / 4 + 1), 0.85), 0, 1); suma(vi, soplo(8, () => 90, () => 1, 0.6), 0, 0.5);
    g("viento", vi, 0.4);
    // reloj de pared: tic y tac
    const re = nuevo(2); suma(re, campana(2500, 0.04, [1, 1.8]), 0, 1); suma(re, soplo(0.01, () => 4000, () => 1, 0.4), 0, 0.5); suma(re, campana(2000, 0.04, [1, 1.7]), 1, 0.8);
    g("reloj", sala(re, 0.2), 0.5);
    // boton de la consola
    const cl = nuevo(0.12); suma(cl, soplo(0.012, () => 4200, () => 1, 0.4), 0, 1); suma(cl, campana(2600, 0.03, [1, 2.2]), 0, 0.5); suma(cl, tambor(240, 0.05, 0.5), 0, 0.4);
    g("clic", cl, 0.55);
    // estatica: ruido blanco que chisporrotea y se apaga
    const es = nuevo(0.7); for (let i = 0; i < es.length; i++) { const t = i / R; es[i] = azar() * (Math.floor(t * 90) % 3 ? 1 : 0.4) * Math.exp(-t * 4) * lim(t * 400); }
    g("estatica", pa(es, 0.08), 0.5);
    // un monitor que se prende: golpe grave, chasquido y el pito que sube
    const en = nuevo(1.4); suma(en, tambor(48, 0.5, 0.5), 0, 1); suma(en, es.slice(0, Math.round(0.25 * R)), 0.02, 0.4);
    for (let i = 0; i < en.length; i++) { const t = i / R; en[i] += 0.05 * Math.sin(P2 * (5000 + 2800 * lim(t * 2)) * t) * lim(t * 3) * lim((1.4 - t) * 2); }
    g("encendido", en, 0.6);
    // el golpe: toc... toc-toc (madera gruesa); cuatro versiones segun donde suena
    const toc = (f0 = 105) => { const o = nuevo(0.5); suma(o, tambor(f0, 0.45, 0.9), 0, 1); suma(o, campana(f0 * 3.6, 0.12, [1, 2.3]), 0, 0.3); suma(o, soplo(0.03, () => 1200, (t) => Math.exp(-t * 90), 0.5), 0, 0.5); return o; };
    const tres = (f0) => { const o = nuevo(2); suma(o, toc(f0), 0, 1); suma(o, toc(f0 * 0.97), 0.75, 0.85); suma(o, toc(f0 * 1.02), 1.0, 1); return o; };
    g("golpes_lejos", sala(pb(tres(100), 0.05), 0.6, 0.88), 0.5);       // en el gimnasio, lejos
    g("golpes_cctv", sala(banda(tres(105), 0.06, 0.25), 0.4, 0.8), 0.7); // en la escalera, por el parlante del monitor
    g("golpes_pared", sala(tres(85), 0.18, 0.6), 0.95);                  // del otro lado de la pared de la caseta: seco y cerca
    const ts = nuevo(0.8); suma(ts, pb(toc(95), 0.12), 0, 1); g("toc_suave", sala(ts, 0.15, 0.5), 0.5);
    // tuberias: un quejido grave y chasquidos de metal
    const tu = nuevo(5); for (let i = 0; i < tu.length; i++) { const t = i / R; tu[i] = 0.4 * Math.sin(P2 * (58 + 6 * Math.sin(t * 1.3)) * t) * (0.5 + 0.5 * Math.sin(P2 * t / 2.5 - 1.5)) * lim(t * 2) * lim((5 - t) * 2); }
    suma(tu, soplo(5, () => 220, (t) => lim(t) * lim(5 - t), 0.8), 0, 0.5); for (const t of [0.6, 1.9, 2.2, 3.7]) suma(tu, campana(1400 + t * 120, 0.15, [1, 2.7, 5.1]), t, 0.25);
    g("tuberias", sala(tu, 0.45, 0.85), 0.45);
    // el termo sobre el escritorio
    const te = nuevo(0.5); suma(te, tambor(150, 0.3, 0.7), 0, 1); suma(te, campana(950, 0.12, [1, 2.7]), 0, 0.25); g("termo", sala(te, 0.15), 0.6);
    // exhalacion, casi una risa corta (dos empujes de aire)
    const ex = nuevo(1.3); suma(ex, soplo(1.3, (t) => 1100 - 400 * t, (t) => (lim(t * 30) * Math.exp(-t * 6) + 0.8 * lim((t - 0.32) * 30) * Math.exp(-Math.max(0, t - 0.32) * 2.6)) * lim((1.3 - t) * 4), 0.3), 0, 1);
    g("exhala", ex, 0.45);
    // el timbre del interno: dos campanillas golpeadas rapido (20 por segundo), 1,4 s
    const ti = nuevo(1.6); for (let k = 0; k < 28; k++) suma(ti, campana(k % 2 ? 1420 : 1180, 0.2, [1, 2.76, 5.4]), k / 20, 0.6);
    for (let i = 0; i < ti.length; i++) ti[i] *= lim((1.6 - i / R) * 6);
    g("timbre", sala(ti, 0.2, 0.6), 0.75);
    // tubo: se levanta (clac de plastico) y se cuelga (golpe + la campanilla que suena apenas)
    const de = nuevo(0.4); suma(de, campana(1700, 0.05, [1, 2.4]), 0, 0.6); suma(de, tambor(190, 0.15, 0.6), 0, 1); g("descolgar", sala(de, 0.12), 0.5);
    const co = nuevo(1); suma(co, tambor(120, 0.3, 1), 0, 1); suma(co, campana(1200, 0.06, [1, 2.5]), 0, 0.5); suma(co, campana(1180, 0.6, [1, 2.76]), 0.01, 0.12); g("colgar", sala(co, 0.15), 0.7);
    // la respiracion del otro lado de la linea: lenta, por el auricular, con el siseo de la linea
    const rt = nuevo(3); suma(rt, soplo(3, () => 4000, () => 1, 0.3), 0, 0.05);
    suma(rt, soplo(3, (t) => (t < 1.3 ? 1400 + 300 * t : 900), (t) => (t < 1.3 ? Math.sin(Math.PI * t / 1.3) * 0.7 : t > 1.5 ? Math.sin(Math.PI * Math.min(1, (t - 1.5) / 1.5)) : 0), 0.35), 0, 1);
    g("respira_tel", banda(rt, 0.04, 0.3), 0.4);
    // cortan: el chasquido de la linea y el tono
    const tn = nuevo(1.1); suma(tn, campana(1500, 0.03, [1, 2]), 0, 0.5); for (const a of [0.15, 0.65]) for (let i = 0; i < 0.3 * R; i++) tn[Math.round(a * R) + i] += 0.25 * Math.sin(P2 * 425 * i / R) * lim(i / R * 200) * lim((0.3 - i / R) * 200);
    g("tono", banda(tn, 0.03, 0.4), 0.35);
    // la radio: boton de hablar con su chirrido, y la estatica de la respuesta que no llega
    const pt = nuevo(0.3); suma(pt, cl, 0, 1); suma(pt, soplo(0.18, () => 2200, (t) => lim((0.18 - t) * 20), 0.3), 0.03, 0.6); g("radio_ptt", banda(pt, 0.05, 0.5), 0.5);
    const rs = nuevo(3); for (let i = 0; i < rs.length; i++) { const t = i / R; rs[i] = azar() * (0.6 + 0.4 * Math.sin(P2 * 7 * t + Math.sin(t * 23))) * (azar() > 0.997 ? 3 : 1) * lim(t * 20) * lim((3 - t) * 1.5); }
    g("radio_estatica", banda(rs, 0.09, 0.35), 0.45);
    // la silla que se corre cuando se para (roce con tirones y un crujido) y la ropa
    const si = nuevo(1.2); suma(si, soplo(1.2, (t) => 650 + 200 * Math.sin(t * 9), (t) => lim(t * 10) * lim((1.2 - t) * 4) * (0.5 + 0.5 * Math.max(0, Math.sin(P2 * 24 * t))), 0.85), 0, 1);
    suma(si, campana(320, 0.15, [1, 2.3]), 0.15, 0.3); suma(si, campana(410, 0.12, [1, 2.3]), 0.6, 0.25); g("silla", sala(si, 0.25), 0.6);
    const ro = nuevo(0.9); suma(ro, soplo(0.9, () => 2600, (t) => Math.sin(Math.PI * t / 0.9) * (0.6 + 0.4 * Math.sin(t * 50)), 0.2), 0, 1); g("ropa", ro, 0.25);
    // crujido del piso: friccion con pegotes
    const cr = nuevo(1.1); let ph = 0; for (let i = 0; i < cr.length; i++) { const t = i / R, f = 35 + 25 * Math.sin(t * 4); ph = (ph + f / R) % 1; cr[i] = (ph < 0.08 ? 1 : 0) * Math.sin(Math.PI * t / 1.1); }
    g("crujido", sala(banda(cr, 0.02, 0.15), 0.3), 0.4);
    // linterna: el boton
    const li = nuevo(0.1); suma(li, soplo(0.015, () => 3500, () => 1, 0.4), 0, 1); suma(li, campana(2900, 0.04, [1, 2]), 0, 0.5); g("linterna", li, 0.5);
    // la respiracion del guardia (de cerca, contenida): inhala y exhala en 4 s
    const rg = nuevo(4); suma(rg, soplo(4, (t) => (t < 1.5 ? 1700 : 800), (t) => (t < 1.5 ? Math.sin(Math.PI * t / 1.5) * 0.6 : t > 1.8 ? Math.sin(Math.PI * Math.min(1, (t - 1.8) / 2)) : 0), 0.25), 0, 1);
    g("respira", rg, 0.3);
    // colchon de tension, muy grave
    g("dron", colchon([33, 34, 40], 12, 3, 3, 0.03), 0.45);
    console.log("efectos:", fs.readdirSync(SON).filter((f) => f.endsWith(".wav")).join(", "));
}

// ---------------------------------------------------------------- clips por escena (tiempos de escenas_a.mjs / escenas_b.mjs)
// sonidos de ElevenLabs (2026-12-21): nombres nuevos, los locales "Cámara 4: x" los creo otra llave y no se pueden reemplazar
const MUSICA = 0.2;
const PREF = "Cámara 4 (EL): ";
const S = (n) => PREF + n;
const c = (n, t, volumen = 1, extra = {}) => ({sonido: S(n), t: Math.round(t), volumen, ...extra});
const bucle = (n, a, b, volumen, {entra = 400, sale = 400} = {}) => { const L = LARGO[n] * 1000, l = [];
    for (let t = a; t < b; t += L) l.push(c(n, t, volumen, {recorte: [0, Math.min(L, b - t)], fundido: {entrada: t === a ? entra : 10, salida: t + L >= b ? sale : 10}})); return l; };
const dron = (a, b, vol) => bucle("dron", a, b, vol, {entra: 2500, sale: 1500});
// caseta (POV): zumbido, reloj y viento
const caseta = (a, b, v = 1) => [...bucle("zumbido", a, b, 0.5 * v), ...bucle("reloj", a, b, 0.3 * v, {entra: 10, sale: 10}), ...bucle("viento", a, b, 0.22 * v)];
// vigilancia: la señal, y en cada corte el boton y la estatica (cortes = inicio de cada camara)
const camaras = (cortes, fin, vols = []) => [...cortes.flatMap((t, i) => bucle("cctv", t, cortes[i + 1] ?? fin, vols[i] ?? 0.5, {entra: 60, sale: 30})),
    ...cortes.flatMap((t) => [...(t ? [c("clic", t - 90, 0.7)] : []), c("estatica", t, 0.55, {recorte: [0, 350], fundido: {entrada: 5, salida: 120}})])];
const CLIPS = {
    1: [...bucle("zumbido", 800, 14000, 0.5, {entra: 1800}), ...bucle("reloj", 0, 14000, 0.3, {entra: 10, sale: 10}), ...bucle("viento", 0, 14000, 0.22, {entra: 1200}),
        ...[900, 1300, 1700, 2100].map((t, k) => c("encendido", t - 40, 0.75, {pan: [-0.25, 0.25, -0.2, 0.2][k]})), c("encendido", 2560, 0.45, {pan: 0.4}),
        c("ropa", 2700, 0.6), c("termo", 3880, 0.8), c("ropa", 4900, 0.4)],
    2: [...camaras([0, 6000, 12000, 18000], 24000, [0.5, 0.5, 0.5, 0.2]), c("golpes_lejos", 8300, 0.55), c("tuberias", 13200, 0.6)],
    3: [...camaras([0, 5000, 10000, 15000], 20000, [0.5, 0.5, 0.5, 0.2]), c("tuberias", 11000, 0.35)],
    "4a": [...caseta(0, 4000), c("ropa", 300, 0.5), c("clic", 3400, 0.9)],
    "4b": camaras([0], 6000),
    "4c": [...caseta(0, 2500), c("clic", 380, 0.6), c("exhala", 900, 0.9)],
    "5a": [...camaras([0, 4000, 8000], 15000), c("golpes_cctv", 10400, 0.85), ...dron(8000, 15000, 0.3)],
    "5b": [...caseta(0, 3500), ...dron(0, 3500, 0.3), c("silla", 200, 0.35), c("clic", 2030, 0.8), c("clic", 2430, 0.8)],
    "5c": [...camaras([0, 4500], 9500, [0.5, 0.25]), c("estatica", 2200, 0.8), ...dron(0, 9500, 0.3)],
    6: [...[0, 2000, 4000, 6000].map((t) => c("timbre", t, 0.9, {pan: -0.35})), c("descolgar", 7650, 0.8, {pan: -0.3}),
        c("respira_tel", 9500, 0.9), c("tono", 10350, 0.8), c("colgar", 10950, 0.8, {pan: -0.3}), c("ropa", 12100, 0.5), c("silla", 13250, 0.8), c("ropa", 13600, 0.4),
        c("radio_ptt", 14900, 0.8)],
    7: [...camaras([0, 4000, 8000, 12000], 16000), c("golpes_pared", 13000, 1, {pan: -0.7}), ...dron(0, 16000, 0.3)],
    "8a": [...caseta(0, 5000, 0.8), ...bucle("respira", 0, 5000, 0.5), c("encendido", 2560, 0.6, {pan: 0.4}), c("estatica", 2600, 0.35, {recorte: [0, 300], pan: 0.4}), ...dron(0, 5000, 0.35)],
    // 8b: silencio total (ni zumbido); solo un toc muy suave
    "8b": [c("estatica", 0, 0.55, {recorte: [0, 300], fundido: {entrada: 5, salida: 120}}), ...bucle("cctv", 0, 6000, 0.12, {entra: 60, sale: 200}), c("toc_suave", 3400, 0.8)],
    // 9: se da vuelta con la linterna y se acerca al monitor 5 (corta seco a la CAM 5)
    9: [...bucle("zumbido", 0, 18000, 0.4, {sale: 20}), ...bucle("viento", 0, 18000, 0.18, {sale: 20}), ...bucle("respira", 0, 18000, 0.55, {sale: 20}),
        c("linterna", 300, 0.9), c("ropa", 800, 0.6), c("crujido", 1700, 0.7), c("ropa", 9200, 0.4), c("crujido", 11800, 0.4), ...dron(0, 18000, 0.38).map((s) => ({...s, fundido: {...s.fundido, salida: s.fundido.salida === 1500 ? 20 : s.fundido.salida}}))],
    // 9b: la CAM 5 se acerca sola al guardia sentado; casi silencio; la silla cruje cuando levanta la cabeza; todo se corta en el negro (4400)
    "9b": [c("estatica", 0, 0.55, {recorte: [0, 300], fundido: {entrada: 5, salida: 120}}), ...bucle("cctv", 0, 4400, 0.15, {entra: 60, sale: 20}),
        ...bucle("dron", 0, 4400, 0.45, {entra: 1500, sale: 20}), c("crujido", 1500, 0.35)],
    // 9c: negro; toc... toc-toc y despues silencio con el titulo
    "9c": [c("golpes_pared", 700, 0.95)],
};

function armar() {
    const usados = new Set(), ESC = ["1", "2", "3", "4a", "4b", "4c", "5a", "5b", "5c", "6", "7", "8a", "8b", "9", "9b", "9c"];
    for (const n of ESC) {
        const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.json`), "utf8"));
        const clips = [...CLIPS[n]];
        // musica libre (Gathering Darkness, Kevin MacLeod, CC BY 4.0): un tramo por escena, muy baja; sin musica en 8b y 9c
        if (fs.existsSync(path.join(SON, `musica_${n}.wav`))) clips.push(c("musica_" + n, 0, MUSICA));
        if (n === "6") {
            // las dos lineas: cada una empieza con su subtitulo; despues de la radio, estatica (la central no contesta)
            let fin = 0;
            for (const [id, d] of [["hola", e.dialogos.find((x) => x.texto === "¿Hola?")], ["central", e.dialogos.find((x) => String(x.texto).startsWith("Central"))]]) {
                const f = path.join(VOC, id + ".wav"), x = analizar(f), a = Math.max(0, x.ini - 40), b = Math.min(x.dur, x.fin1 + 100), t = d.desde + 100;
                clips.push({sonido: S("voz " + id), t, volumen: 1, recorte: [a, Math.round(b)], fundido: {entrada: 15, salida: 60}}); fin = t + b - a;
                d.hasta = Math.max(d.hasta === e.duracion ? 0 : d.hasta, Math.round(fin + 450));
                console.log(`  voz ${id}: ${t} a ${Math.round(fin)} ms`);
            }
            clips.push(c("radio_ptt", fin + 120, 0.7), c("radio_estatica", fin + 250, 0.8));
            const nueva = Math.max(e.duracion, Math.ceil((fin + 2600) / 100) * 100);
            if (nueva > e.duracion) { console.log(`  escena 6: se alarga de ${e.duracion} a ${nueva} ms (la estatica despues de la radio)`); e.duracion = nueva; }
            clips.push(...caseta(0, e.duracion, 0.8));
        }
        e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith("Cámara 4")), ...clips.filter((s) => s.t < e.duracion)];
        e.sonido = "lleva";
        for (const s of e.sonidos) usados.add(s.sonido);
        fs.writeFileSync(path.join(DIR, `escena_${n}.audio.json`), JSON.stringify(e));
        console.log(`escena_${n}.audio.json: ${e.sonidos.length} clips, ${e.duracion} ms`);
    }
    const lista = [...usados].sort().map((s) => { const n = s.slice(PREF.length); return (n.startsWith("voz ") ? `voces/${n.slice(4)}.wav` : `sonidos/${n}.wav`) + "|" + s; });
    fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
    console.log(lista.length, "sonidos en sonidos/subir.txt");
}

const modo = process.argv[2];
if (modo === "voces") await voces(); else if (modo === "efectos") efectos(); else if (modo === "armar") armar(); else console.log("uso: node audio_local.mjs voces | efectos | armar");
