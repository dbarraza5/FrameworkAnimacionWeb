// "El traje nuevo del emperador": los lugares en papel recortado (estilo elegido en la fase 2).
// Cada funcion devuelve objetos en coordenadas del cuadro (720 × 1280; el piso donde se paran las figuras, y ~1050);
// cueva/montar.mjs los lleva a su sitio. Todo lleva sombra de papel (conSombra).
import {r1, T0} from "../enfield/base.mjs";
import {curva, pieza, tinta} from "../anime/dibujo.mjs";
import {aldeano, casa, guirnalda, mezcla} from "./personajes.mjs";
const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);
const R = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, rect: [x0, y0, x1, y1], color, borde: T0, ...extra});
const C = (n, x, y, r, color, lados = 16, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], circulo: {r, lados}, color, borde: T0, ...extra});
const vert = (y0, y1, colores) => ({tipo: "lineal", de: [0, y0], a: [0, y1], colores});
let s = 1837; export const azar = (sem) => { if (sem) s = sem; s = (s * 16807) % 2147483647; return s / 2147483647; };

// sombra de papel: la misma figura, oscura y translucida, corrida unos px (sigue las mismas claves)
const oscura = (o, a = 0.32) => ({...o, nombre: o.nombre + "_s", ...(o.color ? {color: `rgba(20,14,10,${a})`, degradado: undefined, mezcla: undefined} : {}), ...(o.partes ? {partes: o.partes.map((p) => oscura(p, a))} : {})});
export const conSombra = (o, dx = 7, dy = 9) => [{...oscura(o), en: [o.en[0] + dx, o.en[1] + dy], ...(o.claves ? {claves: {...o.claves,
    ...(o.claves.x ? {x: o.claves.x.map(([t, v, i]) => [t, r1(v + dx), ...(i ? [i] : [])])} : {}), ...(o.claves.y ? {y: o.claves.y.map(([t, v, i]) => [t, r1(v + dy), ...(i ? [i] : [])])} : {})}} : {})}, o];
const G = (nombre, en, partes, extra = {}) => ({nombre, en, partes, ...extra});
// brillo de vela o de ventana (suma de luz)
export const brillo = (n, x, y, r, a, rgb = "255,214,150") => ({nombre: n, en: [r1(x), r1(y)], partes: [{nombre: n + "_g", circulo: {r, lados: 28}, color: "#ffffff", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]}}]});

// ================================================================ ambiente (piezas chicas de utileria: bordes y fondos, nunca sobre las figuras)
// caja redonda de sombreros, vista de costado: cuerpo, tapa y cinta (rayas opcionales); abierta = sin tapa puesta
const sombrerera = (n, x, y, w, h, c, cin, {rayas = null, abierta = false} = {}) => G(n, [x, y], [R(n + "_c", -w / 2, -h, w / 2, 0, c),
    ...(rayas ? Array.from({length: Math.floor(w / 18)}, (_, i) => R(`${n}_ry${i}`, -w / 2 + 6 + i * 18, -h + 4, -w / 2 + 12 + i * 18, -2, rayas)) : []),
    ...(abierta ? [P(n + "_tapa", [[w / 2 - 4, 0], [w / 2 + 10, -h - 6], [w / 2 + 22, -h - 2], [w / 2 + 8, 2]], mezcla(c, "#000000", 0.15)),
        P(n + "_papel", curva([[-w / 2 + 4, -h + 2], [-w / 4, -h - 16], [0, -h - 6], [w / 4, -h - 18], [w / 2 - 6, -h + 2]], 3), "#f4efe4")]
        : [R(n + "_t", -w / 2 - 5, -h - 10, w / 2 + 5, -h + 4, mezcla(c, "#000000", 0.12)), R(n + "_ci", -5, -h - 10, 5, 0, cin)])]);
// pieza de tela enrollada, acostada: cuerpo y la punta con el enrollado
const rolloTela = (n, x, y, l, r, c) => G(n, [x, y], [R(n + "_c", 0, -r, l, r, c), tinta(n + "_p", [[l * 0.2, -r + 3], [l * 0.85, -r + 4]], 3, mezcla(c, "#ffffff", 0.25)),
    C(n + "_e", l, 0, r, mezcla(c, "#ffffff", 0.18), 14), C(n + "_e2", l, 0, r * 0.45, mezcla(c, "#000000", 0.18), 10)]);
// ovillo de lana: bola con dos vueltas de hilo marcadas
const ovillo = (n, x, y, r, c) => G(n, [x, y], [C(n + "_b", 0, 0, r, c, 14), tinta(n + "_h1", [[-r * 0.7, -r * 0.5], [0, -r * 0.1], [r * 0.7, r * 0.5]], 2, mezcla(c, "#000000", 0.25)),
    tinta(n + "_h2", [[-r * 0.6, r * 0.6], [0, 0], [r * 0.5, -r * 0.7]], 2, mezcla(c, "#000000", 0.2))]);
// carrete de hilo de pie: dos alas de madera y el hilo enrollado
const carrete = (n, x, y, c) => G(n, [x, y], [R(n + "_a", -9, -4, 9, 0, "#8a5a32"), R(n + "_h", -6, -24, 6, -4, c), R(n + "_b", -9, -28, 9, -24, "#8a5a32")]);
// telaraña de rincon: rayos desde la esquina y tres vueltas (lado: 1 = abre a la derecha, -1 = a la izquierda)
const telarana = (n, x, y, tam, lado = 1, col = "rgba(206,200,214,0.5)") => { const ang = [0, 22, 45, 68, 90].map((a) => a * Math.PI / 180), pt = (a, d) => [r1(lado * Math.cos(a) * d), r1(Math.sin(a) * d)];
    return G(n, [x, y], [...ang.map((a, i) => tinta(`${n}_r${i}`, [[0, 0], pt(a, tam)], 1.6, col)),
        ...[0.35, 0.62, 0.9].map((u, k) => tinta(`${n}_v${k}`, ang.map((a, i) => pt(a, tam * u * (i % 2 ? 0.9 : 1))), 1.4, col))]); };
// arbol de papel: tronco y copa de tres circulos (copa = radio)
const arbol = (n, x, y, copa, c = "#5a7a4a") => G(n, [x, y], [R(n + "_t", -copa * 0.12, -copa * 1.2, copa * 0.12, 0, "#6a4a32"),
    C(n + "_c1", -copa * 0.45, -copa * 1.45, copa * 0.7, mezcla(c, "#000000", 0.12), 14), C(n + "_c2", copa * 0.45, -copa * 1.5, copa * 0.72, c, 14), C(n + "_c3", 0, -copa * 1.95, copa * 0.75, mezcla(c, "#ffffff", 0.1), 14)]);
// paloma posada, de perfil (mira = 1 derecha, -1 izquierda)
const paloma = (n, x, y, mira = 1, esc = 1) => G(n, [x, y], [P(n + "_cu", curva([[-14, -2], [-4, -14], [10, -14], [16, -6], [8, 0]].map(([a, b]) => [a * mira, b]), 3), "#8a8c96"),
    P(n + "_ala", [[-12 * mira, -6], [-2 * mira, -13], [8 * mira, -9], [-4 * mira, -3]], "#6a6c78"), C(n + "_ca", 14 * mira, -18, 6, "#7a7c88", 10),
    P(n + "_pi", [[19 * mira, -19], [24 * mira, -17], [19 * mira, -16]], "#c89a5a"), P(n + "_co", [[-14 * mira, -4], [-24 * mira, -2], [-22 * mira, 2], [-12 * mira, 0]], "#5a5c68")], {escala: esc});

// ================================================================ piso de baldosas en rombo (salones del palacio)
const baldosas = (n, y0, y1, c1, c2) => G(n, [0, 0], [R(n + "_b", -400, y0, 1120, y1, c1),
    ...Array.from({length: 24}, (_, i) => { const x = -400 + i * 70; return P(`${n}_r${i}`, [[x, y0], [x + 35, (y0 + y1) / 2], [x, y1], [x - 35, (y0 + y1) / 2]], c2); }),
    R(n + "_z", -400, y0 - 8, 1120, y0, mezcla(c1, "#000000", 0.35))]);

// ================================================================ el salon del ropero: el ropero enorme abierto, el espejo de cuerpo entero, la alfombra
export function salonRopero({espejoX = 520, ambiente = true} = {}) {
    const l = [];
    l.push(G("pared", [0, 0], [R("pa", -400, -200, 1120, 1000, "#e8d8b4", {degradado: vert(-200, 1000, [[0, "#d8c49c"], [1, "#f0e4c4"]])}),
        // boiserie: paneles con moldura
        ...Array.from({length: 6}, (_, i) => R(`pan${i}`, -340 + i * 250, 560, -170 + i * 250, 900, "rgba(0,0,0,0)", {borde: "#b8a47c"})),
        R("friso", -400, 520, 1120, 536, "#c8b48a"), R("cornisa", -400, 40, 1120, 70, "#c8b48a")]));
    l.push(baldosas("piso", 1000, 1500, "#d8ccb4", "#b8a88c"));
    // cortinas rojas arriba
    l.push(...conSombra(G("cortina", [0, 0], [P("co_i", curva([[-400, -200], [80, -200], [60, 60], [-20, 180], [-120, 120], [-400, 140]], 4), "#8a2232"),
        P("co_d", curva([[640, -200], [1120, -200], [1120, 140], [840, 120], [720, 180], [660, 60]], 4), "#8a2232"),
        tinta("co_l", [[-400, 130], [-120, 110], [-20, 170], [60, 54]], 6, "#d8b04a"), tinta("co_l2", [[660, 54], [720, 170], [840, 110], [1120, 130]], 6, "#d8b04a")]), 6, 8));
    // el ropero: puertas abiertas, barra con trajes de colores, sombreros arriba, zapatos abajo
    const TRAJES = ["#a8283a", "#2e4a7a", "#3a6a4a", "#d8a84a", "#6a2a6a", "#e8e0d0", "#2a2a3a", "#c86a3a", "#4a8aa8", "#8a2a2a"];
    l.push(...conSombra(G("ropero", [-60, 1000], [
        R("rp_f", -260, -760, 260, 0, "#6a3e22"), R("rp_i", -230, -720, 230, -20, "#3a2214"),
        P("rp_cor", [[-290, -760], [290, -760], [270, -820], [-270, -820]], "#7a4a2a"),
        R("rp_barra", -220, -620, 220, -612, "#d8b04a"),
        ...TRAJES.map((c, i) => { const x = -200 + i * 44;
            return G(`traje${i}`, [x, -612], [P(`tr${i}`, curva([[-4, 0], [4, 0], [22, 20], [24, 200], [-24, 200], [-22, 20]], 3), c),
                tinta(`tr${i}_b`, [[0, 16], [0, 196]], 2, mezcla(c, "#000000", 0.35)), P(`tr${i}_p`, [[-6, -14], [6, -14], [2, 0], [-2, 0]], "#d8b04a")]); }),
        R("rp_est", -220, -700, 220, -690, "#7a4a2a"),
        ...[-170, -60, 60, 170].map((x, i) => P(`somb${i}`, [[x - 34, -700], [x + 34, -700], [x + 24, -712], [x + 14, -740], [x - 14, -740], [x - 24, -712]], ["#2a2a3a", "#a8283a", "#3a6a4a", "#6a2a6a"][i])),
        R("rp_est2", -220, -150, 220, -140, "#7a4a2a"),
        ...Array.from({length: 7}, (_, i) => P(`zap${i}`, curva([[-190 + i * 60, -150], [-158 + i * 60, -150], [-150 + i * 60, -162], [-188 + i * 60, -164]], 2), ["#a8323a", "#1c1a1e", "#d8b04a", "#2e4a7a"][i % 4])),
        // las puertas abiertas (de costado, en angulo)
        P("rp_pi", [[-260, -760], [-360, -720], [-360, -30], [-260, 0]], "#7a4a2a"), P("rp_pd", [[260, -760], [360, -720], [360, -30], [260, 0]], "#7a4a2a"),
        C("rp_ti", -340, -380, 7, "#d8b04a", 10), C("rp_td", 340, -380, 7, "#d8b04a", 10)]), 10, 10));
    // ambiente: sombrereras arriba del ropero, telas en el fondo del ropero, sombrerera abierta y zapatos de hebilla en el piso
    if (ambiente) l.push(...conSombra(sombrerera("somb_a", 84, 180, 84, 46, "#ece0c8", "#a8283a"), 5, 6), ...conSombra(sombrerera("somb_b", 172, 180, 62, 34, "#3a5a6a", "#d8b04a"), 5, 6),
        ...conSombra(G("telas_rp", [0, 0], [rolloTela("rt1", -150, 962, 190, 18, "#6a8aa8"), rolloTela("rt2", -110, 924, 170, 17, "#c8a060"),
            ...["#8a2a3a", "#e8e0d0", "#3a6a4a"].map((c, i) => R(`dobl${i}`, 96 - i * 3, 966 - i * 14, 160 + i * 2, 980 - i * 14, c))]), 4, 4),
        ...conSombra(sombrerera("somb_c", 66, 1006, 70, 40, "#d8c0d0", "#6a2a6a", {abierta: true}), 5, 5),
        ...conSombra(G("zapatos_p", [0, 1006], [0, 26].map((d, i) => G(`zp${i}`, [138 + d, 0], [P(`zp${i}_c`, curva([[-14, 0], [-12, -12], [2, -14], [18, -6], [20, 0]], 3), "#2a2a3a"),
            R(`zp${i}_t`, -14, -4, -8, 6, "#2a2a3a"), R(`zp${i}_h`, 0, -14, 8, -8, "#d8b04a")]))), 4, 4));
    // ambiente: biombo plegado a la derecha (detras del espejo) con una tela colgada, y una peluca en su soporte sobre un velador
    if (ambiente) l.push(...conSombra(G("biombo", [0, 1004], [
        P("bi_1", curva([[600, 0], [600, -470], [630, -490, 1], [662, -470, 1], [662, -30, 1]], 3), "#6a7a5a"), P("bi_2", [[662, -30], [662, -470], [722, -450], [722, 0]], "#56664a"),
        P("bi_3", curva([[722, 0], [722, -450, 1], [752, -476], [790, -456, 1], [790, -20, 1]], 3), "#6a7a5a"),
        ...[[612, 650], [674, 710], [734, 778]].map(([a, b], i) => P(`bi_m${i}`, [[a, -60], [b, -60], [b, -420], [a, -420]], "rgba(0,0,0,0)", {borde: "#c8bc94"})),
        tinta("bi_rama", [[618, -150], [636, -230], [628, -300], [644, -380]], 4, "#c8bc94"), tinta("bi_rama2", [[634, -250], [652, -270]], 3, "#c8bc94"),
        P("bi_tela", curva([[656, -478], [700, -462], [708, -330], [690, -250], [676, -320], [660, -400]], 3), "#c8b0d0")]), 7, 8),
        ...conSombra(G("velador", [694, 1004], [R("vd_t", -40, -168, 40, -156, "#7a4a2a"), R("vd_p", -5, -156, 5, -14, "#6a3e22"), P("vd_pie", [[-30, 0], [0, -18], [30, 0], [24, 0], [0, -10], [-24, 0]], "#6a3e22"),
            R("pl_p", -3, -230, 3, -168, "#8a6a4a"), R("pl_b", -16, -174, 16, -168, "#8a6a4a"), C("pl_cab", 0, -258, 22, "#c8a880", 16),
            ...[[-14, -276, 16], [6, -284, 17], [20, -266, 13], [-22, -254, 12], [22, -246, 11], [-20, -236, 10], [20, -228, 10]].map(([x, y, r], i) => C(`pl_r${i}`, x, y, r, "#ece8e0", 12)),
            P("pl_cola", [[-6, -234], [6, -234], [4, -196], [-4, -196]], "#d8d4cc"), P("pl_lazo", [[-12, -232], [12, -232], [0, -222]], "#2a2a3a")]), 6, 7));
    // el espejo de cuerpo entero con marco dorado
    l.push(...conSombra(G("espejo", [espejoX, 1000], [
        P("es_m", curva([[-110, -20], [-120, -500], [-80, -620], [0, -660], [80, -620], [120, -500], [110, -20]], 4), "#d8a83a"),
        P("es_v", curva([[-90, -40], [-100, -490], [-66, -594], [0, -628], [66, -594], [100, -490], [90, -40]], 4), "#a8c8d8", {degradado: {tipo: "lineal", de: [-100, -600], a: [100, -40], colores: [[0, "#d4e8f0"], [0.5, "#9cbccc"], [1, "#7a9aaa"]]}}),
        P("es_b1", [[-60, -560], [-30, -580], [40, -120], [10, -100]], "rgba(255,255,255,0.28)"),
        P("es_pi", [[-80, -20], [80, -20], [60, 0], [-60, 0]], "#b8882a")]), 8, 10));
    // la alfombra y un taburete
    l.push(P("alfombra", [[60, 1040], [700, 1040], [780, 1200], [-20, 1200]], "#7a2a3a"), P("alf_b", [[90, 1052], [670, 1052], [740, 1188], [10, 1188]], "rgba(216,176,74,0)", {borde: "#d8b04a"}));
    l.push(...conSombra(G("taburete", [250, 1060], [R("ta_a", -50, -64, 50, -40, "#8a2a3a"), R("ta_p1", -44, -40, -36, 0, "#6a3e22"), R("ta_p2", 36, -40, 44, 0, "#6a3e22")]), 6, 6));
    // la araña de velas
    l.push(...conSombra(G("arana", [360, 140], [tinta("ar_c", [[0, -340], [0, 0]], 3, "#8a6a2a"), P("ar_b", curva([[-90, 0], [90, 0], [60, 30], [-60, 30]], 3), "#d8b04a"),
        ...[-80, -40, 0, 40, 80].map((x, i) => R(`ar_v${i}`, x - 5, -30, x + 5, 0, "#f4ead6")), ...[-80, -40, 0, 40, 80].map((x, i) => C(`ar_l${i}`, x, -38, 6, "#ffd890", 8))]), 6, 8),
        brillo("ar_brillo", 360, 110, 260, 0.22));
    return l;
}

// ================================================================ el salon del trono: el trono sobre una tarima, la alfombra roja, columnas y estandartes
export function salonTrono({ambiente = true} = {}) {
    const l = [];
    l.push(G("pared", [0, 0], [R("pa", -400, -200, 1120, 1000, "#c8a888", {degradado: vert(-200, 1000, [[0, "#a88868"], [1, "#d8bc98"]])}),
        // dos ventanales altos con luz
        ...[60, 660].map((x, i) => P(`vn${i}`, curva([[x - 70, 760], [x - 70, 260], [x, 170, 1], [x + 70, 260], [x + 70, 760]], 3), "#cfe4f0")),
        ...[60, 660].map((x, i) => tinta(`vnc${i}`, [[x, 180], [x, 760]], 4, "#a88868")), ...[60, 660].map((x, i) => tinta(`vnh${i}`, [[x - 70, 470], [x + 70, 470]], 4, "#a88868"))]));
    l.push(baldosas("piso", 980, 1500, "#b8a080", "#9a8264"));
    // la luz de los ventanales sobre el piso
    l.push(...[60, 660].map((x, i) => G(`haz${i}`, [0, 0], [P(`hz${i}`, [[x - 70, 760], [x + 70, 760], [x + 240 - i * 340, 1280], [x - 20 - i * 340, 1280]], "rgba(255,246,220,0.16)", {mezcla: "suma"})])));
    // columnas
    for (const [i, x] of [[0, -150], [1, 870]]) l.push(...conSombra(G(`col${i}`, [x, 980], [R(`cl${i}`, -50, -1100, 50, 0, "#e8dcc4"),
        ...[-30, -10, 10, 30].map((d, k) => tinta(`clr${i}_${k}`, [[d, -1080], [d, -20]], 2, "#c8bca4")), R(`clb${i}`, -66, -30, 66, 0, "#d8ccb4"), R(`clc${i}`, -66, -1100, 66, -1060, "#d8ccb4")]), 8, 8));
    // estandartes con una corona (emblema inventado, sin escudo real)
    for (const [i, x] of [[0, 220], [1, 500]]) l.push(...conSombra(G(`est${i}`, [x, 90], [P(`es${i}`, [[-60, 0], [60, 0], [60, 330], [0, 380], [-60, 330]], "#8a2232"),
        tinta(`esb${i}`, [[-60, 6], [60, 6]], 6, "#d8b04a"), P(`esc${i}`, [[-30, 190], [-34, 140], [-14, 160], [0, 130], [14, 160], [34, 140], [30, 190]], "#d8b04a")]), 6, 8));
    // la tarima con escalones y el trono
    l.push(...conSombra(G("tarima", [360, 980], [R("ta1", -260, -40, 260, 0, "#8a2232"), R("ta2", -200, -80, 200, -40, "#9a2a3a"), tinta("tab", [[-260, -40], [260, -40]], 4, "#d8b04a"), tinta("tab2", [[-200, -80], [200, -80]], 4, "#d8b04a")]), 8, 8));
    l.push(...conSombra(G("trono", [360, 900], [
        P("tr_resp", curva([[-90, 0], [-100, -360], [-60, -440], [0, -470, 1], [60, -440], [100, -360], [90, 0]], 4), "#d8a83a"),
        P("tr_tap", curva([[-66, -40], [-74, -330], [-44, -396], [0, -420], [44, -396], [74, -330], [66, -40]], 4), "#a8283a"),
        P("tr_cor", [[-30, -430], [-34, -480], [-14, -460], [0, -496], [14, -460], [34, -480], [30, -430]], "#e2b23c"),
        R("tr_as", -110, -140, 110, -100, "#d8a83a"), R("tr_coj", -100, -160, 100, -136, "#a8283a"),
        R("tr_bi", -120, -220, -96, -100, "#c8982a"), R("tr_bd", 96, -220, 120, -100, "#c8982a"),
        R("tr_pi", -110, -100, -90, 0, "#b8882a"), R("tr_pd", 90, -100, 110, 0, "#b8882a")]), 10, 10));
    // la alfombra roja hacia la camara
    l.push(P("alfombra", [[260, 980], [460, 980], [640, 1300], [80, 1300]], "#9a2232"), tinta("alf_i", [[266, 984], [92, 1296]], 4, "#d8b04a"), tinta("alf_d", [[454, 984], [628, 1296]], 4, "#d8b04a"));
    // ambiente (a los costados, nunca sobre el trono ni la alfombra): consola con un cofre y un naranjo en maceta a la izquierda; candelabro de pie a la derecha
    if (ambiente) l.push(
        ...conSombra(G("consola", [36, 984], [R("cs_t", -52, -122, 52, -110, "#c8982a"), P("cs_fa", curva([[-48, -110], [48, -110], [40, -92], [0, -84], [-40, -92]], 3), "#b8882a"),
            tinta("cs_pi", [[-40, -100], [-30, -50], [-44, 0]], 7, "#a8782a"), tinta("cs_pd", [[40, -100], [30, -50], [44, 0]], 7, "#a8782a"),
            G("cofre", [-4, -122], [R("cf_c", -34, -36, 34, 0, "#6a2a22"), P("cf_t", curva([[-36, -36], [-30, -54], [0, -60], [30, -54], [36, -36]], 3), "#7a3a2a"),
                R("cf_b1", -24, -58, -18, 0, "#d8b04a"), R("cf_b2", 18, -58, 24, 0, "#d8b04a"), R("cf_ce", -6, -40, 6, -26, "#d8b04a")])]), 6, 7),
        ...conSombra(G("naranjo", [118, 996], [P("nj_m", [[-30, -62], [30, -62], [22, 0], [-22, 0]], "#b8683a"), R("nj_b", -34, -68, 34, -58, "#a85a32"),
            R("nj_t", -4, -130, 4, -64, "#6a4a32"), C("nj_c", 0, -160, 44, "#4a6a3a", 18), C("nj_c2", -14, -172, 28, "#5a7a46", 14),
            ...[[-20, -150], [14, -176], [22, -140], [-6, -190], [-28, -176]].map(([x, y], i) => C(`nj_f${i}`, x, y, 5, "#e0903a", 8))]), 6, 7),
        ...conSombra(G("candelabro", [664, 992], [P("cd_pie", [[-34, 0], [0, -30], [34, 0]], "#c8982a"), R("cd_v", -5, -380, 5, -24, "#c8982a"), C("cd_n", 0, -220, 10, "#d8a83a", 10),
            tinta("cd_br", [[-46, -420], [-40, -396], [0, -386], [40, -396], [46, -420]], 6, "#c8982a"),
            ...[-46, 0, 46].map((x, i) => G(`cd_s${i}`, [x, i === 1 ? -390 : -420], [R(`cd_pl${i}`, -10, -4, 10, 2, "#d8a83a"), R(`cd_ve${i}`, -5, -44, 5, -4, "#f4ead6")]))]), 6, 8));
    l.push(brillo("luz_v0", 60, 450, 300, 0.12, "255,246,220"), brillo("luz_v1", 660, 450, 300, 0.12, "255,246,220"));
    return l;
}

// ================================================================ el taller de noche: dos telares vacios, velas, los sacos de seda y de oro
export function telar(n, x, y, {escala = 1} = {}) {
    // un telar de madera SIN hilos: el marco, los rodillos, el peine y el pedal; adelante se ve el vacio
    const M = "#8a5a32", M2 = "#6a4222";
    return G(n, [x, y], [R(n + "_pi", -150, -380, -136, 0, M2), R(n + "_pd", 136, -380, 150, 0, M2), R(n + "_pi2", -120, -330, -108, 0, M), R(n + "_pd2", 108, -330, 120, 0, M),
        R(n + "_sup", -160, -394, 160, -378, M), R(n + "_r1", -140, -300, 140, -284, M2), C(n + "_r1i", -140, -292, 10, M), C(n + "_r1d", 140, -292, 10, M),
        R(n + "_peine", -120, -220, 120, -206, M), ...Array.from({length: 11}, (_, i) => R(`${n}_pe${i}`, -116 + i * 23, -206, -114 + i * 23, -180, M2)),
        R(n + "_r2", -140, -110, 140, -94, M2), C(n + "_r2i", -140, -102, 10, M), C(n + "_r2d", 140, -102, 10, M),
        R(n + "_banco", -60, -70, 60, -58, M2), R(n + "_ped", -40, -14, 40, -6, M2)], {escala});
}
export function tallerNoche({ambiente = true} = {}) {
    const l = [];
    l.push(G("pared", [0, 0], [R("pa", -400, -200, 1120, 1020, "#3a3040", {degradado: vert(-200, 1020, [[0, "#241c2a"], [1, "#4a3c46"]])}),
        ...Array.from({length: 5}, (_, i) => R(`viga${i}`, -400 + i * 380, -200, -370 + i * 380, 1020, "#2a2026")),
        R("viga_h", -400, 120, 1120, 150, "#2a2026")]));
    l.push(G("piso", [0, 0], [R("pi", -400, 1000, 1120, 1500, "#4a3a32"), ...Array.from({length: 8}, (_, i) => R(`pit${i}`, -400, 1030 + i * 50, 1120, 1033 + i * 50, "#3a2c26"))]));
    // ventana con la luna
    l.push(G("ventana", [560, 330], [R("vn_m", -110, -130, 110, 130, "#2a2026"), R("vn", -96, -116, 96, 116, "#1a2a4a"), C("luna", 40, -50, 30, "#f4ecc8", 20),
        tinta("vn_c", [[0, -116], [0, 116]], 6, "#2a2026"), tinta("vn_h", [[-96, 0], [96, 0]], 6, "#2a2026")]), brillo("luna_b", 600, 280, 140, 0.18, "220,230,255"));
    // los sacos de seda y de oro (al fondo, a escondidas) y los rollos de tela fina
    l.push(...conSombra(G("botin", [-200, 1000], [
        P("saco1", curva([[-90, 0], [-100, -120], [-60, -180], [-40, -200], [-20, -180], [20, -120], [10, 0]], 4), "#a88a5a"), tinta("saco1_a", [[-56, -176], [-24, -178]], 6, "#6a4a2a"),
        P("saco2", curva([[0, 0], [-10, -100], [30, -150], [50, -164], [70, -150], [100, -100], [90, 0]], 4), "#b89a6a"), tinta("saco2_a", [[34, -146], [66, -148]], 6, "#6a4a2a"),
        ...Array.from({length: 9}, (_, i) => C(`moneda${i}`, 100 + (i % 5) * 16, -6 - Math.floor(i / 5) * 12, 8, "#e2b23c", 10)),
        ...["#c86a8a", "#6a8ac8", "#d8a84a", "#8ac86a"].map((c, i) => G(`rollo${i}`, [-140 + i * 4, -230 - i * 40], [R(`ro${i}`, -70, -18, 70, 18, c), C(`ro${i}_p`, 70, 0, 18, mezcla(c, "#ffffff", 0.3), 14)]))]), 8, 8));
    // la mesa con las velas
    l.push(...conSombra(G("mesa", [560, 1000], [R("me", -120, -150, 120, -134, "#6a4222"), R("me_p1", -110, -134, -98, 0, "#4a2c16"), R("me_p2", 98, -134, 110, 0, "#4a2c16"),
        ...[-60, 0, 50].map((x, i) => G(`vela${i}`, [x, -150], [R(`ve${i}`, -7, -50 - i * 10, 7, 0, "#f4ead6"), P(`ll${i}`, curva([[0, -78 - i * 10], [7, -60 - i * 10], [0, -52 - i * 10], [-7, -60 - i * 10]], 3), "#ffcc5a"),
            R(`pl${i}`, -16, -4, 16, 0, "#b8882a")]))]), 6, 8));
    // ambiente: un taller de tejedores de verdad (en la pared y bajo la mesa; nada delante del telar)
    if (ambiente) {
        const LANAS = ["#8a4a5a", "#5a6a8a", "#a88a4a", "#6a7a5a", "#9a6a4a"];
        // percha de clavijas: madejas colgadas, tijeras grandes, la lanzadera y una carda
        l.push(...conSombra(G("percha", [0, 300], [R("pc_r", 24, -6, 336, 6, "#5a3a22"), ...[60, 128, 196, 250, 304].map((x, i) => R(`pc_c${i}`, x - 3, 0, x + 3, 12, "#3a2414")),
            ...[[60, 0, 96], [128, 1, 84], [196, 2, 104]].map(([x, c, h], i) => G(`madeja${i}`, [x, 10], [P(`md${i}`, curva([[-6, 0], [6, 0], [16, h * 0.6], [10, h], [-10, h], [-16, h * 0.6]], 3), LANAS[c]),
                tinta(`md${i}_h`, [[0, 6], [0, h - 6]], 3, mezcla(LANAS[c], "#000000", 0.25)), R(`md${i}_a`, -14, h * 0.35, 14, h * 0.35 + 6, mezcla(LANAS[c], "#ffffff", 0.25))])),
            G("tijeras", [250, 12], [C("tj_o1", -9, 8, 9, "#8a8a90", 12), C("tj_o2", 9, 8, 9, "#8a8a90", 12), C("tj_o1i", -9, 8, 4, "#2a2026", 8), C("tj_o2i", 9, 8, 4, "#2a2026", 8),
                P("tj_h1", [[-6, 14], [-1, 14], [6, 74], [3, 76]], "#a8a8b0"), P("tj_h2", [[6, 14], [1, 14], [-6, 74], [-3, 76]], "#9a9aa2")]),
            G("lanzadera", [304, 12], [tinta("lz_c", [[0, 0], [0, 10]], 2, "#3a2414"), P("lz", curva([[0, 8], [8, 30], [8, 70], [0, 92], [-8, 70], [-8, 30]], 3), "#a87a4a"), R("lz_h", -3, 36, 3, 64, "#5a3a22")])]), 5, 6),
            // repisa con ovillos y carretes (encima del telar, debajo de la percha)
            ...conSombra(G("repisa", [0, 0], [R("rs", 14, 470, 330, 482, "#5a3a22"), P("rs_m1", [[14, 482], [40, 482], [14, 508]], "#4a2c16"), P("rs_m2", [[330, 482], [304, 482], [330, 508]], "#4a2c16"),
                ovillo("ov1", 44, 452, 18, LANAS[0]), ovillo("ov2", 78, 456, 14, LANAS[3]), ovillo("ov3", 60, 428, 13, LANAS[2]),
                ...[150, 170, 190, 210].map((x, i) => carrete(`car${i}`, x, 470, LANAS[(i + 1) % 5])), P("jarra", curva([[258, 470], [252, 440], [262, 420], [284, 420], [294, 440], [288, 470]], 3), "#8a6a52"),
                R("jarra_b", 262, 414, 284, 422, "#7a5a42"), ovillo("ov4", 310, 456, 14, LANAS[4])]), 5, 6),
            telarana("tela_rs", 14, 482, 70, 1), telarana("tela_vn", 464, 214, 54, 1, "rgba(206,200,214,0.42)"),
            // sobre la mesa: carretes al costado de las velas; una devanadera de mesa (la que se usa para devanar las madejas)
            ...conSombra(G("mesa_amb", [0, 850], [carrete("car_m1", 458, 0, LANAS[1]), carrete("car_m2", 478, 0, LANAS[0]),
                G("devanadera", [664, 0], [R("dv_gr", -8, -6, 8, 22, "#4a2c16"), R("dv_e", -3, -190, 3, -6, "#7a5a32"),
                    ...[[-34, -110, 0, -176], [0, -176, 34, -110], [34, -110, 0, -44], [0, -44, -34, -110]].map(([a, b, c, d], i) => tinta(`dv_l${i}`, [[a, b], [c, d]], 3, "#8a6a42")),
                    tinta("dv_x1", [[-34, -110], [34, -110]], 3, "#8a6a42"), tinta("dv_hilo", [[-30, -104], [0, -50], [30, -104]], 2, LANAS[2])])]), 4, 5),
            // bajo la mesa: un cesto con ovillos y uno que rodo con su hilo suelto
            ...conSombra(G("cesto", [540, 1000], [ovillo("cs_o1", -22, -58, 16, LANAS[1]), ovillo("cs_o2", 6, -62, 15, LANAS[4]), ovillo("cs_o3", 26, -54, 13, LANAS[3]),
                P("cs_c", [[-50, -54], [50, -54], [40, 0], [-40, 0]], "#9a7a4a"), ...[-36, -18, 0, 18, 36].map((x, i) => tinta(`cs_m${i}`, [[x, -50], [x * 0.82, -4]], 2, "#7a5a32")),
                tinta("cs_ar", [[-50, -54], [50, -54]], 4, "#7a5a32")]), 5, 5),
            ...conSombra(ovillo("ov_suelto", 470, 990, 11, LANAS[0]), 3, 3), tinta("hilo_suelto", [[476, 996], [500, 1002], [520, 996], [534, 1000]], 2, LANAS[0]));
    }
    l.push(brillo("velas_b", 560, 800, 420, 0.3), brillo("velas_b2", 560, 790, 160, 0.35, "255,230,170"));
    // los dos telares vacios
    l.push(...conSombra(telar("telar1", 180, 1040), 10, 10));
    return l;
}

// ================================================================ la calle del desfile (la del gancho)
export function calle({dur = 8000, hasta = dur, ambiente = true} = {}) {
    const l = []; azar(1837);
    l.push(G("cielo", [0, 0], [R("cie", -1200, -400, 2400, 760, "#9cc4e4", {degradado: vert(-400, 760, [[0, "#6aa4d6"], [1, "#e4f0f0"]])})]));
    for (let i = 0; i < 5; i++) l.push(...conSombra(G(`nube${i}`, [-600 + i * 520, 120 + (i % 2) * 90], [P(`nube${i}_f`, [[-90, 20], [-70, -10], [-30, -24], [0, -40], [40, -26], [80, -14], [96, 20]], "#f8f6f0")]), 4, 6));
    l.push(...conSombra(G("palacio", [1250, 640], [R("pal_m", -260, -260, 260, 0, "#ece0c8"),
        ...[-220, 0, 220].map((x, i) => R(`pal_t${i}`, x - 50, -420, x + 50, -260, "#e4d6bc")), ...[-220, 0, 220].map((x, i) => P(`pal_c${i}`, [[x - 60, -420], [x, -540], [x + 60, -420]], "#3a5a8a"))], {escala: 0.7}), 5, 6));
    // ambiente: copas de arboles que asoman entre los tejados (detras de las casas)
    if (ambiente) for (const [k, x, y, c] of [[0, -205, 330, 22], [1, 790, 300, 26], [2, 1450, 320, 20], [3, 455, 340, 18]]) l.push(...conSombra(arbol(`arb_c${k}`, x, y - 20, c * 2.4, ["#5a7a4a", "#4a6a42", "#6a8250", "#55744a"][k]), 5, 6));
    for (let i = 0; i < 9; i++) l.push(...conSombra(G(`casa${i}`, [-700 + i * 330, 800], casa(`casa${i}`, i, 236, 380 + (i * 53) % 80), {escala: 1.35}), 8, 10));
    // ambiente: faroles de pared, carteles pegados sin letras (en las casas sin farol) y palomas en los tejados (cada casa distinta)
    if (ambiente) for (let i = 0; i < 9; i++) {
        const xc = -700 + i * 330, alto = (380 + (i * 53) % 80) * 1.35, yv = 800 - alto * 0.62, pico = 110 + (i % 3) * 20;
        if (i % 3 !== 1) { const xf = xc + (i % 2 ? 6 : -6);
            l.push(...conSombra(G(`farol${i}`, [xf, yv + 6], [tinta(`fa${i}_br`, [[0, 0], [0, -14], [18, -22]], 4, "#2a2228"), R(`fa${i}_ga`, 16, -22, 20, -8, "#2a2228"),
                P(`fa${i}_te`, [[6, -8], [30, -8], [18, -20]], "#2a2228"), P(`fa${i}_cu`, [[8, -8], [28, -8], [24, 26], [12, 26]], "#e8dca8"), tinta(`fa${i}_m`, [[18, -6], [18, 24]], 2, "#2a2228"),
                R(`fa${i}_ba`, 10, 26, 26, 32, "#2a2228")]), 4, 5)); }
        if (i % 3 === 1) { const xp = xc + (i % 2 ? -4 : 6), yp = yv + 18, rot = [-4, 3, -2, 5][i % 4], c = ["#f0e6cc", "#e8d8b8", "#f4ecd8"][i % 3];
            l.push(...conSombra(G(`cartel${i}`, [xp, yp], [P(`ct${i}`, [[-28, -36], [28, -38], [30, 36], [-26, 38]], c), P(`ct${i}_co`, [[-12, -14], [-14, -28], [-5, -20], [0, -30], [5, -20], [14, -28], [12, -14]], "#a8283a"),
                ...[0, 1, 2].map((k) => R(`ct${i}_l${k}`, -18 + (k === 2 ? 8 : 0), -4 + k * 12, 18 - (k === 1 ? 6 : 0), 0 + k * 12, "#8a7a6a")),
                P(`ct${i}_es`, [[22, 30], [30, 36], [26, 38]], mezcla(c, "#000000", 0.2))], {rotacion: rot}), 3, 4)); }
        if (i % 3 === 2 || i === 4) { const u = [0.3, 0.55][i % 2], w = 134 * 1.35;
            l.push(paloma(`pal${i}a`, xc - w * (1 - u), 800 - alto - u * pico * 1.35, 1, 1.2), ...(i !== 4 ? [paloma(`pal${i}b`, xc - w * (1 - u) + 34, 800 - alto - (u + 0.18) * pico * 1.35, -1, 1.1)] : [])); }
    }
    l.push(G("guirnaldas", [0, 0], [...guirnalda("g1", -700, 300, 330, 60), ...guirnalda("g2", 300, 1300, 350, 70), ...guirnalda("g3", 1300, 2300, 330, 60)]));
    l.push(G("vereda", [0, 0], [R("ve", -1200, 790, 2400, 900, "#b0a088")]),
        G("calle", [0, 0], [R("ca", -1200, 900, 2400, 1500, "#c4b49a"), ...Array.from({length: 7}, (_, i) => R(`ca_j${i}`, -1200, 930 + i * 60, 2400, 933 + i * 60, "#a8987e"))]));
    let k = 0;
    for (const [y, x0, paso, n, E] of [[850, -650, 74, 40, 1.12], [885, -620, 70, 42, 1.22]]) for (let i = 0; i < n; i++) {
        const x = x0 + i * paso + (azar() - 0.5) * 24, a = aldeano(`p${k}`, k, {dur, hasta, alto: 1.5 + azar() * 0.35, banderita: k % 7 === 3});
        l.push(...conSombra({...a, en: [r1(x), y], escala: r1(a.escala * E * 100) / 100}, 5, 6)); k++; }
    for (let i = 0; i < 18; i++) l.push(...conSombra(G(`poste${i}`, [-650 + i * 170, 905], [R(`poste${i}_p`, -5, -150, 5, 0, "#6a4a2a"), C(`poste${i}_b`, 0, -152, 9, "#d8b04a", 10)]), 4, 5));
    l.push(G("soga", [0, 905], Array.from({length: 17}, (_, i) => P(`soga${i}`, [[-650 + i * 170, -140], [-565 + i * 170, -118], [-480 + i * 170, -140], [-480 + i * 170, -134], [-565 + i * 170, -112], [-650 + i * 170, -134]], "#c8402e"))));
    return l;
}
// cabezas del publico en primer plano (siluetas de espaldas), abajo
export const frente = (n = 9, x0 = -500) => Array.from({length: n}, (_, i) => G(`frente${i}`, [x0 + i * 190 + (i % 2) * 40, 1330 + (i % 3) * 20], [
    P(`fr${i}_h`, [[-96, 0], [-90, -60], [-60, -92], [-24, -100], [24, -100], [60, -92], [90, -60], [96, 0]], "#2a2228"), C(`fr${i}_c`, 0, -136, 44, "#2a2228", 20),
    ...(i % 3 === 1 ? [P(`fr${i}_g`, [[-50, -150], [-44, -184], [44, -184], [50, -150]], "#2a2228")] : [])]));

// ================================================================ la ciudad desde arriba (el final): tejados en filas, la calle al medio con el desfile chiquito
export function ciudadArriba({ambiente = true} = {}) {
    const l = []; azar(1875);
    // ambiente: un rio en diagonal (con su puente donde lo cruza la calle), una plaza con fuente, un parque y la iglesia; donde estan no hay tejados
    const yRio = (x) => 960 + 0.14 * (x - 360) + 16 * Math.sin(x / 80), RIO = 26;
    const PLAZA = [120, 640, 70, 48], PARQUE = [590, 420, 80, 50];
    const dentro = ([cx, cy, rx, ry], x, y, e) => ((x - cx) / (rx + 54 * e)) ** 2 + ((y - cy) / (ry + 40 * e)) ** 2 < 1;
    const libre = (x, y, e) => !ambiente || !(Math.abs(y - yRio(x)) < RIO + 45 * e || dentro(PLAZA, x, y, e) || dentro(PARQUE, x, y, e));
    l.push(G("campo", [0, 0], [R("ca", -400, -200, 1120, 1500, "#8aa86a", {degradado: vert(-200, 1500, [[0, "#9ab87a"], [1, "#6a8a4a"]])})]));
    const XS = Array.from({length: 40}, (_, i) => -420 + i * 40);
    if (ambiente) l.push(G("rio", [0, 0], [P("rio_a", [...XS.map((x) => [x, r1(yRio(x) - RIO)]), ...XS.slice().reverse().map((x) => [x, r1(yRio(x) + RIO)])], "#5a8aa8"),
        P("rio_o", [...XS.map((x) => [x, r1(yRio(x) + RIO - 8)]), ...XS.slice().reverse().map((x) => [x, r1(yRio(x) + RIO)])], "#4a7090"),
        ...[[-200, 80], [60, 140], [470, 90], [640, 120]].map(([x, w], i) => tinta(`rio_b${i}`, [[x, r1(yRio(x) - 6 + (i % 2) * 10)], [x + w, r1(yRio(x + w) - 6 + (i % 2) * 10)]], 3, "#a8c8d8"))]));
    // la calle principal: sube desde abajo hasta el palacio
    l.push(P("calle", [[300, 120], [420, 120], [560, 1500], [160, 1500]], "#c8b89c"));
    // el palacio arriba
    l.push(...conSombra(G("palacio", [360, 130], [R("pal", -140, -110, 140, 0, "#ece0c8"), ...[-110, 0, 110].map((x, i) => P(`palc${i}`, [[x - 34, -110], [x, -180], [x + 34, -110]], "#3a5a8a"))]), 4, 5));
    // filas de tejados a los dos lados (mas chicos arriba: perspectiva)
    for (let f = 0; f < 11; f++) { const y = 200 + f * f * 9 + f * 60, e = 0.45 + f * 0.07, dx = 70 + f * 22;
        for (let i = 0; i < 6; i++) for (const lado of [-1, 1]) { const x = 360 + lado * (dx + i * 120 * e) + (azar() - 0.5) * 14, c = ["#a84a3a", "#8a3a2e", "#b8603a", "#7a4a3a"][(f + i) % 4];
            if (libre(x, y, e)) l.push(G(`tej${f}_${i}_${lado > 0 ? "d" : "i"}`, [r1(x), r1(y)], [P("t", [[-54 * e, 0], [0, -40 * e], [54 * e, 0], [54 * e, 36 * e], [-54 * e, 36 * e]], mezcla(c, "#000000", 0.25)),
                P("t2", [[-54 * e, 0], [0, -40 * e], [0, 36 * e], [-54 * e, 36 * e]], c)].map((p, k) => ({...p, nombre: `tej${f}_${i}_${lado}_${k}`})))); } }
    if (ambiente) {
        // el puente: dos pretiles de piedra a los bordes de la calle, de una orilla a la otra
        const borde = (y, lado) => 360 + lado * (60 + 140 * (y - 120) / 1380);
        for (const lado of [-1, 1]) { const xb = borde(960, lado) + lado * 8, y1 = yRio(xb) - RIO - 6, y2 = yRio(xb) + RIO + 6;
            l.push(...conSombra(G(`pretil${lado > 0 ? "d" : "i"}`, [0, 0], [P(`pr${lado > 0 ? "d" : "i"}`, [[borde(y1, lado) + lado * 2, r1(y1)], [borde(y1, lado) + lado * 14, r1(y1)], [borde(y2, lado) + lado * 14, r1(y2)], [borde(y2, lado) + lado * 2, r1(y2)]], "#b8a888")]), 3, 4)); }
        // la plaza con su fuente, y arboles alrededor
        l.push(G("plaza", [PLAZA[0], PLAZA[1]], [P("pz", Array.from({length: 24}, (_, i) => [r1(Math.cos(i * Math.PI / 12) * PLAZA[2]), r1(Math.sin(i * Math.PI / 12) * PLAZA[3])]), "#d8c8a8"),
            P("fu_b", Array.from({length: 16}, (_, i) => [r1(Math.cos(i * Math.PI / 8) * 24), r1(Math.sin(i * Math.PI / 8) * 15)]), "#a89878"),
            P("fu_a", Array.from({length: 16}, (_, i) => [r1(Math.cos(i * Math.PI / 8) * 18), r1(Math.sin(i * Math.PI / 8) * 11)]), "#7aa8c0"),
            R("fu_c", -3, -14, 3, 0, "#a89878"), C("fu_ch", 0, -16, 5, "#c8e0ea", 10)]));
        for (const [k, x, y, c] of [[0, 62, 616, 13], [1, 184, 628, 15], [2, 150, 690, 12]]) l.push(...conSombra(arbol(`pz_a${k}`, x, y, c), 3, 3));
        // el parque (a la derecha, arriba) y unos arboles a la orilla del rio
        for (const [k, x, y, c] of [[0, 548, 404, 17], [1, 612, 388, 15], [2, 662, 430, 18], [3, 566, 458, 16], [4, 628, 470, 14], [5, 520, 446, 12]])
            l.push(...conSombra(arbol(`pq_a${k}`, x, y, c, ["#4a6a3a", "#5a7a46"][k % 2]), 3, 3));
        for (const [k, x, y, c] of [[0, 22, 972, 15], [1, 92, 990, 12], [2, 640, 952, 14], [3, -60, 940, 14]]) l.push(...conSombra(arbol(`rio_a${k}`, x, y, c, "#4a6a3a"), 3, 3));
        // la iglesia: una nave larga y la torre con su aguja (sin cruz ni simbolos)
        l.push(...conSombra(G("iglesia", [568, 838], [P("ig_n", [[-70, -40], [70, -40], [70, 0], [-70, 0]], "#c8bca4"), P("ig_t", [[-76, -40], [-58, -74], [58, -74], [76, -40]], "#6a4a3a"),
            R("ig_to", 40, -112, 72, 0, "#d8ccb4"), P("ig_ag", [[36, -112], [56, -168], [76, -112]], "#4a5a6a"), R("ig_pu", -8, -24, 8, 0, "#5a3a26"),
            ...[-46, -26, 14].map((x, i) => R(`ig_v${i}`, x, -30, x + 8, -14, "#4a4048"))]), 4, 5));
    }
    // el publico: puntitos a los dos lados de la calle; el cortejo: tres manchas al medio
    for (let i = 0; i < 70; i++) { const u = i / 70, y = 160 + u * 1300, w = 60 + u * 200, lado = i % 2 ? 1 : -1;
        l.push(C(`pub${i}`, 360 + lado * (w / 2 + 4 + azar() * 8), y, 3 + u * 6, ["#8a3a2e", "#3a5a7a", "#6a7a3a", "#a8783a"][i % 4], 8)); }
    l.push(G("cortejo", [360, 700], [C("cj_e", 0, 0, 9, "#efe2c4", 10), C("cj_c1", -2, 24, 8, "#2f5a4c", 10), C("cj_c2", 2, 44, 8, "#2f5a4c", 10)]));
    return l;
}
