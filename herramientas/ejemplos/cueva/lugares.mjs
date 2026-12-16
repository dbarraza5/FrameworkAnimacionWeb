// "Trece": los lugares. Cada funcion devuelve objetos con coordenadas del cuadro (0..720 x 0..1280); mudar() los lleva a su sitio.
import {r2, S, C, PI, T0, pts2, curva, cinta, tinta, pieza, cel, azarDe, radial, vertical, mezcla, borde, capa, estalactita} from "./mundo.mjs";
import {dePie, bici, bomba, foco, vaiven, cabeza, carta, PIELES} from "./figuras.mjs";
export const LUGAR = 6000;
// corre objetos de primer nivel a su lugar y les pone prefijo (los nombres son unicos en la escena)
export function mudar(objs, k, pre = `L${k}_`) {
    const pon = (p) => ({...p, nombre: pre + p.nombre, ...(p.partes ? {partes: p.partes.map(pon)} : {})});
    return objs.map((o) => {
        const n = pon(o), dx = k * LUGAR, [x, y] = o.en || [0, 0];
        n.en = [x + dx, y];
        if (o.claves && o.claves.x) n.claves = {...o.claves, x: o.claves.x.map(([t, v, i]) => [t, r2(v + dx), i || "lineal"])};
        return n;
    });
}
const G = (nombre, partes, extra = {}) => ({nombre, en: [0, 0], partes, ...extra});
const lleno = (n, deg, color = "#101828") => pieza(n, [[-400, -400], [1120, -400], [1120, 1700], [-400, 1700]], color, {degradado: deg});
const FONDO = [[1120, 1700], [-400, 1700]];
// follaje: monton de hojas de papel que salen de un punto (abre hacia arriba; inv: hacia abajo)
function mata(n, x, y, r, color, sem, hojas = 9, inv = 1) {
    const z = azarDe(sem * 37 + 5);
    return Array.from({length: hojas}, (_, i) => {
        const a = PI + PI * (i + 0.5) / hojas + (z() - 0.5) * 0.3, l = r * (0.75 + 0.5 * z()), w = l * 0.17, c = C(a), s = S(a);
        const q = (u, v) => [x + c * u - s * v, y + inv * (s * u + c * v + 0.25 * u * u / r)], p = q(l, 0);
        return pieza(`${n}${i}`, curva([q(0, -3), q(l * 0.4, -w), [p[0], p[1], 1], q(l * 0.4, w), q(0, 3)], 4), i % 3 === 0 ? mezcla(color, "#f2e6a0", 0.16) : mezcla(color, "#0c2230", 0.14 * (i % 3)));
    });
}
// enredaderas que cuelgan: [x, y, largo]
export const enredaderas = (n, l, color = "#3f7a4c") => l.flatMap(([x, y, h], i) => { const L = [[x, y - 14], [x + 7, y + h * 0.35], [x - 6, y + h * 0.7], [x + 3, y + h]]; return [tinta(n + i, L, 4, mezcla(color, "#0c2230", 0.35)), ...Array.from({length: Math.max(3, Math.round(h / 17))}, (_, j) => { const u = (j + 0.6) / Math.max(3, Math.round(h / 17)), d = j % 2 ? 1 : -1, px = x + 5 * S(u * 6), py = y + h * u; return pieza(`${n}${i}h${j}`, curva([[px, py, 1], [px + 8 * d, py - 5], [px + 17 * d, py + 5, 1], [px + 7 * d, py + 6]], 3), j % 3 ? color : mezcla(color, "#f2e6a0", 0.2)); })]; });
// piedras sueltas: [x, y del piso, radio]
export const piedras = (n, l, c, cs) => l.flatMap(([x, y, r], i) => [pieza(`${n}${i}s`, curva([[x - r, y + 6, 1], [x - r * 0.9, y - r * 0.5], [x - r * 0.2, y - r * 0.95], [x + r * 0.6, y - r * 0.7], [x + r, y - r * 0.1], [x + r * 0.95, y + 6, 1]], 4), cs), pieza(`${n}${i}`, curva([[x - r * 0.86, y - r * 0.2], [x - r * 0.7, y - r * 0.6], [x - r * 0.15, y - r * 0.9], [x + r * 0.5, y - r * 0.68], [x + r * 0.3, y - r * 0.36], [x - r * 0.4, y - r * 0.22]], 4), c)]);
export function lluvia(n, {opacidad = 0.5, per = 520, color = "#b9d6e8", sem = 5, cuantas = 46, claves} = {}) {
    const z = azarDe(sem * 101), H = 900, l = Array.from({length: cuantas}, () => [z() * 1100 - 190, z() * H, 34 + 40 * z()]);
    const cae = G(n + "_m", [0, 1, 2].flatMap((b) => l.map(([x, y, h], i) => pieza(`${n}_${b}_${i}`, [[x, y + b * H - H], [x + 1.8, y + b * H - H], [x - h * 0.16 + 1.6, y + h + b * H - H], [x - h * 0.16, y + h + b * H - H]], color))),
        {claves: {y: [[0, 0, "lineal"], [per, H, "lineal"]]}, bucle: "repetir"});
    return G(n, [cae], claves ? {claves} : {opacidad});
}

// ================================================================== 1. ENTRADA de la cueva
// noche, llueve, arroyo: claves de opacidad [[t, v, interp]...]
export function entrada({noche = [[0, 0]], llueve = [[0, 0]], arroyo = [[0, 0]], bicis = true} = {}) {
    const z = azarDe(19), piedra = "#a39a86", P2 = "#857c6c", colores = ["#c2412e", "#2f5597", "#d9a02e", "#3f7a5c", "#8a4f9c", "#c9b48c"];
    const cerro = (n, y, c, sem, a) => capa(n, [...borde(-400, 1120, (x) => y - a * S((x + sem * 40) / 190) - a * 0.5 * S(x / 83 + sem), 16, 60, sem), ...FONDO], c, {}, [0, -9]);
    const boca = curva([[78, 832, 1], [70, 752], [104, 676], [176, 622], [238, 604], [300, 536], [392, 492], [486, 500], [548, 556], [606, 600], [652, 690], [662, 770], [650, 832, 1]], 5);
    const pena = G("pena", [...capa("pe", [...curva([[-400, 520], [-120, 420], [40, 330], [150, 240], [300, 200], [430, 222], [570, 290], [680, 380], [860, 430], [1120, 540]], 5, false), ...FONDO], piedra, {degradado: vertical(200, 900, [[0, "#c9bfa2"], [0.5, piedra], [1, P2]])}, [0, -12]),
        ...Array.from({length: 26}, (_, i) => { const x = -20 + z() * 760, y = 330 + z() * 480, h = 30 + 70 * z(); return tinta("pg" + i, [[x, y], [x + 6 * z(), y + h * 0.5], [x - 5, y + h]], 6, i % 3 ? "#756c5e" : "#d8ceb0"); }),
        pieza("bo_l", boca.map(([x, y]) => [363 + (x - 363) * 1.06, 830 + (y - 830) * 1.06]), "#5c5446"), pieza("bo", boca, "#0a0c14", {degradado: radial([363, 800], 420, [[0, "#020308"], [0.55, "#0a0c14"], [1, "#2c2a2c"]])}),
        ...enredaderas("en", [[150, 628, 70], [186, 612, 120], [214, 606, 54], [516, 520, 66], [548, 552, 138], [580, 576, 84]]), ...mata("mt1", 170, 622, 62, "#4c8852", 21, 8), ...mata("mt2", 560, 566, 70, "#3f7a4c", 22, 8), ...mata("mt3", 400, 494, 40, "#56905a", 23, 7),
        ...piedras("pb", [[84, 838, 64], [138, 850, 38], [640, 842, 58], [590, 852, 34]], piedra, P2)]);
    const suelo = G("suelo", [...capa("su", [...borde(-400, 1120, (x) => 826 + 12 * S(x / 90), 12, 60, 45), ...FONDO], "#6c8a4c", {degradado: vertical(820, 1280, [[0, "#86a05a"], [1, "#3f6140"]])}, [0, -8]),
        pieza("ca", curva([[258, 826, 1], [468, 826, 1], [486, 900], [540, 1010], [520, 1130], [640, 1330], [700, 1700, 1], [-40, 1700, 1], [60, 1330], [210, 1130], [196, 1010], [250, 900]], 5), "#c9a46c", {degradado: vertical(826, 1280, [[0, "#8a6a48"], [0.25, "#c09a64"], [1, "#d9b87c"]])}),
        ...Array.from({length: 18}, (_, i) => { const y = 860 + i * 25, w = 60 + i * 9, x = 365 + (z() - 0.5) * w * 1.6; return tinta("cg" + i, [[x, y], [x + 16, y + 4], [x + 34, y]], 5, "#9c7a4e"); })]);
    const agua = G("arroyo", [pieza("ar", curva([[330, 822, 1], [404, 822, 1], [420, 910], [450, 1010], [420, 1130], [470, 1330], [520, 1700, 1], [180, 1700, 1], [230, 1330], [310, 1130], [290, 1010], [326, 910]], 5), "#4f7f92", {degradado: vertical(826, 1280, [[0, "#27485a"], [1, "#6fa3b2"]])}),
        G("arm", Array.from({length: 18}, (_, i) => { const y = 870 + i * 44, d = 20 * S(i * 2.3); return tinta("aw" + i, [[340 + d, y], [366 + d, y - 7], [396 + d, y]], 4, "#b9dbe4"); }), {claves: {y: [[0, 0, "lineal"], [700, -44, "lineal"]]}, bucle: "repetir"})], {claves: {opacidad: arroyo}});
    const cerca = !bicis ? [] : [G("cerca", [...[26, 110, 194].map((x, i) => pieza("cp" + i, [[x - 6, 868], [x + 6, 868], [x + 6, 986], [x - 6, 986]], "#5c4230")), pieza("cb1", cinta([[-60, 890], [210, 886]], () => 5), "#7a5a40"), pieza("cb2", cinta([[-60, 932], [210, 930]], () => 5), "#7a5a40")]),
        ...[[14, 958, 0.74], [92, 956, 0.74], [168, 960, 0.74], [560, 962, 0.74], [640, 958, 0.74], [-6, 1034, 0.9], [88, 1038, 0.9], [176, 1032, 0.9], [574, 1040, 0.9], [668, 1036, 0.9], [-4, 1124, 1.08], [104, 1128, 1.08], [664, 1132, 1.08]].map(([x, y, e], i) => ({nombre: "bici" + i, en: [x, y], escala: [i % 3 ? e : -e, e], rotacion: r2(-6 + 5 * z()), partes: bici(`b${i}`, colores[i % 6])}))];
    return [G("cielo", [lleno("ci", vertical(0, 620, [[0, "#5f9bb0"], [0.6, "#d9cfa0"], [1, "#f0d9a0"]])), ...cerro("c1", 300, "#7fa39a", 3, 70), ...cerro("c2", 350, "#5a8a78", 8, 50)]), pena, suelo, agua, ...cerca,
        G("matas", [...mata("m1", 700, 872, 80, "#3f7a4c", 1), ...mata("m2", 780, 930, 110, "#2f6444", 2), ...mata("m3", 606, 850, 60, "#56905a", 3), ...mata("m4", 92, 850, 80, "#4c8852", 4), ...mata("m5", 690, 1240, 190, "#1f4c3a", 5, 11), ...mata("m6", 10, 1290, 190, "#1f4c3a", 6, 11)]),
        G("hojas_cerca", [...mata("h1", -10, 10, 230, "#17382f", 7, 8, -1), ...mata("h2", 730, -10, 250, "#17382f", 8, 8, -1)]),
        G("noche", [lleno("no", vertical(0, 1280, [[0, "rgba(6,14,34,0.93)"], [0.5, "rgba(8,18,40,0.84)"], [1, "rgba(6,12,28,0.9)"]]))], {claves: {opacidad: noche}}), lluvia("llu", {claves: {opacidad: llueve}})];
}
// fila de trece que entra (de espaldas): mas chicos cuanto mas lejos
export function fila13(t0, t1) {
    const telas = ["#c2412e", "#2f5597", "#c9b48c", "#3f7a5c"], z = azarDe(7), f = [];
    for (let i = 0; i < 13; i++) {
        // [costado, corrimiento de y, paso en ms, gira la cabeza]: grupo suelto, no una fila
        const [LX, DY, PER, MIRA] = [[-22, 0, 640, 0], [40, 8, 560, 9], [2, 14, 720, 0], [-58, -6, 590, -8], [62, 0, 680, 0], [16, 16, 530, 12], [-30, 4, 780, 0], [84, -8, 610, -10], [-78, 8, 700, 8], [34, 6, 570, 0], [-12, 14, 660, -9], [92, 2, 740, 0], [-60, 18, 600, 10]][i];
        const y0 = 1000 + 262 * (i / 12) ** 1.1 + DY, ent = i === 6 ? 1.14 : [0.97, 1.03, 0.9, 1, 0.94][i % 5], lado = LX, K = {x: [], y: [], escala_x: [], escala_y: []};
        for (let u = 0; u <= 1.001; u += 0.125) {
            const t = Math.round(t0 + (t1 - t0) * u), y = y0 + (806 - y0) * u * 0.92, q = (y - 800) / 460, e = r2((0.26 + q * 0.6) * ent);
            K.x.push([t, r2(364 + lado * (0.5 + 0.9 * q) + 9 * S(u * 9 + i * 2.1)), "lineal"]); K.y.push([t, r2(y), "lineal"]); K.escala_x.push([t, e, "lineal"]); K.escala_y.push([t, e, "lineal"]);
        }
        K.opacidad = [[0, 1, "mantener"], [Math.round(t1 - 600), 1, "lineal"], [t1, i < 6 ? 0 : 1]];
        f.push({nombre: "fi" + i, en: [K.x[0][1], y0], pivote: [0, 0], claves: K, partes: [...dePie(`f${i}`, {tela: telas[[0, 1, 2, 0, 1, 3, 3, 0, 2, 1, 1, 0, 2][i]], pantalon: "#1c2740", vista: "espalda", piel: i % 3, botas: "#2a2430"}, {camina: {per: PER, hasta: t1, des: Math.round(z() * PER), brazos: r2(0.6 + 1.1 * z())}, ...(MIRA ? {mira: vaiven(0, MIRA, 2300 + 900 * z(), Math.max(t1, 1))} : {})}),
            {nombre: `f${i}lz`, en: [44, -104], circulo: {r: 26, lados: 18}, color: "#ffdf9a", borde: T0, mezcla: "suma", degradado: radial([0, 0], 26, [[0, "rgba(255,236,180,0.95)"], [0.3, "rgba(255,220,140,0.4)"], [1, "rgba(255,200,110,0)"]])}]});
    }
    return f;
}
// de noche, con bombas, mangueras, focos y gente
export function rescate(fin, {noche = [[0, 0.8]]} = {}) {
    const tel = ["#d9a02e", "#2f6f9c", "#c2412e", "#3f7a5c", "#d9a02e", "#dfe6ea"];
    const man = (n, l, g, c) => { const L = curva(l, 6, false); return [pieza(n + "o", cinta(L, () => g + 3), "#0c1420"), pieza(n, cinta(L, () => g), c), pieza(n + "b", cinta(L.map(([x, y]) => [x, y - g * 0.4]), () => g * 0.22), mezcla(c, "#ffffff", 0.4))]; };
    const base = entrada({noche, llueve: [[0, 0.55]], arroyo: [[0, 1]], bicis: false}), llu = base.pop();
    const lejos = [[236, 890, 0.42, 2], [492, 884, 0.4, 5], [300, 930, 0.5, 1], [446, 952, 0.54, 0]], cerca = [[288, 1190, 0.78, 4, "pecho"], [462, 1216, 0.84, 3, "abajo"]];
    return [...base, G("luzboca", [pieza("lb", curva([[90, 826], [84, 752], [180, 630], [310, 546], [390, 506], [480, 512], [600, 612], [648, 700], [638, 826]], 5), "#ffd890", {degradado: radial([365, 760], 300, [[0, "rgba(255,216,140,0.75)"], [0.6, "rgba(255,190,110,0.25)"], [1, "rgba(255,180,90,0)"]])})], {mezcla: "suma"}),
        G("manguera", [...man("mg1", [[330, 800], [300, 880], [196, 960], [150, 1030], [190, 1096]], 11, "#3f86a8"), ...man("mg2", [[404, 800], [430, 900], [560, 960], [600, 1040], [566, 1110]], 11, "#c9862a"), ...man("mg3", [[90, 1120], [10, 1140], [-80, 1110]], 13, "#3f86a8"), ...man("mg4", [[676, 1136], [740, 1150], [820, 1130]], 13, "#c9862a")]),
        {nombre: "fo1", en: [82, 930], partes: foco("f1_", 42, 560)}, {nombre: "fo2", en: [652, 930], partes: foco("f2_", -40, 560)},
        ...lejos.map(([x, y, e, c], i) => ({nombre: "re" + i, en: [x, y], escala: e, partes: dePie("r" + i, {tela: tel[c], impermeable: true, vista: i % 2 ? "frente" : "espalda", piel: i % 3}, i < 2 ? {camina: {per: 700, hasta: fin}} : {fin, des: i * 500}), ...(i < 2 ? {claves: {x: [[0, x, "lineal"], [fin, x + (i ? -50 : 46)]]}} : {})})),
        {nombre: "bo1", en: [140, 1130], escala: 1.05, partes: bomba("b1_", fin)}, {nombre: "bo2", en: [610, 1146], escala: [-1.05, 1.05], partes: bomba("b2_", fin)},
        ...cerca.map(([x, y, e, c, b], i) => ({nombre: "rg" + i, en: [x, y], escala: e, partes: dePie("q" + i, {tela: tel[c], impermeable: true, vista: i ? "espalda" : "frente", brazos: b, piel: i, ojos: "triste"}, {fin, des: i * 700})})), llu];
}

// ================================================================== 2. LA MONTAÑA CORTADA (el mapa)
const LINEA = curva([[-40, 856], [60, 852], [120, 896], [176, 872], [236, 936], [296, 866], [352, 906], [410, 968], [470, 890], [520, 846], [570, 806], [660, 800]], 14, false);
export const tunelY = (x) => { for (let i = 1; i < LINEA.length; i++) if (LINEA[i][0] >= x) { const a = LINEA[i - 1], b = LINEA[i], u = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * u; } return 800; };
const medio = (x) => x > 600 ? 39 * Math.sqrt(Math.max(0, 1 - ((x - 600) / 41) ** 2)) + 0.5 : 13 + 4 * S(x / 23) + 3 * S(x / 9) + (x > 560 ? 26 * S(PI / 2 * (x - 560) / 40) : 0) + (x < 70 ? 8 : 0);
const XS = Array.from({length: 137}, (_, i) => -40 + i * 5), arribaT = (x) => tunelY(x) - medio(x) * (x > 560 ? 1.5 : 1), abajoT = (x) => tunelY(x) + medio(x) * (x > 560 ? 0.55 : 1), VUELTA = XS.slice().reverse();
export const LUCES13 = Array.from({length: 13}, (_, i) => [578 + (i % 7) * 8.2 + (i > 6 ? 4 : 0), i > 6 ? 797 : 806]);
const nivelAgua = (y) => pts2([...XS.map((x) => [x, Math.max(arribaT(x), Math.min(abajoT(x), x > 572 ? Math.max(y, 816) : y))]), ...VUELTA.map((x) => [x, abajoT(x) + 1])]);
const CERRO = [[-400, 780], [-160, 700], [0, 640], [90, 520], [190, 470], [270, 360], [350, 300], [430, 350], [500, 330], [590, 430], [690, 500], [800, 620], [1120, 720]];
// agua: [[t, altura y del nivel, interp]...] (990 = seco, 840 = casi todo lleno). luces: [{en, claves, r?}]
export function montana({agua = [[0, 990]], llueve = [[0, 0.5]], luces = [], calma = false, corte = true} = {}) {
    const z = azarDe(23), perfil = (dy = 0, e = 1) => curva(CERRO.map(([x, y]) => [x, 760 + (y - 760) * e + dy]), 6, false), P0 = perfil();
    const formas = {}, kf = agua.map(([t, y, i], j) => { if (!j) return [t, "", i || "suave"]; formas["a" + j] = {poligono: nivelAgua(y)}; return [t, "a" + j, i || "suave"]; });
    const nube = (i) => capa("nu" + i, curva([[-400, 60 + i * 60, 1], [-100, 120 + i * 50], [60, 90 + i * 60], [220, 150 + i * 44], [400, 104 + i * 60], [560, 156 + i * 46], [760, 110 + i * 60], [1120, 130 + i * 50, 1], [1120, -400, 1], [-400, -400, 1]], 6), ["#1a2640", "#22304a", "#2c3c52"][i], {}, [0, 10]);
    const cielo = calma ? Array.from({length: 44}, (_, i) => ({nombre: "es" + i, en: [r2(z() * 760 - 20), r2(z() * 560)], circulo: {r: r2(1.2 + 2 * z()), lados: 8}, color: "#e8f0ff", borde: T0, opacidad: r2(0.4 + 0.6 * z())})) : [2, 1, 0].flatMap(nube);
    const arboles = Array.from({length: 46}, (_, i) => { const x = -30 + z() * 780, p = P0.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a), y = p[1] + 30 + z() * 230, r = 12 + 16 * z(); return pieza("ar" + i, curva([[x - r, y, 1], [x - r * 0.7, y - r], [x, y - r * 1.5], [x + r * 0.7, y - r], [x + r, y, 1]], 3), i % 3 ? "#254c42" : "#5c8f70"); });
    const roca = !corte ? [] : [G("corte", [...capa("co", [...curva([[-400, 790], [-60, 760], [60, 730], [180, 664], [300, 612], [420, 606], [540, 640], [650, 690], [800, 740], [1120, 780]], 6, false), ...FONDO], "#8a6248", {degradado: vertical(610, 1280, [[0, "#b0825c"], [0.35, "#8a6248"], [1, "#3c2a34"]])}, [0, -12]),
        ...[730, 1010, 1090, 1180].map((y, i) => pieza("ve" + i, cinta(borde(-300, 1020, (x) => y + 22 * S(x / 130 + i) + (x - 360) * 0.03, 10, 60, 71 + i), (u) => 3 + 2 * S(u * 30)), i % 2 ? "#6e4c3c" : "#a67a58")),
        ...Array.from({length: 30}, (_, i) => { const x = z() * 720, y = 1000 + z() * 270, r = 7 + 14 * z(); return pieza("pi" + i, curva([[x - r, y], [x - r * 0.3, y - r * 0.7], [x + r * 0.8, y - r * 0.5], [x + r, y + r * 0.3], [x, y + r * 0.6]], 3), i % 2 ? "#5c4238" : "#9c7454"); })]),
    G("tunel", [pieza("tuo", [...XS.map((x) => [x, arribaT(x) - 7]), ...VUELTA.map((x) => [x, abajoT(x) + 5])], "#4a3230"), pieza("tu", [...XS.map((x) => [x, arribaT(x)]), ...VUELTA.map((x) => [x, abajoT(x)])], "#0a0d16"),
        {...pieza("agua", nivelAgua(agua[0][1]), "#3f9ab4"), formas, claves: {forma: kf}}]),
    ...luces.map((l, i) => ({nombre: "lz" + i, en: l.en, pivote: [0, 0], claves: l.claves, mezcla: "suma", partes: [{nombre: `lz${i}h`, circulo: {r: l.r || 15, lados: 18}, color: "#ffc46a", borde: T0, degradado: radial([0, 0], l.r || 15, [[0, "rgba(255,206,120,0.8)"], [1, "rgba(255,170,80,0)"]])}, {nombre: `lz${i}c`, circulo: {r: 2.8, lados: 10}, color: "#fff0cc", borde: T0}]})),
    ];
    const OS = (c) => calma ? mezcla(c, "#0a1a34", 0.62) : c;
    return [G("cielo", [lleno("ci", vertical(0, 900, calma ? [[0, "#0b1a3a"], [0.7, "#24406a"], [1, "#4a6a8c"]] : [[0, "#101c34"], [0.7, "#2a3f58"], [1, "#3f5666"]])), ...cielo]),
        G("lejos", capa("le", [...perfil(70, 0.72).map(([x, y]) => [x * 0.9 - 120, y]), [1120, 900], ...FONDO], calma ? "#27456a" : "#2c4a58", {}, [0, -10])),
        G("monte", [...capa("mo", [...P0, ...FONDO], "#2f5a4c", {degradado: vertical(300, 820, [[0, OS("#4f8068")], [0.5, OS("#2f5a4c")], [1, OS("#1c3c38")]])}, [0, -14]), ...arboles.map((p) => ({...p, color: OS(p.color)}))]), ...(calma ? [] : [lluvia("llu", {claves: {opacidad: llueve}, cuantas: 40})]), ...roca];
}

// ================================================================== 3. ARROZALES que se inundan
export function arrozales({agua = [[0, 0], [3000, 1]], fin = 4000} = {}) {
    const z = azarDe(61), T = [700, 770, 850, 950, 1070, 1210], yb = (i, x) => T[i] + 16 * S(x / 170 + i * 1.4) - (x - 360) * 0.06 * (i % 2 ? 1 : -1);
    const linea = (i, d) => Array.from({length: 40}, (_, j) => [-200 + j * 33, yb(i, -200 + j * 33) + d]), CIERRA = [[1120, 1700], [-200, 1700]];
    const terraza = (y, i) => G("te" + i, [...capa(`tc${i}`, [...linea(i, 0), ...CIERRA], "#7a5a3c", {}, [0, -6]), pieza(`tv${i}`, [...linea(i, 9 + i * 1.5), ...CIERRA], mezcla("#8fae54", "#4c8a4a", i / 6)),
        {...pieza(`ta${i}`, [...linea(i, 9 + i * 1.5), ...CIERRA], "#8fb9bd", {degradado: vertical(y, y + 130, [[0, "#c9dccf"], [1, "#5f929c"]])}), claves: {opacidad: agua.map(([t, v, q]) => [Math.round(t ? t + i * 260 : 0), r2(v * 0.92), q || "suave"])}},
        ...Array.from({length: 13 - i}, (_, j) => { const e = 0.5 + i * 0.16, x = -10 + j * (62 + i * 8) + 20 * z(), yy = yb(i, x) + 30 + i * 9 + 10 * z(); return pieza(`tm${i}_${j}`, [[x - 3 * e, yy], [x - 16 * e, yy - 26 * e], [x - 5 * e, yy - 12 * e], [x - 2 * e, yy - 38 * e], [x + 3 * e, yy - 12 * e], [x + 15 * e, yy - 28 * e], [x + 4 * e, yy]], j % 2 ? "#4f8a3c" : "#6fa648"); })]);
    const TUBO = curva([[-60, 830], [40, 842], [120, 872]], 6, false), ANI = pts2(cinta(Array.from({length: 33}, (_, j) => [60 * C(j * PI / 16), 14 * S(j * PI / 16)]), () => 1.6));
    const tubo = G("tubo", [pieza("tuo", cinta(TUBO, () => 25), "#0f2430"), pieza("tub", cinta(TUBO, () => 21), "#3f86a8"),
        G("cho", [pieza("ch", curva([[112, 856, 1], [150, 872], [176, 930], [184, 996, 1], [140, 996, 1], [134, 940], [112, 894, 1]], 5), "#cfe6e6"), tinta("ch2", [[126, 876], [150, 920], [160, 990]], 6, "#8fc0cc")], {pivote: [120, 870], claves: {escala_x: vaiven(1, 1.08, 240, fin)}}),
        {nombre: "onda", en: [162, 996], pivote: [0, 0], poligono: ANI, color: "#e8f4f0", borde: T0, claves: {escala_x: [[0, 0.5, "lineal"], [1200, 2]], escala_y: [[0, 0.5, "lineal"], [1200, 2]], opacidad: [[0, 0.8, "lineal"], [1200, 0]]}, bucle: "repetir"}]);
    return [G("cielo", [lleno("ci", vertical(0, 700, [[0, "#3c5468"], [0.6, "#8fa6a4"], [1, "#d3cfae"]])), ...capa("m1", [...curva([[-400, 560], [-80, 520], [80, 400], [210, 340], [330, 400], [470, 300], [600, 400], [760, 470], [1120, 560]], 6, false), ...FONDO], "#5f8488", {}, [0, -10]),
        ...capa("m2", [...curva([[-400, 640], [0, 600], [180, 560], [380, 610], [560, 560], [760, 620], [1120, 640]], 6, false), ...FONDO], "#41695f", {}, [0, -10])]), ...T.map(terraza), tubo,
        {nombre: "campesina", en: [452, 1120], escala: 0.92, partes: dePie("ca1", {tela: "#8a4f6c", pantalon: "#2c3a4c", vista: "espalda", sombrero: true, piel: 1}, {fin})}, {nombre: "campesino", en: [580, 1150], partes: dePie("ca2", {tela: "#3f6f9c", pantalon: "#3a3440", vista: "espalda", sombrero: true, piel: 0}, {fin, des: 900})}];
}

// ================================================================== 4. LOS PADRES, bajo el toldo
export function padres({fin = 4000, conCarta = true} = {}) {
    const F = [[92, 1010, 0.98, {tela: "#4c5f8a", piel: 1, ojos: "triste", brazos: "pecho"}], [214, 990, 0.9, {tela: "#a3485c", piel: 0, ojos: "cerrados", brazos: "pecho", largo: true}], [506, 990, 0.92, {tela: "#5c7a5c", piel: 2, ojos: "triste", pelo: 1}],
        [632, 1010, 0.98, {tela: "#8a6a3c", piel: 1, ojos: "triste", brazos: "pecho", largo: true, canas: true}], [300, 1080, 1.16, {tela: "#3f6f7c", piel: 0, ojos: "triste", brazos: "carta", pelo: 1}], [432, 1076, 1.12, {tela: "#b5603c", piel: 2, ojos: "triste", brazos: "pecho", largo: true}]];
    const TOLDO = [[-80, 400], [360, 290], [800, 400], ...Array.from({length: 23}, (_, i) => [800 - i * 40, 452 + (i % 2 ? 24 : 0) - 44 * S(PI * i / 22)])];
    return [G("fondo", [lleno("ci", vertical(0, 1280, [[0, "#0e1a30"], [0.55, "#1c3346"], [1, "#16242f"]])), ...capa("mo", [...curva([[-400, 560], [40, 470], [200, 400], [380, 450], [560, 380], [760, 480], [1120, 560]], 6, false), ...FONDO], "#1d3b40", {}, [0, -10]), ...mata("ma", 40, 800, 150, "#24503f", 11), ...mata("mb", 690, 800, 160, "#24503f", 12)]),
        lluvia("llu", {opacidad: 0.4}), G("calor", [{nombre: "ca0", en: [360, 620], circulo: {r: 520, lados: 40}, color: "#ffc070", borde: T0, degradado: radial([0, 0], 520, [[0, "rgba(255,200,120,0.55)"], [0.5, "rgba(255,170,90,0.2)"], [1, "rgba(255,150,70,0)"]])}], {mezcla: "suma"}),
        G("piso", capa("pi", [...borde(-400, 1120, (x) => 962 + 5 * S(x / 70), 8, 70, 5), ...FONDO], "#5c4a3c", {degradado: vertical(960, 1280, [[0, "#8a6a4c"], [1, "#2c2630"]])}, [0, -7])),
        G("palos", [34, 686].map((x, i) => pieza("pa" + i, [[x - 7, 420], [x + 7, 420], [x + 7, 1060], [x - 7, 1060]], "#8f979c"))),
        ...F.map(([x, y, e, o], i) => ({nombre: "pd" + i, en: [x, y], escala: e, partes: [...dePie(`p${i}`, o, {fin, des: i * 430}), ...(conCarta && i === 4 ? [{nombre: "p4c", en: [2, -134], rotacion: -4, partes: carta("p4k", 4, 0.26)}] : [])]})),
        G("toldo", capa("to", TOLDO, "#2f6f9c", {degradado: {tipo: "lineal", de: [-40, 0], a: [760, 0], colores: [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [[r2(i / 8 + 0.001), i % 2 ? "#e8e2d0" : "#2f6f9c"], [r2((i + 1) / 8 - 0.01), i % 2 ? "#e8e2d0" : "#2f6f9c"]])}}, [0, 12])),
        {nombre: "foquito", en: [360, 430], pivote: [0, 0], claves: {rotacion: vaiven(-4, 4, 2800, fin)}, partes: [pieza("fc", [[-1.5, 0], [1.5, 0], [1.5, 60], [-1.5, 60]], "#0c1018"),
            {nombre: "fh", en: [0, 72], mezcla: "suma", circulo: {r: 90, lados: 28}, color: "#ffd890", borde: T0, degradado: radial([0, 0], 90, [[0, "rgba(255,226,150,0.8)"], [1, "rgba(255,190,100,0)"]])}, {nombre: "fb", en: [0, 72], circulo: {r: 13, lados: 18}, color: "#fff3cc", borde: T0}]}];
}

// ================================================================== 5. TUNEL INUNDADO. avanza: px que recorre la roca; {atras, delante}: el buzo va en medio
export function tunel({fin = 4000, avanza = 900, estrecho = 0, sem = 3} = {}) {
    const z = azarDe(sem * 7 + 1), ancho = 1300 + avanza * 1.7;
    const techo = (n, y, c, s, a, deg) => capa(n, [[-300, -400], [ancho, -400], ...borde(-300, ancho, (x) => y + estrecho + a * S(x / 140 + s) + a * 0.6 * S(x / 53 + s * 2), 34, 62, 13 + s).reverse()], c, deg ? {degradado: deg} : {}, [0, 14]);
    const piso = (n, y, c, s, a, deg) => capa(n, [...borde(-300, ancho, (x) => y - estrecho + a * S(x / 160 + s) + a * 0.6 * S(x / 47 + s * 3), 30, 62, 23 + s), [ancho, 1700], [-300, 1700]], c, deg ? {degradado: deg} : {}, [0, -14]);
    const mueve = (f) => ({claves: {x: [[0, 0, "lineal"], [fin, r2(-avanza * f), "lineal"]]}});
    const CUERDA = curva(Array.from({length: Math.ceil(ancho / 130) + 3}, (_, i) => [-300 + i * 130, 728 + 14 * S(i * 1.9)]), 5, false);
    return {atras: [G("agua", [lleno("ag", vertical(250, 1050, [[0, "#12323c"], [0.45, "#3f7a78"], [0.62, "#3a6c66"], [1, "#122a34"]]))]), G("t1", [...techo("ta", 430, "#2c5254", 1, 40), ...piso("pa", 850, "#2a4c4c", 2, 36)], mueve(0.5)),
        G("limo", Array.from({length: 40}, (_, i) => ({nombre: "li" + i, en: [r2(-60 + z() * (820 + avanza * 0.8)), r2(420 + z() * 460)], circulo: {r: r2(1.5 + 3.5 * z()), lados: 8}, color: i % 2 ? "#bfae86" : "#8fc0b4", borde: T0, opacidad: r2(0.25 + 0.4 * z())})), mueve(0.8)),
        G("cuerda", [pieza("cu", cinta(CUERDA, () => 2.6), "#e6d9b0")], mueve(1))],
    delante: [G("t2", [...techo("tb", 330, "#173438", 4, 46, vertical(0, 400, [[0, "#081216"], [1, "#1f4448"]])), ...piso("pb", 960, "#15302f", 5, 42, vertical(930, 1280, [[0, "#24484a"], [1, "#071014"]]))], mueve(1)),
        G("t3", [...techo("tc", 140, "#060d12", 7, 60), ...piso("pc", 1160, "#060d12", 8, 60)], mueve(1.7))]};
}
export function burbujeo(n, x, y, fin, sem = 1) {
    const z = azarDe(sem * 57);
    return G(n, Array.from({length: 12}, (_, i) => {
        const per = 1500 + 500 * z(), r = 3 + 7 * z(), dx = -60 - 90 * z(), k = {x: [], y: [], opacidad: [[0, 0, "mantener"]]};
        for (let t = 10 + i / 12 * per; t + per < fin; t += per) {
            const a = Math.round(t), b = Math.round(t + per - 20);
            k.x.push([a, x, "lineal"], [b, r2(x + dx), "mantener"]); k.y.push([a, y, "salir"], [b, r2(y - 190 - 90 * z()), "mantener"]); k.opacidad.push([a, 0.8, "lineal"], [b, 0, "mantener"]);
        }
        return {nombre: `${n}${i}`, en: [x, y], circulo: {r: r2(r), lados: 10}, color: "rgba(190,240,236,0.7)", borde: T0, claves: k.x.length ? k : {opacidad: [[0, 0]]}};
    }));
}

// ================================================================== 6. LA MASCARA (primer plano del niño que se duerme)
export function mascara({fin = 4000, cierra = 700, pone = 1700} = {}) {
    const E = 4.2, NUDOS = [-34, -8, 18];
    const mano = (n) => [pieza(n + "b", cinta(curva([[0, 0], [130, 150], [230, 420]], 6, false), (u) => 52 + 26 * u), "#1c3450"), pieza(n + "p", cinta(curva([[38, 40], [60, 66]], 4, false), () => 50), "#c9862a"),
        pieza(n + "m", curva([[-46, -30], [-18, -62], [26, -54], [54, -10], [46, 44], [2, 52], [-34, 22]], 5), "#0f1a28"), ...NUDOS.flatMap((d, i) => [pieza(n + "do" + i, cinta(curva([[0, d * 0.6], [-42, d - 10], [-78, d - 2]], 5, false), (u) => 15.5 - 3 * u), "#35506a"), pieza(n + "d" + i, cinta(curva([[0, d * 0.6], [-42, d - 10], [-78, d - 2]], 5, false), (u) => 13 - 3 * u), "#142234")])];
    const ojo = (n, x) => ({nombre: n, en: [x * E, -35 * E], pivote: [0, 0], elipse: [3.3 * E, 4.2 * E], color: "#1b1520", borde: T0, claves: {escala_y: [[0, 1, "suave"], [Math.round(cierra * 0.55), 0.6, "suave"], [Math.round(cierra * 0.75), 0.8, "suave"], [cierra, 0.12]]}});
    const M = curva([[0, -262], [96, -240], [140, -160], [120, -56], [56, -2], [-56, -2], [-120, -56], [-140, -160], [-96, -240]], 6);
    const cab = cabeza("g", {piel: 0, pelo: 1}).filter((p) => !/^g(e1|e2)$/.test(p.nombre)).map((p) => ({...p, poligono: p.poligono.map(([x, y]) => [r2(x * E), r2(y * E)]), ...(p.degradado ? {degradado: {...p.degradado, de: p.degradado.de.map((v) => v * E), a: p.degradado.a.map((v) => v * E)}} : {})}));
    const careta = {nombre: "mas", pivote: [0, 0], claves: {y: [[0, 560, "mantener"], [pone - 900, 560, "suave"], [pone, 0]]}, partes: [pieza("mv", M, "rgba(150,226,236,0.26)"), pieza("mb", cinta([...M, M[0]], () => 9), "#10161f"), tinta("mr", [[-96, -200], [-112, -150], [-100, -96]], 12, "rgba(255,255,255,0.5)"),
        ...[-1, 1].map((l) => pieza("mt" + (l + 1), cinta(curva([[128 * l, -180], [150 * l, -190], [172 * l, -230]], 4, false), () => 9), "#10161f")), {nombre: "re1", en: [0, -34], circulo: {r: 42, lados: 24}, color: "#1d2733", borde: T0}, {nombre: "re2", en: [0, -34], circulo: {r: 26, lados: 20}, color: "#4a5f70", borde: T0},
        pieza("mg", cinta(curva([[30, -20], [130, 60], [150, 260], [120, 480]], 6, false), () => 13), "#0c1119")]};
    return [G("roca", [lleno("ro", radial([360, 560], 760, [[0, "#a87650"], [0.45, "#6d4a3a"], [1, "#140f18"]])), ...[220, 330, 900, 1010].map((y, i) => pieza("rv" + i, cinta(borde(-300, 1020, (x) => y + 20 * S(x / 120 + i), 20, 70, 81 + i), () => 4), "#4a3238"))]),
        {nombre: "nino", en: [360, 760], pivote: [0, 0], claves: {escala_y: vaiven(1, 1.008, 2600, fin), rotacion: [[0, 0, "suave"], [cierra, 4]]}, partes: [
            pieza("cu", curva([[-70, 0], [70, 0], [190, 60], [250, 220], [270, 700, 1], [-270, 700, 1], [-250, 220], [-190, 60]], 6), "#33507e", {degradado: cel([-260, 200], [260, 100], 0.3, "#1d3052", "#33507e", "#5f86b8", 0.85)}), ...cab, ojo("ge1", -11), ojo("ge2", 12), careta]},
        ...[-1, 1].map((l) => ({nombre: "mano" + (l + 1), en: [360 + 190 * l, 690], pivote: [0, 0], escala: [l, 1], claves: {y: [[0, 1250, "mantener"], [pone - 900, 1250, "suave"], [pone, 690, "suave"], [fin, 694]]}, partes: mano("mn" + (l + 1))})),
        {nombre: "vin", en: [360, 600], rect: [-700, -900, 700, 1000], color: "#05070e", borde: T0, degradado: radial([0, 0], 720, [[0, "rgba(5,7,14,0)"], [0.55, "rgba(5,7,14,0.2)"], [1, "rgba(5,7,14,0.94)"]])}];
}
