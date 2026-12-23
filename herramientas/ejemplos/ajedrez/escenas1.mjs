// "Un grano en la primera casilla", fase 4: escenas 1 a 6 en papel recortado. Escribe escena_1.json ... escena_6.json
// Guion v1 (aprobado): documento/guion_ajedrez.md. Plan: documento/planeacion_ajedrez.md
// La narración va como subtítulos con tiempos estimados; la voz (Damián) se graba en la fase 7 y los tiempos se ajustan a ella.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {montar} from "../cueva/montar.mjs";
import {PI, R, C, E, P, G, lin, rad2, muestras, oscura, sombras as sombrasT} from "../tornillo/base.mjs";
import {agrega} from "../tornillo/personajes.mjs";
import {rey, sessa, cortesano, sirviente, conObjeto, pon, ESCALA, ORO, ORO_S, bandeja, saco, cajaJuego} from "./personajes.mjs";
import {salon, trono, pieza, tableroArriba, casillaXY, PISO, AMB_DERECHA, AMB_PEBETERO} from "./lugares.mjs";
import {planoA, planoB, TA, TB, SUB, grano} from "./gancho.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PIEL_REY = "#b97a52", PIEL_SESSA = "#a8724a";

// ---------------------------------------------------------------- utilidades
// sombra de papel para todo menos los fondos grandes y la luz
const FONDOS = /^(pared|piso|piso_[lv]\d+|friso.*|rayo\d|mesa_fondo|.*_cielo|.*_e\d+)$/;
export const sombras = (objs, dx = 8, dy = 10) => { const tiene = new Set(objs.map((o) => o.nombre));
    return objs.flatMap((o) => (FONDOS.test(o.nombre) || o.nombre.endsWith("_som") || tiene.has(o.nombre + "_som") || o.mezcla === "suma" ? [o] : [{...oscura(o), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o])); };
const anda = (fig, x0, x1, dur, hasta = dur) => ({...fig, claves: {...(fig.claves || {}), x: muestras(0, dur, (t) => x0 + (x1 - x0) * Math.min(1, t / hasta), 100)}});
const cambia = (fig, nombre, f) => { const v = (p) => (p.nombre === nombre ? f(p) : p.partes ? {...p, partes: p.partes.map(v)} : p); return v(fig); };
// claves: [[t, v], ...] con interpolación suave, y el primer valor fijo hasta su tiempo
const K = (l) => [...(l[0][0] > 0 ? [[0, l[0][1], "mantener"]] : []), ...l.map(([t, v], i) => [t, v, i === l.length - 1 ? "lineal" : "suave"])];
const mesaFondo = () => [R("mesa_fondo", -400, -400, 1120, 1700, "#4a2a16", {degradado: {tipo: "radial", centro: [360, 640], radio: 900, colores: [[0, "#b88a5a"], [1, "#5a3a20"]]}})];

// sentado: el muslo va hacia adelante sobre el asiento y la pierna baja al piso (la cadera queda a la altura de la rodilla)
// la túnica cae sobre el regazo
const sentar = (fig, tela) => { const n = fig.nombre; let f = fig;
    for (const k of [0, 1]) { const d = k ? 0 : -8;
        f = cambia(f, `${n}_pierna${k}`, (p) => ({...p, partes: p.partes.map((q) => q.nombre === `${n}_pi${k}` ? P(q.nombre, curva([[-12, -122], [30, -124], [64 + d, -120], [72 + d, -108], [70 + d, -60], [68 + d, -12], [54 + d, -12], [54 + d, -60], [54 + d, -98], [-12, -98]], 3), q.color)
            : q.nombre === `${n}_za${k}` ? P(q.nombre, curva([[49 + d, -12], [66 + d, -12], [80 + d, -4], [80 + d, 0], [48 + d, 0]], 3), q.color) : q)})); }
    return agrega(f, `${n}_pierna1`, [P(`${n}_rg`, curva([[-22, -142], [20, -130], [66, -128], [77, -110], [68, -96], [20, -94], [-22, -98]], 3), tela)]); };
// se ríe: la boca abierta
const rie = (fig) => agrega(fig, `${fig.nombre}_sup`, [E(`${fig.nombre}_ri`, 16, -217, 5, 3.6, "#4a1a18")]);
// sonríe a los t ms: tapa la boca recta con piel y dibuja la sonrisa
const sonrie = (fig, piel, t) => agrega(fig, `${fig.nombre}_sup`, [G(`${fig.nombre}_son`, [0, 0], [E(`${fig.nombre}_sp`, 15, -217, 6.5, 2.6, piel), tinta(`${fig.nombre}_so`, [[9, -220], [15, -215], [22, -221]], 2.2, "#6a2a24")],
    {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"]]}})]);
// "no" con la mano: sube el brazo, lo agita y lo baja (desde el reposo b)
const noMano = (t, b) => [[t, b], [t + 220, -100], [t + 340, -122], [t + 470, -96], [t + 600, -122], [t + 820, b]];
const fusiona = (b, ...listas) => K([[0, b], ...listas.flat()]);
const derecho = (fig, k, claves) => cambia(fig, `${fig.nombre}_mano${k}_obj`, (p) => ({...p, claves: {rotacion: claves.map(([t, v, i]) => [t, -v, ...(i ? [i] : [])])}}));
// el índice estirado en la mano redonda de perfil (señala hacia donde apunta el brazo)
const indice = (n, piel) => [P(n, curva([[-3, 2], [3, 2], [3.4, 16], [0, 19], [-3.4, 16]], 3), piel)];

// ---------------------------------------------------------------- utilería nueva
// tambor (dholak) en la mano
const tambor = (n) => [R(n + "_c", -28, -12, 28, 12, "#9a4a2a", {degradado: lin([0, -12], [0, 12], [[0, "#c86a3a"], [1, "#6a2a14"]])}),
    ...[-14, 0, 14].map((x, i) => tinta(`${n}_cu${i}`, [[x - 6, -12], [x + 6, 12]], 1.6, "#f0e0b0")), E(n + "_i", -28, 0, 5, 12, "#e8d4a8"), E(n + "_d", 28, 0, 5, 12, "#e8d4a8")];
// cojín con un collar de oro y piedras
const joyero = (n) => [P(n + "_co", curva([[-30, -2], [-26, -12], [26, -12], [30, -2], [26, 6], [-26, 6]], 3), "#9a2430"), ...[-28, 28].map((x, i) => C(`${n}_bo${i}`, x, -3, 3, ORO, 8)),
    tinta(n + "_col", [[-18, -12], [-12, -4], [0, -1], [12, -4], [18, -12]], 3, ORO), C(n + "_pi", 0, -1, 4.5, "#2e7a5a", 10), C(n + "_pi2", -10, -4, 2.6, "#b0283a", 8), C(n + "_pi3", 10, -4, 2.6, "#b0283a", 8)];
// lo que el rey ofrece, recortado en papel y sostenido por un palito: aparece de abajo con un rebote
const palito = (n, x, y, t, partes) => G(n, [x, y], [R(n + "_pa", -3, 40, 3, 600, "#6a4a2a"), ...partes], {pivote: [0, 40], escala_x: 0.02, escala_y: 0.02, opacidad: 0,
    claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"]], escala_x: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + 260, 1.1, "suave"], [t + 420, 1]], escala_y: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + 260, 1.1, "suave"], [t + 420, 1]]}});
const cofre = (n) => [P(n + "_ta", [[-66, -40], [66, -40], [60, -96], [-60, -96]], "#7a3e1e", {degradado: lin([0, -96], [0, -40], [[0, "#9a5a2e"], [1, "#5a2a10"]])}),
    R(n + "_c", -66, -40, 66, 30, "#8a4a22", {degradado: lin([0, -40], [0, 30], [[0, "#a8602e"], [1, "#5a2a10"]])}),
    ...[-44, 0, 44].map((x, i) => R(`${n}_ba${i}`, x - 5, -40, x + 5, 30, ORO)), C(n + "_ce", 0, -12, 8, ORO_S, 10),
    E(n + "_mo", 0, -42, 62, 22, "#e8b840", {degradado: lin([0, -64], [0, -20], [[0, "#fff0a0"], [1, "#c08a20"]])}),
    ...Array.from({length: 9}, (_, i) => C(`${n}_mn${i}`, -52 + i * 13, -50 - 12 * Math.sin(PI * (i + 0.5) / 9), 7, i % 2 ? "#f0c850" : "#d8a030", 12)), R(n + "_bb", -66, -40, 66, -32, ORO),
    ...[[-80, 22], [76, 26], [-58, 34]].map(([x, y], i) => E(`${n}_su${i}`, x, y, 8, 3, "#f0c850"))];
const mapa = (n) => [R(n + "_h", -90, -60, 90, 60, "#ecd9a8", {degradado: lin([0, -60], [0, 60], [[0, "#f4e6c0"], [1, "#d8c08a"]])}),
    E(n + "_ri", -90, 0, 9, 62, "#c8ac78"), E(n + "_rd", 90, 0, 9, 62, "#c8ac78"),
    P(n + "_t1", curva([[-70, -40], [-20, -48], [10, -30], [0, 0], [-30, 20], [-66, 10]], 4), "#8aa65a"), P(n + "_t2", curva([[20, 0], [60, -20], [76, 10], [60, 44], [20, 40]], 4), "#a8b86a"),
    tinta(n + "_rio", [[-80, 30], [-40, 26], [-10, 10], [14, -16], [40, -46], [70, -52]], 3.4, "#4a7ab0"),
    ...[[-46, -18], [-30, -26], [44, 14]].map(([x, y], i) => P(`${n}_mt${i}`, [[x - 10, y + 8], [x, y - 10], [x + 10, y + 8]], "#7a6a4a")), C(n + "_ci", 30, -30, 5, "#9a2430", 8)];
const palacio = (n) => [R(n + "_ba", -96, -20, 96, 16, "#d8c4a0"), R(n + "_mu", -84, -100, 84, -20, "#f0e4cc", {degradado: lin([0, -100], [0, -20], [[0, "#fff4de"], [1, "#d8c4a0"]])}),
    P(n + "_cu", curva([[-40, -100], [-44, -140], [-20, -176], [0, -200], [20, -176], [44, -140], [40, -100]], 4), "#f6ecd6"), R(n + "_pu", -1.5, -216, 1.5, -196, ORO), C(n + "_pb", 0, -218, 4, ORO, 8),
    ...[-66, 66].flatMap((x, i) => [R(`${n}_to${i}`, x - 12, -150, x + 12, -100, "#e8dac0"), P(`${n}_tc${i}`, curva([[x - 14, -150], [x, -176], [x + 14, -150]], 3), "#f6ecd6")]),
    ...[-56, -28, 0, 28, 56].map((x, i) => P(`${n}_ar${i}`, curva([[x - 9, -20], [x - 9, -52], [x, -64], [x + 9, -52], [x + 9, -20]], 3), "#7a5a3a"))];

// ---------------------------------------------------------------- piezas: la mesa baja con piezas que aparecen, y el tablero de cerca
// la mesa baja de lado (como mesaBaja de lugares.mjs) con piezas [tipo, color, x, t]: cada una cae a su casilla a los t ms
function mesaJuego(x, piezas = []) {
    return [G("mesa", [x, PISO], [R("me_pa", -170, -70, -150, 0, "#6a3e1e"), R("me_pb", 150, -70, 170, 0, "#6a3e1e"), R("me_t", -190, -90, 190, -70, "#8a5a2e", {degradado: lin([0, -90], [0, -70], [[0, "#b07a44"], [1, "#6a4020"]])}),
        ...Array.from({length: 8}, (_, i) => R(`me_c${i}`, -160 + i * 40, -102, -120 + i * 40, -90, i % 2 ? "#7a4626" : "#e6c48c")),
        ...piezas.map(([tipo, color, px, t], i) => ({...pieza(`me_p${i}`, tipo, color, px, -102, 0.5), ...(t == null ? {} : {opacidad: 0,
            claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"]], y: [[0, -150, "mantener"], [t, -150, "entrar"], [t + 220, -102]]}})}))])];
}
// el tablero de cerca, en perspectiva: 4 filas de casillas que se alejan; filas 0 (atrás) a 3 (adelante)
const TAB = {y0: 690, y1: 900, ar: [120, 600], ab: [30, 690]};
const tabPunto = (u, v) => { const y = TAB.y0 + (TAB.y1 - TAB.y0) * v, a = TAB.ar[0] + (TAB.ab[0] - TAB.ar[0]) * v, b = TAB.ar[1] + (TAB.ab[1] - TAB.ar[1]) * v; return [a + (b - a) * u, y]; };
function tableroCerca() {
    const l = [];
    for (let f = 0; f < 4; f++) for (let c = 0; c < 8; c++) { const v0 = f / 4, v1 = (f + 1) / 4, u0 = c / 8, u1 = (c + 1) / 8;
        l.push(P(`tc_${f}_${c}`, [tabPunto(u0, v0), tabPunto(u1, v0), tabPunto(u1, v1), tabPunto(u0, v1)], (f + c) % 2 ? "#7a4626" : "#e6c48c")); }
    l.push(R("tc_canto", TAB.ab[0], TAB.y1, TAB.ab[1], TAB.y1 + 34, "#5a3018", {degradado: lin([0, TAB.y1], [0, TAB.y1 + 34], [[0, "#7a4626"], [1, "#3a1c0c"]])}));
    return [G("tablero_cerca", [0, 0], l)];
}
// x de la columna c (0..7) en la fila f (centro de la casilla); y de la fila
const filaY = (f) => tabPunto(0, (f + 0.62) / 4)[1];
const colX = (c, f) => tabPunto((c + 0.5) / 8, (f + 0.62) / 4)[0];
const escFila = (f) => 1.05 + f * 0.17;

// ---------------------------------------------------------------- el tablero desde arriba: granos que caen y el dedo que señala
const LT = 80, TX = 360, TY = 640;
const centro = (k) => { const [cx, cy] = casillaXY(k, LT); return [TX + cx, TY + cy]; };
// los granos de la casilla k (mismas posiciones que tableroArriba) caen a los t ms, uno tras otro
const granosCasilla = (k, t) => { const [cx, cy] = centro(k), cant = 2 ** (k - 1), s = Math.max(0.35, 0.75 - k * 0.05);
    return Array.from({length: cant}, (_, i) => { const a = i * 2.39996, r = cant === 1 ? 0 : Math.sqrt(i / cant) * LT * 0.38, ti = t + i * 45;
        return grano(`cg${k}_${i}`, cx + r * Math.cos(a), cy + r * Math.sin(a), s, azar(k * 100 + i) * 180, ["#e8b44a", "#d9a03a", "#f0c860"][i % 3],
            {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [ti, 1, "mantener"]], escala_x: [[0, 2.4, "mantener"], [ti, 2.4, "entrar"], [ti + 200, 1]], escala_y: [[0, 2.4, "mantener"], [ti, 2.4, "entrar"], [ti + 200, 1]]}}); }); };
// la mano de Sessa vista desde arriba, palma abajo: el índice estirado, los otros tres dedos doblados y el pulgar pegado del lado de adentro.
// La punta del índice está en (0, 0); el brazo sale hacia abajo del cuadro.
const dedo = (n, claves) => G(n, [0, 0], [G(n + "_i", [13, 14], [
    P(n + "_ma", curva([[-50, 150], [46, 150], [60, 300], [74, 520], [-70, 520], [-60, 300]], 3), "#e8dcc0", {degradado: lin([-60, 0], [60, 0], [[0, "#c8b896"], [0.5, "#ece2c8"], [1, "#c8b896"]])}),
    ...[[-30, 190, -40, 330], [4, 200, 8, 360], [30, 186, 44, 320]].map(([a, b, c, d], i) => tinta(`${n}_pl${i}`, [[a, b], [(a + c) / 2 + 6, (b + d) / 2], [c, d]], 2.2, "rgba(120,100,70,0.45)")),
    R(n + "_ch", -50, 150, 46, 176, "#c8802e"), ...[-38, -18, 2, 22, 40].map((x, i) => C(`${n}_bo${i}`, x, 163, 3.2, "#f0d890", 8)),
    P(n + "_pa", curva([[-36, 66], [-32, 40], [-12, 30], [12, 30], [32, 38], [38, 70], [34, 150], [-30, 150], [-40, 110]], 4), PIEL_SESSA),
    ...[4, 17, 29].map((x, i) => C(`${n}_nu${i}`, x, 40, 7, "#956440", 12)),
    P(n + "_pu", curva([[-40, 104], [-44, 76], [-36, 50], [-28, 52], [-30, 80], [-30, 104]], 3), "#9a6844"),
    P(n + "_in", curva([[-25, 44], [-25, -4], [-20, -14], [-6, -14], [-1, -4], [-1, 44]], 4), PIEL_SESSA), E(n + "_un", -13, -6, 5, 6, "#d8a888")])], {claves});

// ---------------------------------------------------------------- subtítulos (narrador)
const narra = (lineas) => lineas.map(([tx, a, b, x]) => texto(tx, a, b, (x && x.fy) || 0.8, 40, {...SUB, ...(x || {}), fy: undefined}));
const escena = (nombre, planos, lineas) => montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : narra(lineas)), estilo: ESTILO}).escena;

// ---------------------------------------------------------------- el salón con el trono (escenas 2 y 3) y con la mesa (3 a 6)
const TRX = 230; // el trono
const reySentado = (n, extra = {}, anim = {}) => sentar(rey(n, {falda: 0.2, brazo_d: -48, sonrisa: false, ...extra}, anim), "#9a2430");
const salonTrono = (extra = []) => [...salon({sin: AMB_DERECHA}), ...trono(TRX), ...extra];
// junto a la mesa: el rey a la izquierda, Sessa a la derecha (mirando al rey), el trono vacío al fondo
const MX = 360, REY_X = 130, SE_X = 600;
// fondo: lo que va detrás de la mesa (personajes más lejos); sin: utilería que se saca en ese plano
const salonMesa = (piezas, figs, {fondo = [], sin = AMB_PEBETERO} = {}) => [...salon({sin}), ...fondo, ...mesaJuego(MX, piezas), ...figs];
const PIEZAS = [["carro", "marfil", -150], ["caballo", "marfil", -110], ["elefante", "marfil", -70], ["rey", "marfil", -30], ["rey", "oscura", 30], ["elefante", "oscura", 70], ["caballo", "oscura", 110], ["carro", "oscura", 150]];

// ================================================================ 1. El gancho (9 s): el aprobado en la fase 2
function escena1() {
    return escena("1. El gancho", [{dur: TA, objs: (d) => sombrasT(planoA(d)), de: [360, 680, 1.0], a: [360, 700, 1.18]},
        {dur: TB, objs: (d) => sombrasT(planoB(d)), de: [360, 900, 1.3], a: [360, 680, 0.86]}], [
        ["Pidió como premio\nunos granos de trigo.", 200, TA - 100], ["Ni todo el trigo del mundo\nalcanzó para pagarle.", TA + 300, TA + TB - 100]]);
}

// ================================================================ 2. El rey (10 s)
// los sirvientes esperan a la derecha con lo que le ofrecen: frutas, música y joyas. Cada uno se inclina y se lo acerca; el rey dice que no.
const OFRECE = [[bandeja, 470], [tambor, 590], [joyero, 710]];
const sirvientes = (f, ts = null) => OFRECE.flatMap(([obj, x], k) => { const t = ts ? ts[k] : null;
    const bd = t == null ? [[0, -62]] : K([[0, -62], [t, -62], [t + 450, -88], [t + 1300, -88], [t + 1750, -62]]);
    const anim = {dur: f, ...(t == null ? {} : {inclina: K([[0, 0], [t, 0], [t + 450, 14], [t + 1300, 14], [t + 1750, 0]])}), brazos: {d: bd}};
    return pon(derecho(conObjeto(sirviente(`sv${k}`, k, {brazo_d: -62, brazo_i: -20}, anim), 1, obj(`sv${k}_ob`)), 1, bd), x, PISO, {e: ESCALA, espejo: true}); });
function escena2() {
    const DA = 4500, DB = 5500, TS = [300, 1900, 3500];
    return escena("2. El rey", [
        // el salón enorme: el rey solo en su trono, echado hacia atrás; suspira
        {dur: DA, objs: (f) => sombras(salonTrono([...pon(reySentado("rey", {}, {dur: f, inclina: K([[0, -4], [1500, -1], [2600, -5], [DA, -4]])}), TRX - 30, PISO, {e: ESCALA}), ...sirvientes(f)])),
            de: [360, 640, 0.95], a: [340, 700, 1.05]},
        // los sirvientes le ofrecen frutas, música y joyas; con la mano dice que no
        {dur: DB, objs: (f) => sombras(salonTrono([...pon(reySentado("rey2", {}, {dur: f, inclina: K([[0, -4], [DB, -5]]), brazos: {d: fusiona(-48, ...TS.map((t) => noMano(t + 600, -48)))}}), TRX - 30, PISO, {e: ESCALA}),
            ...sirvientes(f, TS)])), de: [420, 800, 1.18], a: [425, 800, 1.22]}], [
        ["Cuentan que hace muchos siglos,\nen la India, un rey lo tenía todo.", 300, DA - 100, {tamano: 36}], ["Y aun así,\nse aburría.", DA + 400, DA + DB - 200]]);
}

// ================================================================ 3. El juego (17 s)
// la jugada: el rey de marfil se queda solo y las piezas oscuras lo rodean
function jugada(dur) {
    const l = [...mesaFondo(), ...tableroCerca()];
    const p = (n, tipo, color, c, f, claves = {}) => ({...pieza(n, tipo, color, colX(c, f), filaY(f), escFila(f)), claves});
    const entra = (c0, c1, f, t) => ({x: [[0, colX(c0, f), "mantener"], [t, colX(c0, f), "suave"], [t + 800, colX(c1, f)]]});
    // fila de atrás (1) primero, después la de adelante (3)
    l.push(p("j_ele_o", "elefante", "oscura", 9.5, 1, entra(9.5, 4, 1, 2200)), p("j_con_o", "consejero", "oscura", -2, 1, entra(-2, 2.5, 1, 2500)),
        {...pieza("j_ele_m", "elefante", "marfil", colX(3.5, 1), filaY(1), escFila(1)), claves: {y: [[0, filaY(1), "mantener"], [900, filaY(1), "salir"], [1250, filaY(1) - 110]], opacidad: [[0, 1, "mantener"], [1000, 1], [1250, 0]]}});
    const yR = filaY(3);
    l.push({...pieza("j_sol0", "soldado", "marfil", colX(2.5, 3), yR, escFila(3)), claves: {y: [[0, yR, "mantener"], [500, yR, "salir"], [850, yR - 110]], opacidad: [[0, 1, "mantener"], [600, 1], [850, 0]]}},
        {...pieza("j_sol1", "soldado", "marfil", colX(4.5, 3), yR, escFila(3)), claves: {y: [[0, yR, "mantener"], [1200, yR, "salir"], [1550, yR - 110]], opacidad: [[0, 1, "mantener"], [1300, 1], [1550, 0]]}},
        p("j_cab_o", "caballo", "oscura", -2.5, 3, entra(-2.5, 2, 3, 1500)), p("j_car_o", "carro", "oscura", 9.5, 3, entra(9.5, 5, 3, 1800)));
    // el rey solo, en el centro: tiembla un poco y se enciende un brillo rojo detrás (jaque)
    l.push(C("j_jaque", colX(3.5, 3), yR - 90, 120, "rgba(200,40,30,0.5)", 32, {mezcla: "suma", degradado: rad2(120, [[0, "rgba(220,60,40,0.7)"], [1, "rgba(220,60,40,0)"]]), opacidad: 0,
        claves: {opacidad: [[0, 0, "mantener"], [2900, 0, "suave"], [3300, 0.9, "suave"], [3800, 0.5, "suave"], [4300, 0.9, "suave"], [dur, 0.6]]}}),
        {...pieza("j_rey_m", "rey", "marfil", colX(3.5, 3), yR, escFila(3)), pivote: [0, 0], claves: {rotacion: [[0, 0, "mantener"], [3100, 0], ...muestras(3150, dur - 50, (t) => 3 * Math.sin(t / 45), 50)]}});
    return l;
}
function escena3() {
    const DA = 4000, DB = 4500, DC = 5000, DD = 3500, LLEGA = 2600, PARA_REY = 3300;
    return escena("3. El juego", [
        // Sessa entra con la caja de madera y hace una reverencia frente al trono
        {dur: DA, objs: (f) => sombras(salonTrono([...pon(cortesano("co0", 0), 640, PISO - 24, {e: ESCALA * 0.92}), ...pon(cortesano("co1", 1), 715, PISO - 24, {e: ESCALA * 0.9}),
            ...pon({...reySentado("rey", {}, {dur: f, inclina: K([[0, -4], [LLEGA, -4], [LLEGA + 500, 8]]), brazos: {d: K([[0, -48], [LLEGA + 300, -48], [LLEGA + 600, -70]])}}),
                claves: {opacidad: [[0, 1, "mantener"], [PARA_REY, 1], [PARA_REY + 250, 0]]}}, TRX - 30, PISO, {e: ESCALA}),
            ...pon({...rey("rey_de", {brazo_d: -30, inclina: 4}), opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [PARA_REY, 0], [PARA_REY + 250, 1]], y: [[0, 26, "mantener"], [PARA_REY, 26, "salir"], [PARA_REY + 450, 0]]}}, TRX + 10, PISO, {e: ESCALA}),
            ...pon(anda(conObjeto(sessa("se", {}, {dur: f, camina: true, hasta: LLEGA, per: 1100, inclina: K([[0, 4], [LLEGA + 100, 4], [LLEGA + 600, 24], [DA, 18]])}), 0, cajaJuego("se_caja")), 820, 520, f, LLEGA), 0, PISO, {e: ESCALA, espejo: true})])),
            de: [400, 700, 1.0], a: [400, 720, 1.06]},
        // en la mesa baja, frente al trono, Sessa pone las piezas una por una
        {dur: DB, objs: (f) => sombras(salonMesa(PIEZAS.map(([a, b, c], i) => [a, b, c, 400 + i * 420]), [...pon(rey("rey2", {brazo_d: -30, inclina: 4}), REY_X, PISO, {e: ESCALA}),
            ...pon(sessa("se2", {}, {dur: f, inclina: K([[0, 10], [f, 12]]), brazos: {d: muestras(0, f, (t) => -58 - 16 * Math.sin(2 * PI * (t - 200) / 420) * Math.min(1, t / 400), 50)}}), SE_X, PISO, {e: ESCALA, espejo: true})])),
            de: [365, 820, 1.12], a: [365, 830, 1.18]},
        // de cerca: el rey de marfil se queda solo, rodeado
        {dur: DC, objs: (f) => sombras(jugada(f)), de: [360, 790, 1.4], a: [360, 800, 1.6]},
        // el rey de verdad abre los ojos, entiende y sonríe
        {dur: DD, objs: (f) => sombras(salonMesa(PIEZAS, [...pon(sonrie(rey("rey3", {brazo_d: -30, inclina: 4, sonrisa: false}, {dur: f, ojos: K([[0, 1], [400, 1], [700, 1.6]]), inclina: K([[0, 4], [500, 4], [900, -2]])}), PIEL_REY, 1200), REY_X, PISO, {e: ESCALA}),
            ...pon(sessa("se3", {inclina: 10}), SE_X, PISO, {e: ESCALA, espejo: true})])), de: [175, 700, 2.3], a: [170, 690, 2.5]}], [
        ["Un sabio llamado Sessa\nle llevó un juego nuevo:", 300, DA - 100],
        ["un tablero de sesenta y cuatro\ncasillas y dos pequeños\nejércitos.", DA + 200, DA + DB - 100],
        ["Había que proteger al rey…", DA + DB + 300, DA + DB + DC - 100],
        ["porque el rey, solo,\nno podía hacer nada.", DA + DB + DC + 200, DA + DB + DC + DD - 100]]);
}

// ================================================================ 4. El premio (9 s)
function escena4() {
    const D = 9000, ABRE = 1500;
    return escena("4. El premio", [
        // el rey abre los brazos; detrás aparecen, recortados en papel, cofres de oro, un mapa con tierras y un palacio
        {dur: D, objs: (f) => sombras([...salon(), palito("of_cofre", 150, 470, 5000, cofre("cf")), palito("of_mapa", 360, 360, 6000, mapa("mp")), palito("of_palacio", 570, 480, 7000, palacio("pl")),
            ...mesaJuego(MX, PIEZAS), ...pon(rie(rey("rey", {}, {dur: f, inclina: K([[0, 4], [ABRE, 4], [ABRE + 600, -6], [D, -6]]),
                brazos: {d: K([[0, -30], [ABRE, -30], [ABRE + 700, -108]]), i: K([[0, -10], [ABRE, -10], [ABRE + 700, 105]])}})), REY_X, PISO, {e: ESCALA}),
            ...pon(sessa("se", {inclina: 10, sonrisa: false}), SE_X, PISO, {e: ESCALA, espejo: true})]), de: [330, 800, 1.04], a: [325, 660, 0.98]}], [
        ["Al rey le encantó.", 300, 3200], ["«Pide lo que quieras», le dijo.\n«Oro, tierras, palacios».", 3400, D - 200]]);
}

// ================================================================ 5. El pedido (16 s)
const ARRIBA = {fy: 0.12, vertical: "centro"};
function escena5() {
    const DA = 3000, DB = 9000, DC = 4000, TOCA = [800, 3000, 5200, 7000];
    // el dedo va a cada casilla, la toca y se retira un poco para que se vean los granos
    const pos = [[100, 1260]]; const tiempos = [0];
    TOCA.forEach((t, i) => { const [cx, cy] = centro(i + 1); pos.push([cx, cy + 22], [cx, cy + 14], [cx + 30, cy + 150]); tiempos.push(t - 450 + (i ? 0 : 150), t + 350, t + 850); });
    pos.push([400, 1300]); tiempos.push(DB - 700);
    const claves = {x: pos.map(([x], i) => [tiempos[i], x, "suave"]), y: pos.map(([, y], i) => [tiempos[i], y, "suave"])};
    // el camino de luz: de la casilla 5 a la 64, cada una se enciende al pasar
    const T5 = 300, PASO = 52, tk = (k) => T5 + (k - 5) * PASO;
    const luz = (f) => [...Array.from({length: 60}, (_, i) => { const k = i + 5, [cx, cy] = centro(k);
        return R(`lz${k}`, cx - LT / 2, cy - LT / 2, cx + LT / 2, cy + LT / 2, "#fff2c0", {mezcla: "suma", opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [tk(k), 0.6, "suave"], [tk(k) + 400, k === 64 ? 0.65 : 0.16]]}}); }),
        C("lz_bola", 0, 0, 46, "rgba(255,240,190,0.8)", 24, {mezcla: "suma", degradado: rad2(46, [[0, "rgba(255,248,210,0.95)"], [1, "rgba(255,230,160,0)"]]),
            claves: {x: muestras(0, f, (t) => { const u = Math.max(5, Math.min(64, 5 + (t - T5) / PASO)), a = Math.floor(u), b = Math.min(64, a + 1), [xa] = centro(a), [xb] = centro(b); return xa + (xb - xa) * (u - a); }, 25),
                y: muestras(0, f, (t) => { const u = Math.max(5, Math.min(64, 5 + (t - T5) / PASO)), a = Math.floor(u), b = Math.min(64, a + 1), [, ya] = centro(a), [, yb] = centro(b); return ya + (yb - ya) * (u - a); }, 25),
                opacidad: [[0, 0, "mantener"], [T5, 1], [tk(64) + 300, 1, "suave"], [f, 0.3]]}})];
    return escena("5. El pedido", [
        // Sessa señala el tablero
        {dur: DA, objs: (f) => sombras(salonMesa(PIEZAS, [...pon(rey("rey", {brazo_d: -30, inclina: 4}), REY_X, PISO, {e: ESCALA}),
            ...pon(conObjeto(sessa("se", {}, {dur: f, inclina: K([[0, 8], [f, 10]]), brazos: {d: K([[0, -30], [400, -30], [1100, -82]])}}), 1, indice("se_in", PIEL_SESSA)), SE_X, PISO, {e: ESCALA, espejo: true})])),
            de: [430, 820, 1.35], a: [420, 840, 1.45]},
        // el tablero vacío desde arriba: un grano en la primera casilla, dos en la segunda, cuatro, ocho
        {dur: DB, objs: (f) => sombras([...mesaFondo(), tableroArriba("tab", {x: TX, y: TY, L: LT}), ...TOCA.flatMap((t, i) => granosCasilla(i + 1, t + 100)), dedo("dedo", claves)]),
            de: [190, 870, 2.0], a: [250, 870, 2.0]},
        // una luz recorre el resto del tablero hasta la casilla 64
        {dur: DC, objs: (f) => sombras([...mesaFondo(), tableroArriba("tab2", {x: TX, y: TY, L: LT, hasta: 4}), ...luz(f)]),
            claves_cam: {x: [[0, 250, "suave"], [3600, 360]], y: [[0, 870, "suave"], [3600, 640]], zoom: [[0, 2.0, "suave"], [3600, 0.95]]}}], [
        ["Sessa señaló el tablero.", 300, DA - 100],
        ["«Un grano de trigo\nen la primera casilla.", DA + 300, DA + 2900, ARRIBA], ["Dos en la segunda.", DA + 3000, DA + 5100, ARRIBA], ["Cuatro en la tercera.", DA + 5200, DA + DB - 100, ARRIBA],
        ["Y así, el doble en cada casilla,\nhasta la última».", DA + DB + 100, DA + DB + DC - 100]]);
}

// ================================================================ 6. La risa (8 s)
const carcajada = (dur, a = -12, b = -3, per = 340, fase = 0) => muestras(0, dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * PI * (t + fase) / per)), 40);
function escena6() {
    const DA = 4000, DB = 4000, PARA = 2600;
    // dos sirvientes cargan un saco entre los dos, entran por la derecha (más cerca de la cámara) y lo apoyan junto a la mesa
    const X0 = 880, X1 = 360, YC = PISO - 40, eC = ESCALA * 0.9;
    const cargan = (f) => { const ag = K([[0, 0], [PARA, 0], [PARA + 600, 16], [PARA + 900, 16], [f, 4]]);
        const suelta = (v) => K([[0, v], [PARA + 600, v], [PARA + 950, 0]]);
        const s0 = anda(sirviente("sv0", 0, {}, {dur: f, camina: true, hasta: PARA, per: 900, inclina: ag, brazos: {d: suelta(38), i: suelta(30)}}), X0, X1, f, PARA);
        const s1 = anda(sirviente("sv1", 2, {}, {dur: f, camina: true, hasta: PARA, per: 900, inclina: ag, brazos: {d: suelta(-38), i: suelta(-30)}}), X0 + 200, X1 + 200, f, PARA);
        const sc = G("saco", [0, 0], saco("saco"), {escala_x: 1.4, escala_y: 1.4, claves: {x: muestras(0, f, (t) => X0 + 100 + (X1 - X0) * Math.min(1, t / PARA), 100), y: K([[0, YC - 70], [PARA, YC - 70], [PARA + 600, YC]])}});
        return [...pon(s1, 0, YC, {e: eC, espejo: true}), sc, ...pon(s0, 0, YC, {e: eC, espejo: true})]; };
    const corte = (f, ri = true) => [...pon(rie(cortesano("co0", 0, {}, {dur: f, inclina: carcajada(f, -10, -2, 380, 90)})), 30, PISO - 26, {e: ESCALA * 0.9}),
        ...pon(rie(cortesano("co1", 1, {}, {dur: f, inclina: carcajada(f, -9, -1, 420, 200)})), 705, PISO - 26, {e: ESCALA * 0.9, espejo: true})];
    const reyRie = (n, f, a, b) => rie(rey(n, {brazo_d: -20}, {dur: f, inclina: carcajada(f, a, b), brazos: {d: K([[0, -20], [f, -20]]), i: K([[0, -5], [f, -5]])}}));
    return escena("6. La risa", [
        // el rey se ríe a carcajadas, los cortesanos también; Sessa no
        {dur: DA, objs: (f) => sombras(salonMesa(PIEZAS, [...corte(f), ...pon(reyRie("rey", f, -14, -3), REY_X, PISO, {e: ESCALA}),
            ...pon(sessa("se", {inclina: 8, sonrisa: false}), SE_X, PISO, {e: ESCALA, espejo: true})])), de: [360, 720, 0.95], a: [300, 700, 1.1]},
        // traen el saco de trigo y lo apoyan junto al tablero
        {dur: DB, objs: (f) => sombras(salonMesa(PIEZAS, [...corte(f), ...pon(reyRie("rey2", f, -7, -2), REY_X, PISO, {e: ESCALA}),
            ...pon(sessa("se2", {inclina: 8, sonrisa: false}), SE_X, PISO, {e: ESCALA, espejo: true})], {fondo: cargan(f), sin: AMB_DERECHA})), de: [430, 800, 1.08], a: [420, 790, 1.1]}], [
        ["El rey se rio.\n«¿Solo eso?».", 300, DA - 100], ["Y mandó a traer\nun saco de trigo.", DA + 200, DA + DB - 100]]);
}

export {sombras as sombrasAjedrez, anda, cambia, K, sentar, rie, sonrie, mesaFondo, mesaJuego, tableroCerca, granosCasilla, dedo, centro, narra, escena, salonMesa, PIEZAS, MX, REY_X, SE_X, ESTILO};
const escenas = [escena1, escena2, escena3, escena4, escena5, escena6];
const solo = process.argv[2] ? process.argv[2].split(",").map(Number) : [1, 2, 3, 4, 5, 6];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const k of solo) { const e = escenas[k - 1](), f = `escena_${k}.json`; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
