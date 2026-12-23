// "El tornillo": LA MAQUINA y la nave de la fabrica (papel recortado). Coordenadas del mundo: el piso de la fabrica esta en y = 1660;
// la maquina va de x -420 a 1140 y de y -1300 (se pierde arriba) a 1660. Las personas se ponen aparte (personajes.mjs, escala ~1,2:
// la maquina mide unas 9 personas de alto).
//   maquina({marcha})  marcha = true: todo gira, los pistones bombean, sale vapor; false: todo quieto (agujas en cero, sin vapor)
//   maquina({para: [t0, d]})  anda y a los t0 ms frena todo a la vez en d ms (el vapor se apaga, las agujas caen a cero)
//   maquina({tiempo: {S, fin, vapor, aguja}})  general: S(t, nombre) es el "tiempo de la maquina" de cada pieza (para arranques en cadena)
import {r1} from "../enfield/base.mjs";
import {curva, cinta} from "../anime/dibujo.mjs";
import {PI, rad, R, C, E, P, G, lin, rad2, tubo, mezcla, muestras, LATON, LATON_O, HIERRO, HIERRO_C, COBRE, ACERO} from "./base.mjs";
export const PISO = 1660;
// centro y radio de cada engranaje dibujado (para las lineas de luz de la escena 6)
export const CENTROS = {};
let MARCHA = true, MODO = {tipo: "marcha"};
// frena entre t0 y t0 + d (desaceleracion pareja): tiempo de la maquina
export const frena = (t0, d) => (t) => (t < t0 ? t : t < t0 + d ? t0 + d * ((t - t0) / d - ((t - t0) / d) ** 2 / 2) : t0 + d / 2);
const PORT = () => MODO.tipo === "tiempo";
// rotacion de una pieza que gira: en bucle, quieta o con claves (frena / arranca)
const gira = (n, fase, sentido, ms) => (PORT() ? {claves: {rotacion: muestras(0, MODO.fin, (t) => fase + 360 * sentido * MODO.S(t, n) / ms, 50)}}
    : MARCHA ? {giro: {desde: r1(fase), hasta: r1(fase + 360 * sentido), ms: Math.round(ms)}} : {rotacion: r1(fase)});
// posicion ciclica (0..1) con saltos limpios al dar la vuelta (las marcas de las correas)
const cicloK = (n, f0, ms, Y) => { const l = []; let pt = null, pu = null;
    for (let t = 0; t <= MODO.fin + 0.1; t += 50) { const u = f0 + MODO.S(t, n) / ms;
        if (pt !== null && Math.floor(u) > Math.floor(pu)) { const tw = Math.min(t - 2, Math.max(pt + 1, Math.round(pt + (t - pt) * (Math.floor(u) - pu) / (u - pu)))); l.push([tw, r1(Y(1)), "mantener"], [tw + 1, r1(Y(0)), "lineal"]); }
        l.push([t, r1(Y(u - Math.floor(u))), "lineal"]); pt = t; pu = u; }
    return l; };
// engranaje: dientes de paso fijo (encajan entre si), rayos con huecos, cubo y eje; gira en bucle
const PASO = 30, DIENTE = 13;
export function engranaje(n, x, y, r, {color = LATON, ms = 8000, sentido = 1, fase = 0, rayos = 5, quieto = false} = {}) {
    CENTROS[n] = [x, y, r];
    const z = Math.max(8, Math.round(2 * PI * r / PASO)), da = 2 * PI / z, pts = [];
    for (let i = 0; i < z; i++) { const a = i * da; for (const [u, rr] of [[0, r - DIENTE / 2], [0.12, r + DIENTE / 2], [0.38, r + DIENTE / 2], [0.5, r - DIENTE / 2]]) pts.push([rr * Math.cos(a + u * da), rr * Math.sin(a + u * da)]); }
    const os = mezcla(color, "#000000", 0.38), cl = mezcla(color, "#ffffff", 0.25), huecos = r > 50
        ? Array.from({length: rayos}, (_, i) => { const a = rad(i * 360 / rayos + 180 / rayos); return C(`${n}_h${i}`, r * 0.5 * Math.cos(a), r * 0.5 * Math.sin(a), r * 0.2, "#1c1814", 16); }) : [];
    return G(n, [x, y], [G(n + "_g", [0, 0], [P(n + "_d", pts, color), C(n + "_a", 0, 0, r * 0.82, os, 40), C(n + "_w", 0, 0, r * 0.74, color, 40, {degradado: rad2(r * 0.8, [[0, cl], [1, color]])}),
        ...huecos, C(n + "_c", 0, 0, Math.max(10, r * 0.2), os, 20), C(n + "_e", 0, 0, Math.max(5, r * 0.08), "#1c1814", 12), R(n + "_m", -2, -r * 0.7, 2, -r * 0.24, os)],
        quieto ? {rotacion: r1(fase)} : gira(n, fase, sentido, ms))]);
}
// cadena de engranajes que encajan: [r, angulo hacia el siguiente]; el primero da el ritmo (ms por vuelta de un radio 100)
function tren(pre, x0, y0, lista, {ms100 = 7000, sentido = 1, colores = [LATON, HIERRO_C, COBRE]} = {}) {
    const out = []; let x = x0, y = y0, s = sentido, fase = 0;
    lista.forEach(([r], i) => {
        if (i) { const [rp] = lista[i - 1], a = rad(lista[i - 1][1]); x += (rp + r) * Math.cos(a); y += (rp + r) * Math.sin(a);
            // fase: frente al diente del anterior queda un hueco de este
            const zp = Math.max(8, Math.round(2 * PI * rp / PASO)), z = Math.max(8, Math.round(2 * PI * r / PASO)), daP = 360 / zp, da = 360 / z;
            const f = ((((lista[i - 1][1] - out[i - 1].fase) / daP) - 0.25) % 1 + 1) % 1;
            fase = lista[i - 1][1] + 180 - (0.25 + 0.5 - f) * da; }
        out.push({n: `${pre}${i}`, x, y, r, fase, s, ms: ms100 * r / 100, color: colores[i % colores.length]}); s = -s; });
    return out.map((g) => engranaje(g.n, g.x, g.y, g.r, {color: g.color, ms: g.ms, sentido: g.s, fase: g.fase}));
}
// correa entre dos poleas (vertical): dos tramos de cuero con marcas que corren
function correa(n, x, y0, y1, ancho, ms, sentido = 1) {
    const marcas = (lado, dir) => Array.from({length: 8}, (_, i) => { const f0 = i / 8, A = dir > 0 ? y0 : y1, B = dir > 0 ? y1 : y0, Y = (u) => r1(A + (B - A) * u);
        const x0 = lado === "i" ? -ancho / 2 - 8 : ancho / 2 - 8;
        if (PORT()) return R(`${n}_${lado}m${i}`, x0, -6, x0 + 16, 6, "#8a5a32", {claves: {y: cicloK(n, f0, ms, Y)}});
        return MARCHA ? R(`${n}_${lado}m${i}`, x0, -6, x0 + 16, 6, "#8a5a32",
            {claves: {y: f0 ? [[0, Y(f0), "lineal"], [Math.round((1 - f0) * ms), Y(1), "mantener"], [Math.round((1 - f0) * ms) + 1, Y(0), "lineal"], [ms, Y(f0)]] : [[0, Y(0), "lineal"], [ms, Y(1)]]}, bucle: "repetir"})
            : R(`${n}_${lado}m${i}`, x0, Y(f0) - 6, x0 + 16, Y(f0) + 6, "#8a5a32"); });
    return G(n, [x, 0], [R(n + "_i", -ancho / 2 - 8, y0, -ancho / 2 + 8, y1, "#4a2a16"), R(n + "_d", ancho / 2 - 8, y0, ancho / 2 + 8, y1, "#4a2a16"),
        ...marcas("i", sentido), ...marcas("d", -sentido)]);
}
// piston con biela y manivela (la manivela gira con un disco)
function piston(n, x, yc, {c = 50, L = 220, ms = 1600, fase = 0} = {}) {
    const ang = (t) => rad(fase + 360 * t / ms), pin = (t) => [c * Math.sin(ang(t)), -c * Math.cos(ang(t))], yp = (t) => { const [px, py] = pin(t); return py - Math.sqrt(L * L - px * px); };
    const K = (f) => (PORT() ? muestras(0, MODO.fin, (t) => f(MODO.S(t, n)), 50) : MARCHA ? muestras(0, ms, f, 50) : [[0, r1(f(0))]]), B = MARCHA && !PORT() ? {bucle: "repetir"} : {};
    return G(n, [x, yc], [
        R(n + "_cil", -46, -L - c - 190, 46, -L - c + 10, HIERRO_C, {degradado: lin([-46, 0], [46, 0], [[0, "#3a4642"], [0.4, "#7a8a84"], [1, "#2e3834"]])}),
        R(n + "_cil_b", -54, -L - c - 200, 54, -L - c - 176, HIERRO), R(n + "_cil_b2", -54, -L - c, 54, -L - c + 18, HIERRO),
        G(n + "_vas", [0, 0], [R(n + "_v", -9, -150, 9, 0, ACERO, {degradado: lin([-9, 0], [9, 0], [[0, "#6a7478"], [0.5, "#e8eef0"], [1, "#5a6468"]])}), C(n + "_vp", 0, 0, 13, LATON_O, 14)],
            {claves: {y: K(yp)}, ...B}),
        G(n + "_biela", [0, 0], [R(n + "_b", -8, 0, 8, L, LATON_O)], {claves: {y: K(yp), rotacion: K((t) => { const [px, py] = pin(t); return -Math.atan2(px, py - yp(t)) * 180 / PI; })}, ...B}),
        G(n + "_disco", [0, 0], [C(n + "_dc", 0, 0, c + 30, HIERRO, 30), C(n + "_dp", 0, -c, 14, LATON, 12), C(n + "_de", 0, 0, 12, "#1c1814", 12)],
            gira(n + "_disco", fase, 1, ms))]);
}
// vapor: bocanadas que suben, crecen y se apagan (solo en marcha)
const vapor = (n, x, y, ms = 1800, n_ = 4, sube = 220) => G(n, [x, y], MARCHA || PORT() ? Array.from({length: n_}, (_, i) => { const f0 = i / n_, k1 = Math.round((1 - f0) * ms);
    const v = (a, b) => (f0 ? [[0, r1(a + (b - a) * f0), "lineal"], [k1, b, "mantener"], [k1 + 1, a, "lineal"], [ms, r1(a + (b - a) * f0)]] : [[0, a, "lineal"], [ms, b]]);
    return C(`${n}_${i}`, 0, 0, 26, "rgba(236,232,224,0.75)", 18, {claves: {y: v(0, -sube), x: v(0, (i % 2 ? 30 : -24)), escala_x: v(0.4, 2.6), escala_y: v(0.4, 2.6), opacidad: v(0.85, 0)}, bucle: "repetir"}); })
    : [C(`${n}_0`, 0, 0, 1, "rgba(0,0,0,0)", 6)], PORT() ? {claves: {opacidad: MODO.vapor}} : {});
// manometro: la aguja tiembla (parada: cae a cero)
export const manometro = (n, x, y, r = 46, ms = 1300) => G(n, [x, y], [C(n + "_a", 0, 0, r + 8, LATON, 28), C(n + "_f", 0, 0, r, "#f0e8d4", 28),
    ...Array.from({length: 9}, (_, i) => R(`${n}_t${i}`, -1.5, -r + 4, 1.5, -r + 14, "#2a2420", {rotacion: -120 + i * 30})), R(n + "_z", -2, -r + 4, 2, -r + 16, "#a02a1a", {rotacion: 120}),
    G(n + "_ag", [0, 0], [P(n + "_agp", [[-3, 6], [0, -r + 10], [3, 6]], "#a02a1a"), C(n + "_agc", 0, 0, 6, "#2a2420", 10)],
        PORT() ? {claves: {rotacion: MODO.aguja(ms)}} : MARCHA ? {claves: {rotacion: [[0, 30, "suave"], [ms * 0.3, 52, "suave"], [ms * 0.55, 38, "suave"], [ms * 0.8, 58, "suave"], [ms, 30]]}, bucle: "repetir"} : {rotacion: -118})]);
// remaches en fila
export const remaches = (n, x0, y0, x1, y1, paso = 40) => { const L = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.floor(L / paso));
    return Array.from({length: k + 1}, (_, i) => C(`${n}${i}`, x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, 5, "#6e7c76", 8)); };

// la nave: pared de ladrillo, ventanales altos con luz, cerchas del techo, piso
export function nave() {
    const l = [];
    l.push(G("pared", [0, 0], [R("pa", -2400, -1800, 3200, 1800, "#5a3428", {degradado: lin([0, -1800], [0, 1800], [[0, "#2e1a14"], [1, "#6a3e2e"]])}),
        ...Array.from({length: 60}, (_, i) => R(`pa_l${i}`, -2400, -1800 + i * 60, 3200, -1797 + i * 60, "rgba(20,10,6,0.45)"))]));
    for (const [i, x] of [[0, -160], [1, 360], [2, 880], [3, -1300], [4, 1900]]) l.push(G(`ventana${i}`, [x, -1150], [P(`v${i}_m`, curva([[-170, 560, 1], [-170, -40], [-120, -180], [0, -230], [120, -180], [170, -40], [170, 560, 1]], 4), "#2a1a12"),
        P(`v${i}_v`, curva([[-150, 540, 1], [-150, -30], [-106, -160], [0, -206], [106, -160], [150, -30], [150, 540, 1]], 4), "#e8dcb0", {degradado: lin([0, -200], [0, 540], [[0, "#fff4d0"], [1, "#b8a878"]])}),
        ...[-75, 0, 75].map((dx, k) => R(`v${i}_mu${k}`, dx - 4, -200, dx + 4, 540, "#2a1a12")), ...[60, 230, 400].map((dy, k) => R(`v${i}_mh${k}`, -150, dy - 4, 150, dy + 4, "#2a1a12")),
        C(`v${i}_luz`, 0, 300, 420, "#ffffff", 30, {mezcla: "suma", degradado: rad2(420, [[0, "rgba(255,230,170,0.25)"], [1, "rgba(255,230,170,0)"]])})]));
    l.push(G("cerchas", [0, -1560], [R("ce", -2400, -20, 3200, 20, "#1e1410"), ...Array.from({length: 32}, (_, i) => P(`ce_d${i}`, cinta([[-2400 + i * 180, 20], [-2310 + i * 180, 220]], () => 7), "#1e1410")),
        R("ce2", -2400, 210, 3200, 236, "#1e1410")]));
    l.push(G("piso", [0, 0], [R("pi", -2400, PISO, 3200, 2600, "#3e342c"), R("pi_b", -2400, PISO, 3200, PISO + 8, "#2a2420"),
        ...Array.from({length: 7}, (_, i) => R(`pi_j${i}`, -2400, PISO + 60 + i * 70, 3200, PISO + 63 + i * 70, "rgba(20,14,10,0.4)"))]));
    // ambientacion (fase 6): lo chato del piso (manchas de aceite y una rejilla de desague; sin sombra: va en FONDOS)
    l.push(G("amb_piso", [0, 0], [...[[-300, 1700, 110], [120, 1745, 80], [560, 1712, 130], [900, 1775, 90], [330, 1840, 70], [-560, 1730, 60]].map(([x, y, rx], i) =>
        E(`amb_pm${i}`, x, y, rx, rx * 0.11, "rgba(12,9,7,0.3)")),
        R("amb_rej", -150, 1784, -20, 1800, "#1c1814"), ...Array.from({length: 7}, (_, i) => R(`amb_rej${i}`, -144 + i * 18, 1786, -134 + i * 18, 1798, "#3a322a"))]));
    // la pared de ladrillo al costado de la maquina (lo que asoma a la izquierda): lampara de gas, perchero con gorra y saco, balde contra incendio
    l.push(G("amb_pared", [0, 0], [R("amb_lb", -478, 1076, -420, 1084, "#2a2420"), R("amb_lbv", -478, 1084, -472, 1100, "#2a2420"),
        C("amb_lg", -475, 1116, 17, "#efe2bc", 18), R("amb_lgc", -484, 1096, -466, 1102, LATON_O),
        C("amb_lluz", -475, 1116, 80, "#ffffff", 20, {mezcla: "suma", degradado: rad2(80, [[0, "rgba(255,226,160,0.22)"], [1, "rgba(255,226,160,0)"]])}),
        R("amb_pt", -520, 1292, -428, 1302, "#4a2e1a"), ...[-500, -452].map((x, i) => R(`amb_pg${i}`, x - 3, 1302, x + 3, 1314, "#2a2420")),
        P("amb_saco", [[-514, 1312], [-486, 1308], [-480, 1316], [-482, 1440], [-516, 1446]], "#45464e"), R("amb_sacoc", -514, 1312, -486, 1318, "#35363c"),
        E("amb_gor", -452, 1318, 18, 10, "#3a3430"), R("amb_gorv", -452, 1322, -430, 1328, "#2a2420"),
        R("amb_bg", -478, 1452, -462, 1458, "#2a2420"), P("amb_bal", [[-494, 1470], [-446, 1470], [-452, 1522], [-488, 1522]], "#9a2e20"),
        R("amb_bal_b", -496, 1468, -444, 1474, "#6a1e14"), P("amb_bal_a", [[-492, 1470], [-470, 1456], [-448, 1470], [-452, 1470], [-470, 1460], [-488, 1470]], "#2a2420")]));
    return l;
}
// ambientacion (fase 6): lo que esta apoyado en el piso al pie de la maquina. Va DESPUES de maquina() y ANTES de la gente
// (asi nadie queda tapado). sin: nombres que no van en ese plano (donde ya hay cajas o piezas en ese lugar)
export function pieMaquina({sin = []} = {}) {
    const l = [];
    // un barril en el rincon de la pared (x -510 a -430)
    l.push(G("amb_barril", [-470, PISO], [P("amb_ba", [[-36, 0], [-42, -70], [-36, -140], [36, -140], [42, -70], [36, 0]], "#6a4a2a", {degradado: lin([-42, 0], [42, 0], [[0, "#4a3018"], [0.45, "#7a5632"], [1, "#4a3018"]])}),
        ...[-18, -70, -122].map((y, i) => R(`amb_ba_a${i}`, -41 + (i === 1 ? 0 : 4), y - 4, 41 - (i === 1 ? 0 : 4), y + 4, HIERRO)), E("amb_ba_t", 0, -140, 36, 5, "#5a3c20")]));
    // la aceitera grande de pico largo, entre las dos primeras mesas
    l.push(G("amb_aceitera", [0, PISO], [P("amb_ac", [[-22, 0], [-18, -40], [18, -40], [22, 0]], LATON_O, {degradado: lin([-22, 0], [22, 0], [[0, "#6a4a1c"], [0.5, LATON], [1, "#6a4a1c"]])}),
        P("amb_ac_c", [[-18, -40], [-6, -52], [6, -52], [18, -40]], LATON_O), R("amb_ac_t", -4, -58, 4, -52, LATON_O),
        tubo("amb_ac_p", [[12, -46], [40, -80], [62, -104]], 4, LATON_O), tubo("amb_ac_m", [[-18, -10], [-34, -24], [-30, -40], [-18, -34]], 4, LATON_O)]));
    // un balde con trapos de grasa
    l.push(G("amb_balde", [400, PISO], [P("amb_bd", [[-24, 0], [-28, -52], [28, -52], [24, 0]], ACERO, {degradado: lin([-28, 0], [28, 0], [[0, "#5e686c"], [0.5, "#a8b2b6"], [1, "#5e686c"]])}),
        R("amb_bd_b", -30, -56, 30, -50, "#5e686c"), P("amb_bd_tr", [[-18, -54], [-6, -66], [10, -60], [20, -54], [26, -30], [20, -22], [16, -50]], "#8a7a62"),
        tubo("amb_bd_a", [[-28, -52], [-14, -76], [14, -76], [28, -52]], 3, "#3a4246")]));
    // un cajon con piezas de repuesto (asoman un engranaje y unos ejes)
    l.push(G("amb_cajon", [830, PISO], [R("amb_cj_p", 4, -86, 10, -60, ACERO, {rotacion: 10}), R("amb_cj_p2", 18, -80, 24, -60, HIERRO_C, {rotacion: -14}),
        C("amb_cj_g", -22, -66, 18, LATON_O, 12), C("amb_cj_g2", -22, -66, 13, LATON, 12), C("amb_cj_ge", -22, -66, 4, "#1c1814", 8),
        R("amb_cj", -48, -64, 48, 0, "#8a6a3e", {degradado: lin([0, -64], [0, 0], [[0, "#a07a4a"], [1, "#6a4a26"]])}), R("amb_cj_t", -48, -36, 48, -32, "rgba(40,20,8,0.4)"),
        R("amb_cj_e", -48, -64, 48, -58, "#5a3a1e")]));
    return l.filter((o) => !sin.includes(o.nombre));
}
// la maquina (sin la nave ni la gente)
export function maquina({marcha = true, para = null, tiempo = null} = {}) {
    MARCHA = marcha;
    MODO = tiempo ? {tipo: "tiempo", ...tiempo} : para ? {tipo: "tiempo", S: frena(para[0], para[1]), fin: para[0] + para[1],
        vapor: [[0, 1], [para[0], 1, "lineal"], [para[0] + para[1] * 0.6, 0]],
        aguja: (ms) => [...muestras(0, para[0], (t) => 44 + 12 * Math.sin(2 * PI * t / ms) + 4 * Math.sin(2 * PI * t / 370), 100).map(([t, v]) => [t, v, "suave"]), [para[0] + para[1], -118]]}
        : {tipo: marcha ? "marcha" : "quieta"};
    const l = [];
    // el cuerpo: placas de hierro remachadas que se salen del cuadro por los dos lados y por arriba
    l.push(G("armazon", [0, 0], [R("ar", -420, -1300, 1140, 1560, HIERRO, {degradado: lin([-420, 0], [1140, 0], [[0, "#2a3431"], [0.5, "#43504b"], [1, "#2a3431"]])}),
        ...[-260, 140, 560, 960].map((x, i) => R(`ar_c${i}`, x - 30, -1300, x + 30, 1560, "#34403c")),
        ...[-900, -300, 420, 1100].map((y, i) => R(`ar_v${i}`, -420, y - 22, 1140, y + 22, "#34403c")),
        ...[-260, 140, 560, 960].flatMap((x, i) => [...remaches(`ar_rc${i}a`, x - 18, -1280, x - 18, 1540, 60), ...remaches(`ar_rc${i}b`, x + 18, -1280, x + 18, 1540, 60)]),
        R("ar_base", -420, 1540, 1140, PISO, "#262e2b")]));
    // tubos de cobre que cruzan, con bridas y una valvula
    const brida = (n, x, y, v = false) => R(n, v ? x - 26 : x - 8, v ? y - 8 : y - 26, v ? x + 26 : x + 8, v ? y + 8 : y + 26, "#7a3e22");
    l.push(G("tubos", [0, 0], [tubo("tu1", [[-420, 240], [200, 240], [260, 200], [880, 200], [940, 150], [940, -1300]], 30, COBRE),
        tubo("tu1_b", [[-420, 234], [200, 234], [260, 194], [880, 194], [934, 150], [934, -1300]], 6, "rgba(255,220,180,0.35)"),
        tubo("tu2", [[1140, -240], [300, -240], [240, -300], [-420, -300]], 24, COBRE), tubo("tu3", [[-80, -300], [-80, -760], [-20, -820], [520, -820]], 22, "#9a5634"),
        ...[-300, 40, 520, 800].map((x, i) => brida(`br${i}`, x, 240)), ...[-200, 600].map((x, i) => brida(`brb${i}`, x, -240)), brida("brc", 940, -500, true),
        G("valvula", [700, 200], [C("va_r", 0, -54, 30, "#a02a1a", 18), R("va_e", -5, -54, 5, -14, "#4a2a1a"), R("va_c", -22, -20, 22, 20, LATON_O)])]));
    // tren de engranajes grande a la derecha (sube hasta perderse arriba) y el de la izquierda (se sale por el borde)
    l.push(...tren("gA", 600, 1060, [[160, -60], [96, -100], [140, -130], [70, -70], [120, -100], [180, -110], [90, -60], [130, 0]], {ms100: 5200}));
    l.push(...tren("gB", -160, 760, [[120, -80], [60, -40], [150, -95], [80, -150], [110, -100], [160, -70]], {ms100: 4600, sentido: -1, colores: [HIERRO_C, LATON, COBRE]}));
    // el volante grande abajo a la izquierda y la correa que sube a una polea
    l.push(correa("correa1", 40, 520, 1250, 150, 1100), engranaje("volante", 40, 1250, 230, {color: "#2e3a36", ms: 4200, rayos: 6}), engranaje("polea1", 40, 520, 75, {color: LATON, ms: 1370}));
    // dos pistones en el centro, contrafase
    l.push(piston("pis1", 300, 1300, {ms: 1600, fase: 0}), piston("pis2", 440, 1300, {ms: 1600, fase: 180}));
    // correas que salen hacia el techo: la maquina mueve toda la fabrica
    l.push(correa("correa2", 300, -1300, -640, 110, 900), engranaje("polea2", 300, -640, 60, {color: LATON, ms: 1100}),
        correa("correa3", 820, -1300, -980, 90, 800, -1), engranaje("polea3", 820, -980, 50, {color: COBRE, ms: 900, sentido: -1}));
    // manometros, vapor y pasarelas (barandas a la altura de la cintura de una persona de escala 1,2)
    l.push(manometro("mano1", 120, 120), manometro("mano2", 660, -400, 40, 1100), manometro("mano3", -240, -560, 36, 1500));
    l.push(vapor("vap1", 700, 140), vapor("vap2", -60, -340, 2100, 4, 260), vapor("vap3", 520, -880, 1600, 4, 300), vapor("vap4", 1000, 560, 1900, 3, 200));
    const pasarela = (n, x0, x1, y) => G(n, [0, 0], [R(n + "_p", x0, y, x1, y + 16, "#1e2422"), R(n + "_b", x0, y - 150, x1, y - 142, "#1e2422"), R(n + "_b2", x0, y - 80, x1, y - 75, "#1e2422"),
        ...Array.from({length: Math.floor((x1 - x0) / 70) + 1}, (_, i) => R(`${n}_s${i}`, x0 + i * 70 - 4, y - 150, x0 + i * 70 + 4, y, "#1e2422"))]);
    l.push(pasarela("pas1", -420, 260, 640), pasarela("pas2", 380, 1140, -470));
    MARCHA = true; MODO = {tipo: "marcha"};
    return l;
}
// mesas de trabajo de los obreros, al pie de la maquina (x de cada mesa)
export const MESAS = [-180, 170, 640, 980];
export const mesa = (n, x) => G(n, [x, PISO], [R(n + "_t", -120, -150, 120, -132, "#7a5432"), R(n + "_p1", -112, -132, -100, 0, "#5a3a22"), R(n + "_p2", 100, -132, 112, 0, "#5a3a22"),
    R(n + "_c", -70, -196, 0, -150, "#a07a4a"), C(n + "_e", 50, -168, 16, LATON, 12), R(n + "_h", 10, -160, 40, -150, ACERO)]);
