// "El tornillo", fase 5: escenas 7 a 11 en papel recortado. Escribe escena_7.json ... escena_11.json
// Guion v2 (aprobado): documento/guion_tornillo.md. Plan: documento/planeacion_tornillo.md
// Subtitulos con tiempos estimados (la voz va en la fase 7). Utilidades comunes en escenas1.mjs.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, texto} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {LUGAR} from "../cueva/lugares.mjs";
import {aldeano} from "../rey/personajes.mjs";
import {PI, R, C, E, P, G, lin, rad2, muestras, tramoK, sombras, LATON, LATON_O, ACERO} from "./base.mjs";
import {nave, maquina, pieMaquina, frena, CENTROS, PISO} from "./maquina.mjs";
import {experto, expertoJoven, dueno, conObjeto, pon, destornillador, manual} from "./personajes.mjs";
import {oficina, escritorio, porton, recuerdo, veloSepia, PISO_C, ESCALA_C} from "./lugares.mjs";
import {planoA, planoB, planoC} from "./gancho.mjs";
import {va, anda, tiembla, obreros, escena, PUNTO, SUB_PAPEL} from "./escenas1.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const conOpacidad = (o, l) => ({...o, opacidad: l[0][1], claves: {...(o.claves || {}), opacidad: l}});
const sinNombre = (pre) => (o) => !o.nombre.startsWith(pre);

// ================================================================ 7. El tornillo (13 s)
// la caja chica abierta de cerca: adentro, sobre el pano rojo, un solo destornillador
function planoCaja(dur, ABRE = 500) {
    const l = [planoA(dur)[0]];   // la chapa de la maquina de fondo
    l.push(G("tabla", [0, 0], [R("tb", -200, 980, 920, 1480, "#5a3a22", {degradado: lin([0, 980], [0, 1480], [[0, "#6a4628"], [1, "#3a2414"]])}), R("tb_b", -200, 980, 920, 992, "#3a2414")]));
    const madera = {degradado: lin([0, -200], [0, 0], [[0, "#b07a44"], [1, "#6a4020"]])};
    l.push(G("caja_g", [360, 980], [
        // la tapa abierta (atras, de pie): sube desde la bisagra
        G("tapa_ab", [0, -262], [R("ta_ab", -206, -230, 206, 0, "#8a5a2e", {degradado: lin([0, -230], [0, 0], [[0, "#6a4020"], [1, "#a06a3a"]])}), R("ta_ab_m", -206, -230, 206, -218, "#5a3418")],
            {pivote: [0, 0], escala_y: 0.01, claves: {escala_y: [[0, 0.01, "mantener"], [ABRE, 0.01, "salir"], [ABRE + 550, 1]]}}),
        // el interior: fondo oscuro, el pano rojo y el destornillador
        P("ca_in", [[-226, -200], [226, -200], [196, -262], [-196, -262]], "#2a1a10"),
        P("ca_pa", [[-206, -206], [206, -206], [182, -256], [-182, -256]], "#7a1a1a", {degradado: lin([0, -256], [0, -206], [[0, "#5a1010"], [1, "#9a2a2a"]])}),
        G("ca_de", [-30, -230], [R("cd_ma", -130, -11, -20, 11, "#a83424", {degradado: lin([0, -11], [0, 11], [[0, "#d0503a"], [1, "#5a160c"]])}), R("cd_vi", -20, -8, -6, 8, "#3a3c40"),
            R("cd_va", -6, -4, 170, 4, ACERO, {degradado: lin([0, -4], [0, 4], [[0, "#e4eaec"], [1, "#5e686c"]])}), P("cd_pu", [[170, -5], [186, -7], [186, 7], [170, 5]], "#9aa4a8"),
            E("cd_br", 60, -2, 60, 3, "#ffffff", {mezcla: "suma", opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [ABRE + 700, 0, "suave"], [ABRE + 1000, 0.8, "suave"], [ABRE + 1400, 0]]}})]),
        // la tapa cerrada (encima del hueco) desaparece cuando la otra sube
        P("tapa_ce", [[-232, -198], [232, -198], [200, -264], [-200, -264]], "#9a6a3a", {claves: {opacidad: [[0, 1, "mantener"], [ABRE, 1, "lineal"], [ABRE + 120, 0]]}}),
        // el frente de la caja, con esquineros y el cierre de laton
        R("ca_fr", -232, -200, 232, 0, "#8a5a2e", madera), ...[-150, -70].map((y, i) => R(`ca_ve${i}`, -232, y, 232, y + 4, "rgba(40,20,8,0.4)")),
        ...[-232, 210].flatMap((x, i) => [R(`ca_es${i}`, x, -200, x + 22, -178, LATON_O), R(`ca_esb${i}`, x, -22, x + 22, 0, LATON_O)]),
        R("ca_ci", -16, -204, 16, -176, LATON), C("ca_cic", 0, -186, 4, LATON_O, 8)]));
    return l;
}
// el resplandor del punto de luz de la escena 6, sobre el tornillo bueno (late)
const brilloTornillo = (dur, hasta = dur) => C("brillo_t", 360, 900, 40, "#ffffff", 24, {mezcla: "suma", degradado: rad2(40, [[0, "rgba(255,240,180,0.85)"], [1, "rgba(255,240,180,0)"]]),
    claves: {opacidad: [...muestras(0, hasta, (t) => 0.55 + 0.4 * Math.sin(2 * PI * t / 700), 100), ...(hasta < dur ? [[hasta + 300, 0]] : [])]}});
// el arranque en cadena: cada pieza arranca segun su distancia al punto (la falla), acelerando
const POS = {pis1: [300, 1300], pis2: [440, 1300], pis1_disco: [300, 1300], pis2_disco: [440, 1300], correa1: [40, 900], correa2: [300, -1000], correa3: [820, -1100]};
function arranque(fin, t0 = 300, porPx = 0.9, rampa = 900) {
    const S = (t, n) => { const p = CENTROS[n] || POS[n] || PUNTO, ts = t0 + Math.hypot(p[0] - PUNTO[0], p[1] - PUNTO[1]) * porPx, u = t - ts;
        return u <= 0 ? 0 : u < rampa ? u * u / (2 * rampa) : u - rampa / 2; };
    return {S, fin, vapor: [[0, 0], [1800, 0, "lineal"], [2600, 1]],
        aguja: (ms) => [[0, -118], [700, -118, "suave"], [1700, 44, "suave"], ...muestras(1800, fin, (t) => 44 + 12 * Math.sin(2 * PI * t / ms), 100).map(([t, v]) => [t, v, "suave"])]};
}
function escena7() {
    const DA = 2600, DB1 = 2900, DB2 = 3000, DC = 4000, DD = 2600; // fase 7: los dos primeros planos se alargan a la voz real
    const panel = (f) => sombras([...planoA(f).filter(sinNombre("destornillador")), brilloTornillo(f)]);
    return escena("7. El tornillo", [
        // abre la caja: un solo destornillador
        {dur: DA, objs: (f) => sombras(planoCaja(f)), de: [360, 820, 1.1], a: [360, 840, 1.32]},
        // busca entre los tornillos: el del punto de luz
        {dur: DB1, objs: panel, de: [560, 800, 1.5], a: [380, 960, 1.3]},
        // el cuarto de vuelta (el plano del gancho), con el brillo que se apaga cuando la punta entra
        {dur: DB2, objs: (f) => sombras([...planoA(f), brilloTornillo(f, 700)]), de: [360, 700, 1.0], a: [360, 720, 1.04]},
        // silencio... y el arranque en cadena: primero lo que esta cerca del tornillo, despues el resto, hasta arriba
        {dur: DC, objs: (f) => sombras([...nave(), ...maquina({tiempo: arranque(f)}), ...pieMaquina(), ...obreros(0, {idle: true})]), de: [400, 1180, 0.72], a: [380, 760, 0.6]},
        // los obreros festejan de frente (regla 12); el experto, tranquilo, con su destornillador
        {dur: DD, objs: (f) => sombras([...nave(), ...maquina(), ...pieMaquina({sin: ["amb_balde", "amb_cajon"]}),
            ...[[120, 0], [270, 3], [610, 5], [740, 2], [860, 6]].flatMap(([x, k], i) => pon(aldeano(`al${i}`, k, {dur: f}), x, PISO + (i % 2) * 30)),
            ...pon(conObjeto(experto("ex", {sonrisa: true}), 1, destornillador("ex_de")), 420, PISO + 10)]), de: [450, 1420, 0.95], a: [450, 1410, 1.0]}], [
        ["Al fin sacó\nun destornillador,", 200, DA - 100],
        ["buscó un tornillo\nentre miles…", DA + 200, DA + DB1 - 50],
        ["y lo giró\nun cuarto de vuelta.", DA + DB1 + 200, DA + DB1 + DB2 - 100]]);
}

// ================================================================ 8. La cuenta (12,6 s)
const sobre = (n) => [R(n + "_c", -22, -15, 22, 15, "#efe4c8"), P(n + "_t", [[-22, -15], [22, -15], [0, 2]], "#ddd0b0"), C(n + "_se", 0, 0, 5, "#a0281e", 10)];
const pluma = (n) => [tinta(n + "_p", [[0, 4], [10, -16], [16, -34]], 4, "#e8e0cc"), R(n + "_pu", -1, 2, 2, 10, "#1e2a34")];
function escena8() {
    const DA = 3800, DB = 3600, DC = 5200, GOLPE = 450;
    const camOf = [300, 640, 1.06];
    // golpe en el escritorio (sube el brazo, baja de golpe) y despues escribe furioso
    const brazoC = [[0, -60, "suave"], [250, -135, "entrar"], [GOLPE, -28, "suave"], [1300, -28, "suave"], [1500, -40, "lineal"], ...muestras(1550, DC, (t) => -40 - 7 * Math.sin(2 * PI * t / 180), 50).slice(0)];
    const salta = (n, x, y, w, c, rot) => R(n, x, y, x + w, y + 12, c, {rotacion: rot, claves: {y: [[0, 0], [GOLPE, 0, "salir"], [GOLPE + 140, -26, "entrar"], [GOLPE + 300, 0]]}});
    return escena("8. La cuenta", [
        // en la oficina, el dueño abre el sobre (no se ve la cifra)
        {dur: DA, objs: (f) => [...sombras([...oficina(), ...pon(conObjeto(dueno("du", {}, {dur: f, brazos: {d: tramoK([[0, -20], [900, -72], [f, -76]])}}), 1, sobre("du_so")), 330, PISO_C, {e: ESCALA_C, sombra: false})]),
            ...sombras(escritorio(360))], de: camOf, a: [320, 600, 1.2]},
        // se pone palido: los ojos se le abren, la cara pierde el color
        {dur: DB, objs: (f) => sombras(planoC(f, {cigarro: false, palido: 900, SUSTO: 700})), de: [360, 640, 1.0], a: [360, 610, 1.1]},
        // golpea el escritorio (los papeles saltan) y escribe una carta furioso
        {dur: DC, objs: (f) => [...sombras([...oficina(), ...pon(conObjeto(dueno("du2", {inclina: 8}, {dur: f, brazos: {d: brazoC}}), 1, pluma("du2_pl")), 330, PISO_C, {e: ESCALA_C, sombra: false})]),
            ...sombras(escritorio(360)), salta("pap1", 420, 836, 90, "#f2e8d0", -3), salta("pap2", 200, 840, 70, "#ece0c4", 4)],
            claves_cam: tiembla(DC, camOf, GOLPE, GOLPE + 500, 9)}], [
        ["Días después\nllegó la cuenta.", 300, DA - 100],
        ["El dueño\nse puso pálido.", DA + 300, DA + DB - 100, SUB_PAPEL],
        ["«¡Solo apretó un tornillo!\nQuiero la cuenta detallada».", DA + DB + 600, DA + DB + DC - 100]]);
}

// ================================================================ 9. El detalle (15 s): la factura nueva aparece linea por linea
// la hoja ancha (x 60-620) sobre el escritorio del gancho; los textos van en el mundo (k: numero de plano)
const HX0 = 60, HX1 = 620;
function hojaDetalle() {
    return [G("hoja_d", [0, 0], [R("hd_s", HX0 + 12, 158, HX1 + 12, 1010, "rgba(0,0,0,0.4)"), R("hd", HX0, 140, HX1, 995, "#f2e8d0", {degradado: lin([HX0, 140], [HX1, 995], [[0, "#f8f0dc"], [1, "#e4d6b6"]])}),
        R("hd_l1", 100, 300, 580, 303, "#8a6a4a"), R("hd_l2", 100, 308, 580, 310, "#8a6a4a"),
        C("hd_se", 170, 900, 46, "rgba(150,40,30,0)", 28, {borde: "rgba(150,40,30,0.6)"}), C("hd_se2", 170, 900, 38, "rgba(150,40,30,0)", 28, {borde: "rgba(150,40,30,0.5)"}),
        ...Array.from({length: 10}, (_, i) => R(`hd_sd${i}`, -4, -26, 4, -16, "rgba(150,40,30,0.55)", {en: [170, 900], rotacion: i * 36})), C("hd_sc", 170, 900, 13, "rgba(150,40,30,0.5)", 16)])];
}
// los puntos guia de cada renglon (aparecen de izquierda a derecha)
const guia = (n, x0, x1, y, t) => G(n, [0, 0], Array.from({length: Math.floor((x1 - x0) / 14)}, (_, i) => C(`${n}_${i}`, x0 + i * 14, y, 2, "#6a5038", 6,
    {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t + i * 30, 1, "mantener"]]}})));
const L1 = 300, M1 = 1300, L2 = 3300, M2 = 5600, TT = 8600;
const textosDet = (t0, k) => { const X = (x) => x + k * LUGAR, D = (s, a, x, y, tam, extra = {}) => ({estilo: "texto", texto: s, desde: t0 + a, hasta: t0 + 12500, en: [X(x), y], tamano: tam,
    color: "#3a2614", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 0, fuente: "serif", ...extra});
    return [D("FACTURA", 0, 340, 210, 52), D("Nº 0147 · detalle", 0, 340, 262, 22),
        D("Por la reparación de la máquina:", 0, 96, 380, 26, {alinear: "izquierda", color: "#1e2a5a"}),
        D("Apretar un tornillo", L1, 96, 480, 26, {alinear: "izquierda", velocidad: 22}), D("$1", M1, 588, 480, 31, {alinear: "derecha"}),
        D("Saber qué tornillo apretar", L2, 96, 580, 26, {alinear: "izquierda", velocidad: 22}), D("$9.999", M2, 588, 580, 31, {alinear: "derecha", color: "#6a1a10"}),
        D("TOTAL", TT, 96, 720, 36, {alinear: "izquierda"}), D("$10.000", TT + 400, 588, 720, 50, {alinear: "derecha", color: "#6a1a10", velocidad: 14})]; };
function escena9() {
    const DA = 2500, DB = 12500;
    const mesa = () => planoB(0).filter((o) => o.nombre === "escritorio" || o.nombre === "tintero");
    // el sobre llega y cae sobre el escritorio (con el sello de la casa del experto)
    const sobreCae = G("sobre_cae", [360, 640], [R("sc_s", -168, -96, 188, 124, "rgba(0,0,0,0.4)"), R("sc", -180, -110, 180, 110, "#efe4c8", {degradado: lin([0, -110], [0, 110], [[0, "#f6eedc"], [1, "#dccca8"]])}),
        P("sc_t", [[-180, -110], [180, -110], [0, 20]], "#e2d4b4"), C("sc_se", 0, 20, 30, "#a0281e", 20), ...Array.from({length: 8}, (_, i) => R(`sc_sd${i}`, -3, -18, 3, -11, "#7a1a12", {en: [0, 20], rotacion: i * 45})),
        C("sc_sc", 0, 20, 8, "#7a1a12", 12)], {claves: {y: [[0, -500], [900, 640, "salir"]], rotacion: [[0, -24], [900, -6, "salir"]], x: [[0, 200], [900, 360, "salir"]]}});
    // la camara se acerca al renglon del saber y despues se aleja para el total
    const camB = {x: [[0, 340, "suave"], [M2 - 2200, 338, "suave"], [M2 - 1000, 336, "suave"], [TT - 600, 336, "suave"], [TT + 300, 340, "suave"], [DB - 1, 340]],
        y: [[0, 520, "suave"], [M2 - 2200, 560, "suave"], [M2 - 1000, 560, "suave"], [TT - 600, 570, "suave"], [TT + 300, 620, "suave"], [DB - 1, 630]],
        zoom: [[0, 1.16, "suave"], [M2 - 2200, 1.2, "suave"], [M2 - 1000, 1.25, "suave"], [TT - 600, 1.25, "suave"], [TT + 300, 1.18, "suave"], [DB - 1, 1.2]]};
    return escena("9. El detalle", [
        {dur: DA, objs: () => sombras([...mesa(), sobreCae]), de: [360, 640, 1.0], a: [360, 660, 1.08]},
        {dur: DB, objs: () => [...sombras([...mesa(), ...hojaDetalle()]), guia("g1", 356, 552, 490, M1 - 600), guia("g2", 444, 490, 590, M2 - 500), R("hd_rt", 100, 660, 580, 663, "#8a6a4a",
            {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [TT - 200, 1, "mantener"]]}})], claves_cam: camB}], [
        ["El experto\nla mandó de nuevo.", 300, DA - 100],
        ["Apretar un tornillo:\nun dólar.", DA + L1 + 200, DA + L2 - 200, SUB_PAPEL],
        ["Saber qué tornillo apretar:\nnueve mil novecientos\nnoventa y nueve.", DA + L2 + 200, DA + TT - 300, SUB_PAPEL]],
        (p, t, k) => (k === 1 ? textosDet(t, k) : []));
}

// ================================================================ 10. Treinta años (15,5 s): los recuerdos en sepia
function escena10() {
    const DA = 4100, DB = 3000, DC = 4000, DD = 2000, DE = 3500, EXPLO = 700; // fase 7: planos 1 y 3 alargados a la voz real
    const humo = (dur) => G("explosion", [330, 700], [C("ex_fl", 0, 0, 160, "#ffffff", 24, {mezcla: "suma", degradado: rad2(160, [[0, "rgba(255,230,160,0.9)"], [1, "rgba(255,230,160,0)"]]),
            opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [EXPLO, 0, "lineal"], [EXPLO + 80, 1, "lineal"], [EXPLO + 400, 0]]}}),
        ...Array.from({length: 9}, (_, i) => { const a = i * 40 * PI / 180, d = 60 + (i % 3) * 40;
            return C(`ex_h${i}`, 0, 0, 40, ["#6a645c", "#8a847a", "#4a4640"][i % 3], 18, {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [EXPLO + i * 30, 0.95, "lineal"], [dur - 1, 0.5]],
                x: [[0, 0], [EXPLO + i * 30, 0, "salir"], [EXPLO + 900, r1(d * Math.cos(a))], [dur - 1, r1(d * 1.3 * Math.cos(a))]], y: [[0, 0], [EXPLO + i * 30, 0, "salir"], [EXPLO + 900, r1(d * Math.sin(a) - 40)], [dur - 1, r1(d * Math.sin(a) - 140)]],
                escala_x: [[0, 0.3], [EXPLO + i * 30, 0.3, "salir"], [EXPLO + 900, 2.4], [dur - 1, 3]], escala_y: [[0, 0.3], [EXPLO + i * 30, 0.3, "salir"], [EXPLO + 900, 2.4], [dur - 1, 3]]}}); })]);
    // el joven de golpe da un salto atras
    const saltoAtras = (f) => ({...expertoJoven("jo2", {}, {dur: f, inclina: tramoK([[0, 8], [EXPLO, 8], [EXPLO + 200, -16], [f, -10]]), brazos: {d: tramoK([[0, -60], [EXPLO, -60], [EXPLO + 200, -150], [f, -120]])}}),
        claves: {x: [[0, 0], [EXPLO, 0, "salir"], [EXPLO + 350, -90]]}});
    // de joven a viejo, en el mismo lugar
    const cruza = (f, o, de, a) => conOpacidad(o, [[0, de, "mantener"], [500, de, "suave"], [f - 400, a]]);
    const viejo = (f) => [...pon(cruza(f, expertoJoven("jo4", {inclina: 6}), 1, 0), 300, PISO_C, {e: ESCALA_C, sombra: false}), ...pon(cruza(f, experto("ex4", {caja: false, inclina: 8}), 0, 1), 300, PISO_C, {e: ESCALA_C, sombra: false})];
    return escena("10. Treinta años", [
        // el aprendiz manchado de grasa, trabajando de noche
        {dur: DA, objs: (f) => [...sombras([...recuerdo(), ...pon(expertoJoven("jo", {inclina: 4}, {dur: f, brazos: {d: va(f, 900, -82, -98), i: va(f, 1300, -78, -92, 400)}}), 270, PISO_C, {e: ESCALA_C, sombra: false})]), veloSepia()],
            de: [360, 700, 1.0], a: [380, 720, 1.08]},
        // una maquina que explota en humo
        {dur: DB, objs: (f) => [...sombras([...recuerdo(), ...pon(saltoAtras(f), 270, PISO_C, {e: ESCALA_C, sombra: false})]), humo(f), veloSepia()], claves_cam: tiembla(DB, [360, 700, 1.06], EXPLO, EXPLO + 700, 10)},
        // leyendo de noche a la luz de la lampara
        {dur: DC, objs: () => [...sombras([...recuerdo(), ...pon(conObjeto(expertoJoven("jo3", {brazo_d: -70, brazo_i: -62, inclina: 12}), 1, manual("jo3_man")), 470, PISO_C, {e: ESCALA_C, sombra: false})]), veloSepia()],
            de: [520, 780, 1.35], a: [540, 800, 1.45]},
        // envejece: el joven se vuelve el viejo; el sepia se va
        {dur: DD, objs: (f) => [...sombras([...recuerdo(), ...viejo(f)]), conOpacidad(veloSepia(), [[0, 1, "mantener"], [800, 1, "suave"], [f - 100, 0.15]])], de: [310, 720, 1.6], a: [310, 720, 1.7]},
        // la oficina: el dueño firma el cheque, en silencio
        {dur: DE, objs: (f) => [...sombras([...oficina(), ...pon(conObjeto(dueno("du", {inclina: 6}, {dur: f, brazos: {d: va(f, 1400, -36, -44)}}), 1, pluma("du_pl")), 330, PISO_C, {e: ESCALA_C, sombra: false})]),
            ...sombras([...escritorio(360), R("cheque", 400, 842, 520, 858, "#d8ecd0", {rotacion: -2}), R("cheque_l", 412, 848, 500, 850, "#6a8a6a", {rotacion: -2})])], de: [330, 660, 1.2], a: [340, 680, 1.3]}], [
        ["Pero ese cuarto de vuelta\nno le había llevado\ndos segundos.", 300, DA - 100],
        ["Le había llevado\ntreinta años:", DA + 300, DA + DB - 100],
        ["máquinas rotas,\nnoches sin dormir, errores.", DA + DB + 300, DA + DB + DC + DD - 300],
        ["Y el dueño pagó.", DA + DB + DC + DD + 500, DA + DB + DC + DD + DE - 100]]);
}

// ================================================================ 11. Cierre (14 s)
function escena11() {
    const DA = 4000, DB = 4500, DC = 7500, GRANDE = 4800; // fase 7: el texto grande aparece cuando la voz termina la pregunta
    // el experto se va por el porton hacia la luz, con su caja chica, y se pierde en ella
    const sale = (f) => conOpacidad(anda(experto("ex", {}, {dur: f, camina: true, per: 1150}), 560, 360, f), [[0, 1, "mantener"], [f - 1300, 1, "suave"], [f - 100, 0]]);
    // en el cierre la luz del porton llena el cuadro y aparece la pregunta
    const luz = (f) => G("luz_final", [0, 0], [R("lf", -400, -400, 1120, 1700, "#f8ecd0", {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [GRANDE - 1000, 0, "suave"], [GRANDE + 200, 0.82]]}})]);
    return escena("11. Cierre", [
        // la maquina a pleno, con los obreros trabajando
        {dur: DA, objs: (f) => sombras([...nave(), ...maquina(), ...pieMaquina(), ...obreros(f)]), de: [360, 1250, 0.62], a: [360, 900, 0.6]},
        {dur: DB, objs: (f) => sombras([...porton(), ...pon(sale(f), 0, PISO_C, {e: ESCALA_C, espejo: true})]), de: [400, 720, 1.05], a: [370, 680, 1.15]},
        {dur: DC, objs: (f) => [...sombras(porton()), luz(f)], de: [360, 640, 1.2], a: [360, 640, 1.6]}], [
        ["Hacer tiene su precio.", 400, DA - 200],
        ["Saber tiene uno mayor.", DA + 400, DA + DB - 200],
        ["¿Tú cobras solo lo que haces…\no también lo que sabes?", DA + DB + 200, DA + DB + GRANDE - 200]],
        (p, t, k) => (k === 2 ? [{estilo: "texto", texto: "¿COBRAS SOLO\nLO QUE HACES…\nO TAMBIÉN\nLO QUE SABES?", desde: t + GRANDE, hasta: t + DC, en: {cuadro: [0.5, 0.45]}, tamano: 58,
            color: "#2a1a0e", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 500, fuente: "serif", sombra: "rgba(255,248,230,0.9)", resplandor: 10}] : []));
}

const escenas = {7: escena7, 8: escena8, 9: escena9, 10: escena10, 11: escena11};
const solo = process.argv[2] ? process.argv[2].split(",").map(Number) : [7, 8, 9, 10, 11];
for (const k of solo) { const e = escenas[k](), f = `escena_${k}.json`; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
