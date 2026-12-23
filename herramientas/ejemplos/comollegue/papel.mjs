// "¿Cómo llegué aquí?", variante 2D de papel recortado (pedida 2026-12-22 para comparar con el 3D E1).
// Los personajes son los mismos de mundo.mjs (dibujados a 140 u = 1 m); aca se ponen en 2D con una escala por lugar,
// con sombra de papel y el filtro `papel`. Los lugares se redibujan planos: la reja de frente, el camion de costado.
//   PARQUE  e = 1.2 (168 px = 1 m) · PUENTE e = 0.5 (70 px = 1 m: el camion entero entra en el cuadro) · DESFILE e = 1.0
import {curva, tinta, pieza, rect, circ, elipse, r1, T0, escudo, fijo, pista, ESTANDARTE} from "./mundo.mjs";
import {oscura} from "../tornillo/base.mjs";
export const ESTILO_PAPEL = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
const G = (nombre, en, partes, extra = {}) => ({nombre, en: [r1(en[0]), r1(en[1])], partes, ...extra});
const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);
const lin = (y0, y1, colores) => ({tipo: "lineal", de: [0, y0], a: [0, y1], colores});

// una figura de mundo.mjs (pies en su en) puesta en 2D: x, y del piso, escala e
export const pon2 = (o, x, y, e) => { const {z, ...resto} = o; return {...resto, en: [r1(x + (o.en ? o.en[0] * e : 0)), r1(y + (o.en ? o.en[1] * e : 0))], escala: r1((o.escala || 1) * e * 1000) / 1000}; };
// sombra de papel: la misma figura oscura, corrida, debajo. Los fondos grandes no llevan.
export const FONDOS_PAPEL = /^(cielo|pasto|vereda|loma\d*|asfalto|calle|cordon|muro|fondo.*|ciudad\d*|nube\d*|vereda_\w+)$/;
export const sombras = (objs, dx = 7, dy = 8) => objs.flatMap((o) => (FONDOS_PAPEL.test(o.nombre) || o.mezcla === "suma"
    ? [o] : [{...oscura(o), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o]));
const nube = (n, x, y, e = 1) => G(n, [x, y], [circ(n + "_a", -40, 0, 34, "#f6f4ee"), circ(n + "_b", 0, -16, 42, "#f6f4ee"), circ(n + "_c", 44, 0, 32, "#f6f4ee"), rect(n + "_d", -70, 0, 74, 26, "#f6f4ee")], {escala: e});
const arbol = (n, x, y, e = 1, c = ["#5a8a3e", "#4a7a34"]) => G(n, [x, y], [
    P(n + "_t", [[-9, 0], [9, 0], [6, -130], [-6, -130]], "#6a4a32"),
    circ(n + "_c1", -34, -160, 56, c[1]), circ(n + "_c2", 32, -170, 54, c[1]), circ(n + "_c3", 0, -210, 62, c[0])], {escala: e});
const casita = (n, x, y, color, e = 1) => G(n, [x, y], [
    rect(n + "_m", -110, -160, 110, 0, color), P(n + "_t", [[-124, -160], [124, -160], [0, -240]], "#8a4a3a"),
    rect(n + "_v1", -80, -120, -40, -70, "#3a4a5a"), rect(n + "_v2", 40, -120, 80, -70, "#3a4a5a"), rect(n + "_p", -18, -80, 18, 0, "#5a3a26")], {escala: e});

// ================================================================ PARQUE (e = 1.2): la reja de frente, en y = RB
export const E_PARQUE = 1.2, RB = 990, NX = 360;
export function parqueFondo() {
    return [
        rect("cielo", -400, -400, 1120, 800, "#bcd4e4", {degradado: lin(-400, 800, [[0, "#9ec2dc"], [1, "#d8e6ee"]])}),
        nube("nube1", 140, 180, 1), nube("nube2", 560, 120, 0.8),
        ...[[60, "#c8a88a"], [300, "#b8c0c8"], [540, "#d4c4a0"], [780, "#c8b0a8"]].map(([x, c], i) => casita("casa" + i, x, 760, c, 0.7)),
        P("loma", [[-400, 790], [-400, 700], [200, 690], [700, 710], [1120, 700], [1120, 790]], "#7aa456"),
        rect("pasto", -400, 760, 1120, RB + 4, "#6e9a4e", {degradado: lin(760, RB, [[0, "#80aa5a"], [1, "#5e8a42"]])}),
        arbol("arbol1", 90, 830, 0.9), arbol("arbol2", 640, 850, 1.0),
        G("banco", [560, 940], [rect("bn_a", -90, -40, 90, -32, "#8a5a3a"), rect("bn_r", -90, -80, 90, -60, "#8a5a3a"), rect("bn_p1", -80, -40, -74, 0, "#2c3238"), rect("bn_p2", 74, -40, 80, 0, "#2c3238")]),
        rect("vereda", -400, RB, 1120, 1700, "#b2ada2", {degradado: lin(RB, 1700, [[0, "#c2bdb0"], [1, "#9a958a"]])}),
        rect("cordon", -400, RB - 2, 1120, RB + 8, "#8a8a82")];
}
// la reja: barrotes cada 14 cm (24 px), de 1,5 m (252 px); el niño entre los dos del centro (NX ± 12)
export function reja2d(n = "reja") {
    const e = E_PARQUE, alto = 210 * e, top = RB - alto, partes = [];
    for (let x = NX - 12 - 24 * 18; x <= NX + 12 + 24 * 18; x += 24) {
        partes.push(rect(`${n}_b${partes.length}`, x - 1.7, top, x + 1.7, RB, "#2c3238"));
        partes.push(circ(`${n}_k${partes.length}`, x, top - 3, 3.4, "#3e4852"));
    }
    return {nombre: n, en: [0, 0], partes: [rect(n + "_s", -400, top + 12, 1120, top + 18, "#2c3238"), rect(n + "_i", -400, RB - 20, 1120, RB - 14, "#2c3238"),
        ...[NX - 12 - 24 * 9, NX + 12 + 24 * 9].map((x, i) => rect(`${n}_po${i}`, x - 5, top - 6, x + 5, RB, "#22282e")), ...partes]};
}

// ================================================================ PUENTE (e = 0.5): de costado; el camion avanza hacia la derecha
export const E_PUENTE = 0.5, PB = 1000;
export const PU = {x0: 330, x1: 650, galibo: 504 * E_PUENTE, grueso: 150 * E_PUENTE};
export function puenteFondo() {
    const yb = PB - PU.galibo, yt = yb - PU.grueso;
    return [
        rect("cielo", -2400, -800, 2400, 900, "#b8ccd8", {degradado: lin(-800, 900, [[0, "#9cb8cc"], [1, "#dce6ea"]])}),
        nube("nube1", -900, 300, 1.2), nube("nube2", 200, 200, 1), nube("nube3", 1200, 260, 1.1),
        // la ciudad recortada al fondo y el terraplen
        ...Array.from({length: 14}, (_, i) => rect("ciudad" + i, -2000 + i * 300, 980 - (180 + (i * 73) % 220), -2000 + i * 300 + 240, 980, ["#a8b4bc", "#b8b0a4", "#9aa8b4", "#c0b4a4"][i % 4])),
        rect("muro", -2400, 900, 2400, PB - 40, "#8a8a80"),
        // las columnas del puente (detras del camion), el tablero con vigas, la baranda y el cartel de altura
        rect("col_i", PU.x0 + 4, yb, PU.x0 + 30, PB, "#8a867c"), rect("col_d", PU.x1 - 30, yb, PU.x1 - 4, PB, "#8a867c"),
        G("tablero", [0, 0], [rect("tb_f", PU.x0 - 20, yt, PU.x1 + 20, yb, "#a8a49a"), rect("tb_s", PU.x0 - 20, yb - 8, PU.x1 + 20, yb, "#8a867c"),
            rect("tb_b", PU.x0 - 20, yt - 34, PU.x1 + 20, yt - 28, "#7a766c"), ...Array.from({length: 9}, (_, i) => rect(`tb_p${i}`, PU.x0 - 16 + i * 41, yt - 34, PU.x0 - 12 + i * 41, yt, "#7a766c")),
            rect("tb_c", PU.x0 + 10, yt + 14, PU.x0 + 70, yt + 46, "#f2c230", {borde: "#1a1a1a"}),
            ...[0, 1, 2].map((k) => ({nombre: "tb_cr" + k, poligono: [[PU.x0 + 16 + k * 18, yt + 42], [PU.x0 + 24 + k * 18, yt + 42], [PU.x0 + 32 + k * 18, yt + 18], [PU.x0 + 24 + k * 18, yt + 18]], color: "#1a1a1a", borde: T0}))]),
        rect("asfalto", -2400, PB, 2400, 1700, "#4a4c50", {degradado: lin(PB, 1700, [[0, "#55575c"], [1, "#3a3c40"]])}),
        ...Array.from({length: 20}, (_, i) => rect("raya" + i, -2400 + i * 240, PB + 70, -2400 + i * 240 + 120, PB + 76, "#e8e4d0")),
        rect("vereda_c", -2400, PB + 150, 2400, 1700, "#9a968c")];
}
// el camion de costado (dibujado en u: 140 = 1 m; se pone con e = 0.5). x = frente de la caja; baja(T) 0..1: llantas desinfladas
export function camion2d(n, x, {baja = fijo(0)} = {}) {
    const L = 840, piso = 154, alto = 511, cab = 230, e = E_PUENTE;
    const rueda = (k, dx) => G(`${n}_r${k}`, [dx, -70], [{nombre: `${n}_r${k}_ll`, en: [0, 70], pivote: [0, 0], claves: {escala_y: pista((T) => 1 - 0.14 * baja(T), 100), escala_x: pista((T) => 1 + 0.06 * baja(T), 100)}, partes: [
        circ(`${n}_r${k}_n`, 0, -70, 70, "#1c1c1e"), circ(`${n}_r${k}_l`, 0, -70, 40, "#9a9ea4"), circ(`${n}_r${k}_c`, 0, -70, 12, "#5a5e64")]}]);
    return {nombre: n, en: [x, PB], escala: e, partes: [
        {nombre: n + "_cu", claves: {y: pista((T) => 11 * baja(T))}, partes: [
            rect(n + "_ch", -L + 20, -112, cab + 10, -64, "#26282c"),
            rect(n + "_ca", -L, -alto, 0, -piso, "#ecebe6", {borde: "#9a988e"}),
            rect(n + "_fr", -L + 20, -300, -20, -270, "#2a5aa8"),
            ...[1, 2, 3, 4, 5].map((k) => rect(`${n}_ne${k}`, -L + k * 140 - 2, -alto + 8, -L + k * 140 + 2, -piso - 8, "#d8d6ce")),
            P(n + "_cb", curva([[6, -96], [6, -336], [cab - 50, -336, 1], [cab, -240], [cab + 14, -170], [cab + 14, -96, 1]], 3), "#c8352c"),
            P(n + "_vi", [[30, -320], [cab - 60, -320], [cab - 16, -236], [30, -236]], "#5a7a96"),
            rect(n + "_pu", 30, -226, 150, -110, "rgba(0,0,0,0)", {borde: "#7a1e18"}), rect(n + "_pm", 122, -196, 142, -190, "#2a2c30"),
            rect(n + "_fa", cab, -160, cab + 16, -132, "#f4ecc0"), rect(n + "_pa", cab, -100, cab + 22, -70, "#3a3c40")]},
        rueda(0, -L + 110), rueda(1, -L + 260), rueda(2, cab - 70)]};
}
// la grua de costado (amarilla, con la pluma levantada)
export const grua2d = (n, x) => G(n, [x, PB], [
    rect(n + "_b", -320, -160, 320, -60, "#e0a820"), P(n + "_cb", [[170, -60], [170, -260], [270, -260], [320, -180], [320, -60]], "#e0a820"),
    P(n + "_vi", [[190, -240], [262, -240], [300, -184], [190, -184]], "#5a7a96"),
    rect(n + "_to", -170, -230, -80, -160, "#3a3c40"),
    {nombre: n + "_pl", en: [-125, -215], rotacion: -32, partes: [rect(n + "_plc", 0, -16, 480, 16, "#e8b428", {borde: "#a87a10"})]},
    ...[-230, -70, 230].map((dx, k) => G(`${n}_r${k}`, [dx, -60], [circ(`${n}_r${k}_n`, 0, 0, 60, "#1c1c1e"), circ(`${n}_r${k}_l`, 0, 0, 30, "#8a8e94")]))], {escala: E_PUENTE});

// ================================================================ DESFILE (e = 1.0): la calle de frente
export const E_DESFILE = 1.0, DB = 1090, VB = 930;   // DB: piso de los que desfilan; VB: piso del publico (detras de las vallas)
export function desfileFondo() {
    const fach = (n, x, w, color, k) => G(n, [x, 900], [
        rect(n + "_m", -w / 2, -640, w / 2, 0, color),
        ...[0, 1, 2].flatMap((f) => [-1, 0, 1].map((c) => rect(`${n}_v${f}${c}`, c * w / 3.4 - 24, -580 + f * 170, c * w / 3.4 + 24, -490 + f * 170, "#3a4652", {borde: "#f0ead8"}))),
        rect(n + "_bal", -w / 2 + 24, -434, w / 2 - 24, -426, "#3a3a3a"), rect(n + "_co", -w / 2 - 6, -656, w / 2 + 6, -640, "#f0ead8"),
        P(n + "_pu", curva([[-30, 0], [-30, -110], [0, -128], [30, -110], [30, 0]], 3), "#5a3a26")]);
    const guir = (n, y, caida) => { const cols = ["#c8352c", "#f2c230", "#2a5aa8", "#f4f0e4"], N = 26;
        return G(n, [0, 0], [tinta(n + "_c", Array.from({length: 9}, (_, i) => [-300 + 1320 * i / 8, y + caida * 4 * (i / 8) * (1 - i / 8)]), 2, "#4a3a2a"),
            ...Array.from({length: N}, (_, i) => { const u = (i + 0.5) / N, x = -300 + 1320 * u, h = y + caida * 4 * u * (1 - u); return P(`${n}_b${i}`, [[x - 16, h], [x + 16, h], [x, h + 34]], cols[i % 4]); })]); };
    const valla = (n, x) => G(n, [x, VB + 10], [rect(n + "_a", -110, -120, 110, -114, "#9aa0a6"), rect(n + "_b", -110, -40, 110, -34, "#9aa0a6"),
        ...Array.from({length: 12}, (_, i) => rect(`${n}_v${i}`, -110 + i * 20 - 1.5, -120, -110 + i * 20 + 1.5, -34, "#9aa0a6")),
        rect(n + "_p1", -104, -34, -98, 0, "#7a8086"), rect(n + "_p2", 98, -34, 104, 0, "#7a8086")]);
    return {
        fondo: [
            rect("cielo", -400, -400, 1120, 400, "#c4d8e8"),
            ...[[-140, "#d8c4a4"], [150, "#c4ccd0"], [440, "#e0b89a"], [730, "#cfc8b0"], [1020, "#b8c4b0"]].map(([x, c], i) => fach("fach" + i, x, 300, c, i)),
            guir("guir1", 300, 60), guir("guir2", 380, 50),
            rect("vereda_l", -400, 900, 1120, VB + 30, "#b8b2a6")],
        vallas: [-260, -40, 180, 400, 620, 840].map((x, i) => valla("valla" + i, x)),
        calle: [rect("cordon", -400, VB + 30, 1120, VB + 42, "#9a968c"), rect("calle", -400, VB + 42, 1120, 1700, "#5a5c60", {degradado: lin(VB + 42, 1700, [[0, "#66686c"], [1, "#4a4c50"]])})]};
}
// el estandarte plano (2D): al derecho, al reves (la tela de atras con el escudo espejado y apagado, el asta delante) o enrollado
export function estandarte2d(n, x, y, {estado = "derecho"} = {}) {
    const EST = ESTANDARTE, top = -EST.alto + 6, reves = estado === "reves", fondo = reves ? "#7a3a3a" : "#a8282a";
    const tela = estado === "enrollado" ? [
        {nombre: n + "_ro", rect: [-EST.ancho / 2 - 2, top - 9, EST.ancho / 2 + 2, top + 9], color: "#a8282a", borde: "#5a1414",
            degradado: {tipo: "lineal", de: [0, top - 9], a: [0, top + 9], colores: [[0, "#6a1414"], [0.45, "#c84a40"], [1, "#5a1010"]]}}]
        : [G(n + "_tela", [0, top], [
            rect(n + "_tf", -EST.ancho / 2, 0, EST.ancho / 2, EST.tela - 14, fondo),
            {nombre: n + "_tp", poligono: [[-EST.ancho / 2, EST.tela - 14], [EST.ancho / 2, EST.tela - 14], [0, EST.tela]], color: fondo, borde: T0},
            ...Array.from({length: 14}, (_, i) => rect(`${n}_fl${i}`, -EST.ancho / 2 + i * 8 + 1, EST.tela - 16, -EST.ancho / 2 + i * 8 + 5, EST.tela - 2 - Math.abs(6.5 - i) * 1.8, reves ? "#a89868" : "#e8b830")),
            G(n + "_e", [0, 62], escudo(n + "_e", reves))])];
    const asta = [rect(n + "_as", -2.6, -EST.alto, 2.6, 0, "#6a4a2a"), circ(n + "_pu", 0, -EST.alto - 6, 7, "#e8b830"),
        rect(n + "_tr", -EST.ancho / 2 - 8, top - 3, EST.ancho / 2 + 8, top + 3, "#5a3a1e"), circ(n + "_tri", -EST.ancho / 2 - 9, top, 4, "#e8b830"), circ(n + "_trd", EST.ancho / 2 + 9, top, 4, "#e8b830")];
    // al derecho la tela va delante del asta; al reves, el asta queda delante (se ve "cruzado")
    return G(n, [x, y], reves ? [...tela, ...asta] : [...asta, ...tela]);
}
