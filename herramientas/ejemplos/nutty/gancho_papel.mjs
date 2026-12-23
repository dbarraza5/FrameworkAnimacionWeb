// "27 horas" (Nutty Putty, 2009), fase 2: el gancho en papel recortado (12 s, 9:16). Escribe escena_gpapel.json
// Plano 1 (cerca): la luz de Josh encuentra las botas de John asomando de una grieta (no se ve mas del cuerpo).
// Plano 2 (lejos, en x + 3000): el cerro cortado como un bloque de papel (montaña B); una luz a 45 m y la fila de luces de los rescatistas que bajan.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, curva, cinta, pieza, azarDe, radial, vertical, borde, capa} from "../cueva/mundo.mjs";
import {varB, cuevaDe} from "./variaciones_montana.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 12000, CORTE = 5200, TITULO = 9300, X2 = 3000;
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const TS = []; for (let t = 0; t <= DUR; t += 80) TS.push(t);
const pista = (f, d = 100) => { const l = TS.map((t) => [t, Math.round(f(t) * d) / d, "lineal"]); return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]); };
const z = azarDe(2009);

// ================================================================ plano 1: la grieta y las botas
// la grieta baja en diagonal desde arriba al centro; John esta adentro, cabeza abajo: solo asoman las piernas y las botas
const OSC = "#070504";
const grieta = {nombre: "grieta", en: [0, 0], partes: [pieza("gr", curva([[300, 330], [440, 340], [430, 520], [400, 700], [372, 900], [352, 1120], [330, 1400], [300, 1400], [318, 1120], [330, 900], [338, 700], [326, 520], [300, 330]], 4), OSC)]};
const PANT = "#2c3a48", PANT_L = "#3c4c5c", BOTA = "#3b2a1d", SUELA = "#a8946e";
// pierna: de la grieta (abajo) hasta la bota (arriba); rodilla un poco doblada
const pierna = (n, pts, ancho) => [pieza(n + "_s", cinta(curva(pts, 4, false), (u) => ancho + 3 - 2 * u), "#141b22"), pieza(n, cinta(curva(pts, 4, false), (u) => ancho - 2 * u), PANT, {degradado: vertical(pts[0][1], pts[pts.length - 1][1], [[0, "#18222c"], [1, PANT_L]])})];
const bota = (n, x, y, giro) => { const p = (l) => l.map(([a, b]) => { const c = C(giro), s = S(giro); return [r2(x + a * c - b * s), r2(y + a * s + b * c)]; });
    return [pieza(n, curva(p([[-17, 30], [-19, 0], [-16, -26], [-4, -40], [14, -38], [20, -18], [18, 30]]), 4), BOTA), pieza(n + "_su", curva(p([[-17, -30], [-6, -46], [16, -44], [22, -24], [14, -30], [-2, -36]]), 4), SUELA),
        pieza(n + "_c", curva(p([[-15, 14], [16, 14], [16, 20], [-15, 20]]), 4), "#5a4632")]; };
const piernas = {nombre: "piernas", en: [0, 0], partes: [
    ...pierna("pi_i", [[352, 760], [346, 640], [338, 540], [350, 470]], 26), ...pierna("pi_d", [[378, 760], [386, 650], [396, 560], [404, 486]], 26),
    ...bota("bo_i", 350, 446, -0.08), ...bota("bo_d", 404, 462, 0.12)]};
// roca: capas de papel a los dos lados de la grieta (atras mas oscuras), con filo claro donde da la luz
const rocaIzq = (n, dx, color, filo, sem) => ({nombre: n, en: [0, 0], partes: [...capa(n + "_p", [...borde(-300, 300 + dx, (x) => 330 + dx * 0.5 - 30 * Math.exp(-((x + 40) ** 2) / 30000), 10, 40, 11 + dx).slice(0, -1),
    [300 + dx, 330], [326 + dx, 520], [338 + dx, 700], [330 + dx, 900], [318 + dx, 1120], [300 + dx, 1400], [-300, 1400]], color, {}, [-8, 10]),
    pieza(n + "_f", curva([[300 + dx, 330], [326 + dx, 520], [338 + dx, 700], [330 + dx, 900], [322 + dx, 900], [330 + dx, 700], [318 + dx, 520], [292 + dx, 330]], 4), filo)]});
const rocaDer = (n, dx, color, filo) => ({nombre: n, en: [0, 0], partes: [...capa(n + "_p", [[440 + dx, 340], [430 + dx, 520], [400 + dx, 700], [372 + dx, 900], [352 + dx, 1120], [330 + dx, 1400], [1020, 1400], ...borde(440 + dx, 1020, (x) => 340 + dx * 0.5 - 26 * Math.exp(-((x - 760) ** 2) / 30000), 10, 40, 21 + dx).reverse().slice(0, -1)], color, {}, [8, 10]),
    pieza(n + "_f", curva([[440 + dx, 340], [430 + dx, 520], [400 + dx, 700], [408 + dx, 700], [438 + dx, 520], [448 + dx, 340]], 4), filo)]});
// vetas y piedritas sobre la roca de adelante
const vetas = {nombre: "vetas", en: [0, 0], partes: Array.from({length: 16}, (_, i) => { const izq = i % 2 === 0, x = izq ? 40 + z() * 200 : 500 + z() * 200, y = 120 + z() * 1050, w = 30 + z() * 70;
    return pieza(`ve${i}`, cinta(curva([[x - w / 2, y], [x, y + (z() - 0.5) * 16], [x + w / 2, y + (z() - 0.5) * 10]], 3, false), () => 2.2), "rgba(20,12,8,0.55)"); })};
const fondo1 = {nombre: "fondo1", en: [0, 0], partes: [pieza("f1", [[-300, -300], [1020, -300], [1020, 1500], [-300, 1500]], "#1a120d")]};
// techo bajo de la camara: roca oscura con borde iluminado, capas y goteras; piedritas y barro sobre el piso
const TECHO = (x) => 232 + 22 * S(x / 53) + 12 * S(x / 19 + 1) + 30 * Math.exp(-((x - 380) ** 2) / 20000);
const techo = {nombre: "techo", en: [0, 0], partes: [
    pieza("te_b", [[-300, -300], [1020, -300], ...borde(-300, 1020, (x) => TECHO(x) + 6, 10, 30, 77).reverse()], "#5a4230"),
    pieza("te", [[-300, -300], [1020, -300], ...borde(-300, 1020, TECHO, 10, 30, 77).reverse()], "#2a1d14", {degradado: vertical(0, 270, [[0, "#140d09"], [1, "#3a2a1d"]])}),
    ...Array.from({length: 4}, (_, i) => pieza(`te_c${i}`, cinta(curva(Array.from({length: 8}, (_, k) => [-300 + k * 190, 110 + i * 30 + (z() - 0.5) * 18]), 4, false), () => 2.4), "rgba(12,8,5,0.6)")),
    ...Array.from({length: 9}, (_, i) => { const x = -60 + i * 100 + z() * 50, y = TECHO(x) - 2, l = 10 + z() * 22, w = 4 + z() * 4;
        return pieza(`te_g${i}`, [[x - w, y], [x + w, y], [x + 1, y + l], [x - 1, y + l]], "#3a2a1d"); })]};
const piso = (x) => x < 300 ? 330 - 30 * Math.exp(-((x + 40) ** 2) / 30000) : 340 - 26 * Math.exp(-((x - 760) ** 2) / 30000);
const guijarros = {nombre: "guijarros", en: [0, 0], partes: [
    ...Array.from({length: 7}, (_, i) => { const x = 150 + z() * 120 + (i % 2 ? 0 : 340) + (i > 3 ? 60 : 0), y = piso(x) + 8 + z() * 40, w = 26 + z() * 30;
        return pieza(`ba${i}`, curva([[x - w, y], [x, y - 5 - z() * 4], [x + w, y], [x + w * 0.3, y + 6], [x - w * 0.5, y + 5]], 3), "rgba(150,112,74,0.38)"); }),
    ...Array.from({length: 14}, (_, i) => { const x = i % 2 ? 470 + z() * 260 : 20 + z() * 260, r = 4 + z() * 7, y = piso(x) + 2 - r * 0.6;
        return pieza(`gu${i}`, curva([[x - r, y + r * 0.6], [x - r * 0.7, y - r * 0.4], [x + r * 0.2, y - r * 0.7], [x + r, y], [x + r * 0.6, y + r * 0.6]], 3), i % 3 ? "#6e5238" : "#8a6c4c"); })]};

// ================================================================ la linterna de Josh (plano 1): viene de arriba y encuentra las botas
const K1 = [[0, 520, 260, 0.5, 0], [300, 520, 260, 0.5, 0], [700, 560, 300, 0.75, 1], [1700, 170, 560, 0.85, 1], [2700, 380, 480, 0.9, 1], [CORTE, 378, 470, 0.82, 1]];
const luz = (t) => { let i = 0; while (i < K1.length - 2 && t >= K1[i + 1][0]) i++; const a = K1[i], b = K1[i + 1], u = sv((t - a[0]) / (b[0] - a[0])); const v = [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * u);
    return {x: v[0] + 6 * S(t / 380) + 3 * S(t / 151), y: v[1] + 5 * S(t / 470 + 1), e: v[2], i: v[3] * (t > 300 && t < 420 ? 0.4 : 1)}; };
const E = (f) => pista(f, 1000), OSCR = (a) => `rgba(4,3,2,${a})`, GR = 20000; // grande: con escala 0,15 todavia cubre el cuadro (empieza en negro)
const velo = {nombre: "velo", en: [360, 640], pivote: [0, 0], rect: [-GR, -GR, GR, GR], color: OSCR(0.96), borde: T0,
    degradado: radial([0, 0], 260, [[0, OSCR(0)], [0.5, OSCR(0.08)], [0.75, OSCR(0.5)], [0.92, OSCR(0.88)], [1, OSCR(0.96)]]),
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10), escala_x: E((t) => Math.max(0.1, luz(t).e * (0.3 + 0.7 * luz(t).i))), escala_y: E((t) => Math.max(0.1, luz(t).e * (0.3 + 0.7 * luz(t).i))), opacidad: [[0, 1, "mantener"], [CORTE, 0, "mantener"]]}};
const calido = {nombre: "calido", en: [360, 640], pivote: [0, 0], circulo: {r: 240, lados: 40}, color: "#ffd08a", borde: T0, mezcla: "suma", degradado: radial([0, 0], 240, [[0, "rgba(255,210,140,0.3)"], [0.5, "rgba(255,180,100,0.12)"], [1, "rgba(255,160,80,0)"]]),
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10), escala_x: E((t) => luz(t).e), escala_y: E((t) => luz(t).e), opacidad: pista((t) => (t < CORTE ? luz(t).i : 0))}};
// polvo que cae en el haz
const polvo = {nombre: "polvo", en: [0, 0], mezcla: "suma", partes: Array.from({length: 22}, (_, i) => { const x = 240 + z() * 260, t0 = z() * 4000, d = 2200 + z() * 1800, y0 = 240 + z() * 200;
    return {nombre: `po${i}`, en: [x, y0], circulo: {r: 1.2 + 1.6 * z(), lados: 8}, color: "rgba(255,226,170,0.7)", borde: T0,
        claves: {y: [[0, y0, "mantener"], [t0, y0, "lineal"], [t0 + d, y0 + 380]], x: [[t0, x, "suave"], [t0 + d, x + (z() - 0.5) * 40]], opacidad: [[0, 0, "mantener"], [t0, 0.8, "lineal"], [t0 + d, 0]]}}; })};

// ================================================================ plano 2: el cerro cortado (en x + 3000)
const X = (x) => r2(x + X2);
const XY = (l) => l.map(([x, y]) => [X(x), r2(y)]);
// el cerro: la montaña B de variaciones_montana.mjs (bloque de papel cortado), corrida a x + 3000
const MB = varB(), MOV = (o) => ({...o, en: [X2, 0]});
const cuevaB = cuevaDe(MB.ENT, MB.borde), CAMINO = [...cuevaB.camino, [306, 872], [300, 904]]; delete cuevaB.camino;
const montB = [...MB.fondo, ...MB.tierra, cuevaB].map(MOV);
const LJ = [300, 904];
const john = {nombre: "luz_john", en: [X(LJ[0]), LJ[1]], pivote: [0, 0], mezcla: "suma", partes: [{nombre: "lj_h", circulo: {r: 52, lados: 24}, color: "#ffc46a", borde: T0, degradado: radial([0, 0], 52, [[0, "rgba(255,200,110,1)"], [0.35, "rgba(255,180,90,0.55)"], [1, "rgba(255,170,80,0)"]])},
    {nombre: "lj_c", circulo: {r: 7, lados: 12}, color: "#fff0cc", borde: T0}],
    claves: {escala_x: Array.from({length: 12}, (_, i) => [CORTE + i * 600, i % 2 ? 0.8 : 1.1, "suave"]), escala_y: Array.from({length: 12}, (_, i) => [CORTE + i * 600, i % 2 ? 0.8 : 1.1, "suave"])}};
// rescatistas: luces que bajan por el pasaje, una detras de otra
const largo = []; { let L = 0; largo.push(0); for (let i = 1; i < CAMINO.length; i++) { L += Math.hypot(CAMINO[i][0] - CAMINO[i - 1][0], CAMINO[i][1] - CAMINO[i - 1][1]); largo.push(L); } }
const enCamino = (d) => { const L = largo[largo.length - 1], v = Math.max(0, Math.min(L * 0.9, d)); let i = 1; while (i < largo.length - 1 && largo[i] < v) i++; const u = (v - largo[i - 1]) / (largo[i] - largo[i - 1]); return [CAMINO[i - 1][0] + (CAMINO[i][0] - CAMINO[i - 1][0]) * u, CAMINO[i - 1][1] + (CAMINO[i][1] - CAMINO[i - 1][1]) * u]; };
const rescatistas = {nombre: "rescatistas", en: [0, 0], mezcla: "suma", partes: Array.from({length: 14}, (_, i) => { const t0 = CORTE + 900 + i * 260, vel = 0.16;
    const d = (t) => (t < t0 ? -1 : (t - t0) * vel - i * 2);
    return {nombre: `re${i}`, en: [X(CAMINO[0][0]), CAMINO[0][1]], circulo: {r: 5, lados: 10}, color: "#f4f8ff", borde: T0,
        claves: {x: pista((t) => X(enCamino(d(t))[0]), 10), y: pista((t) => enCamino(d(t))[1], 10), opacidad: pista((t) => (t < t0 ? 0 : 0.95))}}; })};
// regla de profundidad: 45 m
const regla = {...MOV(MB.regla), claves: {opacidad: [[0, 0, "mantener"], [CORTE + 500, 0, "lineal"], [CORTE + 1100, 1]]}};
// oscuridad para el titulo
const negro = {nombre: "negro_titulo", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#040302", borde: T0, claves: {opacidad: [[0, 0, "mantener"], [TITULO - 200, 0, "lineal"], [TITULO + 500, 0.55]]}};

// ================================================================ textos
const T = (texto, desde, hasta, fy, tamano = 34, color = "#ffffff", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12, ...extra});
// zona segura 9:16: los subtitulos crecen hacia arriba desde y = 0,8 (no bajan de 1024 px); el rotulo de arriba empieza en 0,14
const SUB = 0.8, ABAJO = {vertical: "abajo"};
const dialogos = [T("UTAH · NOVIEMBRE DE 2009\nHISTORIA REAL", 300, 4800, 0.14, 27, "#efe2c8"),
    T("Pasó veintisiete horas\ncabeza abajo,", 300, 3100, SUB, 40, undefined, ABAJO), T("a cuarenta y cinco metros\nbajo tierra.", 3200, 6700, SUB, 40, undefined, ABAJO),
    T("45 m", CORTE + 1100, TITULO, 0.475, 30, "#efe2c8", {en: [X(MB.xr - 48), 700]}),
    T("Más de cien personas\nintentaron sacarlo.", 6800, TITULO, SUB, 40, undefined, ABAJO),
    T("27 HORAS", TITULO + 200, DUR, 0.45, 120, "#ffd27a", {entrada: 500, resplandor: 30, sombra: "rgba(255,150,60,0.55)"})];

const escena = {tipo: "escena", nombre: "G2. Gancho papel recortado", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}   /* papel recortado sin acuarela (antes: A1 acuarela) */,
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {
        x: [[0, 380, "suave"], [CORTE - 1, 372, "mantener"], [CORTE, X(360), "suave"], [DUR, X(360)]],
        // cerro: mas lejos y mas abajo, para que la luz de John quede por encima de los subtitulos
        y: [[0, 560, "suave"], [CORTE - 1, 540, "mantener"], [CORTE, 680, "suave"], [DUR, 690]],
        zoom: [[0, 1.1, "suave"], [CORTE - 1, 1.25, "mantener"], [CORTE, 0.95, "suave"], [DUR, 0.88]]}},
    objetos: [fondo1, techo, rocaIzq("roca_i2", -36, "#2c1f16", "#3a2a1e"), rocaDer("roca_d2", 36, "#2c1f16", "#3a2a1e"), grieta, piernas,
        rocaIzq("roca_i", 0, "#4e3828", "#8a6a4a"), rocaDer("roca_d", 0, "#4e3828", "#8a6a4a"), vetas, guijarros, polvo, velo, calido,
        ...montB, regla, rescatistas, john, negro],
    efectos: [], dialogos};
fs.writeFileSync(path.join(DIR, "escena_gpapel.json"), JSON.stringify(escena));
console.log("escena_gpapel.json", Math.round(JSON.stringify(escena).length / 1024), "KB");
