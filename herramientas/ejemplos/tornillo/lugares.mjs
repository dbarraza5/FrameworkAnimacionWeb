// "El tornillo": lugares en papel recortado, en coordenadas del cuadro (720 × 1280; el piso donde se paran las figuras: y = PISO_C = 1050).
// La fabrica (la nave y la maquina) esta en maquina.mjs, con su propio piso (y 1660).
//   oficina()   la oficina del dueño: papel tapiz verde, ventana a la nave, reloj de pared con pendulo, archivero, caja fuerte, escritorio
//   porton({abre})  el porton de la fabrica visto desde adentro: dos hojas de madera que se abren a la luz del dia
//   recuerdo()  el taller del aprendiz, de noche, a la luz de una lampara de aceite (va con veloSepia() encima de todo)
//   calendario(n, x, y, {caen})  calendario de hojas que se arrancan (para la nave)
import {r1} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {R, C, E, P, G, lin, rad2, tubo, mezcla, LATON, LATON_O, HIERRO, COBRE, ACERO} from "./base.mjs";
import {engranaje} from "./maquina.mjs";
export const PISO_C = 1050;
export const ESCALA_C = 1.45;

// ---------------------------------------------------------------- piezas
// reloj de pared con pendulo que va y viene; rapido: ms por vuelta del minutero (el tiempo que pasa volando), 0 = agujas quietas
export const relojPared = (n, x, y, ms = 1400, {rapido = 0} = {}) => G(n, [x, y], [R(n + "_c", -54, -70, 54, 190, "#6a3e22", {degradado: lin([-54, 0], [54, 0], [[0, "#4a2a14"], [0.5, "#8a5a32"], [1, "#4a2a14"]])}),
    P(n + "_te", [[-62, -70], [0, -112], [62, -70]], "#5a3218"), C(n + "_a", 0, -10, 44, LATON, 28), C(n + "_f", 0, -10, 38, "#f4ecd8", 28),
    ...Array.from({length: 12}, (_, i) => R(`${n}_t${i}`, -1.5, -46, 1.5, -40, "#2a2420", {en: [0, -10], rotacion: i * 30})),
    G(n + "_hg", [0, -10], [R(n + "_h", -2, -24, 2, 0, "#2a2420")], rapido ? {giro: {desde: 60, hasta: 420, ms: rapido * 12}} : {rotacion: 60}),
    G(n + "_mg", [0, -10], [R(n + "_m", -1.5, -32, 1.5, 0, "#2a2420")], rapido ? {giro: {desde: -30, hasta: 330, ms: rapido}} : {rotacion: -30}), C(n + "_ce", 0, -10, 3.5, "#2a2420", 8),
    R(n + "_v", -36, 46, 36, 176, "#2a1a10"),
    G(n + "_pen", [0, 40], [R(n + "_pv", -2, 0, 2, 100, LATON_O), C(n + "_pd", 0, 112, 16, LATON, 18)], {claves: {rotacion: [[0, -12, "suave"], [ms / 2, 12, "suave"], [ms, -12]]}, bucle: "repetir"})]);
// lampara de escritorio con pantalla verde
const lamparaVerde = (n, x, y) => G(n, [x, y], [R(n + "_p", -3, -70, 3, 0, LATON_O), R(n + "_b", -24, -6, 24, 0, LATON_O), P(n + "_pa", [[-46, -70], [46, -70], [36, -96], [-36, -96]], "#2a6a4a"),
    C(n + "_luz", 0, -40, 120, "#ffffff", 24, {mezcla: "suma", degradado: rad2(120, [[0, "rgba(255,226,160,0.32)"], [1, "rgba(255,226,160,0)"]])})]);
// telefono de candelero (1900)
const telefono = (n, x, y) => G(n, [x, y], [R(n + "_b", -22, -8, 22, 0, "#1e1a18"), R(n + "_v", -5, -96, 5, -8, "#1e1a18"), C(n + "_bo", 0, -102, 16, "#1e1a18", 14),
    R(n + "_g", 22, -70, 30, -40, "#1e1a18"), E(n + "_au", 34, -76, 9, 14, "#1e1a18")]);
// calendario de hojas: cada t de "caen" arranca una hoja que cae girando
export function calendario(n, x, y, {caen = []} = {}) {
    const hoja = (i, t) => G(`${n}_h${i}`, [0, 0], [R(`${n}_hp${i}`, -60, -40, 60, 80, "#f4ecd8"), R(`${n}_hr${i}`, -60, -40, 60, -6, "#b03020"),
        ...[14, 32, 50, 66].map((yy, k) => R(`${n}_hl${i}_${k}`, -44 + (k % 2) * 10, yy, 44 - (k % 2) * 10, yy + 4, "#8a7a6a"))],
        {pivote: [0, -40], claves: {y: [[0, 0], [t, 0, "entrar"], [t + 900, 900]], x: [[0, 0], [t, 0, "suave"], [t + 900, (i % 2 ? 1 : -1) * 120]], rotacion: [[0, 0], [t, 0, "lineal"], [t + 900, (i % 2 ? 1 : -1) * 200]],
            opacidad: [[0, 1], [t + 600, 1, "lineal"], [t + 900, 0]]}});
    return G(n, [x, y], [R(n + "_s", -64, -46, 66, 86, "rgba(0,0,0,0.35)"), R(n + "_fondo", -60, -40, 60, 80, "#f4ecd8"), R(n + "_r", -60, -40, 60, -6, "#b03020"),
        ...[14, 32, 50, 66].map((yy, k) => R(`${n}_l${k}`, -44 + (k % 2) * 10, yy, 44 - (k % 2) * 10, yy + 4, "#8a7a6a")),
        ...caen.map((t, i) => hoja(caen.length - 1 - i, t)).reverse(), C(n + "_cl", 0, -50, 5, "#4a4440", 8)]);
}

// ---------------------------------------------------------------- la oficina del dueño
export function oficina({rapido = 0} = {}) {
    const l = [];
    l.push(G("oficina_pared", [0, 0], [R("of_p", -400, -400, 1120, 1060, "#3a5244"), ...Array.from({length: 16}, (_, i) => R(`of_r${i}`, -400 + i * 100, -400, -360 + i * 100, 760, "#34493c")),
        R("of_z", -400, 760, 1120, 1060, "#4a2c18", {degradado: lin([0, 760], [0, 1060], [[0, "#5a3820"], [1, "#3a2010"]])}), R("of_zm", -400, 756, 1120, 772, "#6a4426"),
        ...Array.from({length: 8}, (_, i) => R(`of_zp${i}`, -380 + i * 200, 800, -230 + i * 200, 1020, "rgba(0,0,0,0.15)"))]));
    l.push(G("oficina_piso", [0, 0], [R("of_pi", -400, PISO_C, 1120, 1500, "#6a4428"), ...Array.from({length: 6}, (_, i) => R(`of_pij${i}`, -400, PISO_C + 30 + i * 60, 1120, PISO_C + 33 + i * 60, "rgba(30,16,8,0.4)"))]));
    // la ventana a la nave: se ven la pared de ladrillo, engranajes quietos y una correa
    l.push(G("ventana_of", [480, 160], [R("vo_m", -130, -10, 130, 420, "#2a1a10"), R("vo_v", -116, 4, 116, 406, "#4a2c22", {degradado: lin([0, 4], [0, 406], [[0, "#3a2018"], [1, "#6a3e2e"]])}),
        engranaje("vo_g1", -40, 300, 90, {color: "#5a4a3a", fase: 10, quieto: true}), engranaje("vo_g2", 70, 190, 60, {color: "#6a5236", fase: 4, quieto: true}), R("vo_co", 50, 4, 64, 190, "#2a1a10"),
        R("vo_vi", -116, 4, 116, 406, "rgba(220,230,240,0.12)"), R("vo_mv", -4, 4, 4, 406, "#2a1a10"), R("vo_mh", -116, 200, 116, 208, "#2a1a10"), R("vo_al", -140, 410, 140, 430, "#5a3820")]));
    l.push(relojPared("reloj_of", 160, 250, 1400, {rapido}));
    // archivero y caja fuerte
    l.push(G("archivero", [-40, PISO_C], [R("ar_c", -80, -330, 80, 0, "#5a3a22"), ...[0, 1, 2].map((i) => R(`ar_d${i}`, -70, -320 + i * 106, 70, -224 + i * 106, "#6a4428")),
        ...[0, 1, 2].map((i) => R(`ar_t${i}`, -18, -276 + i * 106, 18, -268 + i * 106, LATON))]));
    l.push(G("cajafuerte", [690, PISO_C], [R("cf_c", -90, -220, 90, 0, "#2a3430"), R("cf_p", -76, -206, 76, -14, "#34403c"), C("cf_r", 20, -110, 26, LATON, 20), C("cf_r2", 20, -110, 16, "#4a4030", 16),
        R("cf_m", -50, -120, -40, -80, LATON)]));
    // ambientacion (fase 6): alfombra (sin sombra), libros mayores sobre el archivero, perchero con bombin y abrigo, y un grabado de la fabrica entre el reloj y la ventana
    l.push(G("amb_alfombra", [0, 0], [R("amb_al", -60, PISO_C + 16, 800, PISO_C + 104, "#4e2620", {degradado: lin([0, PISO_C + 16], [0, PISO_C + 104], [[0, "#43201a"], [1, "#5a2e24"]])}),
        R("amb_al_b", -60, PISO_C + 26, 800, PISO_C + 30, "rgba(150,110,60,0.5)"), R("amb_al_b2", -60, PISO_C + 90, 800, PISO_C + 94, "rgba(150,110,60,0.5)")]));
    l.push(G("amb_libros_of", [-40, PISO_C - 330], [R("amb_lm1", -66, -26, 30, 0, "#4a2a1a"), R("amb_lm2", -60, -50, 26, -26, "#2a3a2e"), R("amb_lm3", -64, -70, 22, -50, "#5a1e18"),
        ...[-13, -38, -60].map((y, i) => R(`amb_lml${i}`, -50 + i * 4, y - 2, 10 - i * 4, y + 2, "rgba(220,200,150,0.55)"))]));
    l.push(G("amb_perchero", [82, PISO_C], [R("amb_pe_v", -4, -500, 4, 0, "#3a2414"), R("amb_pe_b", -40, -8, 40, 0, "#3a2414"), C("amb_pe_pu", 0, -504, 8, "#3a2414", 10),
        R("amb_pe_g1", -30, -3, 0, 3, "#3a2414", {en: [0, -470], rotacion: 20}), R("amb_pe_g2", 0, -3, 30, 3, "#3a2414", {en: [0, -470], rotacion: -20}),
        P("amb_pe_ab", [[-30, -484], [-16, -476], [-4, -440], [-2, -330], [-58, -326], [-60, -440], [-48, -476]], "#5a4634", {degradado: lin([-60, 0], [-2, 0], [[0, "#46362a"], [1, "#6e5842"]])}),
        P("amb_pe_cu", [[-30, -484], [-16, -476], [-26, -450], [-36, -476]], "#3e3024"),
        E("amb_pe_bo", 30, -492, 14, 13, "#2a2420"), R("amb_pe_bob", 10, -483, 50, -478, "#2a2420"), R("amb_pe_bc", 16, -488, 44, -485, "#4a3a2e")]));
    l.push(G("amb_grabado", [288, 345], [R("amb_gr_m", -50, -60, 50, 60, "#6a4a22", {degradado: lin([-50, -60], [50, 60], [[0, LATON], [1, "#6a4a22"]])}),
        R("amb_gr_p", -40, -50, 40, 50, "#e8dcbc"), R("amb_gr_n", -40, 20, 40, 50, "#b8a680"),
        P("amb_gr_f", [[-34, 30], [-34, 4], [-18, -8], [-18, 4], [-2, -8], [-2, 4], [14, -8], [14, 4], [34, 4], [34, 30]], "#6a5a46"),
        R("amb_gr_ch", 20, -36, 28, 4, "#6a5a46"), C("amb_gr_hu", 30, -40, 7, "rgba(120,110,95,0.6)", 10), C("amb_gr_hu2", 34, -46, 5, "rgba(120,110,95,0.45)", 10)]));
    return l;
}
// el escritorio va delante del dueño (se pone despues de el): papeles, tintero, lampara verde, telefono
export function escritorio(x = 360) {
    return [G("escritorio_of", [x, PISO_C], [R("es_t", -280, -190, 280, -166, "#5a3620", {degradado: lin([0, -190], [0, -166], [[0, "#7a4e2e"], [1, "#4a2a16"]])}),
        R("es_f", -260, -166, 260, 0, "#4a2c18"), ...[-150, 150].map((dx, i) => R(`es_c${i}`, dx - 90, -150, dx + 90, -16, "#5a3820")),
        ...[-150, 150].map((dx, i) => R(`es_ti${i}`, dx - 16, -88, dx + 16, -80, LATON)),
        R("es_pa", -210, -204, -90, -190, "#f2e8d0", {rotacion: -4}), R("es_pa2", -200, -210, -96, -196, "#ece0c4", {rotacion: 3}),
        C("es_tin", 60, -200, 14, "#1e2a34", 12), tinta("es_pl", [[60, -206], [80, -248], [92, -278]], 5, "#e8e0cc")]),
        lamparaVerde("lampara_of", x + 190, PISO_C - 190), telefono("telefono_of", x - 150, PISO_C - 190)];
}

// ---------------------------------------------------------------- el porton (desde adentro)
// abre: [t0, t1] en que se abren las hojas (sin: abierto); la luz del dia entra y dibuja un rectangulo en el piso
export function porton({abre = null} = {}) {
    const l = [], X0 = 140, X1 = 580, Y0 = 300;
    const ab = (cerrada, abierta) => (abre ? [[0, cerrada], [abre[0], cerrada, "suave"], [abre[1], abierta]] : [[0, abierta]]);
    l.push(G("porton_pared", [0, 0], [R("pp", -400, -400, 1120, PISO_C, "#5a3428", {degradado: lin([0, -400], [0, PISO_C], [[0, "#2e1a14"], [1, "#6a3e2e"]])}),
        ...Array.from({length: 24}, (_, i) => R(`pp_l${i}`, -400, -400 + i * 60, 1120, -397 + i * 60, "rgba(20,10,6,0.45)"))]));
    // afuera: el patio con luz de mañana
    l.push(G("afuera", [0, 0], [R("af_c", X0, Y0, X1, PISO_C, "#f4e4b8", {degradado: lin([0, Y0], [0, PISO_C], [[0, "#fff6dc"], [0.6, "#f0dca8"], [1, "#c8b080"]])}),
        R("af_ed", X0, 520, X0 + 160, 860, "#d8c4a0"), R("af_ed2", X1 - 140, 600, X1, 860, "#e0ccaa"), R("af_pi", X0, 860, X1, PISO_C, "#c8b48c")]));
    l.push(G("marco", [0, 0], [R("ma_a", X0 - 30, Y0 - 40, X1 + 30, Y0, "#3a2414"), R("ma_i", X0 - 30, Y0, X0, PISO_C, "#3a2414"), R("ma_d", X1, Y0, X1 + 30, PISO_C, "#3a2414")]));
    // las hojas: tablas de madera con cruz; se abren hacia adentro (se angostan contra el marco)
    const hoja = (n, x, lado) => G(n, [x, Y0], [R(n + "_h", lado > 0 ? 0 : -220, 0, lado > 0 ? 220 : 0, PISO_C - Y0, "#7a5230", {degradado: lin([0, 0], [lado * 220, 0], [[0, "#5a3a20"], [1, "#8a6038"]])}),
        ...Array.from({length: 5}, (_, i) => R(`${n}_t${i}`, lado > 0 ? 44 * i : -44 * i - 3, 0, lado > 0 ? 44 * i + 3 : -44 * i, PISO_C - Y0, "rgba(30,16,8,0.5)")),
        P(n + "_x", lado > 0 ? [[0, 40], [20, 40], [220, 700], [200, 710]] : [[0, 40], [-20, 40], [-220, 700], [-200, 710]], "#4a2c16"),
        R(n + "_bi", lado > 0 ? 0 : -14, 80, lado > 0 ? 14 : 0, 120, HIERRO), R(n + "_bi2", lado > 0 ? 0 : -14, 600, lado > 0 ? 14 : 0, 640, HIERRO)],
        {claves: {escala_x: ab(1, 0.16)}});
    // el piso va antes que la luz: si no, la tapa
    l.push(G("piso_porton", [0, 0], [R("ppi", -400, PISO_C, 1120, 1500, "#3e342c")]));
    // la luz del dia que entra por el piso
    l.push(G("luz_porton", [0, 0], [P("lp", [[X0, PISO_C], [X1, PISO_C], [X1 + 160, 1400], [X0 - 160, 1400]], "#ffffff", {mezcla: "suma", degradado: lin([0, PISO_C], [0, 1400], [[0, "rgba(255,236,190,0.4)"], [1, "rgba(255,236,190,0)"]])})],
        {claves: {opacidad: ab(0, 1)}}));
    // las hojas van despues del piso y la luz: quien espera afuera queda detras de ellas hasta que se abren (se mete antes de "hoja_i")
    l.push(hoja("hoja_i", X0, 1), hoja("hoja_d", X1, -1));
    // cajones apilados y una carretilla al costado
    l.push(G("cajones", [660, PISO_C], [R("cj1", -70, -120, 70, 0, "#8a6a3e"), R("cj2", -50, -220, 60, -120, "#9a7a4a"), ...[-120, -220].map((y, i) => R(`cj_t${i}`, -70, y + 40, 70, y + 46, "rgba(40,20,8,0.4)"))]));
    // ambientacion (fase 6): a la izquierda, el tarjetero de fichar y la carretilla de mano apoyada; a la derecha, el reloj de fichar sobre los cajones
    l.push(G("amb_tarjetero", [62, 640], [R("amb_tj", -44, -90, 44, 90, "#4a2e1a"), ...Array.from({length: 4}, (_, f) => [0, 1].map((c) => {
        const x = -36 + c * 38, y = -80 + f * 42, s = ((f + c) % 3) * 4; return [R(`amb_tj_t${f}${c}`, x + 4, y - 10 + s, x + 30, y + 26, "#e6dcc0"),
            R(`amb_tj_l${f}${c}`, x + 8, y - 4 + s, x + 26, y - 1 + s, "rgba(120,100,80,0.7)"), R(`amb_tj_c${f}${c}`, x, y + 8, x + 34, y + 30, "#2a1a10")]; })).flat(2)]));
    l.push(G("amb_carretilla", [64, PISO_C], [R("amb_ca_r1", -30, -250, -22, -20, "#5a3a1e"), R("amb_ca_r2", 22, -250, 30, -20, "#5a3a1e"),
        ...[-200, -130, -60].map((y, i) => R(`amb_ca_t${i}`, -26, y, 26, y + 8, "#4a2e16")), R("amb_ca_pi", -34, -20, 40, -10, HIERRO),
        C("amb_ca_ru", 0, -24, 24, "#2a2420", 16), C("amb_ca_rc", 0, -24, 8, HIERRO, 10)], {rotacion: -6}));
    l.push(G("amb_fichar", [662, 650], [R("amb_fi_c", -40, -84, 40, 84, "#5a3418", {degradado: lin([-40, 0], [40, 0], [[0, "#3a2010"], [0.5, "#7a4a26"], [1, "#3a2010"]])}),
        P("amb_fi_te", [[-46, -84], [0, -108], [46, -84]], "#4a2a14"), C("amb_fi_a", 0, -40, 28, LATON, 24), C("amb_fi_f", 0, -40, 23, "#f2e8d0", 24),
        ...Array.from({length: 12}, (_, i) => R(`amb_fi_t${i}`, -1, -22, 1, -17, "#2a2420", {en: [0, -40], rotacion: i * 30})),
        R("amb_fi_h", -1.5, -54, 1.5, -40, "#2a2420"), R("amb_fi_m", -1, -40, 1, -24, "#2a2420", {en: [0, 0], rotacion: 0}), C("amb_fi_ce", 0, -40, 2.5, "#2a2420", 8),
        R("amb_fi_ra", -20, 20, 20, 26, "#1e1410"), R("amb_fi_pa", -4, 36, 4, 62, LATON_O), C("amb_fi_po", 0, 68, 9, LATON, 12)]));
    return l;
}

// ---------------------------------------------------------------- el recuerdo: el taller del aprendiz, de noche
export function recuerdo() {
    const l = [];
    l.push(G("recuerdo_pared", [0, 0], [R("rp", -400, -400, 1120, PISO_C, "#3a2a1e"), ...Array.from({length: 14}, (_, i) => R(`rp_t${i}`, -400 + i * 110, -400, -396 + i * 110, PISO_C, "rgba(0,0,0,0.25)"))]));
    l.push(G("piso_rec", [0, 0], [R("rpi", -400, PISO_C, 1120, 1500, "#2a1e16")]));
    // tablero de herramientas colgadas
    l.push(G("tablero", [360, 380], [R("tb", -260, -150, 260, 150, "#5a4030"), ...[[-200, 0], [-120, 10], [-40, -6], [60, 4], [150, -4], [220, 8]].map(([x, y], i) => G(`tb_h${i}`, [x, y],
        i % 3 === 0 ? [R(`tb_h${i}_m`, -3, -60, 3, 40, ACERO)] : i % 3 === 1 ? [R(`tb_h${i}_m`, -3, -40, 3, 60, "#8a5a2e"), R(`tb_h${i}_c`, -16, -54, 16, -38, "#4a5458")] : [C(`tb_h${i}_r`, 0, 0, 30, "rgba(0,0,0,0)", 20, {borde: "#8a5a2e"})]))]));
    // banco de trabajo con un motor chico desarmado, engranajes sueltos, libros y la lampara de aceite
    l.push(G("banco", [360, PISO_C], [R("bn_t", -330, -300, 330, -270, "#6a4628"), R("bn_p1", -310, -270, -280, 0, "#4a2e18"), R("bn_p2", 280, -270, 310, 0, "#4a2e18"), R("bn_e", -300, -110, 300, -90, "#4a2e18")]));
    l.push(engranaje("rec_g1", 160, PISO_C - 340, 40, {color: LATON, fase: 8, quieto: true}), engranaje("rec_g2", 214, PISO_C - 324, 22, {color: COBRE, fase: 3, quieto: true}),
        G("motorcito", [300, PISO_C - 300], [R("mc_b", -60, -80, 60, 0, HIERRO), C("mc_v", 70, -50, 40, "#3a4642", 24), R("mc_c", -40, -130, 0, -80, "#5a6862"), tinta("mc_tu", [[0, -110], [40, -140], [80, -120]], 8, COBRE)]),
        G("libros", [500, PISO_C - 300], [R("li1", -60, -24, 60, 0, "#6a2a1e"), R("li2", -54, -46, 56, -24, "#2a4a5a"), R("li3", -58, -70, 52, -46, "#5a5a2a"),
            P("li_ab", [[-70, -74], [0, -66], [70, -76], [66, -84], [0, -76], [-66, -82]], "#f0e6cc")]));
    l.push(G("lampara_aceite", [600, PISO_C - 300], [R("la_b", -24, -10, 24, 0, LATON_O), P("la_d", curva([[-24, -10], [-28, -40], [0, -54], [28, -40], [24, -10]], 3), LATON),
        P("la_v", curva([[-14, -54], [-20, -110], [0, -126], [20, -110], [14, -54]], 3), "rgba(240,230,200,0.45)"), P("la_ll", curva([[-6, -60], [0, -90], [6, -60]], 3), "#ffb040",
            {claves: {escala_y: [[0, 1, "suave"], [300, 1.15, "suave"], [700, 0.92, "suave"], [1000, 1]]}, bucle: "repetir", pivote: [0, -60]}),
        C("la_luz", 0, -80, 420, "#ffffff", 30, {mezcla: "suma", degradado: rad2(420, [[0, "rgba(255,190,110,0.42)"], [0.4, "rgba(255,190,110,0.14)"], [1, "rgba(255,190,110,0)"]])})]));
    // ambientacion (fase 6), antes de la lampara (asi su luz cae encima): estante con latas y frascos, planos clavados en la pared,
    // un tornillo de banco en la punta del banco y, abajo, un cajon con chatarra y un balde
    const amb = [G("amb_estante", [300, 150], [R("amb_es", -170, 0, 170, 12, "#5a3e28"), R("amb_es_l1", -150, -46, -114, 0, "#6a6a5a"), R("amb_es_l2", -104, -34, -76, 0, "#7a5a3a"),
        P("amb_es_f1", [[-50, 0], [-52, -36], [-42, -44], [-42, -52], [-30, -52], [-30, -44], [-20, -36], [-22, 0]], "rgba(170,190,160,0.75)"),
        P("amb_es_f2", [[0, 0], [-2, -28], [6, -36], [16, -36], [24, -28], [22, 0]], "rgba(190,160,110,0.75)"),
        C("amb_es_al", 80, -22, 22, "rgba(0,0,0,0)", 16, {borde: COBRE}),
        R("amb_es_c", 120, -40, 150, 0, "#4a5458")]),
        G("amb_planos", [672, 380], [R("amb_pl1", -40, -70, 40, 40, "#cfc4a6", {rotacion: -4}), R("amb_pl2", -36, -50, 44, 70, "#ddd2b4", {rotacion: 5}),
            C("amb_pl_c", 22, -10, 14, "rgba(0,0,0,0)", 16, {borde: "#6a5a46"}), R("amb_pl_r", -24, -10, 40, -8, "#6a5a46"), R("amb_pl_r3", -6, -30, -4, 40, "#6a5a46"), C("amb_pl_ch", 0, -58, 3, "#8a8a8a", 8)]),
        G("amb_morsa", [58, PISO_C - 300], [R("amb_mo_b", -26, -14, 30, 0, HIERRO), R("amb_mo_q1", -26, -52, -10, -14, HIERRO), R("amb_mo_q2", 12, -52, 28, -14, HIERRO),
            R("amb_mo_h", 28, -38, 60, -32, ACERO), R("amb_mo_hb", 56, -56, 62, -14, ACERO)]),
        G("amb_chatarra", [440, PISO_C], [R("amb_ch_t1", -40, -96, -32, -60, ACERO, {rotacion: -12}), C("amb_ch_g", 20, -78, 20, LATON_O, 12), C("amb_ch_ge", 20, -78, 6, "#1c1814", 8),
            R("amb_ch_t2", -10, -100, -2, -64, COBRE, {rotacion: 18}),
            R("amb_ch", -56, -70, 56, 0, "#4e3620")]),
        G("amb_balde_r", [610, PISO_C], [P("amb_br", [[-22, 0], [-26, -50], [26, -50], [22, 0]], "#5a6266"), R("amb_br_b", -28, -54, 28, -48, "#3a4246"), P("amb_br_tr", [[-16, -52], [-2, -62], [14, -54], [22, -30], [18, -24], [12, -50]], "#7a6a52")])];
    l.splice(l.findIndex((o) => o.nombre === "lampara_aceite"), 0, ...amb);
    return l;
}
// velo sepia y viñeta: va al final (encima de todo) en los recuerdos
export const veloSepia = (n = "velo_sepia") => G(n, [0, 0], [R(n + "_s", -400, -400, 1120, 1700, "rgba(150,100,40,0.45)", {mezcla: "multiplicar"}),
    C(n + "_v", 360, 640, 900, "#000000", 40, {degradado: rad2(900, [[0, "rgba(0,0,0,0)"], [0.55, "rgba(0,0,0,0)"], [1, "rgba(20,10,0,0.75)"]])})]);
