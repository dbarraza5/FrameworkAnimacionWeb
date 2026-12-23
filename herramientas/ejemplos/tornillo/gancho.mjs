// "El tornillo", fase 2: prueba de estilo. El gancho del guion v2 (escena 1) + el comienzo de la escena 2 (la maquina en movimiento),
// dibujado una sola vez y terminado en tres estilos:
//   escena_g_papel.json   -> "E1. Papel recortado"   (capas con sombra de papel)
//   escena_g_grabado.json -> "E2. Grabado de época"  (lineas de grabado en sepia, como una ilustracion de 1900)
//   escena_g_cartel.json  -> "E3. Cartel industrial"  (tintas planas con contorno)
// Planos: A el destornillador da un cuarto de vuelta (0-3 s) · B la factura de $10.000 (3-5,6 s) · C el dueño, se le cae el cigarro
// (5,6-8,8 s) · D la maquina: la camara sube por ella, sin principio ni fin (8,8-15 s). Narracion como subtitulos (la voz va en la fase 7).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto, sv} from "../enfield/base.mjs";
import {curva, cinta, pieza, tinta} from "../anime/dibujo.mjs";
import {montar} from "../cueva/montar.mjs";
import {LUGAR} from "../cueva/lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
import {PI, rad, R, C, E, P, G, lin, rad2, tubo, mezcla, muestras, tramoK, oscura, sombras, LATON, LATON_O, HIERRO, HIERRO_C, COBRE, ACERO} from "./base.mjs";
import {nave, maquina, pieMaquina, MESAS, mesa, PISO} from "./maquina.mjs";
import {obrero, mecanico, conObjeto, aceitera, pon} from "./personajes.mjs";

// ================================================================ A. el destornillador (0-3 s)
const TA = 3000, BAJA = 700, GIRA0 = 800, GIRA1 = 1900, XS = 360, YS = 900;
const giroT = (t) => 90 * sv((t - GIRA0) / (GIRA1 - GIRA0));   // grados que lleva girados
// tuerca hexagonal (vista de frente): seis lados con bisel, la punta del perno en el centro
const tuerca = (n, x, y, r, rot = 0) => G(n, [x, y], [P(n + "_s", Array.from({length: 6}, (_, i) => [r * Math.cos(rad(i * 60 + rot)) + 4, r * Math.sin(rad(i * 60 + rot)) + 6]), "rgba(0,0,0,0.4)"),
    P(n + "_h", Array.from({length: 6}, (_, i) => [r * Math.cos(rad(i * 60 + rot)), r * Math.sin(rad(i * 60 + rot))]), "#7a868a", {degradado: lin([-r, -r], [r, r], [[0, "#b8c2c6"], [1, "#4a5458"]])}),
    C(n + "_b", 0, 0, r * 0.82, "#8e9a9e", 24, {degradado: lin([-r, -r], [r, r], [[0, "#ccd4d8"], [1, "#5e686c"]])}),
    C(n + "_p", 0, 0, r * 0.42, "#5a6468", 18), ...[0.34, 0.24].map((u, i) => C(`${n}_rs${i}`, 0, 0, r * u, "rgba(0,0,0,0)", 16, {borde: "rgba(30,36,40,0.6)"}))]);
// tornillo de ranura, de frente (todos iguales: el bueno se pierde entre ellos)
const ranura = (n, x, y, ang, r = 26) => G(n, [x, y], [C(n + "_s", 3, 5, r + 3, "rgba(0,0,0,0.35)"), C(n + "_c", 0, 0, r, ACERO, 24, {degradado: rad2(r + 4, [[0, "#c8d0d4"], [1, "#6a7478"]])}),
    R(n + "_r", -r * 0.8, -3.5, r * 0.8, 3.5, "#2a3034", {rotacion: ang})]);
function planoA() {
    const l = [];
    // la chapa de acero, con un poco de brillo de arriba; una junta horizontal con remaches
    l.push(G("chapa", [0, 0], [R("ch", -200, -200, 920, 1480, "#4c5458", {degradado: lin([0, -200], [720, 1480], [[0, "#6a7478"], [0.5, "#4c5458"], [1, "#2e3438"]])}),
        ...Array.from({length: 26}, (_, i) => R(`ch_r${i}`, -200, -180 + i * 64, 920, -178 + i * 64, "rgba(255,255,255,0.05)")),
        R("ch_j", -200, 1150, 920, 1160, "#262c30"), R("ch_j2", -200, 1160, 920, 1164, "rgba(255,255,255,0.12)"),
        ...Array.from({length: 13}, (_, i) => C(`ch_rm${i}`, -160 + i * 80, 1190, 7, "#7e8a8e", 10)),
        R("ch_v", 690, -200, 698, 1150, "#262c30"), ...Array.from({length: 17}, (_, i) => C(`ch_rv${i}`, 720, -170 + i * 80, 7, "#7e8a8e", 10))]));
    // un tubo de cobre que cruza arriba, con una brida de seis tuercas
    l.push(G("tubo", [0, 0], [R("tu_s", -200, 158, 920, 252, "rgba(0,0,0,0.35)"), R("tu", -200, 150, 920, 240, COBRE, {degradado: lin([0, 150], [0, 240], [[0, "#7a3a1e"], [0.35, "#e08a5a"], [1, "#6a3018"]])}),
        R("tu_br", 470, 110, 520, 280, "#8a4a2a", {degradado: lin([470, 0], [520, 0], [[0, "#6a3218"], [0.5, "#c07048"], [1, "#5a2a14"]])})]));
    [130, 160, 190, 220, 250].forEach((y, i) => l.push(tuerca(`tb${i}`, 495, y - 6, 11, i * 13)));
    // el manometro grande, con su aguja que tiembla
    l.push(G("mano", [170, 470], [C("mn_s", 6, 10, 132, "rgba(0,0,0,0.4)"), C("mn_a", 0, 0, 128, LATON, 40, {degradado: lin([-128, -128], [128, 128], [[0, "#f0c870"], [1, "#7a5420"]])}),
        C("mn_f", 0, 0, 106, "#f2ead6", 40), ...Array.from({length: 11}, (_, i) => R(`mn_t${i}`, -2, -98, 2, i % 5 ? -86 : -78, "#2a2420", {rotacion: -135 + i * 27})),
        P("mn_rojo", cinta(Array.from({length: 8}, (_, i) => { const a = rad(-90 + 80 + i * 8); return [92 * Math.cos(a), 92 * Math.sin(a)]; }), () => 5), "#b03020"),
        G("mn_ag", [0, 0], [P("mn_agp", [[-5, 10], [0, -92], [5, 10]], "#1e1a16"), C("mn_agc", 0, 0, 12, "#2a2420", 14)],
            {claves: {rotacion: [[0, 20, "suave"], [500, 34, "suave"], [900, 26, "suave"], [1500, 40, "suave"], [2200, 30, "suave"], [TA, 36]]}}),
        C("mn_v", -40, -40, 60, "#ffffff", 24, {opacidad: 0.18})]));
    // placa de laton con remaches (sin letras: rayas grabadas)
    l.push(G("placa", [540, 520], [R("pl_s", -96, -50, 106, 62, "rgba(0,0,0,0.35)"), R("pl", -100, -56, 100, 56, LATON, {degradado: lin([-100, -56], [100, 56], [[0, "#e8c070"], [1, "#9a7030"]])}),
        ...[-28, 0, 28].map((y, i) => R(`pl_r${i}`, -70, y - 3, i === 1 ? 40 : 70, y + 3, "rgba(80,50,10,0.55)")), ...[[-88, -44], [88, -44], [-88, 44], [88, 44]].map(([x, y], i) => C(`pl_m${i}`, x, y, 5, "#7a5420", 8))]));
    // tuercas grandes y chicas, un volante de valvula rojo, una palanca, y tornillos de ranura entre todo
    l.push(tuerca("tu1", 80, 800, 52, 10), tuerca("tu2", 610, 1010, 40, 25), tuerca("tu3", 470, 760, 20, 5), tuerca("tu4", 230, 1040, 16, 40), tuerca("tu5", 640, 720, 14, 0), tuerca("tu6", 40, 1080, 26, 18));
    l.push(G("volante", [600, 860], [C("vo_s", 5, 8, 66, "rgba(0,0,0,0.4)"), C("vo_a", 0, 0, 64, "#a82a1e", 30), C("vo_h", 0, 0, 50, "#4a5458", 30),
        ...[0, 60, 120].map((a, i) => R(`vo_r${i}`, -52, -7, 52, 7, "#a82a1e", {rotacion: a})), C("vo_c", 0, 0, 16, "#7a1a12", 14)]));
    l.push(G("palanca", [70, 710], [R("pa_s", -14, -4, 18, 30, "rgba(0,0,0,0.35)"), R("pa_b", -16, -8, 16, 24, "#3a4246"), R("pa_v", -5, -90, 5, 0, ACERO, {rotacion: 18}), C("pa_k", 28, -86, 15, "#1e1a16", 14)]));
    // tornillos de ranura alrededor: el bueno (XS, YS) tiene el mismo tamaño que los demas
    [[250, 780, 30], [430, 980, 120], [300, 1060, 75], [520, 1100, 10], [170, 930, 150], [470, 860, 95], [330, 700, 60], [640, 600, 140], [60, 960, 30], [380, 380, 80], [600, 360, 20]]
        .forEach(([x, y, a], i) => l.push(ranura(`ra${i}`, x, y, a)));
    // EL tornillo: la ranura gira con la punta
    l.push(G("tornillo", [XS, YS], [C("tt_s", 3, 5, 29, "rgba(0,0,0,0.35)"), C("tt_c", 0, 0, 26, ACERO, 24, {degradado: rad2(30, [[0, "#c8d0d4"], [1, "#6a7478"]])}),
        R("tt_r", -21, -3.5, 21, 3.5, "#20262a", {claves: {rotacion: muestras(0, TA, giroT)}}),
        C("tt_b", 0, 0, 26, "#ffffff", 24, {opacidad: 0, mezcla: "suma", claves: {opacidad: [[0, 0], [GIRA1, 0, "lineal"], [GIRA1 + 200, 0.5, "lineal"], [GIRA1 + 700, 0]]}})]));
    // el destornillador: vastago, punta plana (se angosta al girar), mango rojo con estrias que corren
    const estrias = Array.from({length: 10}, (_, i) => { const f = (t) => rad(i * 36 + giroT(t));
        return R(`es${i}`, -5, -90, 5, -12, "#5a2014", {claves: {x: muestras(0, TA, (t) => 52 * Math.sin(f(t)), 50), escala_x: muestras(0, TA, (t) => Math.max(0.05, Math.cos(f(t))), 50),
            opacidad: muestras(0, TA, (t) => (Math.cos(f(t)) > 0.05 ? 1 : 0), 50)}}); });
    // la mano: el puño agarra el mango; dedos de distinto ancho que se curvan hacia atras por la izquierda, el dorso a la derecha,
    // la muñeca y la manga que salen por arriba a la derecha. El pulgar no se ve: queda del otro lado del mango (regla 44)
    const PIEL = "#e2a47c", PIEL_O = "#c4825c", PIEL_C = "#f0c09c";
    const dedo = (i, yc, h, xl) => G(`de${i}`, [0, 0], [P(`de${i}_f`, curva([[xl, yc - h / 2 + 8], [xl + 16, yc - h / 2], [64, yc - h / 2 - 2], [84, yc - h / 2 + 6], [84, yc + h / 2 - 4], [60, yc + h / 2], [xl + 16, yc + h / 2], [xl - 4, yc + 2]], 4), PIEL,
        {degradado: lin([0, yc - h / 2], [0, yc + h / 2], [[0, PIEL_C], [0.55, PIEL], [1, PIEL_O]])}),
        P(`de${i}_u`, curva([[xl + 2, yc - h / 2 + 10], [xl + 14, yc - h / 2 + 4], [xl + 20, yc], [xl + 12, yc + h / 2 - 6], [xl, yc + 4]], 3), PIEL_O)]);   // la yema que se mete detras
    l.push(G("destornillador", [XS, YS], [
        R("va", -11, -470, 11, -40, ACERO, {degradado: lin([-11, 0], [11, 0], [[0, "#5e686c"], [0.35, "#e4eaec"], [1, "#4e585c"]])}),
        G("punta", [0, 0], [P("pu", [[-11, -60], [11, -60], [22, -6], [22, 0], [-22, 0], [-22, -6]], "#9aa4a8")], {claves: {escala_x: muestras(0, TA, (t) => 0.35 + 0.65 * Math.abs(Math.cos(rad(giroT(t)))))}}),
        P("ma", curva([[-58, -470, 1], [58, -470, 1], [62, -560], [60, -720], [40, -790], [-40, -790], [-60, -720], [-62, -560]], 4), "#a83424",
            {degradado: lin([-60, 0], [60, 0], [[0, "#5a160c"], [0.4, "#d0503a"], [1, "#4a120a"]])}),
        R("ma_v", -60, -500, 60, -470, "#3a3c40"),
        G("estrias", [0, -470], estrias),
        // manga y muñeca (desde arriba a la derecha, fuera de cuadro)
        P("manga", [[150, -880], [250, -830], [600, -1200], [470, -1300]], "#3a5a8a", {degradado: lin([150, -880], [600, -1200], [[0, "#2e4a74"], [1, "#4a6a9a"]])}),
        P("puno", [[130, -850], [200, -900], [270, -830], [210, -780]], "#2a4470"),
        P("muneca", curva([[90, -790], [150, -840], [215, -800], [170, -730], [120, -720]], 3), PIEL_O),
        // los cuatro dedos (indice arriba, meñique abajo y mas angosto) y el dorso
        G("dedos", [0, 0], [dedo(0, -716, 50, -70), dedo(1, -666, 50, -72), dedo(2, -618, 46, -68), dedo(3, -576, 38, -60)],
            {claves: {x: muestras(0, TA, (t) => -8 * sv((t - GIRA0) / (GIRA1 - GIRA0)))}}),
        P("dorso", curva([[64, -748], [120, -770], [170, -740], [160, -640], [130, -572], [84, -556], [70, -600]], 3), PIEL, {degradado: lin([60, 0], [170, 0], [[0, PIEL], [1, PIEL_O]])}),
        ...[-716, -666, -618, -576].map((y, i) => E(`nudillo${i}`, 82, y, 10, 14, PIEL_C, {opacidad: 0.7})),
        // flecha de giro alrededor del vastago (aparece mientras gira)
        G("flecha", [0, -260], [P("fl", cinta(Array.from({length: 13}, (_, i) => { const a = rad(200 + i * 12.5); return [80 * Math.cos(a), 26 * Math.sin(a)]; }), () => 4), "#fff6e0"),
            P("fl_p", [[64, 4], [96, 4], [78, 28]], "#fff6e0")], {opacidad: 0, claves: {opacidad: [[0, 0], [GIRA0, 0, "lineal"], [GIRA0 + 200, 0.9, "lineal"], [GIRA1, 0.9, "lineal"], [GIRA1 + 300, 0]]}})
    ], {claves: {y: [[0, YS - 160, "suave"], [BAJA, YS]]}}));
    return l;
}

// ================================================================ B. la factura (3-5,6 s)
const TB = 2600;
function planoB() {
    const l = [];
    l.push(G("escritorio", [0, 0], [R("es", -200, -200, 920, 1480, "#6a3e22", {degradado: lin([0, -200], [0, 1480], [[0, "#4a2a16"], [0.5, "#7a4a2a"], [1, "#4a2a16"]])}),
        ...Array.from({length: 14}, (_, i) => tinta(`ve${i}`, [[-200, 40 + i * 100], [200, 60 + i * 100 + (i % 3) * 14], [600, 30 + i * 100], [920, 50 + i * 100]], 4, "rgba(30,14,6,0.35)"))]));
    // tintero y pluma, al costado
    l.push(G("tintero", [640, 260], [R("ti_s", -46, -10, 60, 14, "rgba(0,0,0,0.35)"), P("ti", curva([[-44, 0], [-40, -70], [-20, -86], [20, -86], [40, -70], [44, 0]], 3), "#1e2a34"),
        R("ti_b", -20, -110, 20, -84, "#2a3440"), tinta("pluma", [[0, -100], [40, -230], [60, -330]], 8, "#e8e0cc")]));
    // la hoja
    l.push(G("hoja", [0, 0], [R("h_s", 142, 178, 602, 1000, "rgba(0,0,0,0.4)"), R("h", 130, 160, 590, 985, "#f2e8d0", {degradado: lin([130, 160], [590, 985], [[0, "#f8f0dc"], [1, "#e4d6b6"]])}),
        R("h_l1", 170, 310, 550, 313, "#8a6a4a"), R("h_l2", 170, 318, 550, 320, "#8a6a4a"),
        ...[420, 470, 520, 570].map((y, i) => R(`h_r${i}`, 170, y, 550, y + 1.5, "rgba(120,90,60,0.5)")),
        R("h_t", 330, 720, 550, 723, "#8a6a4a"),
        // sello redondo de la casa del experto (sin texto: un aro con un engranaje)
        C("se", 230, 880, 46, "rgba(150,40,30,0)", 28, {borde: "rgba(150,40,30,0.6)"}), C("se2", 230, 880, 38, "rgba(150,40,30,0)", 28, {borde: "rgba(150,40,30,0.5)"}),
        ...Array.from({length: 10}, (_, i) => R(`se_d${i}`, -4, -26, 4, -16, "rgba(150,40,30,0.55)", {en: [230, 880], rotacion: i * 36})), C("se_c", 230, 880, 13, "rgba(150,40,30,0.5)", 16)]));
    return l;
}
// los textos de la hoja viven en el dibujo (k: numero de plano, para correrlos a su lugar)
const textosB = (t0, k) => { const X = (x) => x + k * LUGAR, D = (s, a, b, x, y, tam, extra = {}) => ({estilo: "texto", texto: s, desde: t0 + a, hasta: t0 + b, en: [X(x), y], tamano: tam,
    color: "#3a2614", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 0, fuente: "serif", ...extra});
    return [D("FACTURA", 0, TB, 360, 230, 52), D("Nº 0147", 0, TB, 360, 280, 20),
        D("Por servicios prestados:", 0, TB, 250, 400, 24, {alinear: "izquierda"}), D("reparación de la máquina", 0, TB, 360, 455, 28, {color: "#1e2a5a"}),
        D("TOTAL", 0, TB, 360, 680, 30),
        D("$10.000", 350, TB, 370, 800, 84, {color: "#6a1a10", velocidad: 14})]; };

// ================================================================ C. el dueño (5,6-8,8 s): abre los ojos, la boca, y se le cae el cigarro
let TC = 3200; const CAE = 1500;
// opciones (escena 8): cigarro = false lo saca; palido = t en que la cara se pone palida; SUSTO = cuando abre los ojos
function planoC(dur = TC, {cigarro = true, palido = null, SUSTO = 1100} = {}) { TC = dur;
    const l = [], susto = (a, b) => tramoK([[0, a], [SUSTO, a], [SUSTO + 250, b], [TC, b]]);
    // la oficina detras: papel tapiz verde a rayas y una lampara
    l.push(G("pared", [0, 0], [R("pa", -200, -200, 920, 1480, "#3a5244"), ...Array.from({length: 12}, (_, i) => R(`pa_r${i}`, -200 + i * 100, -200, -160 + i * 100, 1480, "#34493c")),
        G("aplique", [620, 250], [R("ap_b", -8, 0, 8, 60, LATON_O), P("ap_p", [[-40, 0], [40, 0], [26, -50], [-26, -50]], "#f0dca0"), C("ap_l", 0, -20, 70, "#ffffff", 24, {mezcla: "suma", degradado: rad2(70, [[0, "rgba(255,220,150,0.35)"], [1, "rgba(255,220,150,0)"]])})])]));
    // traje oscuro, chaleco, camisa, moño
    l.push(G("cuerpo", [360, 1280], [P("saco", curva([[-380, 0], [-330, -300], [-200, -420], [200, -420], [330, -300], [380, 0]], 3), "#24242c"),
        P("chaleco", [[-120, -420], [120, -420], [150, 0], [-150, 0]], "#5a4030"), P("camisa", [[-70, -440], [70, -440], [40, -260], [-40, -260]], "#f2eee4"),
        P("cuello_i", [[-80, -450], [-10, -430], [-40, -380]], "#ffffff"), P("cuello_d", [[80, -450], [10, -430], [40, -380]], "#ffffff"),
        P("mono_i", [[0, -420], [-50, -446], [-50, -394]], "#141418"), P("mono_d", [[0, -420], [50, -446], [50, -394]], "#141418"), C("mono_c", 0, -420, 12, "#141418", 12),
        tinta("cadena", [[-140, -200], [-60, -170], [20, -200]], 5, LATON), ...[-90, 90].map((x, i) => C(`bo${i}`, x * 0.3, -300 + i * 80, 6, "#2a1a10", 10))]));
    // la cabeza
    const ojo = (s) => G(`ojo${s < 0 ? "i" : "d"}`, [s * 62, -30], [E(`ojo${s < 0 ? "i" : "d"}_bl`, 0, 0, 30, 18, "#ffffff"), C(`ojo${s < 0 ? "i" : "d"}_pu`, 0, 0, 10, "#1a1410", 14), C(`ojo${s < 0 ? "i" : "d"}_br`, 4, -4, 3, "#ffffff", 8)],
        {claves: {escala_x: susto(1, 1.25), escala_y: susto(1, 1.9)}});
    const ceja = (s) => P(`ceja${s < 0 ? "i" : "d"}`, curva([[s * 26, -64], [s * 60, -78], [s * 98, -68], [s * 96, -58], [s * 60, -66], [s * 28, -54]], 3), "#c8c4bc",
        {claves: {y: susto(0, -30), rotacion: susto(0, s * -6)}, pivote: [s * 60, -66]});
    // la palidez tambien va en las orejas y la nariz (si no, quedan del color de la piel y la cara parece una mascara)
    const pal = (a) => ({opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [palido, 0, "suave"], [palido + 1200, a]]}});
    l.push(G("cabeza", [360, 600], [
        E("oreja_i", -168, -10, 26, 44, "#d89a78"), E("oreja_d", 168, -10, 26, 44, "#d89a78"),
        E("cara", 0, 0, 170, 214, "#e8b08a", {degradado: rad2(230, [[0, "#f0c09a"], [1, "#c88a68"]])}),
        E("brillo_c", -40, -150, 60, 30, "rgba(255,255,255,0.25)"),
        ...(palido !== null ? [E("palidez", 0, 0, 170, 214, "#e4ece2", {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [palido, 0, "suave"], [palido + 1200, 0.72]]}}),
            E("palidez_o", 0, 10, 160, 200, "#b8ccc0", {opacidad: 0, mezcla: "multiplicar", claves: {opacidad: [[0, 0, "mantener"], [palido, 0, "suave"], [palido + 1200, 0.3]]}}),
            E("palidez_oi", -168, -10, 26, 44, "#d4ddd2", pal(0.72)), E("palidez_od", 168, -10, 26, 44, "#d4ddd2", pal(0.72))] : []),
        P("pelo_i", curva([[-170, -60], [-178, 20], [-160, 80], [-140, 30], [-150, -40]], 3), "#d8d4cc"),
        P("pelo_d", curva([[170, -60], [178, 20], [160, 80], [140, 30], [150, -40]], 3), "#d8d4cc"),
        ceja(-1), ceja(1), ojo(-1), ojo(1),
        P("nariz", curva([[-6, -20], [-26, 50], [-30, 70], [0, 80], [30, 70], [26, 50], [6, -20]], 3), "#d8987a"),
        ...(palido !== null ? [P("palidez_n", curva([[-6, -20], [-26, 50], [-30, 70], [0, 80], [30, 70], [26, 50], [6, -20]], 3), "#cdd6ca", pal(0.72))] : []),
        // boca: se abre en "O" (detras del bigote)
        E("boca", 0, 126, 34, 14, "#5a1a14", {claves: {escala_y: susto(0.4, 2.2), escala_x: susto(1, 0.8)}}),
        P("bigote", curva([[-120, 100], [-80, 78], [-30, 84], [0, 96], [30, 84], [80, 78], [120, 100], [96, 116], [40, 112], [0, 118], [-40, 112], [-96, 116]], 3), "#e0dcd4"),
        P("menton", curva([[-60, 170], [0, 196], [60, 170], [0, 214]], 3), "rgba(150,80,50,0.2)")]));
    // el cigarro: en la comisura, humea; con el susto cae girando fuera del cuadro
    const humo = [0, 1, 2].map((i) => C(`hu${i}`, 0, 0, 14, "rgba(220,220,220,0.5)", 14, {claves: {x: [[0, 120], [900, 150 + i * 10]], y: [[0, -10], [900, -120]], escala_x: [[0, 0.5], [900, 2.2]], escala_y: [[0, 0.5], [900, 2.2]],
        opacidad: [[0, 0.8], [900, 0]]}, bucle: "repetir"}));
    if (cigarro) l.push(G("cigarro", [440, 735], [R("ci", 0, -11, 130, 11, "#7a4a26", {degradado: lin([0, -11], [0, 11], [[0, "#a06a3a"], [1, "#5a3218"]])}), R("ci_a", 100, -12, 112, 12, "#c8a040"),
        C("brasa", 132, 0, 11, "#ff7a30", 12, {degradado: rad2(12, [[0, "#ffd060"], [1, "#c83a10"]])}), G("humo", [0, 0], humo, {opacidad: 1, claves: {opacidad: [[0, 1], [CAE, 1, "lineal"], [CAE + 200, 0]]}})],
        {pivote: [0, 0], claves: {rotacion: tramoK([[0, 8], [CAE, 8], [CAE + 700, 120]]), y: [[0, 735], [CAE, 735, "entrar"], [CAE + 700, 1500]], x: [[0, 440], [CAE, 440, "lineal"], [CAE + 700, 470]]}}));
    return l;
}

// ================================================================ D. la maquina (8,8-15 s): la camara sube; no se le ve principio ni fin
const TD = 6200;
// los obreros en sus mesas al pie de la maquina y dos en las pasarelas (escala de las personas: personajes.mjs)
const trabaja = (dur, per, a, b, fase = 0) => muestras(0, dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * PI * (t + fase) / per)), 50);
function planoD(dur = TD) {
    const l = [...nave(), ...maquina(), ...pieMaquina()];
    MESAS.forEach((x, i) => l.push(...pon(obrero(`ob${i}`, i, {}, {dur, brazos: {d: trabaja(dur, 900 + i * 80, -60, -90, i * 200), i: trabaja(dur, 1100, -40, -70, 300)}}), x, PISO,
        {espejo: i % 2 === 1})));
    MESAS.forEach((x, i) => l.push(mesa(`mesa${i}`, x)));
    l.push(...pon(mecanico("mp1", 0, {}, {dur, brazos: {d: trabaja(dur, 1300, -100, -130)}}), 80, 640), ...pon(conObjeto(mecanico("mp2", 2, {}, {dur, brazos: {d: trabaja(dur, 1500, -70, -110)}}), 1, aceitera("mp2_ac")), 620, -470, {espejo: true}));
    return l;
}

// ================================================================ montaje y estilos
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const NARRA = [texto("Apretó un tornillo\ndurante dos segundos.", 200, TA - 100, 0.8, 40, SUB), texto("Cobró diez mil dólares.", TA + 150, TA + TB - 100, 0.8, 40, SUB),
    texto("Y tenía razón.", TA + TB + 300, TA + TB + TC - 100, 0.8, 40, SUB),
    texto("Había una vez una fábrica\ncon la máquina más complicada\ndel mundo.", TA + TB + TC + 300, TA + TB + TC + TD - 100, 0.8, 40, SUB)];
const ESTILOS = {
    papel: {nombre: "E1. Papel recortado", sombra: true, estilo: {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}},
    grabado: {nombre: "E2. Grabado de época", sombra: false, estilo: {paleta: ["#1c120a", "#f0e2c2"], tramado: "lineas", lineas: {celda: 4, angulo: 38, cruzado: true}, contraste: 1.3, brillo: 0.12, contorno: {grosor: 1.6, color: "#1c120a", umbral: 34},
        papel: {intensidad: 0.1, fibras: 0.5, escala: 1}, pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.03, vineta: 0.45, parpadeo: 0.02}}},
    cartel: {nombre: "E3. Cartel industrial", sombra: false, estilo: {paleta: ["#120e0c", "#3a2a22", "#2e5250", "#9a4a2a", "#d49a40", "#f2e4c4"], tramado: "ninguno", pixel: 1,
        contraste: 1.3, brillo: 0.06, contorno: {grosor: 1.8, color: "#120e0c", umbral: 46}}}};
function escena(clave) {
    const S = ESTILOS[clave], f = (fn) => (dur) => (S.sombra ? sombras(fn(dur)) : fn(dur));
    const planos = [{dur: TA, objs: f(planoA), de: [360, 700, 1.0], a: [360, 720, 1.04]},
        {dur: TB, objs: f(planoB), de: [360, 560, 1.0], a: [400, 700, 1.22]},
        {dur: TC, objs: f(planoC), de: [360, 640, 1.0], a: [360, 600, 1.12]},
        {dur: TD, objs: f(planoD), de: [360, 1180, 0.86], a: [360, -560, 0.86]}];
    const {escena: e} = montar(S.nombre, planos, {dialogos: (p, t, k) => (k === 1 ? textosB(t, k) : k ? [] : NARRA), estilo: S.estilo});
    return e;
}
export {planoA, planoB, planoC, planoD, textosB, TA, TB, TC, TD, SUB};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const k of Object.keys(ESTILOS)) { const e = escena(k); fs.writeFileSync(path.join(DIR, `escena_g_${k}.json`), JSON.stringify(e));
    console.log(`escena_g_${k}.json`, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos"); }
