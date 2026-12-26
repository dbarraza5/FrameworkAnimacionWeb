// "Sin una gota" (Vuelo 143), fase 4: escenas 1 a 4 en papel recortado (colores P2; Montreal de dia).
// Plan: documento/planeacion_vuelo143.md · guion: documento/guion_vuelo143.md (version 2).
//   1. Sin una gota       el gancho de la fase 2 (escena_p2.json), con su nombre de escena
//   2. Kilos y libras     Montreal lejos · el panel en blanco · el tecnico con la varilla · la balanza · los dos tanques
//   3. Silencio en cabina las alarmas · se para el izquierdo · se para el derecho · se apagan las pantallas · la turbina · planeando
//   4. Los pilotos y Gimli el mapa con el circulo · el capitan · el copiloto senala · Gimli dentro del circulo
// Subtitulos con los tiempos estimados (se ajustan con la voz en la fase 7).
//   node herramientas/ejemplos/vuelo143/escenas1a4.mjs  ->  escena1.json ... escena4.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, rad2, curva, pista, sombras, giro, perfil, frente, bocanadas, cielo, nubes, nubesSueltas, franja, K, sv, r1, LUZ, ESTILO_ESCENA, sinEncimar} from "./mundo.mjs";
import {tinta, cinta} from "../anime/dibujo.mjs";
import {montreal, cabina, mapa, MAPA, TARDE, sombrasLugar} from "./lugares.mjs";
import {sol, rayos, resplandor, vineta, turb, barrido, bordeLuz, sombraPiso} from "../comun/luz.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
// "vector con luz" (fase L2): lo que se agrega solo en luz; con VUELO_PAPEL=1 queda el papel de antes
const L = (arr) => (LUZ ? arr : []);
const SOLC = "255,190,130";
const nubeBarr = [K.nube1, K.nube2];

const ESTILO = ESTILO_ESCENA;   // luz por defecto; papel con VUELO_PAPEL=1
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.85)", resplandor: 8, entrada: 200, vertical: "centro", color: "#ffffff"};
// subtitulos a 36: una linea de hasta ~32 letras entra en 600 px (zona segura de 60 px por lado)
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
const rot = (s, a, b, extra = {}) => texto(s, a, b, 0.1, Math.min(36, Math.floor(1120 / s.length)), {...ROT, ...extra});
// texto pegado a un punto del cuadro (720 x 1280)
const en = (s, a, b, x, y, tam, extra = {}) => texto(s, a, b, r1(y / 1280 * 1000) / 1000, tam, {...ROT, entrada: 150, ...extra, en: {cuadro: [r1(x / 720 * 1000) / 1000, r1(y / 1280 * 1000) / 1000]}});
const parpadeo = (dur, a, per = 300, lo = 0.2) => pista(dur, (t) => (t < a ? 0 : Math.floor((t - a) / per) % 2 ? lo : 1), 25);
const aparece = (dur, a, d = 250) => pista(dur, (t) => sv((t - a) / d));
// agrega claves a las piezas cuyo nombre cumple la prueba (antes de las sombras, asi la sombra las hereda)
const anima = (objs, prueba, claves) => objs.map((o, i) => (prueba(o.nombre, i) ? {...o, claves: {...(o.claves || {}), ...claves(o, i)}} : o));
function arma(nombre, planos, textos) {
    const {escena: e} = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : sinEncimar(textos)), estilo: ESTILO});
    return e;
}
// un aro grueso (cinta cerrada) centrado en (x, y)
const aro = (n, x, y, r, ancho, color, extra = {}) => { const a = r - ancho / 2, b = r + ancho / 2, N = 24, p = (q, k) => [r1(q * Math.cos(k * 2 * Math.PI / N)), r1(q * Math.sin(k * 2 * Math.PI / N))];
    return G(n, [x, y], Array.from({length: N}, (_, k) => P(`${n}_${k}`, [p(a, k), p(b, k), p(b, k + 1.08), p(a, k + 1.08)], color)), {pivote: [0, 0], ...extra}); };
// velo oscuro arriba, para que los rotulos se lean sobre el cielo
const veloArriba = () => R("velo_top", -200, -200, 920, 300, "rgba(0,0,0,0)", {degradado: lin([0, 0], [0, 300], [[0, "rgba(10,16,28,0.6)"], [1, "rgba(10,16,28,0)"]])});
const fondoPapel = (c1, c2) => R("papel_f", -100, -100, 820, 1380, c1, {degradado: lin([0, 0], [0, 1280], [[0, c1], [1, c2]])});

// ================================================================ ESCENA 2: kilos y libras (23,5 s)
// el panel de combustible: tres ventanas digitales en blanco
const panelComb = (d) => {
    const ventana = (k, x) => [R(`pc_m${k}`, x - 92, 540, x + 92, 660, "#16181c"), R(`pc_v${k}`, x - 78, 556, x + 78, 644, "#060708"),
        // luz: el vidrio con un reflejo en diagonal y el rojo de las rayas que titilan (mismo ritmo que el texto "— —")
        ...L([P(`pc_refl${k}`, [[x - 78, 556], [x - 30, 556], [x - 78, 610]], "rgba(255,255,255,0.07)"),
            resplandor(`pc_rojo${k}`, x, 600, 90, "255,70,50", 0.4, {claves: {opacidad: pista(d, (t) => (t >= 300 && (t - 300) % 800 < 400 ? 1 : 0.15), 25)}})])];
    const tornillo = (i) => C(`torn${i}`, i % 2 ? 660 : 60, i < 2 ? 380 : 900, 9, "#6a6e76", 12, LUZ ? {degradado: rad2(9, [[0, "#b4b8c0"], [1, "#4a4e56"]])} : {});
    return [fondoPapel("#4a4e56", "#2a2d32"),
        ...[0, 1, 2, 3].map(tornillo),
        R("pc_placa", 30, 430, 690, 760, "#30343a", LUZ ? {degradado: lin([0, 430], [0, 760], [[0, "#3c4048"], [1, "#24272c"]])} : {}), R("pc_borde", 30, 430, 690, 436, "#5a5e66"),
        ...ventana(0, 140), ...ventana(1, 360), ...ventana(2, 580),
        // luz fria de arriba, como la del techo de la cabina, y la vineta
        ...L([resplandor("pc_luz", 360, 300, 600, "190,210,255", 0.14), vineta("vin", 0.5)]), franja()];
};
const textosPanel = (t0, dur) => [en("COMBUSTIBLE  ·  KG × 1000", t0 + 100, t0 + dur, 360, 488, 26, {color: "#d8dce2", resplandor: 2}),
    ...["IZQ", "CENTRAL", "DER"].map((s, i) => en(s, t0 + 100, t0 + dur, 140 + i * 220, 712, 26, {color: "#d8dce2", resplandor: 2})),
    ...[0, 1, 2].flatMap((i) => Array.from({length: Math.ceil((dur - 400) / 800)}, (_, k) => en("— —", t0 + 300 + k * 800, Math.min(t0 + dur, t0 + 700 + k * 800), 140 + i * 220, 600, 40, {color: "rgba(255,80,60,0.55)", entrada: 40, resplandor: 4})))];
// la balanza con un litro de combustible
const balanza = (d) => {
    const bidon = P("bidon", curva([[270, 862], [270, 660], [290, 620], [330, 606], [334, 576], [386, 576], [390, 606], [430, 620], [450, 660], [450, 862]], 3), "#e8b030",
        {degradado: lin([270, 0], [450, 0], LUZ ? [[0, "#ffd870"], [0.35, "#f0b838"], [1, "#a8701a"]] : [[0, "#f4c850"], [1, "#c88a20"]])});
    // el visor: verde con 0,8 kg y rojo con 1,77 (a los 3300 ms del plano), y su luz sobre la base
    const cambia = (antes) => pista(d, (t) => ((t < 3300) === antes ? 1 : 0), 25);
    return [fondoPapel("#efe4cc", "#d8c8a8"),
        // luz: una lampara de taller arriba a la izquierda
        ...L([resplandor("bal_lampara", 200, 380, 700, "255,236,200", 0.35)]),
        R("mesa", -100, 1000, 820, 1380, "#a8804e", {degradado: lin([0, 1000], [0, 1280], [[0, "#b48a56"], [1, "#7a5a36"]])}),
        ...L([sombraPiso("bal_sombra", 380, 1004, 420, {opacidad: 0.5, dx: 30, color: "#3a2010"})]),
        P("bal_base", curva([[180, 1004], [540, 1004], [516, 930], [204, 930]], 2), "#5a6a7a", LUZ ? {degradado: lin([0, 930], [0, 1004], [[0, "#8a9aaa"], [1, "#46525e"]])} : {}),
        R("bal_vis", 280, 948, 440, 990, "#0c0e10"),
        ...L([resplandor("bal_verde", 360, 969, 120, "60,220,110", 0.4, {claves: {opacidad: cambia(true)}}), resplandor("bal_rojo", 360, 969, 120, "255,90,60", 0.45, {claves: {opacidad: cambia(false)}})]),
        R("bal_col", 348, 880, 372, 930, "#4a5560"),
        P("bal_plato", [[210, 862], [510, 862], [490, 884], [230, 884]], "#8a96a2", LUZ ? {degradado: lin([210, 0], [510, 0], [[0, "#c8d0d8"], [1, "#6a7480"]])} : {}),
        ...(LUZ ? [bordeLuz(bidon, "#fff4d0", [-4, -3], {desenfoque: 3, opacidad: 0.45})] : []), bidon,
        // el brillo del plastico: una franja vertical clara del lado de la lampara
        ...L([P("bidon_brillo", curva([[288, 840], [288, 670], [300, 640], [312, 650], [304, 680], [304, 840]], 3), "rgba(255,255,240,0.35)", {mezcla: "pantalla", desenfoque: 3})]),
        R("bidon_tapa", 330, 556, 390, 578, "#c83a2a", LUZ ? {degradado: lin([330, 0], [390, 0], [[0, "#f05a44"], [1, "#a02a22"]])} : {}),
        R("bidon_etq", 288, 700, 432, 800, "#f4ece0"), ...L([vineta("vin", 0.35)]), franja()];
};
const textosBalanza = (t0) => [en("1 LITRO", t0 + 200, t0 + 6500, 360, 750, 34, {color: "#2a2016", sombra: "rgba(0,0,0,0)", resplandor: 0}),
    en("0,8 kg", t0 + 600, t0 + 3300, 360, 970, 34, {color: "#3ad06a", resplandor: 8, entrada: 60}),
    en("1,77", t0 + 3300, t0 + 6500, 360, 970, 34, {color: "#ff5a3a", resplandor: 8, entrada: 60}),
    rot("1 litro = 0,8 kg", t0 + 300, t0 + 6500, {color: "#1e4a2a", sombra: "rgba(255,250,235,0.9)", resplandor: 8}),
    texto("…usaron 1,77 (libras)", t0 + 3300, t0 + 6500, 0.15, 36, {...ROT, color: "#a82020", sombra: "rgba(255,250,235,0.9)", resplandor: 8})];
// los dos tanques: lo que necesitaban y lo que tenian
const tanques = (dur) => {
    const tanque = (n, x, frac, c1, c2, t0, luz) => [
        // luz: el liquido ilumina alrededor del tanque mientras sube
        ...L([resplandor(n + "_halo", x, 986 - 550 * frac * 0.5, 330, luz, 0.3, {claves: {opacidad: pista(dur, (t) => r1(sv((t - t0) / 1500) * 100) / 100)}})]),
        R(n + "_m", x - 110, 420, x + 110, 1000, "#2a2e34", LUZ ? {degradado: lin([x - 110, 0], [x + 110, 0], [[0, "#3e4450"], [0.5, "#2a2e34"], [1, "#1c1f24"]])} : {}), R(n + "_v", x - 96, 436, x + 96, 986, "#121418"),
        G(n + "_liq", [x, 986], [R(n + "_l", -96, -550, 96, 0, c1, {degradado: lin([0, -550], [0, 0], [[0, c1], [1, c2]])}),
            // la superficie del liquido, mas clara (se aplasta con la escala pero se sigue leyendo)
            ...L([R(n + "_sup", -96, -550, 96, -520, "#ffffff", {opacidad: 0.3, mezcla: "pantalla"})])], {pivote: [0, 0], claves: {escala_y: pista(dur, (t) => Math.max(0.1, frac * sv((t - t0) / 1500))), opacidad: aparece(dur, t0, 120)}}),
        ...[1, 2, 3, 4].map((k) => R(`${n}_mk${k}`, x - 96, 986 - k * 110, x - 70, 983 - k * 110, "#5a5e66")),
        // el vidrio: un reflejo largo del lado izquierdo
        ...L([R(n + "_refl", x - 80, 446, x - 62, 976, "rgba(255,255,255,0.08)", {desenfoque: 2})])];
    return [fondoPapel("#3a4058", "#1e2230"), ...tanque("tq1", 200, 1, "#5ad07a", "#2a8a4a", 200, "90,230,130"), ...tanque("tq2", 520, 0.45, "#f4c040", "#c88a20", 2600, "255,200,80"), ...L([vineta("vin", 0.5)]), franja()];
};
const textosTanques = (t0, d) => [
    en("NECESARIO", t0 + 200, t0 + d, 200, 350, 30, {color: "#ffffff"}), en("22.300 kg", t0 + 200, t0 + d, 200, 400, 34, {color: "#8af0a0"}),
    en("A BORDO", t0 + 2600, t0 + d, 520, 350, 30, {color: "#ffffff"}), en("~10.100 kg", t0 + 2600, t0 + d, 520, 400, 34, {color: "#ffd166"}),
    rot("Montreal → Ottawa: la misma cuenta", t0 + 3800, t0 + d, {color: "#ffd166"})];

function escena2() {
    const A = 1500, B = 1700, CC = 4750, D = 6550, EE = 5400;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B, A + B + CC, A + B + CC + D], FIN = t[4] + EE;
    const planos = [
        {dur: A, objs: (d) => sombrasLugar(montreal("lejos", d)), de: [360, 640, 1.0], a: [360, 650, 1.04]},
        {dur: B, objs: panelComb, de: [360, 600, 1.0], a: [360, 600, 1.05]},
        // en luz la camara termina mas cerca del tecnico que lee la varilla (es la accion del plano)
        {dur: CC, objs: (d) => sombrasLugar(montreal("cerca", d)), de: [360, 720, 1.0], a: LUZ ? [480, 860, 1.35] : [420, 780, 1.12]},
        {dur: D, objs: (d) => sombrasLugar(balanza(d)), de: [360, 640, 1.0], a: [360, 640, LUZ ? 1.03 : 1.0]},
        {dur: EE, objs: tanques, de: [360, 660, 1.0], a: [360, 660, 1.0]}];
    const textos = [rot("Montreal → Ottawa → Edmonton", 200, A),
        ...textosPanel(t[1], B), rot("Indicadores en blanco", t[1] + 200, t[2], {color: "#ff8a6a"}),
        rot("Medición a mano", t[2] + 300, t[3]),
        ...textosBalanza(t[3]), ...textosTanques(t[4], EE),
        sub("Los indicadores de combustible\nestaban en blanco", 200, t[2] - 100),
        sub("y midieron a mano.", t[2] + 100, t[2] + 2400),
        sub("Era de los primeros aviones\nde Air Canada en kilos.", t[2] + 1200, t[3] - 100),
        sub("Un litro pesa\ncero coma ocho kilos;", t[3] + 100, t[3] + 3200),
        sub("usaron uno coma setenta y siete,\nlo que pesa en libras.", t[3] + 3300, t[4] - 100),
        sub("Creyeron tener\nveintidós toneladas.", t[4] + 100, t[4] + 3400),
        sub("Tenían diez.", t[4] + 2500, FIN)];
    return arma("2. Kilos y libras", planos, textos);
}

// ================================================================ ESCENA 3: silencio en cabina (23,5 s)
const testigos = (dur) => [R("test1", 120, 528, 180, 546, "#ffb020", {claves: {opacidad: parpadeo(dur, 300, 300)}}),
    R("test2", 540, 528, 600, 546, "#ffb020", {claves: {opacidad: parpadeo(dur, 300, 300)}}),
    R("test3", 326, 524, 394, 550, "#ff3a2a", {claves: {opacidad: parpadeo(dur, 150, 250, 0.3)}}),
    // luz: cada testigo tira su luz (ambar y roja) sobre la cabina, al mismo ritmo
    ...L([resplandor("test1_luz", 150, 537, 130, "255,170,40", 0.45, {claves: {opacidad: parpadeo(dur, 300, 300, 0)}}),
        resplandor("test2_luz", 570, 537, 130, "255,170,40", 0.45, {claves: {opacidad: parpadeo(dur, 300, 300, 0)}}),
        resplandor("test3_luz", 360, 537, 260, "255,50,40", 0.4, {claves: {opacidad: parpadeo(dur, 150, 250, 0.2)}})])];
// las pantallas encendidas encima de la cabina apagada: titilan y se van a negro en `corte`
const pantallasQueSeApagan = (dur, corte) => cabina("encendida").filter((o) => /^p[1-5]_/.test(o.nombre) && !/^p[1-5]_(m|v)$/.test(o.nombre))
    .map((o) => ({...o, nombre: "on_" + o.nombre, claves: {opacidad: [[0, 1], [corte - 220, 1, "mantener"], [corte - 180, 0.25, "mantener"], [corte - 110, 1, "mantener"], [corte, 0, "mantener"], [dur, 0]]}}));
const aros = (dur, t0) => [300, 360, 420].flatMap((x, i) => { const op = pista(dur, (t) => (t < t0 ? 0 : 0.55 + 0.45 * Math.sin((t - t0) / 160)));
    return [...L([resplandor(`aro${i}_luz`, x, 770, 70, "255,210,80", 0.35, {claves: {opacidad: op}})]), aro(`aro${i}`, x, 770, 31, 3, "#f4d03f", {claves: {opacidad: op}})]; });
// la turbina de emergencia baja por detras del ala (asoma por debajo) y gira con el viento
function planoRAT(dur) {
    const e = 4, x = 360 - 60 * e, y = 560 - 40 * e;
    const av = perfil("avr", K, {x, y, e});
    const rat = G("rat", [50, 26], [R("rat_p", -1.5, 0, 1.5, 32, "#5a6068"),
        G("rat_h", [0, 34], [C("rat_disco", 0, 0, 17, "rgba(60,64,72,0.28)", 24),
            G("rat_giro", [0, 0], [P("rat_aspa1", [[-2, 0], [2, 0], [3, -16], [0, -17.5], [-3, -16]], "#2e3238"), P("rat_aspa2", [[-2, 0], [2, 0], [3, 16], [0, 17.5], [-3, 16]], "#2e3238")],
                {claves: {rotacion: pista(dur, (t) => r1(t * 0.9), 25)}}), C("rat_cubo", 0, 0, 4, "#8a9098", 12), C("rat_punta", 0, 0, 1.8, "#d8dce0", 8)],
            {claves: {escala_x: [[0, 0.5]]}})],
        {pivote: [0, 0], claves: {rotacion: pista(dur, (t) => -85 * (1 - sv((t - 200) / 600)))}});
    av.partes.splice(av.partes.findIndex((p) => p.nombre === "avr_ala"), 0, rat);
    const flecha = P("flecha", [[470, 900], [418, 846], [404, 862], [392, 812], [442, 822], [428, 834], [480, 888]].map(([a, b]) => [a - 50, b - 110]), "#ffd166", {claves: {opacidad: aparece(dur, 900)}});
    return [cielo(K), ...L([resplandor("halo_rat", 560, 900, 520, SOLC, 0.3)]), ...nubes(K, dur, 1000, 1.6), av, flecha, ...L([vineta("vin", 0.4)]), franja()];
}
function escena3() {
    const A = 2800, B = 2000, CC = 2400, D = 4700, EE = 2000, F = 3000;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B, A + B + CC, A + B + CC + D, A + B + CC + D + EE], FIN = t[5] + F;
    const CORTE = 700;
    const planos = [
        {dur: A, objs: (d) => [...cabina("encendida"), ...testigos(d), veloArriba()], de: [360, 640, 1.0], a: [360, 620, 1.05]},
        // luz: sol con rayos detras del avion, turbulencia (turb) en vez de la onda pareja (sin barrido de nube: el usuario lo vio como una nube que tapa toda la escena; corte directo)
        {dur: B, objs: (d) => sombras([cielo(K), ...L([...sol("sol", 590, 840, 50, {luz: SOLC}), ...rayos("rayo", 590, 840, d, SOLC)]), ...nubesSueltas(K, d), ...nubes(K, d),
            perfil("av", K, {x: 330, y: 560, e: 0.9, claves: LUZ ? {y: pista(d, (u) => r1(560 + 7 * turb(u))), rotacion: pista(d, (u) => r1(0.8 * turb(u, 2) * 10) / 10)} : {y: pista(d, (u) => 560 + 5 * Math.sin(u / 500))},
            humo: bocanadas("h1", 900, -8, 60, 300, -20, d)}), ...L([vineta("vin", 0.4)]), franja()]), de: [360, 640, 1.0], a: [340, 640, 1.05]},
        {dur: CC, objs: (d) => sombras([cielo(K), ...L([resplandor("halo_c", 360, 640, 560, SOLC, 0.3)]), ...nubes(K, d, 960, 1.1), frente("fr", K, {x: 360, y: 600, e: 0.78, aspasI: [[0, 0]], aspasD: pista(d, giro(300, 2300), 40),
            humo: bocanadas("h2", 300, -150, 40, 0, -46, d, 6)}), ...L([vineta("vin", 0.4)]), franja()]), de: [360, 640, 1.0], a: [360, 640, 1.06]},
        {dur: D, objs: (d) => [...cabina("apagada"), ...pantallasQueSeApagan(d, CORTE), ...aros(d, 2400)], de: [360, 640, 1.0], a: [360, 720, 1.25]},
        {dur: EE, objs: planoRAT, de: [360, 640, 1.0], a: [360, 680, 1.06]},
        // el final: el sol bajo y el avion chico que planea en silencio, con un vaiven muy lento
        {dur: F, objs: (d) => sombras([cielo(K), ...L([...sol("sol", 200, 820, 46, {luz: SOLC}), ...rayos("rayo", 200, 820, d, SOLC, {desde: -120})]), ...nubesSueltas(K, d), ...nubes(K, d, 1000, 0.8),
            perfil("avf", K, {x: 400, y: 600, e: 0.5, claves: {rotacion: LUZ ? pista(d, (u) => r1((-4 + 0.6 * turb(u, 1)) * 10) / 10) : [[0, -4]], y: pista(d, (u) => r1(600 + 40 * u / d + (LUZ ? 3 * turb(u, 4) : 0))), x: pista(d, (u) => 400 - 30 * u / d)}}),
            ...L([vineta("vin", 0.45)]), franja()]), de: [360, 640, 1.0], a: [360, 660, 0.96]}];
    const textos = [rot("41.000 pies · sobre Red Lake, Ontario", 200, A),
        rot("Motor izquierdo: apagado", t[1] + 500, t[2], {color: "#ff8a6a"}),
        rot("Motor derecho: apagado", t[2] + 400, t[3], {color: "#ff8a6a"}),
        rot("Turbina de emergencia", t[4] + 700, t[5], {color: "#ffd166"}),
        sub("Sobre Ontario\nsonaron las alarmas.", 200, A - 100),
        sub("Se apagó el motor izquierdo;", t[1] + 300, t[2] - 100),
        sub("minutos después, el derecho.", t[2] + 100, t[3] - 100),
        sub("Las pantallas se apagaron:", t[3] + 100, t[3] + 2300),
        sub("quedaban unos pocos\nrelojes a batería.", t[3] + 2400, t[4] - 100),
        sub("Un avión de pasajeros,", t[4] + 100, t[5] - 100),
        sub("planeando en silencio.", t[5] + 100, FIN)];
    const e = arma("3. Silencio en cabina", planos, textos);
    // luz: la camara tiembla mientras suenan las alarmas y se apagan los motores; despues, silencio (sin temblor)
    if (LUZ) e.camara.temblor = [{desde: 0, hasta: t[3], amplitud: 1.3, entrada: 300, decae: false}, {desde: t[4], hasta: t[5], amplitud: 0.8, entrada: 200, decae: true}];
    return e;
}

// ================================================================ ESCENA 4: los pilotos y Gimli (18,5 s)
// el mapa: el circulo de planeo se dibuja de a poco; la cruz de Winnipeg aparece despues
const mapaAnimado = (dur, {circulo = 300, cruz = 2600, gimli = null} = {}) => {
    let o = mapa();
    o = anima(o, (n) => /^planeo\d+$/.test(n), (x) => ({opacidad: aparece(dur, circulo + Number(x.nombre.slice(6)) * 45, 120)}));
    o = anima(o, (n) => /^winnipeg_x/.test(n), () => ({opacidad: aparece(dur, cruz, 200)}));
    if (gimli !== null) o.push(...L([resplandor("gimli_luz", MAPA.gimli[0], MAPA.gimli[1], 90, "60,200,110", 0.45, {claves: {opacidad: pista(dur, (t) => (t < gimli ? 0 : r1((0.6 + 0.4 * Math.sin((t - gimli) / 180)) * 100) / 100))}})]),
        aro("gimli_aro", MAPA.gimli[0], MAPA.gimli[1], 26, 5, "#2a8a4a", {claves: {opacidad: aparece(dur, gimli), ...Object.fromEntries(["escala_x", "escala_y"].map((q) => [q, pista(dur, (t) => r1((1 + 0.25 * Math.max(0, Math.sin((t - gimli) / 180))) * 100) / 100)]))}}));
    // luz: el mapa bajo una lampara de mesa (arriba a la izquierda) y la vineta
    return [...sombrasLugar(o), ...L([resplandor("lampara", 170, 220, 820, "255,226,180", 0.3), vineta("vin", 0.5)]), franja()];
};
const textosMapa = (t0, t1, {cruz, gimli = null}) => [en("Lago Winnipeg", t0 + 100, t1, 410, 300, 26, {color: "#2a2016", sombra: "rgba(255,250,235,0.8)", resplandor: 6}),
    en(gimli === null ? "Gimli" : "Gimli ✓", t0 + (gimli === null ? 100 : gimli), t1, MAPA.gimli[0] - 80, MAPA.gimli[1], 28, {color: gimli === null ? "#2a2016" : "#1e7a3a", sombra: "rgba(255,250,235,0.8)", resplandor: 6}),
    ...(cruz > 300 ? [en("Winnipeg", t0 + 100, t0 + cruz, MAPA.winnipeg[0] - 100, MAPA.winnipeg[1] + 4, 28, {color: "#2a2016", sombra: "rgba(255,250,235,0.8)", resplandor: 6})] : []),
    en("Winnipeg", t0 + cruz, t1, MAPA.winnipeg[0] - 100, MAPA.winnipeg[1] + 4, 28, {color: "#a82020", sombra: "rgba(255,250,235,0.8)", resplandor: 6, entrada: 60}),
    en("MANITOBA", t0 + 100, t1, 160, 1040, 26, {color: "#5a4a36", sombra: "rgba(0,0,0,0)", resplandor: 0})];
// el brazo del copiloto que senala hacia adelante (sube desde su hombro derecho)
const brazo = (dur, t0) => {
    // grosor parejo (cinta, no tinta, que se afina en las puntas); la manga corta hasta el codo, el antebrazo y la mano con el indice al frente
    const piel = "#d8a07a", ancho = (a, b) => (u) => a + (b - a) * u;
    // luz: a contraluz, la piel y la manga con la luz del parabrisas arriba (lejos del hombro) y en sombra abajo
    const dg = (c1, c2) => (LUZ ? {degradado: lin([0, 0], [0, -150], [[0, c2], [1, c1]])} : {});
    const b = G("brazo", [636, 886], [
        // antebrazo recto desde el codo (24, -64) y el codo redondo; la manga lo tapa hasta el codo
        P("antebrazo", cinta([[24, -64], [14, -96], [3, -126]], ancho(11, 9)), piel, dg("#f0b890", "#a86a5a")), C("codo", 24, -64, 11, piel, 14, LUZ ? {degradado: lin([0, 11], [0, -11], [[0, "#a86a5a"], [1, "#d8a07a"]])} : {}),
        P("manga", cinta(curva([[0, 0], [12, -30], [24, -64]], 4, false), ancho(17, 14)), "#f2f0ea", dg("#fff6ea", "#a8a0a8")),
        C("mano", 1, -132, 12, piel, 16, LUZ ? {degradado: lin([0, 12], [0, -12], [[0, "#c88a6a"], [1, "#f4c098"]])} : {}), P("pulgar", [[8, -128], [16, -136], [12, -142], [4, -136]], piel),
        P("indice", curva([[-6, -139], [0, -142], [-5, -158], [-10, -160], [-12, -156]], 2), piel)],
        // sale bajado junto al cuerpo (160 grados) y se levanta girando desde el hombro, visible desde el principio
        {pivote: [0, 0], claves: {rotacion: pista(dur, (t) => r1(160 * (1 - sv((t - t0) / 900))))}});
    return LUZ ? G("brazo_luz", [0, 0], [bordeLuz(b, "#ffc890", [0, -3], {desenfoque: 2, opacidad: 0.85}), b]) : b;
};
// gestos de los pilotos (luz): la cabeza gira desde la nuca. Copiloto: mira al capitan, despues al frente cuando senala;
// el capitan lo mira a el y vuelve al frente, hacia donde senala
const gira = (l) => l.map(([t, v]) => [t, v, "suave"]);
const GESTOS_B = {capitan: {rotacion: gira([[0, 0], [700, 0], [1300, 4], [2400, 4], [3000, 0]])}};
const GESTOS_C = {copiloto: {rotacion: gira([[0, 0], [250, -8], [700, -8], [1300, 0], [3000, 0]])}, capitan: {rotacion: gira([[0, 0], [700, 0], [1100, 7], [1900, 7], [2500, 2], [3000, 2]])}};
function escena4() {
    const A = 3000, B = 3200, CC = 3000, D = 4500;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B, A + B + CC], FIN = t[3] + D;
    const planos = [
        {dur: A, objs: (d) => mapaAnimado(d, {circulo: 300, cruz: 1500}), de: [360, 640, 1.0], a: [360, 640, 1.0]},
        {dur: B, objs: () => [...cabina("apagada", K, {gestos: GESTOS_B}), veloArriba()], de: [360, 640, 1.0], a: [230, 760, 1.4]},
        {dur: CC, objs: (d) => [...cabina("apagada", K, {gestos: GESTOS_C}), brazo(d, 600), veloArriba()], de: [500, 740, 1.3], a: [520, 720, 1.35]},
        {dur: D, objs: (d) => mapaAnimado(d, {circulo: -5000, cruz: -1000, gimli: 300}), de: [360, 640, 1.0], a: [360, 640, 1.0]}];
    const textos = [...textosMapa(0, A, {cruz: 1500}),
        rot("Capitán Bob Pearson", t[1] + 300, t[2]), texto("piloto de planeadores", t[1] + 900, t[2], 0.145, 32, {...ROT, color: "#ffd166", resplandor: 14}),
        rot("Primer oficial Maurice Quintal", t[2] + 300, t[3]),
        ...textosMapa(t[3], FIN, {cruz: 1, gimli: 300}), rot("Winnipeg ✕ · Gimli ✓", t[3] + 300, FIN, {color: "#ffffff"}),
        sub("No llegaban a Winnipeg.", 300, A - 100),
        sub("Pero el capitán Bob Pearson\nvolaba planeadores.", t[1] + 200, t[2] - 100),
        sub("Y su copiloto, Maurice Quintal,\nconocía una antigua base militar", t[2] + 200, t[3] - 100),
        sub("cercana: Gimli.", t[3] + 100, FIN)];
    return arma("4. Los pilotos y Gimli", planos, textos);
}

// ================================================================ ESCENA 1: el gancho de la fase 2 (P2)
function escena1() {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, LUZ ? "escena_l.json" : "escena_p2.json"), "utf8"));
    // los subtitulos del gancho a 36, como en las demas escenas (a 40 las lineas largas tocaban los bordes)
    return {...e, nombre: "1. Sin una gota", dialogos: e.dialogos.map((d) => (d.tamano === 40 ? {...d, tamano: 36} : d))};
}

for (const [f, fn] of [["escena1.json", escena1], ["escena2.json", escena2], ["escena3.json", escena3], ["escena4.json", escena4]]) {
    const e = fn();
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos");
}
