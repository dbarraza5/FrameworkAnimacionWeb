// "Hoja de viento": prueba corta de estilo ANIME (16:9, 20 s). Historia y personajes originales.
//   node herramientas/ejemplos/anime/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, rect, pts2} from "../comun/papel.mjs";
import {curva, cinta, tinta, pieza, figura, cumulo, torre, pasto, semilla, medio, mueve} from "./dibujo.mjs";
import {rostro} from "./rostro.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url)), LUGAR = 60000, L = (k) => 640 + k * LUGAR;
const T = {cara: 3900, coloso: 7900, ojos: 10400, corre: 11800, corte: 13700, fin: 14700}, FIN = 20000;   // cortes de plano
const objetos = [];
const pon = (nombre, k, partes, {lejos, ...extra} = {}) => objetos.push({nombre, en: [L(k) - 640, 0], partes, ...(lejos ? {paralaje: {factor: lejos, centro: [L(k), 360]}} : {}), ...extra});
// assets del proyecto (la escena guarda solo la referencia: con todo adentro pasaba los 16 MB de la base)
const assets = [], asset = (nombre, partes) => { if (!assets.some((a) => a.nombre === nombre)) assets.push({tipo: "asset", nombre, partes}); return nombre; };
const usa = (nombre, deAsset, en, extra = {}) => objetos.push({nombre, instancia: deAsset, en, ancla: [0, 0], ...extra});
const solo = (a, b) => ({opacidad: [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]]});
const aparece = (...k) => ({claves: {opacidad: [[0, 0, "mantener"], ...k]}});
const lleno = (nombre, color, extra) => rect(nombre, -500, -500, 1780, 1300, color, extra);
const cielo = (nombre, cols) => lleno(nombre, cols[0][1], {degradado: {tipo: "lineal", de: [0, -60], a: [0, 560], colores: cols}});
const brillo = (nombre, x, y, r, rgb, a = 0.8) => ({nombre, en: [x, y], circulo: {r, lados: 30}, color: `rgba(${rgb},0)`, borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: r * 0.98, colores: [[0, `rgba(${rgb},${a})`], [0.35, `rgba(${rgb},${r2(a * 0.35)})`], [1, `rgba(${rgb},0)`]]}});
const loma = (b, a, f) => (x) => b - a * S((x - 60) / f);
const TORMENTA = [[0, "#0c0b22"], [0.45, "#33214f"], [0.8, "#93344d"], [1, "#e0683f"]];

// petalos que cruzan el cuadro de derecha a izquierda (cada uno con su periodo; el cruce va desfasado)
function petalos(pre, n, sem, {color = "#ffc2cf", vel = 1} = {}) {
    const z = semilla(sem);
    return Array.from({length: n}, (_, i) => {
        const y = 40 + z() * 560, e = 0.5 + z() * 1.1, P = Math.round((2200 + z() * 2200) / vel), f = z(), K = {x: [], y: [], rotacion: []}, M = 12;
        for (let j = 0; j <= M; j++) {
            const u = j / M, t = Math.round(P * u);
            K.x.push([t, r2(1500 - u * 1750), "lineal"]); K.y.push([t, r2(y + 60 * S(u * 7 + i) + 90 * u), "lineal"]); K.rotacion.push([t, r2(u * 900 + i * 40), "lineal"]);
        }
        // desfase: rotar el ciclo, saltando del borde izquierdo al derecho fuera de cuadro
        const giro = (k) => { const s = Math.round(f * M), r = []; for (let j = s; j < M; j++) r.push(k[j]); const corte = k[M]; const a = r.map(([t, v]) => [t - k[s][0], v, "lineal"]); a.push([P - k[s][0] - 1, corte[1], "mantener"]); for (let j = 0; j <= s; j++) a.push([P - k[s][0] + k[j][0], k[j][1], "lineal"]); return a; };
        return {nombre: `${pre}${i}`, pivote: [0, 0], claves: {x: giro(K.x), y: giro(K.y), rotacion: giro(K.rotacion)}, bucle: "repetir", color, borde: T0,
            poligono: pts2(mueve(curva([[-9, 0, 1], [-2, -6], [8, -3], [6, 1], [8, 4], [-1, 5]], 3), 0, 0, e))};
    });
}

// ================================================================ 1. la loma al atardecer
const NUBE = ["#7d62a8", "#e08aa0", "#ffd2b0"], NUBE_T = ["#1d1638", "#3d2652", "#6b3558"];
function atardecer(k, pre) {
    pon(pre + "cielo", k, [cielo(pre + "cielo_g", [[0, "#2c3f94"], [0.35, "#7a68bb"], [0.65, "#ef8f86"], [0.88, "#ffcf8c"], [1, "#fff0b8"]])], {lejos: 0.9});
    pon(pre + "sol", k, [brillo(pre + "halo", 930, 455, 520, "255,190,110", 0.75), {nombre: pre + "disco", en: [930, 455], circulo: {r: 62, lados: 36}, color: "#fff7d8", borde: T0}], {lejos: 0.85});
    pon(pre + "nubes", k, [...cumulo(pre + "na", torre(250, 520, 560, 400, 20, 7), NUBE), ...cumulo(pre + "nb", torre(1150, 540, 420, 250, 14, 21), NUBE), ...cumulo(pre + "nc", torre(680, 545, 420, 110, 10, 33), NUBE)], {lejos: 0.7});
    const sierra = (n, l, c) => pieza(pre + n, [[-500, 800], ...curva(l, 6, false), [1780, 800]], c);
    pon(pre + "lejos", k, [sierra("sierra2", [[-500, 520], [-200, 470], [40, 505], [300, 455], [560, 510], [820, 480], [1080, 500], [1350, 460], [1780, 515]], "#a9719f"),
        sierra("sierra1", [[-500, 560], [-100, 515], [260, 555], [600, 530], [980, 560], [1300, 520], [1780, 560]], "#6c4f8d")], {lejos: 0.55});
    usa(pre + "prado", asset("Prado", [pasto("p3", -260, 1560, loma(590, 26, 300), 26, 9, "#4a4a86", 1600, 5), pasto("p2", -260, 1560, loma(622, 34, 340), 34, 11, "#34386e", 1600, 11)]), [L(k) - 640, 0]);
}
atardecer(0, "a_");
const quieta = (p) => ({cadera: [0, -158 + S(2 * PI * p)], tronco: -3, cabeza: 4, pies: [[10, 8], [-11, 4]], brazos: [[14, 62], [-14, 20]], vaina: 64});
usa("rin_parada", asset("Rin (de pie)", figura("", quieta, 1600)), [L(0) - 190, 604], {escala: 0.98});
const FRENTE = asset("Pasto del frente", [pasto("p1", -260, 1560, loma(676, 30, 300), 60, 13, "#1d2148", 1600, 17)]);
usa("a_pasto", FRENTE, [L(0) - 640, 0]);
pon("a_petalos", 0, petalos("a_pe", 16, 91));

// ================================================================ 2. primer plano, y 4. los ojos (mismo lugar, mas cerca)
const c = T.cara, o = T.ojos;
const parpadeo = (t) => [[t - 70, "", "lineal"], [t, "cerrado", "lineal"], [t + 50, "cerrado", "lineal"], [t + 130, "", "lineal"]];
const habla = (t0, t1) => { const r = []; let i = 0; for (let t = t0; t < t1; t += 120) r.push([t, ["a", "", "o", "a", "o", ""][i++ % 6], "lineal"]); r.push([t1, "", "mantener"]); return r; };
const K = {
    forma: [[0, "cerrado", "mantener"], [c + 900, "cerrado", "suave"], [c + 1120, "", "mantener"], ...parpadeo(c + 2150), [c + 3000, "", "suave"], [c + 3160, "grande", "mantener"], [o - 10, "firme", "mantener"]],
    mirada: [[0, 0, "mantener"], [c + 1120, -5, "suave"], [c + 2200, -5, "suave"], [c + 2400, 5, "mantener"], [FIN, 5, "lineal"]],
    poder: [[0, "", "mantener"], [o + 420, "", "lineal"], [o + 620, "poder", "mantener"]],
    pupila: [[0, 1, "mantener"], [c + 3000, 1, "suave"], [c + 3160, 0.72, "mantener"], [o + 420, 0.9, "suave"], [o + 620, 0.6, "mantener"]],
    boca: [[0, "", "mantener"], ...habla(c + 1400, c + 2500), [c + 3000, "", "lineal"], [c + 3160, "o", "mantener"], [o - 10, "", "mantener"]],
    ceja: [[0, 0, 0, "mantener"], [c + 3000, 0, 0, "suave"], [c + 3160, -3, -12, "mantener"], [o - 10, 17, 16, "mantener"]]};
pon("c_fondo", 1, [cielo("c_cielo", [[0, "#4453a8"], [0.45, "#a779bd"], [0.8, "#f59c8c"], [1, "#ffd49a"]]), brillo("c_sol", 1180, 330, 620, "255,200,130", 0.8),
    ...cumulo("c_n", torre(300, 640, 900, 420, 18, 13), ["#8d6fb4", "#d98fae", "#f9bfae"])], {lejos: 0.6});
pon("c_tormenta", 1, [cielo("c_tcielo", [[0, "#0f0e26"], [0.6, "#3a1f4e"], [1, "#8c2f46"]])], aparece([c + 2500, 0, "suave"], [c + 3500, 0.82, "mantener"], [o - 10, 1, "mantener"]));
pon("rin_rostro", 1, [{nombre: "cabeza_rin", partes: rostro(K), pivote: [0, 260], claves: {rotacion: [[c, 3, "suave"], [c + 1100, -1, "suave"], [c + 2900, -1, "suave"], [c + 3300, -3, "suave"]], y: [[c, 10, "suave"], [c + 1100, 0, "suave"]]}}], {en: [L(1) + 110, 350]});
pon("c_sombra", 1, [lleno("c_sombra_r", "#8a7cc4")], {mezcla: "multiplicar", ...aparece([c + 2600, 0, "suave"], [c + 3500, 0.55, "mantener"], [o - 10, 0.75, "mantener"])});
pon("c_petalos", 1, petalos("c_pe", 9, 37, {vel: 1.5}), {claves: {opacidad: [[0, 1, "mantener"], [o - 10, 0, "mantener"]]}});
pon("c_brillo_ojos", 1, [[-62, 24], [86, 22]].flatMap(([x, y], i) => [brillo("c_fulgor" + i, x + 750, y + 350, 130, "255,190,60", 0.6),
    pieza("c_rayo" + i, cinta(curva([[x + 530, y + 350], [x + 750, y + 350], [x + 970, y + 350]], 8, false), (u) => 1.5 * S(PI * u)), "#fff3c0", {mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [o + 480, 1, "salir"], [o + 800, 0]]}})]), aparece([o + 420, 0, "suave"], [o + 620, 1, "suave"], [o + 1000, 0.55, "suave"], [T.corre, 0.75, "lineal"]));
pon("c_bandas", 1, [pieza("c_banda1", [[200, 60], [1300, 60], [1300, 246], [200, 290]], "#0a0814"), pieza("c_banda2", [[200, 462], [1300, 418], [1300, 700], [200, 700]], "#0a0814"),
    tinta("c_filo1", [[200, 290], [750, 268], [1300, 246]], 3, "#ffffff"), tinta("c_filo2", [[200, 462], [750, 440], [1300, 418]], 3, "#ffffff")], {claves: solo(o - 10, T.corre)});

// ================================================================ 3. el coloso de tormenta
const COLOSO = curva([[-560, 760, 1], [-540, 520], [-430, 360], [-250, 285], [-120, 265], [-92, 190], [-120, 90], [-250, -40, 1], [-110, 20], [-150, -120, 1], [-52, -10], [-46, -200, 1], [0, -30], [46, -200, 1], [52, -10], [150, -120, 1], [110, 20], [250, -40, 1], [120, 90], [92, 190], [120, 265], [250, 285], [430, 360], [540, 520], [560, 760, 1]], 5);
const halo = (pre, color, w, r) => Array.from({length: 7}, (_, i) => {
    const a0 = i * 2 * PI / 7 + 0.1, a1 = a0 + 2 * PI / 7 * (0.55 + 0.25 * S(i * 3));
    return pieza(`${pre}h${i}`, cinta(Array.from({length: 12}, (_, j) => { const a = a0 + (a1 - a0) * j / 11; return [r * C(a), r * S(a)]; }), (u) => w * S(PI * u)), color);
});
const gradCol = (y0, y1) => ({tipo: "lineal", de: [0, y0], a: [0, y1], colores: [[0, "#0a0818"], [0.5, "#1a1233"], [1, "#4a2350"]]});
const ojosColoso = (pre, claves, e = 1) => [[0, 70, 15, 34], [-42, 112, 10, 22], [42, 112, 10, 22]].map(([x, y, a, b], i) => ({nombre: `${pre}oj${i}`, en: [x * e, y * e], escala: e, pivote: [0, 0], claves: claves(i), partes: [
    brillo(`${pre}ojb${i}`, 0, 0, 110, "255,50,60", 0.7), {nombre: `${pre}ojr${i}`, elipse: [a, b], color: "#ff3b4a", borde: T0}, {nombre: `${pre}ojn${i}`, elipse: [a * 0.45, b * 0.62], color: "#fff0d8", borde: T0}]}));
const venas = [[[-30, 200], [-60, 300], [-20, 400], [-70, 560]], [[40, 230], [90, 340], [60, 450], [120, 620]], [[-250, 330], [-300, 430], [-260, 540]], [[270, 340], [330, 450], [300, 580]]].map((l, i) => tinta(`t_v${i}`, l, 7, "#c8364f", 4));
const k3 = T.coloso;
pon("t_cielo", 2, [cielo("t_cielo_g", TORMENTA), brillo("t_fulgor", 660, 330, 560, "200,60,90", 0.55)], {lejos: 0.9});
pon("t_nubes_l", 2, [...cumulo("t_na", torre(120, 600, 620, 420, 18, 3), NUBE_T), ...cumulo("t_nb", torre(1200, 600, 620, 460, 18, 8), NUBE_T)], {lejos: 0.7});
pon("coloso", 2, [{nombre: "t_halo", en: [0, 70], pivote: [0, 0], giro: {desde: 0, hasta: 360, ms: 12000}, partes: halo("t_", "#ff5a4a", 9, 250)}, pieza("t_cuerpo", COLOSO, "#0f0b20", {degradado: gradCol(-200, 760)}),
    pieza("t_borde", cinta(curva([[96, 190], [122, 262], [250, 283], [430, 358], [540, 518]], 6, false), (u) => 5 * S(PI * u)), "#ff7a58"), ...venas,
    ...ojosColoso("t_", (i) => ({opacidad: [[0, 0, "mantener"], [k3 + 1050 + i * 130, 1, "mantener"]], /* nunca escala 0: rompe la matriz del lienzo */ escala_x: [[0, 0.03, "mantener"], [k3 + 1050 + i * 130, 0.03, "salir"], [k3 + 1230 + i * 130, 1.25, "suave"], [k3 + 1400 + i * 130, 1]]}))], {en: [L(2) + 30, 560], claves: {y: [[k3, 560, "suave"], [k3 + 1500, 240, "suave"], [T.ojos, 215]]}});
pon("t_nubes_c", 2, [...cumulo("t_nc", torre(330, 760, 1000, 200, 18, 41), ["#140f2a", "#2a1b42", "#47274e"]), ...cumulo("t_nd", torre(1080, 780, 800, 190, 16, 52), ["#140f2a", "#2a1b42", "#47274e"])], {claves: {x: [[k3, L(2) - 640], [T.ojos, L(2) - 690]]}});
const rayo = (n, l, t) => ({nombre: n, partes: [pieza(n + "_r", cinta(l, (u) => 6 * (1 - u) + 1), "#fff0f4"), brillo(n + "_b", l[1][0], l[1][1], 320, "255,170,200", 0.6)],
    claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"], [t + 70, 0.15, "mantener"], [t + 130, 1, "lineal"], [t + 330, 0, "mantener"]]}});
pon("t_rayos", 2, [rayo("t_r1", [[180, -60], [230, 80], [170, 170], [250, 290], [200, 400]], k3 + 350), rayo("t_r2", [[1120, -60], [1060, 90], [1130, 190], [1040, 330]], k3 + 1100)]);
usa("t_loma", asset("Pasto a contraluz", [pasto("p", -260, 1560, loma(690, 24, 320), 30, 10, "#07060f", 800, 61)]), [L(2) - 640, 0]);
usa("rin_chica", asset("Rin (silueta)", figura("", quieta, 800, {plana: "#07060f", fases: 6})), [L(2) - 330, 676], {escala: 0.36});

// ================================================================ 5. la carrera
const corre = (p) => {
    const pierna = (q) => [8 + 46 * S(2 * PI * q), 12 + 92 * Math.pow(Math.max(0, C(2 * PI * q)), 1.2)];
    return {cadera: [0, -140 + 9 * C(4 * PI * p)], tronco: 34, cabeza: -22, pies: [pierna(p), pierna(p + 0.5)], brazos: [[-14, 76], [-58, 20]], vaina: 84};
};
pon("r_cielo", 3, [cielo("r_cielo_g", [[0, "#1a1740"], [0.5, "#6a2f68"], [0.85, "#e2603f"], [1, "#ffb35c"]]), brillo("r_sol", 1150, 470, 520, "255,170,80", 0.8)]);
const zr = semilla(77);
const rayas = (pre, n, y0, y1, color, largo, g, ms0) => Array.from({length: n}, (_, i) => {
    const y = y0 + (y1 - y0) * zr(), l = largo * (0.5 + zr()), ms = Math.round(ms0 * (0.7 + 0.6 * zr()));
    return {nombre: `${pre}${i}`, bucle: "repetir", claves: {x: [[0, r2(1500 + l + zr() * 400), "lineal"], [ms, r2(-200 - l - zr() * 400), "lineal"]]}, color, borde: T0, poligono: pts2(cinta(curva([[-l, y], [0, y], [l, y]], 5, false), (u) => g * S(PI * u) + 0.2))};
});
pon("r_estelas", 3, [...rayas("r_e1", 16, -20, 480, "rgba(255,190,150,0.5)", 260, 5, 420), ...rayas("r_e2", 8, 60, 500, "rgba(60,28,80,0.6)", 420, 16, 520)]);
pon("r_suelo", 3, [rect("r_s1", -500, 560, 1780, 900, "#2a1c4a"), rect("r_s2", -500, 600, 1780, 900, "#171033"), ...rayas("r_e3", 18, 566, 720, "rgba(150,90,150,0.65)", 240, 6, 260)]);
usa("rin_corre", asset("Rin (corre)", figura("", corre, 480)), [L(3) - 420, 632], {escala: 1.35, claves: {x: [[T.corre, L(3) - 420, "salir"], [T.corre + 700, L(3) + 20, "lineal"], [T.corte - 300, L(3) + 90, "entrar"], [T.corte, L(3) + 620]]}});
pon("r_frente", 3, [...rayas("r_e4", 5, 0, 230, "rgba(255,255,255,0.75)", 380, 4, 240), ...rayas("r_e5", 5, 560, 700, "rgba(255,255,255,0.75)", 380, 4, 240)]);

// ================================================================ 6. cuadros de impacto
const tajo = () => ({cadera: [0, -112], tronco: 46, cabeza: -20, pies: [[74, 64], [-58, 6]], brazos: [[96, 8], [-110, -20]], vaina: 100, espada: 104});
const focales = (pre, color, n, sem, r0) => { const z = semilla(sem); return Array.from({length: n}, (_, i) => {
    const a = (i + z() * 0.8) / n * 2 * PI, r = r0 * (0.8 + 0.6 * z()), w = 0.012 + 0.03 * z();
    return pieza(`${pre}${i}`, [[640 + r * C(a), 360 + r * 0.7 * S(a)], [640 + 1100 * C(a - w), 360 + 1100 * S(a - w)], [640 + 1100 * C(a + w), 360 + 1100 * S(a + w)]], color); }); };
const arco = (n, color, w, f = 1) => pieza(n, cinta(curva([[60, 640], [420, 560], [860, 360], [1240, 20]], 8, false), (u) => w * Math.pow(Math.max(0, S(PI * u)), f)), color);
const I = T.corte;
const impacto = (n, fondo, fig, a, b, extra) => {
    pon(n, 4, [rect(n + "_f", -300, -300, 1580, 1020, fondo), ...extra], {claves: solo(a, b)});
    usa(n + "_rin", asset(`Rin (tajo, ${fig === "#ffffff" ? "blanca" : "negra"})`, figura("", tajo, 480, {plana: fig, fases: 6})), [L(4) - 80, 590], {escala: 1.45, claves: solo(a, b)});
};
impacto("i1", "#ffffff", "#0a0814", I - 5, I + 120, focales("i1_l", "#0a0814", 46, 5, 420));
impacto("i2", "#0a0814", "#ffffff", I + 120, I + 240, [...focales("i2_l", "#ffffff", 46, 9, 420), arco("i2_a", "#ffffff", 16)]);
impacto("i3", "#d51f38", "#0a0814", I + 240, T.fin + 50, [...focales("i3_l", "#8f0f2c", 60, 15, 380), arco("i3_a2", "#ffb0a8", 46), arco("i3_a", "#ffffff", 30)]);

// ================================================================ 7. el coloso cae y vuelve el atardecer
const f = T.fin, xC = L(5) + 170, E = 0.8;
atardecer(5, "z_");
pon("z_tormenta", 5, [cielo("z_tcielo", TORMENTA)], {claves: {opacidad: [[0, 0.93, "mantener"], [f + 900, 0.93, "suave"], [f + 2600, 0]]}});
// corte en diagonal: cada mitad se desliza a lo largo del filo
const N = [0.42, 0.907], D = 0.907 * 172, COL = mueve(COLOSO, 0, 0, E);
const mitad = (n, s) => pieza(n, medio(COL, N.map((v) => v * s), D * s), "#0f0b20", {degradado: gradCol(-160, 620)});
const desliza = (s) => ({x: [[0, xC, "mantener"], [f + 520, xC, "entrar"], [f + 2500, xC + (s > 0 ? 40 : -230)]], y: [[0, 250, "mantener"], [f + 520, 250, "entrar"], [f + 2500, s > 0 ? 330 : 356]], opacidad: [[0, 1, "mantener"], [f + 1700, 1, "suave"], [f + 2600, 0]]});
pon("z_abajo", 5, [mitad("z_mb", 1)], {en: [xC, 250], claves: desliza(1)});
pon("z_arriba", 5, [{nombre: "z_corona", en: [0, 56], partes: halo("zc_", "#ff5a4a", 8, 200)}, mitad("z_ma", -1),
    ...ojosColoso("z_", () => ({escala_y: [[0, E, "mantener"], [f + 400, E, "salir"], [f + 700, 0.03]], opacidad: [[0, 1, "mantener"], [f + 700, 0, "mantener"]]}), E)], {en: [xC, 250], claves: desliza(-1)});
pon("z_filo", 5, [pieza("z_filo_l", cinta(curva([[-900, 417], [0, 0], [900, -417]], 8, false), (u) => 7 * S(PI * u)), "#ffffff"), brillo("z_filo_b", 0, 0, 420, "255,230,200", 0.8)],
    {en: [xC, 250 + 172], ...aparece([f + 350, 1, "lineal"], [f + 800, 1, "suave"], [f + 1500, 0])});
// trozos de sombra que se vuelven luz
const zt = semilla(123);
pon("z_trozos", 5, Array.from({length: 34}, (_, i) => {
    const x = 500 + zt() * 620, y = 150 + zt() * 380, t = Math.round(f + 900 + zt() * 1100), e = 5 + zt() * 14, dx = -80 - zt() * 260, dy = -60 - zt() * 220;
    return {nombre: "z_t" + i, en: [r2(x), r2(y)], pivote: [0, 0], color: i % 3 ? "#ffb27a" : "#ff6a6a", borde: T0, poligono: pts2([[-e, 0], [0, -e * 0.6], [e, 0], [0, e * 0.6]]),
        claves: {x: [[t, r2(x), "salir"], [t + 2200, r2(x + dx)]], y: [[t, r2(y), "salir"], [t + 2200, r2(y + dy)]], rotacion: [[t, 0], [t + 2200, 300]], opacidad: [[0, 0, "mantener"], [t, 1, "suave"], [t + 2200, 0]]}};
}));
const cae = (p) => ({cadera: [0, -92 + S(2 * PI * p) * 1.5], tronco: 26, cabeza: -6, pies: [[82, 92], [-30, 74]], brazos: [[62, 10], [-60, -10]], vaina: 88, espada: 98});
usa("rin_cae", asset("Rin (aterriza)", figura("", cae, 1600)), [L(5) - 250, 620], {escala: 1.12});
usa("z_pasto", FRENTE, [L(5) - 640, 0]);
pon("z_petalos", 5, petalos("z_pe", 26, 19), aparece([f + 1500, 0, "suave"], [f + 2800, 1]));

// ================================================================ destellos
const destello = (n, t, k, ms, color) => pon(n, k, [lleno(n + "_r", color)], aparece([t, 1, "salir"], [t + ms, 0, "mantener"]));
destello("destello_fin", T.fin + 1, 5, 420, "#ffffff"); destello("destello_rayo", k3 + 350, 2, 180, "#ffd6e6");
pon("negro", 0, [lleno("negro_r", "#05040a")], {claves: {opacidad: [[0, 1, "suave"], [700, 0]]}});

// ================================================================ camara y textos
const planos = [{t: 0, de: [L(0) - 60, 300, 1.12], a: [L(0) - 20, 372, 1.04]}, {t: T.cara, de: [L(1), 360, 1.02], a: [L(1) + 60, 350, 1.18]}, {t: T.coloso, de: [L(2), 400, 1.12], a: [L(2), 350, 1.02]},
    {t: T.ojos, de: [L(1) + 128, 366, 2.55], a: [L(1) + 118, 368, 2.85]}, {t: T.corre, de: [L(3), 360, 1.05], a: [L(3), 360, 1.12]}, {t: T.corte, de: [L(4), 360, 1.1], a: [L(4), 360, 1.02]}, {t: T.fin, de: [L(5) + 30, 372, 1.16], a: [L(5), 366, 1.04]}];
const KC = {x: [], y: [], zoom: []};
planos.forEach((p, i) => { const ult = i + 1 === planos.length, t1 = ult ? FIN : planos[i + 1].t - 1; ["x", "y", "zoom"].forEach((q, j) => KC[q].push([p.t, p.de[j], "suave"], [t1, p.a[j], ult ? "suave" : "mantener"])); });
const texto = (t, desde, hasta, cuadro, tamano, extra) => ({texto: t, desde, hasta, estilo: "texto", en: {cuadro}, tamano, color: "#ffffff", sombra: "#000000", fuente: "sans", velocidad: 0, entrada: 80, ...extra});
const escena = {tipo: "escena", nombre: "Hoja de viento (prueba de anime)", duracion: FIN, precision: "decimal", profundidad: false, fps_animacion: 12,
    camara: {tamano: [1280, 720], centro: [L(0), 360], claves: KC, temblor: [{desde: k3 + 900, hasta: T.ojos - 60, amplitud: 7, entrada: 300, decae: false}, {desde: T.corre, hasta: T.corte - 60, amplitud: 4, decae: false}, {desde: I, hasta: I + 700, amplitud: 22}]},
    objetos, dialogos: [texto("Diez años esperando este viento.", 900, 3700, "abajo-centro", 34), texto("Por fin volviste.", c + 1250, c + 3000, "abajo-centro", 34), texto("Ahora me toca a mí.", o + 100, T.corre + 300, "abajo-centro", 34),
        texto("HOJA DE VIENTO", f + 2700, FIN, [0.5, 0.26], 92, {sombra: "#7a1030", resplandor: 14, fuente: "serif", entrada: 700, voz: false}),
        texto("Episodio 1  ·  El regreso", f + 3300, FIN, [0.5, 0.39], 30, {color: "#fff0d8", sombra: "#3a1030", entrada: 700, voz: false})],
    voces: {narrador: {voz: "ef_dora", velocidad: 0.95}}};
assets.forEach((a, i) => fs.writeFileSync(path.join(DIR, `asset_${String(i + 1).padStart(2, "0")}.json`), JSON.stringify(a)));
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena));
// voces.mjs solo da voz a los textos con rol: para generarlas, los subtitulos van como narrador (sintetizar.mjs los deja como estaban)
fs.writeFileSync(path.join(DIR, "para_voces.json"), JSON.stringify({...escena, dialogos: escena.dialogos.map((d) => d.voz === false ? d : {texto: d.texto, desde: d.desde, hasta: d.hasta, estilo: "narrador", posicion: "abajo"})}));
fs.writeFileSync(path.join(DIR, "tiempos.json"), JSON.stringify({...T, FIN}));
let n = 0; const cuenta = (p) => { n++; (p.partes || []).forEach(cuenta); }; objetos.forEach(cuenta);
console.log(`escena.json: ${objetos.length} objetos, ${n} partes, ${(fs.statSync(path.join(DIR, "escena.json")).size / 1e6).toFixed(1)} MB`);
