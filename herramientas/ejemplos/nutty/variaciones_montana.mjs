// "27 horas": tres variaciones del corte de la montaña (solo imagen fija, en acuarela). Escribe escena_mont_A/B/C.json
// A: cerro redondo con capas que siguen la ladera. B: bloque de papel recortado (diorama). C: cresta con capas inclinadas.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, curva, cinta, pieza, azarDe, radial, vertical, borde, capa} from "../cueva/mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const G = (x, c, w) => Math.exp(-((x - c) ** 2) / w);
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ---------------------------------------------------------------- piezas comunes: cueva, luces, regla
const HUECO = "#0b0705";
export function cuevaDe(ENT, BORDE) {
    const tubo = (n, pts, ancho) => [pieza(n + "_b", cinta(curva(pts, 6, false), (u) => ancho(u) + 5), BORDE), pieza(n, cinta(curva(pts, 6, false), ancho), HUECO)];
    const sala = (n, cx, cy, rx, ry, sem) => { const r = azarDe(sem), pts = Array.from({length: 14}, (_, i) => { const a = i / 14 * PI * 2, k = 0.8 + 0.35 * r(); return [cx + C(a) * rx * k, cy + S(a) * ry * k * (S(a) > 0 ? 0.8 : 1.1)]; });
        return [pieza(n + "_b", curva(pts.map(([x, y]) => [cx + (x - cx) * 1.12, cy + (y - cy) * 1.16]), 4), BORDE),
            pieza(n, curva(pts, 4), HUECO, {degradado: radial([cx, cy - ry * 0.4], Math.max(rx, ry) * 1.2, [[0, "#22160e"], [1, HUECO]])})]; };
    const SALAS = {A: [452, 432, 58, 26], B: [232, 520, 74, 32], C: [612, 552, 46, 24], D: [440, 652, 86, 40], E: [322, 768, 46, 22], F: [150, 640, 34, 18]};
    const medio = [ENT[0] + (436 - ENT[0]) * 0.5 + 6, ENT[1] + (370 - ENT[1]) * 0.5];
    return {nombre: "cueva", en: [0, 0], partes: [
        ...tubo("t_ent", [ENT, medio, [436, 370], [450, 422]], (u) => 9 - 2 * u),
        ...tubo("t_ab", [[420, 438], [330, 480], [262, 512]], (u) => 8 - 3 * u * (1 - u)), ...tubo("t_ac", [[492, 440], [560, 505], [600, 545]], () => 6),
        ...tubo("t_ad", [[456, 452], [462, 540], [446, 612]], (u) => 10 - 4 * u), ...tubo("t_bf", [[200, 540], [164, 600], [152, 628]], () => 5),
        ...tubo("t_de", [[410, 678], [370, 716], [334, 752]], (u) => 8 - 2 * u),
        ...tubo("t_fin", [[322, 786], [312, 832], [306, 872], [300, 906]], (u) => 6 - 4.6 * u),
        ...Object.entries(SALAS).flatMap(([k, [x, y, rx, ry]], i) => sala("s" + k, x, y, rx, ry, 300 + i)),
        ...Object.entries(SALAS).map(([k, [x, y, rx, ry]]) => pieza("pi" + k, curva([[x - rx * 0.7, y + ry * 0.55], [x, y + ry * 0.3], [x + rx * 0.7, y + ry * 0.55], [x + rx * 0.4, y + ry * 0.75], [x - rx * 0.4, y + ry * 0.75]], 4), "rgba(150,112,72,0.35)"))],
        camino: [ENT, medio, [436, 370], [450, 430], [458, 520], [446, 610], [440, 652], [392, 700], [338, 750], [322, 768], [312, 832]]};
}
const luces = (camino) => ({nombre: "luces", en: [0, 0], mezcla: "suma", partes: [
    ...camino.slice(0, -1).flatMap((p, i) => [0, 0.5].map((u, j) => ({nombre: `re${i}_${j}`, en: [r2(p[0] + (camino[i + 1][0] - p[0]) * u), r2(p[1] + (camino[i + 1][1] - p[1]) * u)], circulo: {r: 3.6, lados: 10}, color: "#e8f0ff", borde: T0}))),
    {nombre: "lj_h", en: [300, 904], circulo: {r: 30, lados: 20}, color: "#ffc46a", borde: T0, degradado: radial([0, 0], 30, [[0, "rgba(255,196,106,0.85)"], [1, "rgba(255,170,80,0)"]])},
    {nombre: "lj_c", en: [300, 904], circulo: {r: 5, lados: 12}, color: "#fff0cc", borde: T0}]});
export const reglaDe = (y0, xr = 640) => { const n = Math.floor((905 - y0) / 43); return {nombre: "regla", en: [0, 0], partes: [
    ...Array.from({length: n}, (_, i) => pieza(`rg${i}`, [[xr, y0 + 4 + i * 43], [xr + 3, y0 + 4 + i * 43], [xr + 3, y0 + 26 + i * 43], [xr, y0 + 26 + i * 43]], "#e8dcc4")),
    pieza("rg_t", [[xr - 12, 905], [xr + 16, 905], [xr + 16, 909], [xr - 12, 909]], "#e8dcc4"), pieza("rg_t2", [[xr - 12, y0], [xr + 16, y0], [xr + 16, y0 + 4], [xr - 12, y0 + 4]], "#e8dcc4"),
    pieza("rg_l", cinta([[330, 907], [xr - 15, 907]], () => 1.2), "rgba(232,220,196,0.5)"), pieza("rg_l2", cinta([[436, y0 + 2], [xr - 15, y0 + 2]], () => 1.2), "rgba(232,220,196,0.5)")]}; };
const cieloDe = (z, c0, c1, lunaEn) => ({nombre: "cielo", en: [0, 0], partes: [pieza("ci", [[-300, -300], [1020, -300], [1020, 700], [-300, 700]], c0, {degradado: vertical(-300, 600, [[0, "#04070f"], [1, c1]])}),
    ...Array.from({length: 60}, (_, i) => ({nombre: `es${i}`, en: [-100 + z() * 920, -40 + z() * 520], circulo: {r: 0.7 + z() * 1.5, lados: 6}, color: "#dfe6f4", borde: T0})),
    ...(lunaEn ? [{nombre: "luna_h", en: lunaEn, circulo: {r: 70, lados: 30}, color: "#c8d4ec", borde: T0, mezcla: "suma", degradado: radial(lunaEn, 70, [[0, "rgba(200,214,236,0.25)"], [1, "rgba(200,214,236,0)"]])},
        {nombre: "luna", en: lunaEn, circulo: {r: 22, lados: 28}, color: "#e9e4d2", borde: T0}] : [])]});
const lejanas = (n, y, col, sem, amp = 1) => capa(n, [...borde(-300, 1020, (x) => y + 40 * amp * S(x / 140 + sem) + 22 * amp * S(x / 53 + sem), 14, 34, 70 + sem), [1020, 900], [-300, 900]], col, {}, [0, 4]);
// arbusto (salvia) y enebro sobre una linea de superficie
const arbusto = (n, x, y, w, h, c) => pieza(n, curva([[x - w, y + 2], [x - w * 0.7, y - h * 0.7], [x - w * 0.2, y - h], [x + w * 0.4, y - h * 0.85], [x + w, y + 2]], 4), c);
const enebro = (n, x, y, h, c) => pieza(n, curva([[x - h * 0.35, y + 2], [x - h * 0.42, y - h * 0.4], [x - h * 0.2, y - h * 0.8], [x, y - h], [x + h * 0.22, y - h * 0.75], [x + h * 0.4, y - h * 0.35], [x + h * 0.34, y + 2]], 4), c);
const marco = {nombre: "marco", en: [0, 0], partes: [
    ...capa("mc_a", [[-300, 1240], [120, 1200], [300, 1230], [480, 1196], [700, 1236], [1020, 1210], [1020, 1500], [-300, 1500]], "#100a06", {}, [0, -6])]};
const vegetacion = (z, SUP, ENT, x0, x1, paso, tonos, conEnebros) => { const r = [];
    for (let x = x0, i = 0; x < x1; x += paso * (0.7 + 0.6 * z()), i++) { if (Math.abs(x - ENT[0]) < 34) continue; const y = SUP(x);
        if (conEnebros && i % 3 === 0) r.push(enebro(`en${i}`, x, y, 22 + z() * 16, "#26301f")); else r.push(arbusto(`ar${i}`, x, y, 8 + z() * 8, 8 + z() * 9, tonos[i % 2])); }
    return r; };
const boca = (ENT, c) => [pieza("boca_b", curva([[ENT[0] - 24, ENT[1] - 2], [ENT[0] - 13, ENT[1] - 13], [ENT[0] + 13, ENT[1] - 12], [ENT[0] + 24, ENT[1] - 1], [ENT[0] + 11, ENT[1] + 8], [ENT[0] - 11, ENT[1] + 8]], 4), c),
    pieza("boca", curva([[ENT[0] - 14, ENT[1]], [ENT[0] - 7, ENT[1] - 6], [ENT[0] + 7, ENT[1] - 6], [ENT[0] + 14, ENT[1]], [ENT[0] + 5, ENT[1] + 9], [ENT[0] - 5, ENT[1] + 9]], 4), "#0a0605")];
const piedritas = (z, y0, y1) => [
    ...Array.from({length: 14}, (_, i) => { const x = -50 + z() * 820, y = y0 + z() * (y1 - y0), w = 30 + z() * 60; return pieza(`gf${i}`, cinta(curva([[x, y], [x + w * 0.4, y + 10 * (z() - 0.5)], [x + w, y + 14 * (z() - 0.5)]], 3, false), () => 1.4), "rgba(18,10,6,0.6)"); }),
    ...Array.from({length: 30}, (_, i) => { const x = -50 + z() * 820, y = y0 + z() * (y1 - y0), r = 3 + z() * 6; return pieza(`pd${i}`, curva([[x - r, y], [x - r * 0.3, y - r * 0.8], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.6]], 3), z() > 0.5 ? "#7a5c40" : "#2e2116"); })];

// ---------------------------------------------------------------- A: cerro redondo, capas que siguen la ladera
function varA() {
    const z = azarDe(11), SUP = (x) => 330 - 230 * G(x, 330, 90000) + 6 * S(x / 60);
    const ENT = [430, r2(SUP(430))];
    const TONOS = ["#5a412d", "#4b3625", "#634832", "#3f2d1f", "#553e2b", "#46321f", "#5e4430", "#3a291c"];
    const tierra = {nombre: "tierra", en: [0, 0], partes: [
        ...capa("st_sup", [...borde(-300, 1020, SUP, 5, 24, 5), [1020, 1500], [-300, 1500]], "#6e5236", {}, [0, -5]),
        ...TONOS.flatMap((c, i) => { const k = Math.max(0, 1 - i * 0.13), y0 = 300 + i * 100;
            return capa(`st${i}`, [...borde(-300, 1020, (x) => y0 + 70 - (230 * k) * G(x, 330, 90000 + i * 30000) + 10 * S(x / 90 + i), 8, 26, 40 + i), [1020, 1500], [-300, 1500]], c, {}, [0, -6]); }),
        ...piedritas(z, 380, 1180)]};
    const sup = {nombre: "superficie", en: [0, 0], partes: [pieza("sup", cinta(borde(-300, 1020, (x) => SUP(x) + 2, 3, 24, 6), () => 9), "#a8865a"),
        ...vegetacion(z, SUP, ENT, -40, 780, 46, ["#4a4c30", "#3c3f28"], true), ...boca(ENT, "#8a6a46")]};
    return {fondo: [cieloDe(z, "#0c1424", "#1c2840", [150, 70]), {nombre: "lejos", en: [0, 0], partes: [...lejanas("mo1", 250, "#1a2234", 0), ...lejanas("mo2", 300, "#232b3a", 2, 0.7)]}],
        tierra: [tierra, sup], ENT, borde: "#9a7650", regla: reglaDe(ENT[1])};
}
// ---------------------------------------------------------------- B: bloque de papel (rebanada de cerro, como diorama)
export function varB() {
    const z = azarDe(22), X0 = 30, X1 = 690, FONDO = 1150, PX = 26, PY = -30;
    const SUP = (x) => 300 - 120 * G(x, 380, 70000) + 5 * S(x / 50);
    const ENT = [430, r2(SUP(430))];
    const TONOS = ["#6a4a30", "#5a3f29", "#735236", "#4e3723", "#664831", "#523a26", "#6c4d33", "#47321f"];
    const cara = [...borde(X0, X1, SUP, 4, 22, 9), [X1, FONDO], [X0, FONDO]];
    // la cara de arriba del bloque: la misma linea corrida hacia atras (perspectiva)
    const arriba = borde(X0, X1, SUP, 4, 22, 9), atras = arriba.map(([x, y]) => [x + PX, y + PY]);
    const bloque = {nombre: "tierra", en: [0, 0], partes: [
        pieza("sombra", [[X0 + 20, FONDO + 6], [X1 + 40, FONDO + 6], [X1 + 70, FONDO + 30], [X0 + 40, FONDO + 34]], "rgba(0,0,0,0.5)"),
        pieza("lado", [[X1, arriba[arriba.length - 1][1]], [X1 + PX, arriba[arriba.length - 1][1] + PY], [X1 + PX, FONDO + PY], [X1, FONDO]], "#2a1d13"),
        ...Array.from({length: 7}, (_, i) => pieza(`ladol${i}`, [[X1, 420 + i * 110], [X1 + PX, 420 + i * 110 + PY], [X1 + PX, 423 + i * 110 + PY], [X1, 423 + i * 110]], "rgba(0,0,0,0.35)")),
        pieza("techo_b", [...arriba, ...atras.slice().reverse()], "#8f7048"),
        pieza("cara", cara, "#6e5236"),
        ...TONOS.map((c, i) => { const y0 = 360 + i * 100; return pieza(`st${i}`, [...borde(X0, X1, (x) => Math.max(SUP(x) + 30, y0 + 14 * S(x / 150 + i * 1.7)), 7, 26, 40 + i), [X1, FONDO], [X0, FONDO]], c); }),
        ...TONOS.map((_, i) => pieza(`stl${i}`, cinta(borde(X0, X1, (x) => Math.max(SUP(x) + 30, 360 + i * 100 + 14 * S(x / 150 + i * 1.7)), 7, 26, 40 + i), () => 2), "rgba(232,200,150,0.18)")),
        ...piedritas(z, 380, 1120),
        pieza("filo_i", cinta([[X0, SUP(X0)], [X0, FONDO]], () => 3), "#a8865a"), pieza("filo_d", cinta([[X1, SUP(X1)], [X1, FONDO]], () => 3), "#a8865a")]};
    const sup = {nombre: "superficie", en: [0, 0], partes: [
        ...vegetacion(z, (x) => SUP(x) - 10, ENT, X0 + 30, X1 - 20, 40, ["#56583a", "#45482e"], true), ...boca(ENT, "#a8865a")]};
    return {fondo: [cieloDe(z, "#0c1424", "#26324a", null), {nombre: "lejos", en: [0, 0], partes: [...lejanas("mo1", 330, "#1a2234", 1), ...lejanas("mo2", 380, "#20283a", 3, 0.6),
        pieza("piso_lejos", [[-300, 760], [1020, 760], [1020, 1500], [-300, 1500]], "#0d0d12")]}],
        tierra: [bloque, sup], ENT, borde: "#b08a5c", regla: reglaDe(ENT[1], 646), xr: 646, fuera: true};
}
// ---------------------------------------------------------------- C: cresta escarpada, capas inclinadas (roca rojiza de Utah)
function varC() {
    const z = azarDe(33), SUP = (x) => 330 - 190 * sv((x - 60) / 520) + 40 * G(x, 520, 3000) - 60 * G(x, 610, 4000) + 7 * S(x / 33);
    const ENT = [430, r2(SUP(430))];
    const TONOS = ["#7a4c34", "#5e3a28", "#8a5a3c", "#4f3022", "#a07a52", "#6a422e", "#83563a", "#55331f", "#946a48", "#5a3826"];
    const tierra = {nombre: "tierra", en: [0, 0], partes: [
        ...capa("st_sup", [...borde(-300, 1020, SUP, 7, 20, 5), [1020, 1500], [-300, 1500]], "#8a5c3c", {}, [0, -5]),
        ...TONOS.flatMap((c, i) => { const y0 = 120 + i * 120; return capa(`st${i}`, [...borde(-300, 1020, (x) => Math.max(SUP(x) + 14, y0 + 0.42 * (x - 360) + 8 * S(x / 60 + i)), 8, 24, 40 + i), [1020, 1500], [-300, 1500]], c, {}, [0, -6]); }),
        ...piedritas(z, 300, 1180)]};
    const sup = {nombre: "superficie", en: [0, 0], partes: [pieza("sup", cinta(borde(-300, 1020, (x) => SUP(x) + 2, 4, 20, 6), () => 7), "#c49a6a"),
        ...vegetacion(z, SUP, ENT, -40, 780, 52, ["#565834", "#454a2c"], true), ...boca(ENT, "#b48a5a")]};
    return {fondo: [cieloDe(z, "#0c1424", "#2a2a44", [590, 60]), {nombre: "lejos", en: [0, 0], partes: [
        ...capa("mesa", [[-300, 330], [-40, 330], [-20, 290], [160, 284], [180, 320], [300, 330], [1020, 330], [1020, 900], [-300, 900]], "#1c2234", {}, [0, 4]),
        ...lejanas("mo2", 360, "#252a3c", 2, 0.5)]}],
        tierra: [tierra, sup], ENT, borde: "#c49a6a", regla: reglaDe(ENT[1], 670), xr: 670};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const [k, f, nombre] of [["A", varA, "Cerro redondo"], ["B", varB, "Bloque de papel"], ["C", varC, "Cresta inclinada"]]) {
    const v = f(), cueva = cuevaDe(v.ENT, v.borde), camino = cueva.camino; delete cueva.camino;
    const yr = (v.ENT[1] + 905) / 2;
    const escena = {tipo: "escena", nombre: `Montaña ${k}`, duracion: 1000, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: {acuarela: {desplazar: 3, escala: 18, velocidad: 0.3, lavado: 1.5, borde: 0.5, transparencia: 0.12}, papel: {intensidad: 0.1, fibras: 0.5, escala: 1}},
        camara: {tamano: [720, 1280], centro: [360, 640]},
        objetos: [...v.fondo, ...v.tierra, cueva, v.regla, luces(camino), ...(v.fuera ? [] : [marco])],
        efectos: [], dialogos: [
            {estilo: "texto", texto: `${k} · ${nombre}`, desde: 0, hasta: 1000, en: {cuadro: [0.5, 0.06]}, tamano: 30, color: "#efe2c8", alinear: "centro", velocidad: 0, entrada: 0, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 10},
            {estilo: "texto", texto: "45 m", desde: 0, hasta: 1000, en: {cuadro: [((v.xr ?? 640) - 48) / 720, yr / 1280]}, tamano: 28, color: "#efe2c8", alinear: "centro", velocidad: 0, entrada: 0, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 10}]};
    fs.writeFileSync(path.join(DIR, `escena_mont_${k}.json`), JSON.stringify(escena));
    console.log(`escena_mont_${k}.json`, Math.round(JSON.stringify(escena).length / 1024), "KB");
}
