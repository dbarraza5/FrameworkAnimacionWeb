// "Un grano en la primera casilla", fase 5: escenas 7 a 11 en papel recortado. Escribe escena_7.json ... escena_11.json
// Guion v1 (aprobado): documento/guion_ajedrez.md. Plan: documento/planeacion_ajedrez.md
// Números (comprobados en el guion): casilla 10 = 512, 20 = 524.288, 32 = 2.147.483.648, 33 = 4.294.967.296, 34 = 8.589.934.592;
// total 2^64 − 1 = 18.446.744.073.709.551.615; ~920 años de cosecha mundial; contarlos a uno por segundo: ~585.000 millones de años.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {montar} from "../cueva/montar.mjs";
import {PI, R, C, E, P, G, lin, rad2, muestras, tubo} from "../tornillo/base.mjs";
import {agrega} from "../tornillo/personajes.mjs";
import {rey, sessa, contador, sirviente, conObjeto, pon, ESCALA, ORO, ORO_S, saco, hojaPalma} from "./personajes.mjs";
import {salon, tableroArriba, carreta, estrellas, tierra, PISO} from "./lugares.mjs";
import {SUB, grano} from "./gancho.mjs";
import {sombrasAjedrez as sombras, anda, cambia, K, rie, mesaFondo, salonMesa, PIEZAS, REY_X, SE_X, dedo, centro, ESTILO} from "./escenas1.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TRIGO = ["#e8b44a", "#d9a03a", "#f0c860", "#c88a2e", "#f4d27a"];
const PIEL_C = ["#a8704a", "#c48a5e", "#9a6440"];

// ---------------------------------------------------------------- textos
const narra = (lineas) => lineas.map(([tx, a, b, x]) => texto(tx, a, b, 0.8, 40, {...SUB, ...(x || {})}));
// texto grande pegado arriba de la pantalla (contadores, números)
const grande = (tx, a, b, fy, tam, extra = {}) => texto(tx, a, b, fy, tam, {...SUB, vertical: "centro", color: "#fff4d0", resplandor: 16, ...extra});
const DORADO = {color: "#f6d880", sombra: "rgba(30,14,4,0.95)"};
const contadorCasilla = (casilla, granos, t, fin, fy = 0.09) => [grande(casilla, t, fin, fy, 58, DORADO), grande(granos, t + 250, fin, fy + 0.065, 40)];
const escena = (nombre, planos, lineas, extra = () => []) => montar(nombre, planos, {dialogos: (p, t, k) => [...(k ? [] : narra(lineas)), ...extra(p, t, k)], estilo: ESTILO}).escena;

// ---------------------------------------------------------------- utilidades
// aparece creciendo (nunca escala 0: rompe el dibujo de lo que sigue)
const crece = (t, d = 420, hasta = 1) => ({opacidad: [[0, 0, "mantener"], [t, 1, "mantener"]], escala_x: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + d * 0.62, hasta * 1.08, "suave"], [t + d, hasta]],
    escala_y: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + d * 0.62, hasta * 1.08, "suave"], [t + d, hasta]]});
const palito = (n, x, y, t, partes) => G(n, [x, y], [R(n + "_pa", -3, 40, 3, 600, "#6a4a2a"), ...partes], {pivote: [0, 40], escala_x: 0.02, escala_y: 0.02, opacidad: 0, claves: crece(t)});
const pared = () => [R("pared", -400, -400, 1120, 1700, "#b88a58", {degradado: {tipo: "radial", centro: [360, 560], radio: 900, colores: [[0, "#e0b27a"], [0.6, "#9a6a3e"], [1, "#4a2a16"]]}}),
    ...[0, 1].map((k) => P(`rayo${k}`, [[120 + k * 380, -200], [220 + k * 380, -200], [120 + k * 380 + 200, 1500], [k * 380 - 80, 1500]], "#ffe0a0", {mezcla: "suma", opacidad: 0.12}))];

// ================================================================ 7. Las casillas (17 s)
// el puñado en la palma de Sessa: un montoncito del ancho de la mano (los granos derechos aunque el brazo esté adelante)
const punadoPalma = (n, giro) => [G(n, [0, -4], [E(n + "_mo", 0, -5, 13, 6, "#e0a840", {degradado: lin([0, -11], [0, 1], [[0, "#f6d880"], [1, "#b8802a"]])}),
    ...Array.from({length: 13}, (_, i) => { const u = azar(i + 2) * 2 - 1; return grano(`${n}_g${i}`, u * 11, -6 - 5 * Math.sqrt(1 - u * u) * azar(i + 5), 0.34, azar(i) * 180, TRIGO[i % 5]); })], {rotacion: giro, escala_x: 1.5, escala_y: 1.5})];
const sessaPunado = (n) => conObjeto(sessa(n, {brazo_d: -75, inclina: 6}), 1, punadoPalma(n + "_pu", 75));
// carreta tirada por un sirviente: la lanza sube a su mano; las ruedas giran mientras avanza
function convoy(dur, n, x0, vel) {
    const e = 1.35, xs = (t) => x0 + vel * t / 1000;
    let c = carreta(n, 0, PISO + 10, e);
    c = cambia(c, `${n}_lan`, (p) => P(p.nombre, [[90, -86], [232, -142], [234, -133], [92, -76]], "#6a3e1e"));
    for (const k of [0, 1]) c = cambia(c, `${n}_ru${k}`, (p) => ({...p, claves: {rotacion: muestras(0, dur, (t) => vel * t / 1000 / (40 * e) * 180 / PI, 100)}}));
    c = {...c, claves: {x: muestras(0, dur, xs, 100)}};
    const s = anda(sirviente(`${n}_sv`, (x0 / 100 | 0) % 3 === 1 ? 1 : 0, {}, {dur, camina: true, per: 800, inclina: K([[0, 10], [dur, 10]]), brazos: {d: K([[0, 32], [dur, 32]]), i: K([[0, 18], [dur, 18]])}}),
        x0 + 300, x0 + 300 + vel * dur / 1000, dur);
    return [c, ...pon(s, 0, PISO + 10, {e: ESCALA})];
}
function escena7() {
    const DA = 5000, DB = 5000, DC = 7000;
    return escena("7. Las casillas", [
        // casilla 10: un puñado en la mano
        {dur: DA, objs: () => sombras(salonMesa(PIEZAS, [...pon(rey("rey", {brazo_d: -30, inclina: 4}), REY_X, PISO, {e: ESCALA}), ...pon(sessaPunado("se"), SE_X, PISO, {e: ESCALA, espejo: true})])),
            de: [480, 760, 2.0], a: [470, 790, 2.3]},
        // casilla 20: el saco junto a la mesa se llena con un chorro de trigo y se hincha
        {dur: DB, objs: (f) => sombras(salonMesa(PIEZAS, [...pon(rey("rey", {brazo_d: -30, inclina: 4}), REY_X, PISO, {e: ESCALA}), ...pon(sessa("se", {inclina: 8, sonrisa: false}), SE_X, PISO, {e: ESCALA, espejo: true}),
            R("chorro", 503, -400, 509, PISO - 20, "rgba(232,180,74,0.35)", {claves: {opacidad: [[0, 1], [3800, 1], [4300, 0]]}}),
            ...Array.from({length: 14}, (_, i) => grano(`ch_g${i}`, 506 + (azar(i) - 0.5) * 14, 0, 1.1, azar(i + 3) * 180, TRIGO[i % 5], {claves: {y: [[0, -200 + i * 90], [600, -200 + i * 90 + 90]], opacidad: [[0, 1]]}, bucle: "repetir"})),
            G("saco", [506, PISO + 70], saco("saco", true), {pivote: [0, 0], escala_x: 1.4, escala_y: 0.8, claves: {escala_y: [[0, 0.8, "suave"], [3800, 1.55]], escala_x: [[0, 1.4, "suave"], [3800, 1.6]]}})])),
            de: [470, 980, 1.55], a: [470, 960, 1.45]},
        // casilla 32: una fila de carretas llenas de trigo cruza el salón
        {dur: DC, objs: (f) => sombras([...salon(), ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => convoy(f, `ca${i}`, -250 - i * 480, 240))]), de: [360, 820, 0.86], a: [360, 800, 0.86]}], [
        ["Casilla diez:\nun puñado.", 400, DA - 100], ["Casilla veinte:\nun saco entero.", DA + 300, DA + DB - 100], ["Casilla treinta y dos,\nla mitad del tablero:\nun granero lleno.", DA + DB + 300, DA + DB + DC - 100]],
        (p, t, k) => [["CASILLA 10", "512 granos"], ["CASILLA 20", "524.288 granos"], ["CASILLA 32", "2.147.483.648 granos"]].flatMap(([a, b], i) => (i === k ? contadorCasilla(a, b, t + 150, t + p.dur - 50, k === 2 ? 0.3 : 0.09) : [])));
}

// ================================================================ 8. La otra mitad (15 s)
// el montón de una casilla nueva que crece hasta tapar más que todo lo anterior
const monton = (n, k, t, radio) => { const [cx, cy] = centro(k);
    return [R(n + "_luz", cx - 40, cy - 40, cx + 40, cy + 40, "#fff2c0", {mezcla: "suma", opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t - 500, 0, "suave"], [t - 200, 0.7, "suave"], [t + 300, 0.3]]}}),
        G(n, [cx, cy], [C(n + "_m", 0, 0, radio, "#e0a840", 40, {degradado: rad2(radio, [[0, "#f8e090"], [0.7, "#e0a840"], [1, "#a8701e"]])}),
            ...Array.from({length: 60}, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 60) * radio * 0.92; return grano(`${n}_g${i}`, r * Math.cos(a), r * Math.sin(a), radio / 120, azar(i + k) * 180, TRIGO[i % 5]); })],
            {pivote: [0, 0], escala_x: 0.02, escala_y: 0.02, opacidad: 0, claves: crece(t, 1500)})]; };
// los contadores: se ríen, hacen cuentas, se detienen y se miran asustados (ojos grandes, una gota de sudor)
const contadorAsustado = (n, k, dur, PARA) => { const bd = [[0, -60, "mantener"], ...muestras(1000, PARA, (t) => -60 - 10 * Math.sin(2 * PI * t / 260), 40), [PARA + 300, -80]];
    const fig0 = contador(n, k, {}, {dur, inclina: K([[0, -6], [600, -2], [1000, 6], [PARA, 6], [PARA + 400, -4], [dur, -3]]),
        ojos: K([[0, 1], [PARA, 1], [PARA + 300, 1.7]]), brazos: {d: bd}});
    const fig = cambia(fig0, `${n}_mano1_obj`, (p) => ({...p, claves: {rotacion: bd.map(([t, v, i]) => [t, -v, i])}}));
    return agrega(fig, `${n}_sup`, [E(`${n}_ri`, 16, -217, 5, 3.6, "#4a1a18", {claves: {opacidad: [[0, 1, "mantener"], [1000, 0, "mantener"]]}}),
        P(`${n}_gota`, curva([[0, -6], [4, 2], [0, 6], [-4, 2]], 3), "rgba(190,225,255,0.95)", {en: [-6, -246], opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [PARA + 500, 1]], y: [[0, -246, "mantener"], [PARA + 500, -246, "entrar"], [dur, -222]]}})]); };
function escena8() {
    const DA = 5000, DB = 5000, DC = 5000, PARA = 2400;
    return escena("8. La otra mitad", [
        // la primera mitad llena; la cámara sube por la segunda, vacía
        {dur: DA, objs: () => sombras([...mesaFondo(), tableroArriba("tab", {hasta: 32}), R("mitad", 20, 638, 700, 642, "#fff2c0", {mezcla: "suma", opacidad: 0.6})]),
            de: [360, 820, 1.8], a: [360, 450, 1.8]},
        // la casilla 33 tiene más que las 32 anteriores juntas; la 34, el doble
        {dur: DB, objs: () => sombras([...mesaFondo(), tableroArriba("tab2", {hasta: 32}), ...monton("m33", 33, 700, 260), ...monton("m34", 34, 2900, 520)]),
            de: [200, 620, 1.3], a: [300, 640, 0.62]},
        // los contadores dejan de reír
        {dur: DC, objs: (f) => sombras([...salon(), ...[0, 1, 2, 3, 4].map((i) => G(`hojas${i}`, [250 + i * 50, PISO - 4 - (i % 2) * 8], hojaPalma(`hp${i}`), {rotacion: -8 + i * 5})),
            ...pon(contadorAsustado("ct0", 0, f, PARA), 170, PISO, {e: ESCALA}), ...pon(contadorAsustado("ct1", 1, f, PARA + 150), 550, PISO, {e: ESCALA, espejo: true})]),
            de: [360, 760, 1.32], a: [360, 745, 1.42]}], [
        ["Pero faltaba\nla otra mitad del tablero.", 300, DA - 100], ["Y cada casilla nueva tenía\nmás que todas las anteriores\njuntas.", DA + 300, DA + DB - 100], ["Los contadores del rey\ndejaron de reír.", DA + DB + 300, DA + DB + DC - 100]],
        (p, t, k) => (k === 1 ? [...contadorCasilla("CASILLA 33", "4.294.967.296 granos", t + 500, t + 2600), ...contadorCasilla("CASILLA 34", "8.589.934.592 granos", t + 2700, t + p.dur - 50)] : []));
}

// ================================================================ 9. La cuenta (13 s)
// la Tierra: los campos se doran y se cosechan una vez por año (un destello por año)
function tierraCosechas(dur) {
    const r = 230, l = [...estrellas("cielo", 120), tierra("tierra", 360, 560, r)];
    const tierras = [[-0.35, -0.3, 0.32, 0.2], [0.2, -0.1, 0.25, 0.35], [-0.1, 0.35, 0.2, 0.14], [0.45, 0.4, 0.14, 0.1], [-0.55, 0.15, 0.12, 0.18]];
    l.push(...tierras.map(([u, v, a, b], i) => E(`cosecha${i}`, 360 + u * r, 560 + v * r, a * r * 0.8, b * r * 0.8, "#f0c040", {rotacion: i * 30, opacidad: 0,
        claves: {opacidad: muestras(0, dur, (t) => (t < 600 ? 0 : 0.75 * Math.max(0, Math.sin(PI * ((t - 600) / 240 + i * 0.13)) ** 2)), 40)}})));
    return l;
}
function escena9() {
    const DA = 6000, DB = 7000, NUM = "18.446.744.073.709.551.615";
    const anios = []; for (let i = 0; i <= 22; i++) { const t = 700 + i * 230, v = Math.round(1 + 899 * (i / 22)); anios.push([v, t, t + 230]); }
    return escena("9. La cuenta", [
        // el número entero, cifra por cifra, sobre el tablero lleno
        {dur: DA, objs: () => [...mesaFondo(), tableroArriba("tab", {hasta: 64}), R("velo", -400, -400, 1120, 1700, "rgba(14,8,4,0.72)")], de: [360, 640, 1.2], a: [360, 640, 1.0]},
        // la Tierra y sus cosechas, año tras año
        {dur: DB, objs: (f) => tierraCosechas(f), de: [360, 600, 1.05], a: [360, 600, 0.95]}], [
        ["Eran unos dieciocho trillones\nde granos.", 300, DA - 100], ["Casi mil años\nde toda la cosecha de trigo\ndel mundo de hoy.", DA + 300, DA + DB - 100]],
        (p, t, k) => (k === 0 ? [grande(NUM, t + 400, t + p.dur - 50, 0.42, 39, {...DORADO, velocidad: 9, entrada: 0}), grande("granos de trigo", t + 3600, t + p.dur - 50, 0.5, 34),
            grande("≈ 18 trillones", t + 4200, t + p.dur - 50, 0.2, 50, DORADO)]
            : [...anios.map(([v, a, b]) => grande(`${v.toLocaleString("es-ES").replace(/\s/g, ".")} ${v === 1 ? "año" : "años"}`, t + a, t + b, 0.12, 52, {...DORADO, entrada: 0, salida: 0})),
                grande("casi 1.000 años", t + 700 + 23 * 230, t + p.dur - 50, 0.12, 52, DORADO)]));
}

// ================================================================ 10. Contarlos (9 s)
function escena10() {
    const DA = 4000, DB = 5000, TS = [300, 1300, 2300, 3300];
    // el dedo empuja un grano por segundo desde el montón (derecha) a la fila de contados (izquierda)
    const desde = (i) => [470 - i * 6, 640 + (i % 2) * 14], hasta = (i) => [170 + i * 46, 640];
    const xs = [[0, 600]], ys = [[0, 1000]];
    TS.forEach((t, i) => { const [a, b] = desde(i), [c, d] = hasta(i); xs.push([t, a + 2], [t + 500, c + 2], [t + 800, c + 60]); ys.push([t, b + 16], [t + 500, d + 16], [t + 800, d + 140]); });
    const dd = dedo("dedo", {x: xs.map(([t, v]) => [t, v, "suave"]), y: ys.map(([t, v]) => [t, v, "suave"])});
    const granos = TS.map((t, i) => { const [a, b] = desde(i), [c, d] = hasta(i);
        return grano(`cont${i}`, a, b, 1.8, 15, TRIGO[i % 5], {claves: {x: [[0, a, "mantener"], [t, a, "suave"], [t + 500, c]], y: [[0, b, "mantener"], [t, b, "suave"], [t + 500, d]]}}); });
    const monte = [E("mt", 560, 640, 120, 70, "#e0a840", {degradado: rad2(120, [[0, "#f6d880"], [1, "#a8701e"]])}),
        ...Array.from({length: 70}, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 70); return grano(`mt_g${i}`, 560 + r * 112 * Math.cos(a), 640 + r * 62 * Math.sin(a), 1.1, azar(i) * 180, TRIGO[i % 5]); })];
    const cielo = () => [...estrellas("cielo", 420, {x0: -2000, y0: -2800, x1: 2720, y1: 4100}), tierra("tierra", 360, 640, 230)];
    return escena("10. Contarlos", [
        {dur: DA, objs: () => sombras([...mesaFondo(), ...monte, ...granos, dd]), de: [380, 680, 1.5], a: [380, 680, 1.55]},
        // la cámara se aleja: la Tierra se vuelve un punto entre las estrellas, y el contador casi no se mueve
        {dur: DB, objs: () => cielo(), claves_cam: {x: [[0, 360, "suave"], [DB - 1, 360]], y: [[0, 640, "suave"], [DB - 1, 640]], zoom: [[0, 2.6, "suave"], [DB - 1, 0.32]]}}], [
        ["Si alguien contara\nun grano por segundo,", 300, DA - 100], ["tardaría más de cuarenta veces\nla edad del universo.", DA + 300, DA + DB - 100]],
        (p, t, k) => (k === 0 ? TS.map((tt, i) => grande(String(i + 1), t + tt + 500, t + (TS[i + 1] ? TS[i + 1] + 500 : p.dur - 50), 0.12, 80, {...DORADO, entrada: 0}))
            : [grande("5", t, t + 2600, 0.12, 80, {...DORADO, entrada: 0}), grande("6", t + 2600, t + p.dur - 50, 0.12, 80, {...DORADO, entrada: 0}),
                grande("585.000 millones de años", t + 1800, t + p.dur - 50, 0.22, 36)]));
}

// ================================================================ 11. Cierre (14 s)
const medalla = (n) => [tinta(n + "_ci", [[-40, -70], [-26, -20], [0, 4], [26, -20], [40, -70]], 6, ORO), C(n + "_m", 0, 20, 30, ORO, 24, {degradado: rad2(30, [[0, "#fff0a0"], [1, ORO_S]])}),
    C(n + "_p", 0, 20, 12, "#9a2430", 12), ...[0, 1, 2, 3, 4, 5].map((i) => C(`${n}_b${i}`, 22 * Math.cos(i * PI / 3), 20 + 22 * Math.sin(i * PI / 3), 3.5, "#2e7a5a", 8))];
const espada = (n) => [P(n + "_h", curva([[-6, -40], [6, -40], [14, -110], [26, -170], [40, -210], [30, -214], [8, -170], [-6, -110]], 3), "#c8d0d4", {degradado: lin([-6, 0], [30, 0], [[0, "#8a949a"], [0.5, "#eef2f4"], [1, "#8a949a"]])}),
    R(n + "_g", -26, -44, 26, -36, ORO), R(n + "_e", -5, -36, 5, 10, "#5a2a14"), C(n + "_po", 0, 14, 8, ORO, 12)];
function escena11() {
    const DA = 5000, DB = 5000, DC = 4000;
    // los granos se duplican: 1, 2, 4… 256, en espiral desde el centro
    const duplica = () => Array.from({length: 256}, (_, i) => { const a = i * 2.39996, r = 18 * Math.sqrt(i), nivel = i ? Math.floor(Math.log2(i)) + 1 : 0, t = 80 + nivel * 450;
        return grano(`du${i}`, 360 + r * Math.cos(a), 640 + r * Math.sin(a), 1.2, azar(i) * 180, TRIGO[i % 5], {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"]],
            escala_x: [[0, 1.8, "mantener"], [t, 1.8, "entrar"], [t + 200, 1]], escala_y: [[0, 1.8, "mantener"], [t, 1.8, "entrar"], [t + 200, 1]]}}); });
    return escena("11. Cierre", [
        // el rey y Sessa frente al tablero, en silencio; detrás, las dos versiones del final
        {dur: DA, objs: () => sombras(salonMesa(PIEZAS, [palito("of_medalla", 110, 450, 1300, medalla("md")), palito("of_espada", 615, 470, 3300, espada("es")),
            ...pon(rey("rey", {brazo_d: -10, inclina: 2, sonrisa: false}), REY_X, PISO, {e: ESCALA}), ...pon(sessa("se", {inclina: 6, sonrisa: false}), SE_X, PISO, {e: ESCALA, espejo: true})])),
            de: [360, 760, 1.0], a: [360, 740, 1.08]},
        // la lección: lo que se duplica
        {dur: DB, objs: () => sombras([...mesaFondo(), ...duplica()]), de: [360, 640, 1.6], a: [360, 640, 0.95]},
        // un grano solo en la primera casilla
        {dur: DC, objs: () => sombras([...mesaFondo(), tableroArriba("tab", {hasta: 1}), R("velo", -400, -400, 1120, 1700, "rgba(14,8,4,0.25)"),
            C("luz1", ...centro(1), 60, "rgba(255,236,180,0.5)", 32, {mezcla: "suma", degradado: rad2(60, [[0, "rgba(255,240,190,0.55)"], [1, "rgba(255,240,190,0)"]])})]), de: [120, 860, 2.2], a: [80, 900, 2.8]}], [
        ["Unos dicen que el rey\nlo hizo su consejero.", 300, 2900], ["Otros, que lo mandó\na ejecutar.", 3000, DA - 100],
        ["Pero la lección quedó:", DA + 200, DA + 1600], ["así crecen los ahorros,\nlas deudas y los contagios.", DA + 1700, DA + DB - 100],
        ["Al principio no se nota nada…\nhasta que ya es tarde.", DA + DB + 200, DA + DB + DC - 100]],
        (p, t, k) => (k === 1 ? [["ahorros", 1900, 0.07], ["deudas", 2600, 0.12], ["contagios", 3300, 0.17]].map(([w, a, fy]) => grande(w, t + a, t + p.dur - 50, fy, 40, DORADO))
            : k === 2 ? [grande("AL PRINCIPIO\nNO SE NOTA NADA.", t + 900, t + p.dur, 0.24, 58, {...DORADO, entrada: 500})] : []));
}

const escenas = {7: escena7, 8: escena8, 9: escena9, 10: escena10, 11: escena11};
const solo = process.argv[2] ? process.argv[2].split(",").map(Number) : [7, 8, 9, 10, 11];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const k of solo) { const e = escenas[k](), f = `escena_${k}.json`; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
