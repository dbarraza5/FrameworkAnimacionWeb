// Enfield: audio de PRUEBA, todo local (pedido del usuario, 2026-12-16). Efectos sintetizados por codigo (sin creditos) +
// las voces de Chatterbox (voz_local.mjs). El audio final (fase 6) puede reemplazarlos.
//   node audio_local.mjs efectos   -> sonidos/<nombre>.wav
//   node audio_local.mjs armar     -> escena_N.audio.json: escena_N.voz.json + efectos, sin los textos provisorios ("toc", "(roce)"...)
//                                     y sonidos/subir.txt (archivo | nombre del sonido) para subirlos
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {R, nuevo, suma, colchon, tambor, soplo, campana, sala, guardar} from "../comun/sintesis.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url)), SON = path.join(DIR, "sonidos"), P2 = 2 * Math.PI;
const lim = (v) => Math.max(0, Math.min(1, v));
// largo de cada efecto (s): los bucles se ponen en copias seguidas
const LARGO = {casa: 8, reloj: 2, calle: 8, cinta: 4, dron: 12};

function efectos() {
    // ambiente de la casa: aire grave y un zumbido electrico apenas
    const casa = nuevo(8); suma(casa, soplo(8, (t) => 140 + 30 * Math.sin(P2 * t / 8), () => 0.8, 0.7), 0, 1);
    for (let i = 0; i < casa.length; i++) casa[i] += 0.05 * Math.sin(P2 * 50 * i / R) + 0.025 * Math.sin(P2 * 100 * i / R);
    guardar(SON, "casa", casa, 0.35);
    // reloj de la chimenea: tic (agudo) y tac (mas grave), uno por segundo
    const re = nuevo(2); suma(re, campana(2600, 0.05, [1, 1.7]), 0, 1); suma(re, soplo(0.012, () => 4000, () => 1, 0.4), 0, 0.5);
    suma(re, campana(2100, 0.05, [1, 1.6]), 1, 0.85); suma(re, soplo(0.012, () => 3200, () => 1, 0.4), 1, 0.45); guardar(SON, "reloj", sala(re, 0.25), 0.5);
    // calle de noche: viento y un rumor lejano
    const ca = nuevo(8); suma(ca, soplo(8, (t) => 360 + 160 * Math.sin(P2 * t / 8), (t) => 0.5 + 0.3 * Math.sin(P2 * t / 4 + 1), 0.8), 0, 1);
    suma(ca, soplo(8, () => 80, () => 1, 0.6), 0, 0.6); guardar(SON, "calle", ca, 0.4);
    // pasos: vereda (seco) y alfombra (sordo)
    const pc = nuevo(0.35); suma(pc, tambor(95, 0.3, 0.9), 0, 1); suma(pc, soplo(0.07, () => 2200, (t) => Math.exp(-t * 60), 0.5), 0.005, 0.5); guardar(SON, "paso_calle", pc, 0.6);
    const pa = nuevo(0.4); suma(pa, tambor(62, 0.35, 0.35), 0, 1); suma(pa, soplo(0.12, () => 500, (t) => Math.exp(-t * 30), 0.5), 0, 0.4); guardar(SON, "paso_casa", pa, 0.5);
    // golpe en la pared: sordo, con cuerpo de madera, y una cola corta de cuarto
    const go = nuevo(1); suma(go, tambor(70, 0.6, 0.8), 0, 1); suma(go, campana(240, 0.15, [1, 2.1]), 0, 0.35); suma(go, soplo(0.05, () => 900, (t) => Math.exp(-t * 80), 0.5), 0, 0.6);
    guardar(SON, "golpe", sala(go, 0.25, 0.7), 0.95);
    // golpe en el techo (el palo de la escoba): mas seco y agudo
    const gt = nuevo(0.8); suma(gt, tambor(120, 0.4, 1), 0, 1); suma(gt, campana(520, 0.1, [1, 2.4]), 0, 0.5); guardar(SON, "golpe_techo", sala(gt, 0.25, 0.65), 0.8);
    // silla que se arrastra: roce con tirones (pega y resbala) y la madera que cruje
    const silla = (dur) => { const o = nuevo(dur);
        suma(o, soplo(dur, (t) => 600 + 250 * Math.sin(t * 7), (t) => lim(t * 8) * lim((dur - t) * 4) * (0.55 + 0.45 * Math.max(0, Math.sin(P2 * (22 + 6 * Math.sin(t * 3)) * t))), 0.85), 0, 1);
        suma(o, soplo(dur, () => 140, (t) => lim(t * 8) * lim((dur - t) * 4), 0.7), 0, 0.6);
        for (let k = 0; k < 4; k++) suma(o, campana(300 + k * 90, 0.12, [1, 2.3]), 0.3 + k * dur / 4.6, 0.25); return o; };
    guardar(SON, "silla", sala(silla(3.2), 0.3), 0.85);
    guardar(SON, "roce", sala(silla(1.3), 0.4), 0.55);
    // boton de la linterna
    const li = nuevo(0.1); suma(li, soplo(0.015, () => 3500, () => 1, 0.4), 0, 1); suma(li, campana(2900, 0.04, [1, 2]), 0, 0.5); guardar(SON, "linterna", li, 0.5);
    // camara de fotos: obturador (dos clics) y el silbido del flash que se recarga
    const fl = nuevo(1.2); suma(fl, soplo(0.02, () => 3000, () => 1, 0.4), 0, 1); suma(fl, campana(1800, 0.04, [1, 2.2]), 0, 0.4); suma(fl, soplo(0.02, () => 2400, () => 1, 0.4), 0.07, 0.7);
    const wh = nuevo(1); for (let i = 0; i < wh.length; i++) { const t = i / R; wh[i] = Math.sin(P2 * (3000 + 4500 * t) * t) * lim(t * 6) * lim((1 - t) * 3) * 0.08; } suma(fl, wh, 0.15, 1);
    guardar(SON, "flash", fl, 0.6);
    // la pieza que golpea la camara: clac plastico y el golpe sordo
    const pi = nuevo(1.2); suma(pi, campana(1900, 0.07, [1, 2.7]), 0, 0.8); suma(pi, tambor(55, 1, 1), 0, 1); suma(pi, soplo(0.3, () => 300, (t) => Math.exp(-t * 12), 0.6), 0, 0.8); guardar(SON, "pieza", sala(pi, 0.3), 0.95);
    // grabadora: siseo de la cinta y el motor
    const ci = nuevo(4); suma(ci, soplo(4, () => 6500, () => 1, 0.3), 0, 0.5);
    for (let i = 0; i < ci.length; i++) { const t = i / R; ci[i] += 0.12 * Math.sin(P2 * 98 * t + 0.4 * Math.sin(P2 * 1.5 * t)) + 0.04 * Math.sin(P2 * 196 * t); }
    guardar(SON, "cinta", ci, 0.3);
    // "voz ronca": un murmullo grave sin palabras (sierra a ~70 Hz con silabas y un raspado), filtrado
    const vr = nuevo(3); let ph = 0, lp = 0, lp2 = 0;
    for (let i = 0; i < vr.length; i++) { const t = i / R, f = 68 + 8 * Math.sin(t * 2.1) + 4 * Math.sin(t * 13); ph = (ph + f / R) % 1;
        const sil = Math.max(0, Math.sin(P2 * 3.3 * t + Math.sin(t * 5))) ** 0.6, s = (2 * ph - 1) * (0.8 + 0.4 * Math.sin(t * 90)); lp += (s - lp) * 0.06; lp2 += (lp - lp2) * 0.08; vr[i] = lp2 * sil * lim(t * 5) * lim((3 - t) * 4); }
    suma(vr, soplo(3, (t) => 700 + 200 * Math.sin(t * 7), (t) => 0.25 * Math.max(0, Math.sin(P2 * 3.3 * t)) * lim((3 - t) * 4), 0.7), 0, 1);
    guardar(SON, "voz_ronca", sala(vr, 0.35), 0.7);
    // golpe de corte (graves) y el colchon de tension (acorde bajo y disonante)
    const gc = nuevo(3); suma(gc, tambor(42, 2.8, 0.5), 0, 1); suma(gc, soplo(2.5, (t) => 90 + 200 * Math.exp(-t * 3), (t) => Math.exp(-t * 1.6), 0.7), 0, 0.7); guardar(SON, "golpe_corte", sala(gc, 0.35, 0.85), 0.9);
    guardar(SON, "dron", colchon([33, 34, 40], 12, 3, 3, 0.03), 0.45);
    console.log("efectos en", SON, ":", fs.readdirSync(SON).filter((f) => f.endsWith(".wav")).join(", "));
}

// ---------------------------------------------------------------- clips por escena (los tiempos salen de escenas_a.mjs / escenas_b.mjs)
const S = (n) => "Enfield: " + n;
const c = (n, t, volumen = 1, extra = {}) => ({sonido: S(n), t: Math.round(t), volumen, ...extra});
// un bucle en copias seguidas, de a hasta b (la ultima recortada) y con fundidos en las puntas
const bucle = (n, a, b, volumen, {entra = 600, sale = 600} = {}) => { const L = LARGO[n] * 1000, l = [];
    for (let t = a; t < b; t += L) l.push(c(n, t, volumen, {recorte: [0, Math.min(L, b - t)], fundido: {entrada: t === a ? entra : 10, salida: t + L >= b ? sale : 10}})); return l; };
const pasos = (n, a, b, vol, cada = 600) => { const l = []; for (let t = a + 150, k = 0; t < b; t += cada, k++) l.push(c(n, t, vol * (0.85 + 0.15 * (k % 2)), {pan: k % 2 ? 0.15 : -0.15})); return l; };
const dron = (a, b, vol) => bucle("dron", a, b, vol, {entra: 2500, sale: 1500});
const CLIPS = {
    1: [...bucle("casa", 0, 8300, 0.5, {sale: 40}), ...bucle("reloj", 0, 8300, 0.35, {entra: 10, sale: 10}), c("linterna", 300, 0.8), ...dron(0, 8300, 0.3), c("silla", 5150, 1),
        c("golpe_corte", 8300, 0.9), c("golpe_corte", 12700, 0.5), ...bucle("casa", 12700, 16000, 0.3)],
    2: [...bucle("calle", 0, 16000, 0.7, {entra: 900, sale: 1000}), ...pasos("paso_calle", 300, 11500, 0.55), ...pasos("paso_calle", 11500, 14500, 0.45, 900), ...dron(5600, 16000, 0.22),
        c("golpe", 13300, 0.4, {pan: 0.3}), c("golpe", 13800, 0.4, {pan: 0.3})],
    3: [...bucle("casa", 0, 18000, 0.5), c("linterna", 250, 0.8), ...pasos("paso_casa", 500, 5000, 0.5), ...pasos("paso_casa", 14600, 15800, 0.4), ...dron(8400, 18000, 0.28),
        ...[9200, 9650, 10100, 11900, 12500, 13100, 13700].map((t) => c("golpe", t, 1, {pan: -0.35}))],
    4: [...bucle("casa", 0, 18000, 0.5), ...bucle("reloj", 0, 18000, 0.3, {entra: 10, sale: 300}), c("linterna", 200, 0.8), c("silla", 3600, 1), ...pasos("paso_casa", 9000, 11200, 0.45), ...dron(3000, 18000, 0.22)],
    5: [...bucle("casa", 0, 18000, 0.45), ...[2500, 4300, 6100, 7600, 9000, 10400].map((t) => c("flash", t - 30, 0.9)), c("pieza", 12800, 1), c("golpe_corte", 12800, 0.45), ...dron(0, 18000, 0.22)],
    6: [...[[0, 6000], [6000, 11000], [11000, 19000]].flatMap(([a, b]) => [...bucle("casa", a, b, 0.45, {entra: 500, sale: 500}), ...bucle("cinta", a, b, 0.35, {entra: 500, sale: 500})]),
        ...[8600, 12600, 13500, 15000, 15350].map((t) => c("golpe", t, 0.95, {pan: t > 11000 ? -0.5 : -0.2})), ...dron(11000, 19000, 0.25)],
    7: [...bucle("casa", 0, 16000, 0.4), ...bucle("cinta", 0, 16000, 0.35), ...[[3200, 2800], [6500, 2900], [9900, 1900]].map(([t, d]) => c("voz_ronca", t, 0.75, {recorte: [0, Math.min(3000, d)], fundido: {entrada: 80, salida: 300}, pan: 0.3})),
        ...dron(0, 16000, 0.25)],
    8: [...bucle("casa", 0, 10000, 0.45), ...[4300, 5000, 6900, 7600].map((t) => c("golpe_techo", t, 0.9)), ...bucle("casa", 10000, 16700, 0.4), c("flash", 13600 - 30, 0.9), c("golpe_corte", 16700, 0.4), ...dron(10000, 24000, 0.25)],
    9: [...bucle("casa", 0, 19000, 0.5, {sale: 1200}), ...pasos("paso_casa", 500, 6800, 0.5), c("roce", 9000, 0.8, {pan: 0.5}), ...[9400, 9700, 10100, 10500, 10800].map((t) => c("linterna", t, 0.45)), c("roce", 15200, 0.75),
        ...dron(9000, 19000, 0.32)],
};
const PROVISORIOS = /^(toc|\(voz ronca\)|\(roce\))$/;

function armar() {
    const usados = new Set();
    for (let n = 1; n <= 9; n++) {
        const voz = path.join(DIR, `escena_${n}.voz.json`), e = JSON.parse(fs.readFileSync(fs.existsSync(voz) ? voz : path.join(DIR, `escena_${n}.json`), "utf8"));
        if (!fs.existsSync(voz)) console.log(`  AVISO escena ${n}: sin voces (falta escena_${n}.voz.json)`);
        e.dialogos = e.dialogos.filter((d) => !PROVISORIOS.test(String(d.texto)));
        // si la voz se pasa del final, la escena se alarga (queda el ultimo cuadro) para no cortarla
        const finVoz = Math.max(0, ...(e.sonidos || []).filter((s) => String(s.sonido).startsWith("Voz")).map((s) => s.t + (s.recorte ? s.recorte[1] - s.recorte[0] : 0)));
        if (finVoz + 500 > e.duracion) { const antes = e.duracion; e.duracion = Math.ceil((finVoz + 500) / 100) * 100;
            for (const d of e.dialogos) if (d.hasta >= antes - 1500 && d.tamano === 32) d.hasta = Math.max(d.hasta, e.duracion - 200);
            console.log(`  escena ${n}: se alarga de ${antes} a ${e.duracion} ms por la voz`); }
        e.sonidos = [...(e.sonidos || []).filter((s) => !String(s.sonido).startsWith("Enfield: ")), ...CLIPS[n].filter((s) => s.t < e.duracion)];
        e.sonido = "lleva";
        for (const s of e.sonidos) usados.add(s.sonido);
        fs.writeFileSync(path.join(DIR, `escena_${n}.audio.json`), JSON.stringify(e));
        console.log(`escena_${n}.audio.json: ${e.sonidos.length} clips (${e.sonidos.filter((s) => s.sonido.startsWith("Voz")).length} de voz)`);
    }
    const lista = [...usados].map((s) => s.startsWith("Enfield: ") ? `sonidos/${s.slice(9)}.wav|${s}` : `voces/local/${s.slice(10)}.wav|${s}`);
    fs.writeFileSync(path.join(SON, "subir.txt"), lista.join("\n") + "\n");
    console.log(lista.length, "sonidos en sonidos/subir.txt");
}

const modo = process.argv[2];
if (modo === "efectos") efectos(); else if (modo === "armar") armar(); else console.log("uso: node audio_local.mjs efectos | armar");
