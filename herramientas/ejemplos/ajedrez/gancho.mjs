// "Un grano en la primera casilla" (leyenda del ajedrez y el trigo), fase 2: prueba de estilo.
// El gancho del guion v1 (escena 1, 9 s), dibujado una sola vez y terminado en tres estilos:
//   escena_g_papel.json      -> "E1. Papel recortado"   (capas con sombra de papel)
//   escena_g_miniatura.json  -> "E2. Miniatura india"   (tintas planas, contorno fino y marco dorado, como una pintura de corte)
//   escena_g_acuarela.json   -> "E3. Acuarela"          (lavados suaves sobre papel)
// Planos: A un grano cae sobre una casilla del tablero (0-4,5 s) · B una montaña de trigo que crece, se sale del cuadro y tapa el
// salón del palacio (4,5-9 s). Narración como subtítulos (la voz va en la fase de audio).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {curva} from "../anime/dibujo.mjs";
import {montar} from "../cueva/montar.mjs";
import {LUGAR} from "../cueva/lugares.mjs";
import {PI, rad, R, C, E, P, G, lin, rad2, sombras} from "../tornillo/base.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const T0 = "rgba(0,0,0,0)";
// números pseudoaleatorios repetibles
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- colores
const CLARA = "#e6c48c", CLARA_O = "#c9a066", OSCURA = "#7a4626", OSCURA_O = "#5a301a";
const TRIGO = ["#e8b44a", "#d9a03a", "#f0c860", "#c88a2e", "#f4d27a"];

// un grano de trigo: ovalado, con el surco del medio y un brillo
const grano = (n, x, y, s = 1, rot = 0, color = TRIGO[0], extra = {}) => G(n, [x, y], [
    E(n + "_c", 0, 0, 15 * s, 7 * s, color, {degradado: lin([0, -7 * s], [0, 7 * s], [[0, "#f8dc8a"], [0.5, color], [1, "#9a6420"]])}),
    R(n + "_s", -11 * s, -0.8 * s, 11 * s, 0.8 * s, "rgba(110,64,20,0.55)"),
    E(n + "_b", -4 * s, -3 * s, 5 * s, 1.6 * s, "rgba(255,246,210,0.7)")], {rotacion: rot, ...extra});

// ================================================================ A. el grano cae sobre la casilla (0-4,5 s)
export const TA = 4500, CAE0 = 900, CAE1 = 1500;
// la madera de una casilla: vetas suaves
const casilla = (n, x, y, L, clara) => G(n, [x, y], [
    R(n + "_f", 0, 0, L, L, clara ? CLARA : OSCURA, {degradado: lin([0, 0], [L, L], clara ? [[0, "#efd3a0"], [1, CLARA_O]] : [[0, "#8a5430"], [1, OSCURA_O]])}),
    ...Array.from({length: 6}, (_, i) => P(`${n}_v${i}`, curva([[0, L * (0.1 + i * 0.16)], [L * 0.35, L * (0.13 + i * 0.16) + 6 * Math.sin(i * 2.1)], [L * 0.7, L * (0.09 + i * 0.16) - 5 * Math.cos(i)], [L, L * (0.12 + i * 0.16)],
        [L, L * (0.12 + i * 0.16) + 3], [L * 0.7, L * (0.09 + i * 0.16) - 2], [L * 0.35, L * (0.13 + i * 0.16) + 9 * Math.sin(i * 2.1)], [0, L * (0.1 + i * 0.16) + 3]], 3),
        clara ? "rgba(150,100,50,0.18)" : "rgba(30,14,6,0.28)"))]);
// una pieza de ajedrez antiguo (el elefante del chaturanga), de lado; se ve fuera de foco en una esquina
const elefante = (n, x, y, s) => G(n, [x, y], [
    E(n + "_base", 0, 0, 110, 30, "#3a2414"), R(n + "_pie", -80, -60, 80, 0, "#4a2e1a"),
    E(n + "_cuerpo", 0, -150, 105, 90, "#55341e", {degradado: lin([-100, -240], [100, -60], [[0, "#7a4c2c"], [1, "#3a2414"]])}),
    C(n + "_cab", 70, -250, 62, "#5e3a20"), E(n + "_oreja", 40, -250, 30, 48, "#4a2e1a"),
    P(n + "_trompa", curva([[110, -260], [150, -200], [150, -120], [130, -100], [125, -130], [128, -195], [95, -235]], 3), "#5e3a20")],
    {escala_x: s, escala_y: s, desenfoque: 6});
export function planoA(dur = TA, {velo = true} = {}) {
    const L = 300, l = [];
    // el tablero, un poco girado; la casilla de la primera fila (clara) queda en el centro
    const filas = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) filas.push(casilla(`ca${i + 3}_${j + 3}`, i * L - L / 2, j * L - L / 2, L, (i + j) % 2 === 0));
    l.push(G("tablero", [360, 700], filas, {rotacion: -9}));
    // el elefante, fuera de foco, arriba a la izquierda (no tapa el centro)
    l.push(elefante("elefante", 20, 560, 1.5));
    // la sombra del grano crece cuando se acerca
    l.push(E("gr_som", 380, 718, 40, 15, "rgba(30,14,4,0.5)", {claves: {opacidad: [[0, 0, "mantener"], [CAE0, 0, "entrar"], [CAE1, 0.6]], escala_x: [[0, 2.5, "mantener"], [CAE0, 2.5, "entrar"], [CAE1, 1]], escala_y: [[0, 2.5, "mantener"], [CAE0, 2.5, "entrar"], [CAE1, 1]]}}));
    // el grano: cae desde arriba, gira, rebota dos veces y queda quieto
    l.push(grano("grano", 360, 700, 2.6, 20, TRIGO[0], {claves: {
        y: [[0, -120, "mantener"], [CAE0, -120, "entrar"], [CAE1, 700, "salir"], [CAE1 + 140, 668, "entrar"], [CAE1 + 280, 700, "salir"], [CAE1 + 360, 692, "entrar"], [CAE1 + 440, 700]],
        rotacion: [[0, -70, "mantener"], [CAE0, -70, "lineal"], [CAE1, 25, "suave"], [CAE1 + 440, 16]]}}));
    // polvo en el haz de luz
    for (let i = 0; i < 14; i++) l.push(C(`polvo${i}`, 120 + azar(i) * 480, 260 + azar(i + 40) * 800, 2 + azar(i + 9) * 2.5, "rgba(255,236,190,0.7)", 8,
        {claves: {y: [[0, 260 + azar(i + 40) * 800], [dur, 200 + azar(i + 40) * 800]], x: [[0, 120 + azar(i) * 480], [dur, 140 + azar(i) * 480]], opacidad: [[0, 0.2], [dur / 2, 0.8], [dur, 0.3]]}}));
    // la luz cálida desde arriba: oscurece las orillas del cuadro
    const GR = 20000, OSC = (a) => `rgba(20,10,4,${a})`;
    if (velo) l.push({nombre: "velo", en: [360, 640], rect: [-GR, -GR, GR, GR], color: OSC(0.85), borde: T0,
        degradado: {tipo: "radial", centro: [0, 40], radio: 560, colores: [[0, OSC(0)], [0.55, OSC(0.12)], [0.85, OSC(0.55)], [1, OSC(0.85)]]}});
    return l;
}

// ================================================================ B. la montaña de trigo (4,5-9 s)
export const TB = 4500, BASE = 1080;
// el salón del palacio: pared, piso de piedra pulida, columnas talladas y lámparas
const columna = (n, x, ancho = 90) => G(n, [x, 0], [
    R(n + "_f", -ancho / 2, 130, ancho / 2, BASE, "#c9a476", {degradado: lin([-ancho / 2, 0], [ancho / 2, 0], [[0, "#8a6440"], [0.35, "#e6c494"], [1, "#7a5434"]])}),
    ...Array.from({length: 5}, (_, i) => R(`${n}_e${i}`, -ancho / 2, 200 + i * 170, ancho / 2, 212 + i * 170, "rgba(90,50,20,0.45)")),
    R(n + "_cap", -ancho * 0.8, 90, ancho * 0.8, 150, "#b58a58", {degradado: lin([0, 90], [0, 150], [[0, "#e8c890"], [1, "#8a6038"]])}),
    R(n + "_cap2", -ancho * 0.65, 150, ancho * 0.65, 172, "#9a7044"),
    R(n + "_base", -ancho * 0.75, BASE - 50, ancho * 0.75, BASE, "#9a7044", {degradado: lin([0, BASE - 50], [0, BASE], [[0, "#d0aa76"], [1, "#6a4626"]])})]);
const lampara = (n, x, y) => G(n, [x, y], [R(n + "_c", -1.5, -400, 1.5, 0, "#5a4026"), E(n + "_v", 0, 18, 24, 28, "#c08a3a"),
    C(n + "_l", 0, 30, 60, "rgba(255,200,110,0.35)", 24, {mezcla: "suma", degradado: rad2(60, [[0, "rgba(255,214,140,0.7)"], [1, "rgba(255,180,90,0)"]])}),
    C(n + "_f", 0, 26, 9, "#ffe2a0", 12)]);
// la montaña: una loma grande que crece desde la base, con granos en la superficie
const montana = (dur) => {
    const ancho = 760, alto = 1500, pts = [];
    for (let k = 0; k <= 40; k++) { const u = k / 40, x = -ancho + 2 * ancho * u, h = alto * Math.pow(Math.sin(PI * u), 1.6) * (1 + 0.03 * Math.sin(u * 37)); pts.push([x, -h]); }
    pts.push([ancho, 40], [-ancho, 40]);
    const granos = [];
    for (let i = 0; i < 170; i++) { const u = 0.04 + azar(i + 3) * 0.92, h = alto * Math.pow(Math.sin(PI * u), 1.6), y = -h * azar(i + 77);
        granos.push(grano(`mg${i}`, -ancho + 2 * ancho * u, y, 1.1 + azar(i + 5) * 0.9, azar(i + 8) * 180, TRIGO[i % 5])); }
    return G("montana", [360, BASE], [
        P("mo_f", pts, "#d9a03a", {degradado: lin([0, -alto], [0, 40], [[0, "#f4d27a"], [0.5, "#e0a840"], [1, "#9a6420"]])}),
        ...granos], {pivote: [0, 0], claves: {escala_y: [[0, 0.15, "suave"], [dur * 0.9, 0.8]], escala_x: [[0, 0.35, "suave"], [dur * 0.9, 0.62]]}});
};
// chorros de trigo que caen desde arriba sobre la montaña
const chorro = (n, x, dur) => G(n, [x, 0], [
    R(n + "_c", -4, -200, 4, 800, "rgba(232,180,74,0.35)"),
    ...Array.from({length: 10}, (_, i) => grano(`${n}_g${i}`, (azar(i + x) - 0.5) * 30, -200 + i * 100, 0.9, azar(i * 3 + x) * 180, TRIGO[i % 5],
        {claves: {y: [[0, -200 + i * 100], [700, -200 + i * 100 + 100]]}, bucle: "repetir"}))],
    {claves: {opacidad: [[0, 0], [400, 1]]}});
// gente diminuta a contraluz, al pie de la montaña: da la escala
const persona = (n, x, y, s = 1, mira = 0) => G(n, [x, y], [P(n + "_t", [[-14, 0], [14, 0], [9, -44], [-9, -44]], "#2a160c"), C(n + "_c", mira * 3, -54, 9, "#2a160c", 14),
    R(n + "_b", mira > 0 ? 6 : -14, -42, mira > 0 ? 14 : -6, -20, "#2a160c", {rotacion: -30 * mira})], {escala_x: s, escala_y: s});
export function planoB(dur = TB) {
    const l = [];
    l.push(R("pared", -400, -400, 1120, BASE, "#a8784a", {degradado: lin([0, -400], [0, BASE], [[0, "#5a3a22"], [0.6, "#b88a58"], [1, "#8a5e38"]])}));
    l.push(R("friso", -400, 60, 1120, 100, "#7a4a28"), ...Array.from({length: 18}, (_, i) => C(`friso_r${i}`, -380 + i * 88, 80, 12, "#c89a5a", 10)));
    l.push(R("piso", -400, BASE, 1120, 1700, "#6a2e22", {degradado: lin([0, BASE], [0, 1700], [[0, "#8a3e2c"], [1, "#3a160e"]])}));
    l.push(...Array.from({length: 7}, (_, i) => R(`piso_l${i}`, -400, BASE + 40 + i * 60, 1120, BASE + 42 + i * 60, "rgba(255,210,160,0.08)")));
    [-120, 120, 600, 840].forEach((x, i) => l.push(columna(`col${i}`, x)));
    l.push(lampara("lamp0", 240, 300), lampara("lamp1", 480, 300));
    l.push(montana(dur));
    [210, 360, 520].forEach((x, i) => l.push(chorro(`chorro${i}`, x, dur)));
    // granos que ruedan por el piso hacia adelante
    for (let i = 0; i < 16; i++) { const x0 = 120 + azar(i + 50) * 480; l.push(grano(`rueda${i}`, x0, BASE + 10, 1.2, azar(i) * 180, TRIGO[i % 5],
        {claves: {y: [[0, BASE + 10, "mantener"], [800 + i * 120, BASE + 10, "lineal"], [dur, BASE + 60 + azar(i + 11) * 160]], x: [[0, x0], [dur, x0 + (x0 - 360) * 0.6]], opacidad: [[0, 0, "mantener"], [800 + i * 120, 1]]}})); }
    // el rey y dos cortesanos, chiquitos, miran hacia arriba
    l.push(persona("p0", 70, BASE + 140, 1.3, 1), persona("p1", 120, BASE + 160, 1.1, 1), persona("p2", 640, BASE + 150, 1.25, -1));
    return l;
}

// ================================================================ marco dorado (solo en la miniatura): pegado a la pantalla
const marco = (k = 0) => {
    const B = 22, M = "#c8962e", Rj = "#8a1e18", partes = [];
    const banda = (n, x0, y0, x1, y1) => [R(n, x0, y0, x1, y1, M, {degradado: lin([x0, y0], [x1, y1], [[0, "#e8c060"], [1, "#a07020"]])})];
    partes.push(...banda("m_ar", 0, 0, 720, B), ...banda("m_ab", 0, 1280 - B, 720, 1280), ...banda("m_iz", 0, 0, B, 1280), ...banda("m_de", 720 - B, 0, 720, 1280));
    partes.push(R("m_r1", B, B, 720 - B, B + 5, Rj), R("m_r2", B, 1280 - B - 5, 720 - B, 1280 - B, Rj), R("m_r3", B, B, B + 5, 1280 - B, Rj), R("m_r4", 720 - B - 5, B, 720 - B, 1280 - B, Rj));
    for (let i = 0; i < 18; i++) partes.push(C(`m_pa${i}`, 20 + i * 40, B / 2, 4, Rj, 8), C(`m_pb${i}`, 20 + i * 40, 1280 - B / 2, 4, Rj, 8));
    for (let i = 0; i < 32; i++) partes.push(C(`m_pi${i}`, B / 2, 20 + i * 40, 4, Rj, 8), C(`m_pd${i}`, 720 - B / 2, 20 + i * 40, 4, Rj, 8));
    return partes.map((p) => ({...p, nombre: `k${k}_` + p.nombre}));
};

// ================================================================ montaje y estilos
export const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const NARRA = [texto("Pidió como premio\nunos granos de trigo.", 200, TA - 100, 0.8, 40, SUB), texto("Ni todo el trigo del mundo\nalcanzó para pagarle.", TA + 300, TA + TB - 100, 0.8, 40, SUB)];
const ESTILOS = {
    papel: {nombre: "E1. Papel recortado", sombra: true, estilo: {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}},
    miniatura: {nombre: "E2. Miniatura india", sombra: false, marco: true, estilo: {paleta: ["#1a0e08", "#4a2614", "#7a4626", "#a8703e", "#d8a868", "#f2deb0", "#e8b44a", "#c88a2e", "#8a2a1e"], tramado: "ninguno", pixel: 1,
        contraste: 1.1, brillo: 0.02, contorno: {grosor: 1.6, color: "#1a0e08", umbral: 40}}},
    acuarela: {nombre: "E3. Acuarela", sombra: false, estilo: {acuarela: {desplazar: 3, escala: 18, velocidad: 0.3, lavado: 1.5, borde: 0.5, transparencia: 0.12}, papel: {intensidad: 0.1, fibras: 0.5, escala: 1}}}};
const CAM = [{de: [360, 680, 1.0], a: [360, 700, 1.18]}, {de: [360, 900, 1.3], a: [360, 680, 0.86]}];
function escena(clave) {
    const S = ESTILOS[clave], f = (fn) => (dur) => (S.sombra ? sombras(fn(dur)) : fn(dur));
    const planos = [{dur: TA, objs: f((d) => planoA(d, {velo: !S.marco})), ...CAM[0]}, {dur: TB, objs: f(planoB), ...CAM[1]}];
    const {escena: e} = montar(S.nombre, planos, {dialogos: (p, t, k) => (k ? [] : NARRA), estilo: S.estilo});
    // el marco va pegado a la pantalla (paralaje 1), uno por plano
    if (S.marco) CAM.forEach((c, k) => e.objetos.push({nombre: `marco${k}`, en: [c.de[0] - 360 + k * LUGAR, c.de[1] - 640], partes: marco(k), paralaje: {factor: 1, centro: [c.de[0] + k * LUGAR, c.de[1]]},
        claves: {opacidad: k ? [[0, 0, "mantener"], [TA, 1]] : [[0, 1, "mantener"], [TA, 0]]}}));
    return e;
}
export {grano, casilla, elefante, columna, lampara, persona, marco};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const k of Object.keys(ESTILOS)) { const e = escena(k); fs.writeFileSync(path.join(DIR, `escena_g_${k}.json`), JSON.stringify(e));
    console.log(`escena_g_${k}.json`, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos"); }
