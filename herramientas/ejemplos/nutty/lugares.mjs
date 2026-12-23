// "27 horas" (Nutty Putty, 2009), fase 3: lugares y figuras en papel recortado (se ven con filtro acuarela).
// Cada funcion devuelve objetos en el cuadro 0..720 x 0..1280 (montar/mudar de ../cueva los llevan a su sitio).
// Respeto: John es una figura simple, sin copiar su cara; cabeza abajo solo en silueta; nada de cuerpo crudo.
import {r2, S, C, PI, T0, curva, cinta, tinta, pieza, cel, azarDe, radial, vertical, mezcla, borde, capa} from "../cueva/mundo.mjs";
import {dePie, vaiven, PIELES, cascoDe} from "../cueva/figuras.mjs";
import {varB, cuevaDe} from "./variaciones_montana.mjs";
export {dePie, vaiven};
const G = (nombre, partes, extra = {}) => ({nombre, en: [0, 0], partes, ...extra});
const FONDO = [[1120, 1700], [-400, 1700]];
const lleno = (n, deg, color = "#101828") => pieza(n, [[-400, -400], [1120, -400], [1120, 1700], [-400, 1700]], color, {degradado: deg});
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const brillo = (n, x, y, r, rgb, a = 0.7, extra = {}) => ({nombre: n, en: [x, y], mezcla: "suma", circulo: {r, lados: 24}, color: "#ffffff", borde: T0, degradado: radial([0, 0], r, [[0, `rgba(${rgb},${a})`], [0.45, `rgba(${rgb},${a * 0.35})`], [1, `rgba(${rgb},0)`]]), ...extra});

// ================================================================== colores
export const TRAJES = {john: {tela: "#3f6a8a", casco: "#d9a02e", piel: 0}, josh: {tela: "#8a5a34", casco: "#e8e2d4", piel: 2},
    resc: {tela: "#b8432e", casco: "#e8e2d4"}, amigo: [{tela: "#4f7a4a", casco: "#c94a2e"}, {tela: "#6a5a8a", casco: "#2f6f9c"}]};
const NOCHE = {cielo: [[0, "#05081a"], [0.6, "#16203c"], [1, "#2c3452"]], lejos: ["#1c2438", "#262c40"], suelo: "#4a3c2c", sueloB: "#2e241a", roca: "#5c5246", rocaL: "#7a6e5e", mata: ["#3c4430", "#323a28"]};
const TARDE = {cielo: [[0, "#2a2c5a"], [0.45, "#a8586a"], [0.78, "#ee9a5c"], [1, "#ffd494"]], lejos: ["#5a4466", "#7a5068"], suelo: "#9a7650", sueloB: "#6a4e34", roca: "#a08468", rocaL: "#c8a882", mata: ["#5a6438", "#4a5430"]};

// ================================================================== figuras
// espeleologo de pie: dePie con casco y lampara
export const espeleo = (pre, {tela, casco, piel = 0, vista = "frente", brazos = "abajo", ojos = "abiertos"}, anim = {}) =>
    dePie(pre, {tela, pantalon: mezcla(tela, "#10141c", 0.35), botas: "#2a1e14", casco, vista, brazos, piel, ojos, pelo: piel % 2}, anim);

// cabeza de perfil mirando a la derecha, con casco y lampara (y su haz). Origen: centro de la cabeza
function cabezaPerfil(pre, {piel = 0, casco = "#d9a02e", haz = 1, largo = 320}) {
    const [P, PS] = PIELES[piel], CS = mezcla(casco, "#0c1226", 0.38);
    return [
        ...(haz ? [{nombre: pre + "hz", mezcla: "suma", color: "#fff0c8", borde: T0, poligono: [[30, -20], [30, -12], [largo, 70], [largo, -120]].map(([x, y]) => [x, y]),
            degradado: lineal([30, 0], [largo, 0], [[0, `rgba(255,240,200,${0.5 * haz})`], [0.5, `rgba(255,230,170,${0.16 * haz})`], [1, "rgba(255,220,150,0)"]])}] : []),
        pieza(pre + "cu", curva([[-8, 10], [8, 12], [6, 26], [-10, 24]], 3), PS),
        pieza(pre + "ca", curva([[-18, -4], [-14, -16], [0, -21], [14, -16], [19, -4], [25, 2], [19, 6], [17, 14], [6, 20], [-10, 18], [-18, 8]], 4), P, {degradado: cel([-18, 0], [20, -10], 0.3, PS, P)}),
        {nombre: pre + "oj", en: [10, -3], elipse: [2.2, 2.8], color: "#1b1520", borde: T0},
        pieza(pre + "or", curva([[-6, -2], [-2, -4], [0, 4], [-5, 5]], 3), PS),
        pieza(pre + "cs", curva([[-23, -2, 1], [-21, -20], [-6, -31], [12, -29], [24, -17], [30, -7, 1], [4, -10]], 4), casco, {degradado: cel([-20, -6], [24, -26], 0.4, CS, casco)}),
        pieza(pre + "la", curva([[22, -21, 1], [32, -21, 1], [32, -11, 1], [22, -11, 1]], 2), "#2a2a30"),
        {nombre: pre + "lf", en: [32, -16], circulo: {r: 4.5, lados: 12}, color: "#fff4d0", borde: T0}, brillo(pre + "lb", 32, -16, 24, "255,236,180", 0.75)];
}
// gatea de costado hacia la derecha (pasajes bajos). Origen: cadera sobre el piso. Largo ~250
export function gatea(pre, {tela = "#3f6a8a", casco = "#d9a02e", piel = 0, per = 1500, fin = 4000, haz = 1, quieto = false}) {
    const [P] = PIELES[piel], TS = mezcla(tela, "#0c1226", 0.42), TL = mezcla(tela, "#ffe2b0", 0.2), PA = mezcla(tela, "#10141c", 0.35);
    const mueve = (a, b, d) => quieto ? [[0, 0]] : vaiven(a, b, per, fin, d);
    const pierna = (n, d, c) => ({nombre: pre + n, pivote: [0, -30], claves: {rotacion: mueve(-7, 7, d)}, partes: [
        pieza(pre + n + "p", cinta(curva([[2, -32], [-34, -10], [-82, -12]], 4, false), (u) => 12 - 3 * u), c),
        pieza(pre + n + "b", curva([[-80, -22], [-98, -20], [-104, -6, 1], [-80, -4, 1]], 3), "#2a1e14")]});
    const brazo = (n, d, c) => ({nombre: pre + n, pivote: [86, -46], claves: {rotacion: mueve(-12, 10, d)}, partes: [
        pieza(pre + n + "m", cinta(curva([[86, -46], [106, -16], [146, -8]], 4, false), (u) => 9 - 2 * u), c),
        {nombre: pre + n + "h", en: [148, -8], circulo: {r: 8, lados: 12}, color: P, borde: T0}]});
    return [brazo("bl", per / 2, TS), pierna("pl", per / 2, mezcla(PA, "#05070d", 0.3)),
        {nombre: pre + "cu", pivote: [40, -30], claves: {y: mueve(0, -3, 0)}, partes: [
            pieza(pre + "to", curva([[-14, -26], [-6, -46], [40, -56], [92, -60], [106, -46], [100, -28], [60, -22], [6, -16]], 4), tela, {degradado: cel([0, -16], [0, -60], 0.4, TS, tela, TL, 0.85)}),
            {nombre: pre + "k", en: [120, -62], pivote: [0, 0], claves: {rotacion: mueve(-3, 3, per / 4)}, partes: cabezaPerfil(pre + "k", {piel, casco, haz})}]},
        pierna("pr", 0, PA), brazo("br", 0, TL)];
}
// camioneta de rescate de costado (mira a la derecha). Origen: suelo, centro. luces: destellos rojo/azul
export function camioneta(pre, color = "#d8d2c4", {fin = 4000, luces = true, faro = true} = {}) {
    const CS = mezcla(color, "#0c1226", 0.45), rueda = (n, x) => [{nombre: pre + n, en: [x, -22], circulo: {r: 22, lados: 18}, color: "#141418", borde: T0}, {nombre: pre + n + "c", en: [x, -22], circulo: {r: 9, lados: 12}, color: "#6a6a70", borde: T0}];
    const destello = (n, x, c, rgb, d) => [pieza(pre + n, [[x - 12, -114], [x + 12, -114], [x + 12, -106], [x - 12, -106]], c),
        brillo(pre + n + "g", x, -110, 70, rgb, 0.9, {claves: {opacidad: luces ? vaiven(0, 1, 700, fin, d) : [[0, 0]]}})];
    return [
        ...(faro ? [{nombre: pre + "hz", mezcla: "suma", color: "#fff0c8", borde: T0, poligono: [[134, -56], [134, -40], [420, 10], [420, -110]], degradado: lineal([134, 0], [420, 0], [[0, "rgba(255,240,200,0.55)"], [1, "rgba(255,230,170,0)"]])}] : []),
        pieza(pre + "c", [[-134, -22], [136, -22], [138, -58], [120, -64], [72, -66], [54, -104], [-4, -106], [-10, -66], [-134, -62]], color, {degradado: cel([0, -22], [0, -106], 0.42, CS, color)}),
        pieza(pre + "v", [[48, -98], [62, -70], [14, -70], [10, -98]], "#2a3444"), pieza(pre + "fr", cinta([[-134, -44], [138, -44]], () => 4), CS),
        ...rueda("r1", -86), ...rueda("r2", 86), pieza(pre + "fa", [[128, -56], [138, -56], [138, -46], [128, -46]], "#fff4d0"),
        ...(luces ? [...destello("l1", 8, "#d83a2e", "255,70,50", 0), ...destello("l2", 34, "#2e5ad8", "60,110,255", 350)] : [])];
}
// polea colgada de un anclaje (gira con claves). Origen: centro de la polea
export const polea = (pre, giro = [[0, 0]], r = 30) => [
    pieza(pre + "pl", curva([[-14, -r - 40], [14, -r - 40], [16, -r - 20], [-16, -r - 20]], 2), "#7a7a80"), tinta(pre + "mq", [[0, -r - 22], [0, -r + 2]], 7, "#9a9aa2"),
    pieza(pre + "ch", curva([[-r * 0.5, -r - 4], [r * 0.5, -r - 4], [r * 0.5, r * 0.5], [-r * 0.5, r * 0.5]], 2), "#5a5a64"),
    {nombre: pre + "rd", pivote: [0, 0], claves: {rotacion: giro}, partes: [{nombre: pre + "rc", circulo: {r, lados: 24}, color: "#b8b8c0", borde: T0},
        {nombre: pre + "ri", circulo: {r: r * 0.7, lados: 20}, color: "#8a8a92", borde: T0}, ...[0, 1, 2].map((i) => tinta(pre + "ra" + i, [[0, 0], [r * 0.66 * C(i * 2.09), r * 0.66 * S(i * 2.09)]], 5, "#5a5a64", 2)),
        {nombre: pre + "re", circulo: {r: 6, lados: 12}, color: "#3a3a40", borde: T0}]}];

// ================================================================== afuera: el cerro del desierto con la boca de la cueva
// grupo: fila que entra; rescate: camionetas, rescatistas, focos; sello: concreto y placa (de dia o al atardecer)
export function afuera({fin = 4000, tarde = false, grupo = false, rescate = false, sello = false} = {}) {
    const z = azarDe(27), K = tarde ? TARDE : NOCHE;
    const cerro = (n, y, c, sem, a) => capa(n, [...borde(-400, 1120, (x) => y - a * S((x + sem * 40) / 190) - a * 0.5 * S(x / 83 + sem), 14, 50, sem), ...FONDO], c, {}, [0, -6]);
    const SU = (x) => 700 + 20 * S(x / 210 + 1) - 34 * Math.exp(-((x - 380) ** 2) / 40000);
    const BOCA = [[318, 790], [322, 764], [344, 748], [372, 748], [396, 762], [400, 790]];
    const roca = [[110, 830], [150, 770], [200, 730], [262, 700], [320, 676], [380, 664], [440, 676], [510, 700], [570, 748], [610, 830]];
    const cielo = G("cielo", [lleno("ci", vertical(0, 720, K.cielo)),
        ...(tarde ? [brillo("sol", 520, 640, 150, "255,214,150", 0.8), {nombre: "sold", en: [520, 640], circulo: {r: 40, lados: 30}, color: "#ffe2a8", borde: T0}]
            : Array.from({length: 70}, (_, i) => ({nombre: "es" + i, en: [r2(-20 + z() * 760), r2(20 + z() * 600)], circulo: {r: r2(0.8 + z() * 1.6), lados: 6}, color: "#e4eaf6", borde: T0}))),
        ...cerro("l1", 600, K.lejos[0], 3, 46), ...cerro("l2", 650, K.lejos[1], 8, 30)]);
    const suelo = G("suelo", [...capa("su", [...borde(-400, 1120, SU, 8, 40, 45), ...FONDO], K.suelo, {degradado: vertical(690, 1280, [[0, K.suelo], [1, K.sueloB]])}, [0, -8]),
        pieza("se", cinta(curva([[360, 812], [392, 880], [330, 960], [300, 1060], [380, 1170], [430, 1300]], 6, false), (u) => 14 + 46 * u), mezcla(K.suelo, "#e8d4a8", 0.22)),
        ...Array.from({length: 26}, (_, i) => { const x = r2(-20 + z() * 760), y = r2(730 + z() * 520), w = 8 + z() * 14 * (y / 800); return pieza("pi" + i, curva([[x - w, y], [x - w * 0.4, y - w * 0.6], [x + w * 0.5, y - w * 0.5], [x + w, y]], 3), mezcla(K.rocaL, "#000000", 0.2 * (i % 3))); })]);
    const bloque = (n, cx, cy, w, h, sem, c) => { const r = azarDe(sem); return capa(n, curva([[cx - w, cy + h * 0.5], [cx - w * (0.8 + 0.2 * r()), cy - h * 0.3], [cx - w * 0.4, cy - h * (0.8 + 0.3 * r())], [cx + w * 0.2, cy - h], [cx + w * (0.7 + 0.2 * r()), cy - h * 0.6], [cx + w, cy + h * 0.1], [cx + w * 0.9, cy + h * 0.5]], 3), c, {degradado: cel([cx - w, cy], [cx + w * 0.4, cy - h], 0.45, mezcla(c, "#000000", 0.25), c, mezcla(c, "#fff4dc", 0.18), 0.8)}, [4, -5]); };
    const pena = G("pena", [...capa("pe", curva(roca, 4), K.roca, {degradado: vertical(680, 820, [[0, K.rocaL], [1, K.roca]])}, [0, -8]),
        ...bloque("b1", 236, 742, 70, 52, 3, K.roca), ...bloque("b2", 312, 708, 56, 40, 5, K.rocaL), ...bloque("b3", 470, 720, 74, 48, 7, K.roca), ...bloque("b4", 540, 780, 50, 36, 9, K.rocaL),
        ...bloque("b5", 400, 700, 40, 28, 11, K.rocaL), ...bloque("b6", 190, 800, 48, 30, 13, K.rocaL), ...bloque("b7", 268, 800, 44, 26, 15, K.roca), ...bloque("b8", 470, 806, 52, 28, 17, K.roca),
        ...Array.from({length: 9}, (_, i) => { const x = 200 + i * 42 + z() * 14, y = 716 + z() * 70; return tinta("pg" + i, [[x, y], [x + 8, y + 16], [x + 2, y + 34]], 4, mezcla(K.roca, "#000000", 0.35)); }),
        pieza("bob", curva(BOCA.map(([x, y]) => [359 + (x - 359) * 1.18, 790 + (y - 790) * 1.2]), 4), K.rocaL), pieza("bo", curva(BOCA, 4), "#08060a")]);
    const mata = (n, x, y, e, c) => pieza(n, curva([[x - 22 * e, y], [x - 18 * e, y - 14 * e], [x - 6 * e, y - 22 * e], [x + 8 * e, y - 20 * e], [x + 20 * e, y - 12 * e], [x + 24 * e, y]], 4), c);
    const enebro = (n, x, y, e, c) => pieza(n, curva([[x - 22 * e, y], [x - 26 * e, y - 30 * e], [x - 12 * e, y - 62 * e], [x + 2 * e, y - 76 * e], [x + 16 * e, y - 58 * e], [x + 26 * e, y - 28 * e], [x + 20 * e, y]], 4), c);
    const matas = G("matas", [...[[60, 730, 1.2], [140, 706, 0.8], [620, 714, 0.9], [686, 736, 1.3], [-10, 690, 1]].map(([x, y, e], i) => enebro("en" + i, x, y, e, mezcla(K.mata[1], "#000000", 0.2))),
        ...Array.from({length: 16}, (_, i) => { const x = r2(-20 + z() * 760), y = r2(760 + z() * 420); if (Math.abs(x - 360) < 120 && y < 1000) return null; return mata("ma" + i, x, y, 0.6 + y / 900, K.mata[i % 2]); }).filter(Boolean),
        mata("mc1", 40, 1290, 5.5, mezcla(K.mata[1], "#000000", 0.4)), mata("mc2", 700, 1300, 6, mezcla(K.mata[0], "#000000", 0.45))]);
    const objs = [cielo, suelo, pena, matas];
    if (grupo) {
        const fila = [[300, 1010, 0.46, TRAJES.john], [418, 1060, 0.5, TRAJES.josh], [262, 1120, 0.56, TRAJES.amigo[0]], [452, 1180, 0.62, TRAJES.amigo[1]]];
        objs.splice(3, 0, ...fila.map(([x, y, e, t], i) => ({nombre: "gr" + i, en: [x, y], escala: e, claves: {y: [[0, y, "lineal"], [fin, y - 90 - i * 12]], x: [[0, x, "lineal"], [fin, r2(x + (359 - x) * 0.3)]], escala_x: [[0, e, "lineal"], [fin, r2(e * 0.88)]], escala_y: [[0, e, "lineal"], [fin, r2(e * 0.88)]]},
            partes: espeleo("g" + i, {...t, vista: "espalda", piel: i % 3}, {camina: {per: 900, hasta: fin, des: i * 220}})})));
    }
    if (rescate) {
        objs.splice(2, 0, {nombre: "auto1", en: [150, 760], escala: 0.78, partes: camioneta("a1", "#d8d2c4", {fin})}, {nombre: "auto2", en: [590, 764], escala: [-0.76, 0.76], partes: camioneta("a2", "#b8432e", {fin})},
            {nombre: "auto3", en: [30, 728], escala: 0.5, partes: camioneta("a3", "#d8d2c4", {fin, faro: false})});
        objs.push(G("cuerda", [pieza("cu", cinta(curva([[372, 780], [420, 860], [470, 900], [520, 960]], 5, false), () => 5), "#d8b04a")]),
            ...[[230, 900, 0.5, "frente", "pecho"], [500, 960, 0.56, "espalda", "abajo"], [600, 1050, 0.68, "frente", "abajo"], [150, 1080, 0.72, "espalda", "abajo"]].map(([x, y, e, v, b], i) => ({nombre: "rs" + i, en: [x, y], escala: e,
                partes: espeleo("r" + i, {...TRAJES.resc, vista: v, brazos: b, piel: i % 3, ojos: "triste"}, {fin, des: i * 600})})),
            G("brillo_boca", [brillo("bb", 359, 770, 130, "255,220,150", 0.35)]));
    }
    if (sello) objs.splice(3, 0, G("sello", [
        pieza("co", curva(BOCA.map(([x, y]) => [359 + (x - 359) * 1.12, 790 + (y - 790) * 1.12]), 4), "#9a9890", {degradado: vertical(745, 795, [[0, "#b8b6ae"], [1, "#7a7870"]])}),
        ...[0, 1, 2].map((i) => tinta("cg" + i, [[330 + i * 22, 768 + i * 3], [342 + i * 22, 774], [352 + i * 22, 770]], 2.5, "#6a6860")),
        // la placa: bronce en la roca; las lineas no son un texto inventado
        pieza("pb", [[430, 736], [492, 732], [494, 772], [432, 776]], "#5a3e1e"), pieza("pl", [[434, 739], [489, 736], [491, 769], [436, 772]], "#b0823e", {degradado: cel([434, 740], [490, 770], 0.5, "#c89a52", "#9a6e30")}),
        ...[0, 1, 2, 3].map((i) => pieza("pt" + i, [[442, 746 + i * 6.5], [482 - (i % 2) * 8, 744 + i * 6.5], [482 - (i % 2) * 8, 746.5 + i * 6.5], [442, 748.5 + i * 6.5]], "#6a4a22"))]));
    return objs;
}

// ================================================================== adentro: pasaje bajo, de costado, con alguien que gatea
// la linterna del que gatea es la unica luz (velo oscuro con un hueco que lo sigue)
export function pasaje({fin = 4000, de = 120, a = 420, alto = 150, quien = TRAJES.john, y = 700} = {}) {
    const z = azarDe(41), TE = (x) => y - alto / 2 - 6 * S(x / 60) - 10 * S(x / 170 + 1), PI_ = (x) => y + alto / 2 + 5 * S(x / 70 + 2) + 8 * S(x / 150);
    const fondo = G("fondo", [lleno("fo", vertical(y - alto, y + alto, [[0, "#1e140e"], [1, "#2e2016"]]), "#24170f"),
        ...Array.from({length: 14}, (_, i) => { const x = -40 + i * 60 + z() * 30, yy = y - alto * 0.3 + z() * alto * 0.5; return pieza("ar" + i, curva([[x, yy], [x + 30, yy - 8], [x + 60, yy + 4], [x + 28, yy + 12]], 3), "rgba(120,90,60,0.25)"); })]);
    const techo = G("techo", [...capa("te", [[-400, -400], [1120, -400], ...borde(-400, 1120, TE, 6, 30, 7).reverse()], "#5a4030", {degradado: vertical(y - alto - 260, y - alto / 2, [[0, "#3a2a1e"], [1, "#6e5038"]])}, [0, 8]),
        ...[0, 1, 2].map((i) => pieza("tc" + i, cinta(borde(-400, 1120, (x) => TE(x) - 60 - i * 70, 6, 40, 70 + i), () => 2), "rgba(20,12,8,0.5)"))]);
    const piso = G("piso", [...capa("ps", [...borde(-400, 1120, PI_, 5, 30, 8), ...FONDO], "#4e3826", {degradado: vertical(y + alto / 2, y + alto / 2 + 300, [[0, "#7a5a3c"], [1, "#3a281a"]])}, [0, -8]),
        ...Array.from({length: 18}, (_, i) => { const x = -30 + z() * 780, r = 3 + z() * 6, yy = PI_(x) - r * 0.4; return pieza("pd" + i, curva([[x - r, yy + 2], [x - r * 0.6, yy - r * 0.7], [x + r * 0.5, yy - r * 0.8], [x + r, yy + 2]], 3), i % 3 ? "#7a5a3c" : "#9a7a52"); }),
        ...[0, 1, 2].map((i) => pieza("pc" + i, cinta(borde(-400, 1120, (x) => PI_(x) + 50 + i * 70, 6, 40, 80 + i), () => 2), "rgba(20,12,8,0.45)"))]);
    const sube = (x) => PI_(x) - 2, X = [[0, de, "lineal"], [fin, a]];
    const gente = {nombre: "gatea", en: [de, sube(de)], escala: 1, claves: {x: X, y: [[0, r2(sube(de)), "lineal"], [fin, r2(sube(a))]]}, partes: gatea("g", {...quien, fin, per: 1500})};
    const OS = (o) => `rgba(4,3,2,${o})`, R = 3000;
    const velo = {nombre: "velo", en: [de + 300, y - 20], pivote: [0, 0], rect: [-R, -R, R, R], color: OS(0.95), borde: T0,
        degradado: radial([0, 0], 330, [[0, OS(0)], [0.45, OS(0.1)], [0.75, OS(0.6)], [1, OS(0.95)]]), claves: {x: [[0, de + 300, "lineal"], [fin, a + 300]]}};
    return [fondo, techo, piso, gente, velo];
}

// ================================================================== el pasaje que se cierra (corte): baja y dobla en L; silueta cabeza abajo
// baja: [t0, t1] una linterna que baja por el tubo (alguien que se mete de cabeza)
// oscuro: oscuridad alrededor de la lampara de John (0..1, afuera), para seguir la luz de la linterna de los planos anteriores
export function angosto({fin = 4000, silueta = true, medida = true, luz = 1, baja = null, oscuro = 0} = {}) {
    const z = azarDe(53), RUTA = [[60, 260], [190, 360], [300, 500], [360, 640], [392, 780], [396, 880], [370, 940], [322, 958]];
    const ancho = (u) => 70 * (1 - u) ** 1.3 + 15;
    const roca = G("roca", [lleno("ro", vertical(0, 1280, [[0, "#6a4c34"], [1, "#3e2c1e"]]), "#5a4030"),
        ...Array.from({length: 9}, (_, i) => pieza("rc" + i, cinta(borde(-400, 1120, (x) => 140 + i * 130 + 0.12 * (x - 360) + 10 * S(x / 50 + i), 6, 30, 90 + i), () => 2.2), "rgba(20,12,8,0.4)")),
        ...Array.from({length: 26}, (_, i) => { const x = z() * 720, yy = 60 + z() * 1160, r = 3 + z() * 6; return pieza("pd" + i, curva([[x - r, yy], [x - r * 0.3, yy - r * 0.8], [x + r, yy - r * 0.4], [x + r * 0.6, yy + r * 0.6]], 3), z() > 0.5 ? "#8a6a4a" : "#2e2116"); })]);
    const L = curva(RUTA, 8, false);
    // el hueco nace del piso del pasaje por donde venia gateando (arriba, horizontal): primero los dos bordes, despues los dos huecos
    const PAS = curva([[-400, 206], [-160, 198], [40, 214], [260, 204], [520, 196], [1120, 202]], 6, false), TUB = curva([[40, 214], ...RUTA], 8, false);
    const anchoT = (u) => Math.min(ancho(u), 30 + 400 * u), HUECO = {degradado: vertical(160, 960, [[0, "#2a1c12"], [1, "#0c0806"]])};
    const altoP = (u) => 44 + 5 * S(u * 37) + 3 * S(u * 91 + 1); // alto irregular (regla 25)
    const tubo = G("tubo", [pieza("pb", cinta(PAS, (u) => altoP(u) + 7), "#a8865a"), pieza("tb", cinta(TUB, (u) => anchoT(u) + 7), "#a8865a"),
        pieza("pu", cinta(PAS, altoP), "#120c08", HUECO), pieza("tu", cinta(TUB, anchoT), "#120c08", HUECO)]);
    const objs = [roca, tubo];
    if (baja) { const [t0, t1] = baja, U = Array.from({length: 21}, (_, k) => k / 20), p = (u) => L[Math.round(u * 0.93 * (L.length - 1))];
        // la linterna llega por el pasaje (0..t0) y despues baja por el hueco (t0..t1); alrededor, oscuro como en el pasaje
        const X = [[0, -160, "suave"], ...U.map((u) => [Math.round(t0 + (t1 - t0) * u), r2(p(u * u * (3 - 2 * u))[0]), "lineal"])], Y = [[0, 206, "suave"], ...U.map((u) => [Math.round(t0 + (t1 - t0) * u), r2(p(u * u * (3 - 2 * u))[1]), "lineal"])];
        const OS = (o) => `rgba(4,3,2,${o})`, R = 3000;
        objs.push({nombre: "linterna", en: [-160, 206], mezcla: "suma", partes: [brillo("li", 0, 0, 90, "255,230,170", 0.85), {nombre: "lc", circulo: {r: 5, lados: 12}, color: "#fff4d0", borde: T0}], claves: {x: X, y: Y}},
            {nombre: "velo", en: [-160, 206], pivote: [0, 0], rect: [-R, -R, R, R], color: OS(0.88), borde: T0, degradado: radial([0, 0], 340, [[0, OS(0)], [0.45, OS(0.12)], [0.8, OS(0.65)], [1, OS(0.88)]]), claves: {x: X, y: Y}}); }
    if (silueta) objs.push(...cabezaAbajo(luz, fin));
    if (oscuro) { const OS = (o) => `rgba(4,3,2,${o})`, R = 3000;
        objs.push({nombre: "penumbra", en: [392, 820], rect: [-R, -R, R, R], color: OS(oscuro), borde: T0, degradado: radial([0, 0], 330, [[0, OS(0)], [0.4, OS(oscuro * 0.15)], [1, OS(oscuro)]])}); }
    if (medida) {
        // la boca del pasaje en la curva: 25 x 45 cm (en proporcion), con lineas de cota
        const CX = 560, CY = 780, RX = 50, RY = 90, ar = (n, pts) => pieza(n, cinta(pts, () => 2), "#efe2c8");
        objs.push(G("medida", [ar("gu1", [[424, 884], [CX - RX - 14, CY + 20]]), pieza("el", cinta(Array.from({length: 33}, (_, i) => [CX + RX * C(i * PI / 16), CY + RY * S(i * PI / 16)]), () => 3), "#efe2c8"),
            pieza("eli", Array.from({length: 32}, (_, i) => [CX + (RX - 2) * C(i * PI / 16), CY + (RY - 2) * S(i * PI / 16)]), "rgba(10,6,4,0.7)"),
            ar("cx", [[CX - RX, CY + RY + 18], [CX + RX, CY + RY + 18]]), ar("cx1", [[CX - RX, CY + RY + 10], [CX - RX, CY + RY + 26]]), ar("cx2", [[CX + RX, CY + RY + 10], [CX + RX, CY + RY + 26]]),
            ar("cy", [[CX + RX + 18, CY - RY], [CX + RX + 18, CY + RY]]), ar("cy1", [[CX + RX + 10, CY - RY], [CX + RX + 26, CY - RY]]), ar("cy2", [[CX + RX + 10, CY + RY], [CX + RX + 26, CY + RY]])],
            {claves: {opacidad: [[0, 0, "mantener"], [Math.round(fin * 0.35), 0, "suave"], [Math.round(fin * 0.5), 1]]}}));
    }
    return objs;
}

// John cabeza abajo dentro del tubo de angosto(): sigue la linea del tubo, de la cabeza (s = 0, en la curva) a las botas (s ~ 246, arriba).
// Proporciones de persona (~7,5 cabezas), hombros mas anchos que la cabeza, rodillas y botas en L con la suela arriba; chaqueta y pantalon de tonos distintos.
// Respeto: colores apagados y sin cara (de cabeza solo se ve la nuca y el casco).
function cabezaAbajo(luz = 1, fin = 4000) {
    const SP = curva([[392, 918], [397, 872], [394, 800], [381, 725], [364, 655], [342, 590]], 10, false), D = [0];
    for (let i = 1; i < SP.length; i++) D.push(D[i - 1] + Math.hypot(SP[i][0] - SP[i - 1][0], SP[i][1] - SP[i - 1][1]));
    const at = (s) => { let i = 1; while (i < SP.length - 1 && D[i] < s) i++; const a = SP[i - 1], b = SP[i], l = D[i] - D[i - 1] || 1, u = (s - D[i - 1]) / l;
        const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return {p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], t, n: [-t[1], t[0]]}; };
    const F = (s, a, b) => { const q = at(s); return [r2(q.p[0] + a * q.t[0] + b * q.n[0]), r2(q.p[1] + a * q.t[1] + b * q.n[1])]; };
    const linea = (s0, s1, off = () => 0, k = 14) => Array.from({length: k + 1}, (_, i) => { const u = i / k; return F(s0 + (s1 - s0) * u, 0, off(u)); });
    const tira = (n, s0, s1, w, color, off) => pieza(n, cinta(linea(s0, s1, off), w), color);
    const OSC = "#0c1018", CHA = mezcla(TRAJES.john.tela, OSC, 0.45), CHA_L = mezcla(TRAJES.john.tela, OSC, 0.25), PAN = "#3a3c42";
    const CAS = mezcla(TRAJES.john.casco, OSC, 0.3), BOT = "#2a1e14", SUE = "#6e5a40", PIEL = mezcla(PIELES[0][1], OSC, 0.35);
    // cada parte con su contorno oscuro (se separan entre si y del fondo del tubo)
    const LIN = "#06070a", con = (n, s0, s1, w, color, off) => [tira(n + "o", s0, s1, (u) => w(u) + 1.8, LIN, off), tira(n, s0, s1, w, color, off)];
    // piernas separadas: una casi recta, la otra con la rodilla doblada hacia un lado
    const pA = (u) => -9 + 2 * S(PI * u), pB = (u) => 9 + 9 * S(PI * u), anchoP = (u) => 6 - 1.2 * u;
    // bota en L: la caña sigue la pierna y la punta del pie sale hacia un lado; la suela (clara) queda arriba
    const bota = (n, o) => [pieza(n + "o", curva([F(212, 0, o - 8.5), F(241, 0, o - 8.5), F(243, 0, o + 18), F(232, 0, o + 20), F(223, 0, o + 9), F(212, 0, o + 8.5)], 3), LIN),
        pieza(n, curva([F(213, 0, o - 7), F(239, 0, o - 7), F(241, 0, o + 16), F(233, 0, o + 18), F(224, 0, o + 7.5), F(213, 0, o + 7)], 3), BOT),
        pieza(n + "s", cinta([F(240, 0, o - 7), F(242, 0, o + 17)], () => 2.4), SUE)];
    // torso: cuello angosto, hombros anchos, cintura y cadera
    const anchoT = (u) => u < 0.12 ? 11 + 60 * u : u < 0.6 ? 18.2 - 9 * (u - 0.12) : 13.9 + 4 * (u - 0.6);
    return [G("john_abajo", [
        ...con("jpa", 112, 214, anchoP, mezcla(PAN, OSC, 0.25), pA), ...bota("jba", -9), ...con("jpb", 112, 214, anchoP, PAN, pB), ...bota("jbb", 9),
        ...con("jto", 16, 124, anchoT, CHA_L), tira("jtl", 22, 118, (u) => 5 - 2 * u, mezcla(CHA_L, "#ffe2b0", 0.12), () => -9), tira("jci", 110, 117, () => 15.5, "#1a140e"),
        // los brazos quedaron atrapados debajo del cuerpo: no se dibujan aparte (partian el torso en franjas)
        // cuello corto, nuca (pelo) y casco hacia abajo con la lampara en la punta
        tira("jcu", 10, 18, () => 6, mezcla(PIEL, OSC, 0.3)), {nombre: "jnu", en: F(2, 0, 0), circulo: {r: 14, lados: 18}, color: "#2a2018", borde: T0},
        pieza("jca", curva([F(4, 0, -17, 1), F(-8, 0, -16), F(-17, 0, -8), F(-19, 0, 4), F(-12, 0, 14), F(4, 0, 17, 1)], 4), CAS),
        pieza("jce", cinta([F(4, 0, -18), F(4, 0, 18)], () => 2.5), mezcla(CAS, OSC, 0.4)),
        pieza("jla", curva([F(-17, 0, -5, 1), F(-23, 0, -5, 1), F(-23, 0, 5, 1), F(-17, 0, 5, 1)], 2), "#2a2a30")]),
        {nombre: "luzj", en: F(-24, 0, 0), mezcla: "suma", partes: [brillo("lj", 0, 0, 50, "255,200,120", 0.8 * luz), {nombre: "ljf", circulo: {r: 3.5, lados: 10}, color: "#fff4d0", borde: T0}], claves: {opacidad: vaiven(0.75, 1, 1800, fin)}}];
}

// ================================================================== el cerro por dentro (la montaña B): el mapa de la historia
// bajan: cuantas luces bajan por el camino; john: opacidad de su luz; quietas: las luces ya llegaron y esperan en fila cerca de John
export function corte({fin = 4000, bajan = 8, t0 = 300, vel = 0.12, john = [[0, 1]], quietas = false} = {}) {
    const MB = varB(), cueva = cuevaDe(MB.ENT, MB.borde), CAM = [...cueva.camino, [306, 872], [300, 904]]; delete cueva.camino;
    const largo = [0]; for (let i = 1; i < CAM.length; i++) largo.push(largo[i - 1] + Math.hypot(CAM[i][0] - CAM[i - 1][0], CAM[i][1] - CAM[i - 1][1]));
    const en = (d) => { const v = Math.max(0, Math.min(largo[largo.length - 1] * 0.9, d)); let i = 1; while (i < largo.length - 1 && largo[i] < v) i++; const u = (v - largo[i - 1]) / (largo[i] - largo[i - 1]); return [r2(CAM[i - 1][0] + (CAM[i][0] - CAM[i - 1][0]) * u), r2(CAM[i - 1][1] + (CAM[i][1] - CAM[i - 1][1]) * u)]; };
    const paso = 80, ts = []; for (let t = 0; t <= fin; t += paso) ts.push(t);
    const luces = Array.from({length: bajan}, (_, i) => { const a = quietas ? 0 : t0 + i * 300, d = quietas ? () => largo[largo.length - 1] * 0.9 - 30 - i * 26 : (t) => (t < a ? -1 : (t - a) * vel - i * 2);
        return {nombre: "re" + i, en: CAM[0], mezcla: "suma", circulo: {r: 5, lados: 10}, color: "#f4f8ff", borde: T0,
            claves: {x: ts.map((t) => [t, en(d(t))[0], "lineal"]), y: ts.map((t) => [t, en(d(t))[1], "lineal"]), opacidad: quietas ? [[0, 0.95]] : [[0, 0, "mantener"], [a, 0.95, "mantener"]]}}; });
    return [...MB.fondo, ...MB.tierra, cueva, ...luces,
        {nombre: "luz_john", en: [300, 904], mezcla: "suma", claves: {opacidad: john}, partes: [brillo("ljh", 0, 0, 52, "255,200,110", 1), {nombre: "ljc", circulo: {r: 7, lados: 12}, color: "#fff0cc", borde: T0}]}];
}

// ================================================================== las poleas (de cerca, adentro): la cuerda pasa por dos poleas
// tira: [[t, 0..1]] cuanto se jalo (gira las poleas y baja las manos)
export function poleas({fin = 4000, tira = [[0, 0], [4000, 1]]} = {}) {
    const z = azarDe(67), P1 = [230, 470], P2 = [500, 400], R = 30;
    const pared = G("pared", [lleno("pa", vertical(0, 1280, [[0, "#3a2a1e"], [0.5, "#6a4c34"], [1, "#2e2016"]]), "#5a4030"),
        ...Array.from({length: 7}, (_, i) => pieza("pc" + i, cinta(borde(-400, 1120, (x) => 160 + i * 170 + 26 * S(x / 140 + i), 8, 30, 120 + i), () => 2.4), "rgba(20,12,8,0.45)")),
        ...Array.from({length: 22}, (_, i) => { const x = z() * 720, y = z() * 1280, w = 20 + z() * 50; return pieza("ma" + i, curva([[x, y], [x + w, y - 6], [x + w * 1.2, y + 8], [x + w * 0.2, y + 12]], 3), "rgba(150,112,72,0.22)"); })]);
    // anclajes (placas con perno)
    const ancla = (n, x, y) => [pieza(n, curva([[x - 16, y - 12, 1], [x + 16, y - 12, 1], [x + 16, y + 12, 1], [x - 16, y + 12, 1]], 2), "#8a8a92"), {nombre: n + "p", en: [x, y], circulo: {r: 6, lados: 12}, color: "#4a4a50", borde: T0}];
    const giro = tira.map(([t, v]) => [t, r2(v * 720), "suave"]);
    const cuerda = (n, pts) => [pieza(n + "o", cinta(pts, () => 8), "#3a2a14"), pieza(n, cinta(pts, () => 5.5), "#d8b04a")];
    const arco = (c, a0, a1) => Array.from({length: 9}, (_, i) => { const a = a0 + (a1 - a0) * i / 8; return [r2(c[0] + (R + 3) * C(a)), r2(c[1] + (R + 3) * S(a))]; });
    const tramo = G("cuerda", [
        ...cuerda("c1", [[150, 1320], [P1[0] - R - 3, P1[1]]]), ...cuerda("c2", arco(P1, PI, PI * 1.75)), ...cuerda("c3", [arco(P1, PI, PI * 1.75)[8], arco(P2, PI * 1.25, PI * 1.5)[0]]),
        ...cuerda("c4", arco(P2, PI * 1.25, PI * 2)), ...cuerda("c5", [[P2[0] + R + 3, P2[1]], [640, 1320]])]);
    const ext = (v) => r2(v * 180);
    const manos = {nombre: "manos", en: [0, 0], claves: {y: tira.map(([t, v]) => [t, ext(v), "suave"]), x: tira.map(([t, v]) => [t, r2(ext(v) * 0.116 - 24), "suave"])}, partes: [
        pieza("mg", cinta([[720, 860], [610, 900]], () => 26), "#b8432e"), pieza("mg2", cinta([[740, 960], [628, 1000]], () => 26), "#8a2e20"),
        pieza("gu1", curva([[594, 880], [620, 872], [630, 904], [602, 914]], 3), "#c8a050"), pieza("gu2", curva([[612, 984], [638, 976], [648, 1008], [620, 1018]], 3), "#a8823a")]};
    return [pared, G("anclas", [...ancla("a1", P1[0], P1[1] - R - 52), ...ancla("a2", P2[0], P2[1] - R - 52)]), tramo,
        {nombre: "p1", en: P1, partes: polea("p1", giro, R)}, {nombre: "p2", en: P2, partes: polea("p2", giro, R)}, manos,
        G("luz", [brillo("lz", 380, 600, 520, "255,214,150", 0.28)]),
        {nombre: "vin", en: [360, 640], rect: [-2000, -2000, 2000, 2000], color: "rgba(4,3,2,0.9)", borde: T0, degradado: radial([0, 0], 700, [[0, "rgba(4,3,2,0)"], [0.6, "rgba(4,3,2,0.15)"], [1, "rgba(4,3,2,0.9)"]])}];
}
