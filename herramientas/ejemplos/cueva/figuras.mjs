// "Trece": personajes y objetos sueltos (papel recortado). Origen: los pies, o el centro si flota.
import {r2, S, C, PI, T0, curva, cinta, tinta, pieza, cel, azarDe, radial, vertical, mezcla} from "./mundo.mjs";
export const PIELES = [["#d79a6c", "#a86b47"], ["#c98a5e", "#98603f"], ["#e0a97c", "#b57a54"]];
const PE = "#1b1520";
// va y viene entre a y b cada per ms, hasta t1
export const vaiven = (a, b, per, t1, des = 0) => {
    const k = [];
    for (let i = 0, t = 0; t <= t1; i++, t += per / 2) k.push([Math.round(t), r2(a + (b - a) * (0.5 - 0.5 * C(PI * i + 2 * PI * des / per))), "suave"]);
    return k;
};

// cabeza de frente o de espaldas. Origen: base del cuello. ojos: "abiertos" | "cerrados" | "triste"
export function cabeza(pre, {piel = 0, pelo = 0, vista = "frente", ojos = "abiertos", capucha = null, canas = false, largo = false} = {}) {
    const [P, PS] = PIELES[piel], H = canas ? "#8a8590" : PE, atras = vista === "espalda";
    const cap = capucha && [pieza(pre + "cp", curva([[0, -84], [30, -74], [40, -42], [34, -8], [0, 4], [-34, -8], [-40, -42], [-30, -74]], 4), mezcla(capucha, "#0c1226", atras ? 0.12 : 0.4))];
    const pel = [[[-29, -34, 1], [-31, -54], [-14, -71], [14, -71], [31, -54], [29, -34, 1], [22, -48], [6, -53], [-12, -49], [-23, -46]],
        [[-29, -32, 1], [-32, -56], [-12, -74], [18, -70], [32, -52], [29, -34, 1], [25, -50], [8, -46], [-8, -54], [-22, -44]]][pelo % 2];
    const cue = pieza(pre + "cl", curva([[-10, -14], [10, -14], [13, 8], [-13, 8]], 3), PS);
    const orejas = [pieza(pre + "o1", curva([[-27, -42], [-34, -38], [-32, -24], [-25, -24]], 4), PS), pieza(pre + "o2", curva([[27, -42], [34, -38], [32, -24], [25, -24]], 4), P)];
    if (atras) return [cue, ...(cap || [...orejas, pieza(pre + "nu", curva([[0, -64], [26, -50], [24, -20], [10, -6], [-10, -6], [-24, -20], [-26, -50]], 4), P),
        pieza(pre + "pe", curva([[0, -74], [24, -67], [32, -46], [27, -20], [0, -13], [-27, -20], [-32, -46], [-24, -67]], 4), H)])];
    const ojo = (n, x) => ojos === "cerrados" ? tinta(pre + n, [[x - 5, -34], [x, -31], [x + 5, -34]], 3, PE) : {nombre: pre + n, en: [x, -35], elipse: [3.3, 4.2], color: PE, borde: T0};
    return [...(largo && !cap ? [pieza(pre + "pl", curva([[-32, -50], [0, -76], [32, -50], [36, 4], [-36, 4]], 4), H)] : []), ...(cap || []), cue, ...(cap ? [] : orejas),
        pieza(pre + "fa", curva([[0, -66], [21, -59], [28, -39], [23, -17], [9, -3], [-9, -3], [-23, -17], [-28, -39], [-21, -59]], 4), P, {degradado: cel([-28, -26], [28, -42], 0.24, PS, P)}),
        pieza(pre + "pe", curva(pel, 4), H), ...(cap ? [pieza(pre + "cb", cinta(curva([[-28, -12], [-32, -42], [-18, -68], [0, -74], [18, -68], [32, -42], [28, -12]], 4, false), () => 6), capucha)] : []),
        ojo("e1", -11), ojo("e2", 12), tinta(pre + "c1", [[-18, -43], [-11, -47], [-5, -48]], 3, H), tinta(pre + "c2", [[6, -48], [12, -47], [19, -43]], 3, H),
        tinta(pre + "na", [[1, -32], [4, -25], [-1, -24]], 2.6, PS), tinta(pre + "bo", ojos === "triste" ? [[-6, -15], [0, -17], [6, -15]] : [[-5, -16.5], [0, -16], [5, -16.5]], 3, "#7a3a34")];
}

// corre las claves des ms hacia atras (para que no caminen todos a la vez)
export const adelanta = (l, des) => { if (!des) return l; const s = l.map(([t, v, i]) => [Math.round(t - des), v, i]), j = s.findIndex((k) => k[0] > 0); if (j < 1) return s; const a = s[j - 1], b = s[j], u = -a[0] / (b[0] - a[0]), q = u * u * (3 - 2 * u); return [[0, r2(a[1] + (b[1] - a[1]) * q), "lineal"], ...s.slice(j)]; };
// casco de espeleologo con lampara (Nutty Putty). Origen: base del cuello, como la cabeza
export const cascoDe = (pre, color, atras = false) => { const CS = mezcla(color, "#0c1226", 0.38), CL = mezcla(color, "#ffffff", 0.3);
    return [pieza(pre + "cs", curva([[-39, -42, 1], [-37, -68], [-22, -90], [0, -96], [22, -90], [37, -68], [39, -42, 1], [0, -50]], 4), color, {degradado: cel([-38, -60], [38, -80], 0.34, CS, color, CL, 0.8)}),
        pieza(pre + "csa", cinta([[-44, -44], [-20, -48], [20, -48], [44, -44]], () => 5), CS),
        ...(atras ? [pieza(pre + "csb", curva([[-12, -60, 1], [12, -60, 1], [12, -44, 1], [-12, -44, 1]], 2), "#2a2a30")]
            : [{nombre: pre + "csl", en: [0, -76], circulo: {r: 10, lados: 16}, color: "#3a3a42", borde: T0}, {nombre: pre + "csf", en: [0, -76], circulo: {r: 6, lados: 14}, color: "#fff4d0", borde: T0},
               {nombre: pre + "csh", en: [0, -76], mezcla: "suma", circulo: {r: 30, lados: 20}, color: "#ffe6a8", borde: T0, degradado: radial([0, 0], 30, [[0, "rgba(255,236,180,0.7)"], [1, "rgba(255,220,150,0)"]])}])]; };
// persona de pie, de frente o de espaldas (alto ~260). camina: {per, hasta}
const BRAZOS = {abajo: (l) => [[32 * l, -182], [46 * l, -146], [44 * l, -108]], pecho: (l) => [[32 * l, -182], [50 * l, -146], [10 * l, -136]], carta: (l) => [[32 * l, -182], [50 * l, -142], [24 * l, -128]],
    alza: (l) => l > 0 ? [[32, -182], [62, -206], [58, -250]] : [[-32, -182], [-46, -146], [-44, -108]]};
export function dePie(pre, {tela = "#c2412e", pantalon = "#26324a", botas = "#141821", impermeable = false, sombrero = false, casco = null, brazos = "abajo", ...cab} = {}, {camina, fin = 4000, des = 0, mira = null} = {}) {
    const cd = (camina && camina.des) || 0, anda = (a, b, p, h, d = 0) => adelanta(vaiven(a, b, p, h + cd, d), cd), br = (camina && camina.brazos) || 1;
    const TS = mezcla(tela, "#0c1226", 0.42), TL = mezcla(tela, "#ffe2b0", 0.22), [P] = PIELES[cab.piel || 0], per = camina ? camina.per : 1000;
    const pierna = (n, x, d, c) => ({nombre: pre + n, pivote: [x, -104], claves: {escala_y: camina ? anda(1, 0.84, per, camina.hasta, d) : [[0, 1]]}, partes: [
        pieza(pre + n + "a", curva([[x - 17, -112, 1], [x + 17, -112, 1], [x + 13, -10], [x - 13, -10]], 3), c), pieza(pre + n + "b", curva([[x - 14, -16], [x + 14, -16], [x + 16, 0, 1], [x - 16, 0, 1]], 3), botas)]});
    const brazo = (n, l, d, pts) => ({nombre: pre + n, pivote: [32 * l, -182], claves: {rotacion: camina ? anda(-7 * br, 9 * br, per, camina.hasta, d) : vaiven(-1.5, 1.5, 3000, fin, des)}, partes: [
        pieza(pre + n + "o", cinta(curva(pts, 4, false), (u) => 13 - 3 * u), TS), pieza(pre + n + "m", cinta(curva(pts, 4, false), (u) => 11 - 3 * u), l > 0 ? TL : tela),
        {nombre: pre + n + "h", en: pts[pts.length - 1], circulo: {r: 8.5, lados: 12}, color: P, borde: T0}]});
    const B = BRAZOS[brazos], baja = impermeable ? -56 : -96, an = impermeable ? 52 : 38;
    const torso = pieza(pre + "to", curva([[-15, -198], [15, -198], [36, -188], [42, -150], [an, baja, 1], [-an, baja, 1], [-42, -150], [-36, -188]], 4), tela, {degradado: cel([-44, -120], [44, -160], 0.3, TS, tela, TL, 0.82)});
    const gorro = casco ? cascoDe(pre, casco, cab.vista === "espalda") : !sombrero ? [] : [pieza(pre + "s1", curva([[-62, -44, 1], [0, -98, 1], [62, -44, 1], [0, -34]], 4), "#d9b46a", {degradado: cel([-60, -50], [60, -60], 0.42, "#a27a3c", "#d9b46a")}),
        tinta(pre + "s2", [[0, -94], [-18, -64], [-26, -40]], 3, "#a27a3c"), tinta(pre + "s3", [[0, -94], [20, -64], [28, -40]], 3, "#a27a3c")];
    // de espaldas los brazos van detras del cuerpo (se dibujan antes del torso)
    const brazos2 = [brazo("bi", -1, 0, B(-1)), brazo("bd", 1, per / 2, B(1))], atras = cab.vista === "espalda";
    return [pierna("pi", -18, 0, mezcla(pantalon, "#05070d", 0.25)), pierna("pd", 18, per / 2, pantalon),
        {nombre: pre + "su", pivote: [0, -104], claves: camina ? {rotacion: anda(-2 * br, 2 * br, per, camina.hasta)} : {escala_y: vaiven(1, 1.012, 2800, fin, des)}, partes: [...(atras ? brazos2 : []), torso,
            ...(impermeable && !atras ? [tinta(pre + "ci", [[0, -190], [1, -130], [0, baja + 4]], 3.4, TS), tinta(pre + "pg", [[-26, -120], [-30, -90], [-32, baja + 4]], 4, TS)] : []),
            ...(atras ? [] : brazos2),
            {nombre: pre + "ca", en: [0, -196], ...(mira ? {pivote: [0, 0], claves: {rotacion: mira}} : {}), partes: [...cabeza(pre + "k", {...cab, capucha: cab.capucha || (impermeable ? tela : null)}), ...gorro]}]}];
}

const anillo = (n, x, y, r, g, c) => pieza(n, cinta(Array.from({length: 23}, (_, i) => [x + r * C(i * PI / 11), y + r * S(i * PI / 11)]), () => g), c);
export function bici(pre, color) {
    const t = (n, l, g, c) => pieza(pre + n, cinta(l, () => g), c), G = "#141a22";
    return [...[-46, 46].flatMap((x, i) => [anillo(pre + "r" + i, x, -31, 29, 3, G), ...[0, 60, 120].map((a, j) => t(`y${i}${j}`, [[x - 27 * C(a * PI / 180), -31 - 27 * S(a * PI / 180)], [x + 27 * C(a * PI / 180), -31 + 27 * S(a * PI / 180)]], 0.8, "#7d8794"))]),
        t("a", [[-46, -31], [-4, -30], [34, -70]], 3, color), t("b", [[-46, -31], [-18, -72], [34, -74]], 3, color), t("c", [[-4, -30], [-20, -80]], 3, color), t("d", [[46, -31], [32, -86]], 3, color), t("e", [[20, -92], [34, -87], [44, -92]], 2.6, G),
        pieza(pre + "s", curva([[-36, -84], [-8, -84], [-10, -78], [-32, -77]], 3), G), {nombre: pre + "p", en: [-4, -30], circulo: {r: 6, lados: 10}, color: G, borde: T0}];
}
// bomba de agua: motor amarillo sobre patin
export const bomba = (pre, fin) => [pieza(pre + "pa", [[-74, -8], [74, -8], [80, 0], [-80, 0]], "#20242c"), {nombre: pre + "v", pivote: [0, 0], claves: {escala_y: vaiven(1, 1.03, 130, fin)}, partes: [
    pieza(pre + "m", curva([[-62, -10, 1], [-62, -62, 1], [20, -62, 1], [20, -10, 1]], 2), "#d9a02e", {degradado: cel([0, 0], [0, -62], 0.34, "#9a6a1c", "#d9a02e", "#f0c35a", 0.86)}),
    ...[0, 1, 2, 3].map((i) => pieza(pre + "g" + i, [[-52 + i * 15, -50], [-46 + i * 15, -50], [-46 + i * 15, -22], [-52 + i * 15, -22]], "#6b4a14")),
    anillo(pre + "c", 42, -34, 20, 9, "#57616e"), {nombre: pre + "cc", en: [42, -34], circulo: {r: 14, lados: 16}, color: "#39424d", borde: T0}, pieza(pre + "e", [[-30, -62], [-18, -62], [-18, -88], [-30, -88]], "#39424d")]}];
// foco de obra sobre tripode, con su haz (gira: grados)
export const foco = (pre, gira, largo = 520) => [...[-34, 34, 3].map((x, i) => tinta(pre + "t" + i, [[0, -190], [x * 0.47, -90], [x, 0]], 6, "#20242c", 2)),
    {nombre: pre + "h", en: [0, -200], rotacion: gira, pivote: [0, 0], partes: [
        {nombre: pre + "hz", mezcla: "suma", color: "#fff0c8", borde: T0, poligono: [[-18, 0], [18, 0], [150, -largo], [-150, -largo]], degradado: vertical(0, -largo, [[0, "rgba(255,240,200,0.42)"], [0.5, "rgba(255,230,170,0.12)"], [1, "rgba(255,220,150,0)"]])},
        pieza(pre + "c", [[-26, 12], [26, 12], [22, -10], [-22, -10]], "#2c333d"), pieza(pre + "l", [[-21, -10], [21, -10], [19, -16], [-19, -16]], "#fff3d0")]}];

// ------------------------------------------------------------------ buzo que nada hacia la derecha (largo ~300, centro en la cintura)
// carga: null | "tanques" | "nino"
export function buzoNada(pre, {fin, carga = null, per = 1300, traje = "#1c3450", casco = "#a33a22", haz = 1} = {}) {
    const TS = mezcla(traje, "#03060c", 0.45), TL = mezcla(traje, "#7fd0dc", 0.45), G = "#0a0f18";
    const miembro = (n, l, g, c, extra = []) => [pieza(pre + n + "l", cinta(curva(l, 4, false), (u) => g * (1 - 0.3 * u) + 1.6).map(([x, y]) => [x, y - 1.4]), TL), pieza(pre + n, cinta(curva(l, 4, false), (u) => g * (1 - 0.3 * u)), c), ...extra];
    const aleta = (n, d) => ({nombre: pre + n + "p", pivote: [-174, 0], claves: {rotacion: vaiven(16, -16, per, fin, d - per * 0.34)}, partes: [
        pieza(pre + n + "al", curva([[-170, -7], [-200, -13], [-236, -17, 1], [-230, 10, 1], [-196, 9], [-170, 7]], 4), "#c9862a"), tinta(pre + n + "a2", [[-178, 0], [-206, -1], [-230, -3]], 3, "#7c4c12")]});
    const pierna = (n, d, c) => ({nombre: pre + n, pivote: [-52, 0], claves: {rotacion: vaiven(-9, 11, per, fin, d)}, partes: [...miembro(n + "m", [[-48, 0], [-84, 3], [-118, 0]], 17, c),
        {nombre: pre + n + "r", pivote: [-116, 0], claves: {rotacion: vaiven(12, -10, per, fin, d - per * 0.2)}, partes: [...miembro(n + "c", [[-112, 0], [-150, 1], [-176, 0]], 12, c), aleta(n, d)]}]});
    const tanque = (n, x, y, l = 92, c = "#c9cdd2") => [pieza(pre + n, curva([[x, y - 13], [x + l - 16, y - 13], [x + l, y], [x + l - 16, y + 13], [x, y + 13], [x - 6, y]], 4), c, {degradado: cel([0, y + 13], [0, y - 13], 0.4, mezcla(c, "#0a1420", 0.6), c, "#f2f5f7", 0.84)}),
        pieza(pre + n + "v", [[x + l - 2, y - 5], [x + l + 12, y - 5], [x + l + 12, y + 5], [x + l - 2, y + 5]], G), ...[0.25, 0.65].map((u, i) => pieza(pre + n + "b" + i, [[x + l * u, y - 13.5], [x + l * u + 5, y - 13.5], [x + l * u + 5, y + 13.5], [x + l * u, y + 13.5]], G))];
    // el niño, dormido, con mascara completa; el buzo lo lleva del arnes
    const nino = carga !== "nino" ? [] : [{nombre: pre + "ni", pivote: [0, 60], claves: {rotacion: vaiven(-1.4, 1.6, 3100, fin)}, partes: [
        ...tanque("nt", -40, 96, 80, "#7fae6a"), ...miembro("np", [[-34, 66], [-84, 72], [-132, 66]], 14, "#33507e"), ...miembro("nq", [[-30, 74], [-80, 82], [-126, 80]], 13, "#25406a"),
        pieza(pre + "nc", curva([[-40, 52], [10, 46], [56, 50], [62, 66], [50, 84], [4, 88], [-40, 82]], 4), "#3c5f94", {degradado: cel([0, 90], [0, 46], 0.4, "#243c64", "#3c5f94", "#6f93c4", 0.86)}), ...miembro("nb", [[46, 62], [16, 76], [-12, 78]], 9, "#2f4c7c"),
        pieza(pre + "nh", curva([[58, 48], [84, 36], [108, 44], [114, 62], [104, 80], [78, 84], [60, 74]], 4), "#141b2a"), pieza(pre + "nf", curva([[84, 42], [104, 46], [110, 62], [102, 76], [84, 78], [78, 60]], 4), PIELES[0][0]),
        tinta(pre + "ne", [[92, 54], [94, 58], [92, 62]], 2.6, PE), pieza(pre + "nm", curva([[82, 40], [106, 42], [116, 60], [106, 80], [82, 82], [76, 60]], 4), "rgba(150,226,236,0.34)"),
        pieza(pre + "ns", cinta(curva([[82, 40], [106, 42], [116, 60], [106, 80], [82, 82], [76, 60], [82, 40]], 4, false), () => 2.2), "#0d131d"), {nombre: pre + "nr", en: [108, 72], circulo: {r: 8, lados: 12}, color: "#2c3a4c", borde: T0}]}];
    const extra = carga !== "tanques" ? [] : [...tanque("x1", -30, 58), ...tanque("x2", -14, 84)];
    const TORSO = curva([[-60, -16], [0, -25], [56, -22], [72, -4], [54, 16], [0, 18], [-60, 14]], 4);
    const bb = [[48, 6], [66, 34], [104, carga === "nino" ? 46 : 40]], ba = carga === "nino" ? [[46, -2], [36, 30], [52, 56]] : carga === "tanques" ? [[46, 0], [20, 30], [14, 54]] : [[46, 0], [84, 24], [132, 18]];
    return [pierna("lb", per / 2, TS), ...miembro("bb", bb, 11, TS), ...extra, ...nino, ...tanque("t", -30, 24, 92, "#d8b13c"), pierna("la", 0, traje),
        pieza(pre + "tol", TORSO.map(([x, y]) => [x, y - 2]), TL), pieza(pre + "to", TORSO, traje), tinta(pre + "ar", [[-40, -18], [-34, 0], [-38, 14]], 7, G), tinta(pre + "as", [[30, -24], [36, -4], [30, 16]], 7, G),
        pieza(pre + "cu", curva([[58, -18], [88, -26], [90, 2], [62, 8]], 4), TS), pieza(pre + "ca", curva([[78, -24], [98, -32], [122, -22], [126, -4], [112, 10], [86, 8]], 4), TS),
        pieza(pre + "ma", curva([[112, -20], [127, -17], [130, -4], [116, -1]], 3), "#9fe6ee"), pieza(pre + "re", curva([[118, 2], [134, 2], [134, 13], [116, 12]], 3), G), tinta(pre + "mg", [[124, 12], [100, 28], [60, 22]], 5, G),
        pieza(pre + "co", curva([[74, -18], [80, -40], [104, -46], [124, -32], [126, -20, 1], [100, -24]], 4), casco),
        ...(haz ? [{nombre: pre + "hz", mezcla: "suma", pivote: [128, -36], claves: {rotacion: vaiven(-2, 4, 2900, fin)}, color: "#ffe9b8", borde: T0, poligono: [[128, -42], [128, -30], [560, 90], [560, -150]],
            degradado: {tipo: "lineal", de: [128, 0], a: [560, 0], colores: [[0, `rgba(255,236,190,${r2(0.62 * haz)})`], [0.4, `rgba(255,226,160,${r2(0.24 * haz)})`], [1, "rgba(255,220,150,0)"]]}}] : []),
        pieza(pre + "li", curva([[108, -48], [130, -46], [132, -32], [110, -32]], 2), G), {nombre: pre + "lu", en: [132, -39], elipse: [4, 7], color: "#fff3d0", borde: T0},
        ...miembro("ba", ba, 12, traje, [{nombre: pre + "mh", en: ba[2], circulo: {r: 9, lados: 12}, color: G, borde: T0}])];
}

// hoja de cuaderno con garabatos (no imita ninguna carta real)
export function carta(pre, sem = 3, e = 1) {
    const z = azarDe(sem * 991), q = (l) => l.map(([x, y]) => [x * e, y * e]);
    return [pieza(pre + "s", q([[-92, -122], [108, -116], [106, 138], [-96, 134]]), "rgba(2,4,10,0.35)"),
        pieza(pre + "h", q([[-100, -130], [100, -126], [98, 130], [-102, 126]]), "#f3ead2", {degradado: vertical(-130 * e, 130 * e, [[0, "#f8f1de"], [1, "#e2d4b2"]])}),
        ...Array.from({length: 9}, (_, i) => pieza(pre + "r" + i, cinta(q([[-98, -92 + i * 24], [98, -90 + i * 24]]), () => 0.8 * e), "#a9bccb")), pieza(pre + "m", cinta(q([[-72, -128], [-74, 126]]), () => e), "#d98a80"),
        ...Array.from({length: 7}, (_, i) => { const l = [], w = 70 + 90 * z(); for (let x = 0; x <= w; x += 9) l.push([-62 + x, -98 + i * 24 - z() * 11 * (x % 18 ? 1 : 0.1)]); return pieza(pre + "g" + i, cinta(q(l), () => 1.5 * e), "#2b3f73"); }),
        pieza(pre + "c", q(curva([[56, 96, 1], [38, 78], [44, 66], [56, 74, 1], [68, 66], [74, 78]], 4)), "#c2412e")];
}
export const luz = (n, e = 1) => [{nombre: n + "h", circulo: {r: 26 * e, lados: 20}, color: "#ffc46a", borde: T0, degradado: radial([0, 0], 26 * e, [[0, "rgba(255,206,120,0.85)"], [1, "rgba(255,170,80,0)"]])}, {nombre: n + "c", circulo: {r: 4.5 * e, lados: 12}, color: "#fff0cc", borde: T0}];
