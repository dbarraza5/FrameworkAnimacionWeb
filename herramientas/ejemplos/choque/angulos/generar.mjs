// Prueba de angulos de "Choque en el cañón" (9 s, 4 planos): sobre el hombro, carrera de frente, puño a camara y cara golpeada.
//   node herramientas/ejemplos/choque/angulos/generar.mjs   -> asset_NN.json + escena.json + tiempos.json
// Usa tambien los fondos que ya existen en el proyecto (los copia de ../asset_01..03.json para revisar en memoria).
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, rect, pts2} from "../../comun/papel.mjs";
import {curva, cinta, tinta, pieza, cel, semilla} from "../../anime/dibujo.mjs";
import {dibujar, camaraEn, mezclar, peliculaDe, punoFrente, KAEL, VORA} from "../cuerpo3d.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url)), LUGAR = 60000, L = (k) => 640 + k * LUGAR, FPS = 12;
const T = {hombro: 0, corre: 2500, puno: 4700, cara: 6000}, FIN = 9000, GOLPE = T.cara + 250;
const objetos = [], nuevos = [];
const asset = (a) => { nuevos.push(a); return a.nombre; };
const pon = (nombre, k, partes, extra = {}) => objetos.push({nombre, en: [L(k) - 640, 0], partes, ...extra});
const usa = (nombre, k, a, [x, y], {lejos, ...extra} = {}) => objetos.push({nombre, instancia: a, en: [L(k) - 640 + x, y], ancla: [0, 0], ...(lejos ? {paralaje: {factor: lejos, centro: [L(k), 360]}} : {}), ...extra});
const solo = (a, b) => ({opacidad: [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]]});
const lleno = (n, color, extra) => rect(n, -600, -600, 1880, 1400, color, extra);
const TINTA = "#1a1224", suave = (u) => u * u * (3 - 2 * u), lim = (u) => Math.max(0, Math.min(1, u));
const claves = (l) => (t) => { let i = l.findIndex((q) => q[0] > t); if (i < 0) return l[l.length - 1][1]; if (i === 0) return l[0][1]; const [a, b] = [l[i - 1], l[i]]; return mezclar(a[1], b[1], (b[2] || suave)((t - a[0]) / (b[0] - a[0]))); };
const focales = (pre, color, n, sem, r0, [cx, cy] = [640, 360], g = 1) => { const z = semilla(sem); return Array.from({length: n}, (_, i) => { const a = (i + z() * 0.8) / n * 2 * PI, r = r0 * (0.8 + 0.6 * z()), w = (0.012 + 0.03 * z()) * g; return pieza(pre + i, [[cx + r * C(a), cy + r * 0.7 * S(a)], [cx + 1400 * C(a - w), cy + 1400 * S(a - w)], [cx + 1400 * C(a + w), cy + 1400 * S(a + w)]], color); }); };
// cuadros que se repiten (lineas que tiemblan): n dibujos alternados cada ms
const alterna = (pre, n, ms, f) => Array.from({length: n}, (_, i) => ({nombre: pre + i, partes: f(i), bucle: "repetir", claves: {opacidad: [...(i ? [[0, 0, "mantener"]] : []), [i * ms, 1, "mantener"], ...(i < n - 1 ? [[(i + 1) * ms, 0, "mantener"]] : []), [n * ms, i ? 0 : 1, "mantener"]]}}));

// suelo de sal en perspectiva: grietas en el piso (x, z) proyectadas con la misma camara; avanza = cuanto corren hacia la camara
function suelo(pre, cam, horizonte, sem, {n = 34, z0 = 130, z1 = 2600, avanza = 0, ancho = 1500, larga = 1} = {}) {
    const z = semilla(sem), D = z1 - z0;
    return Array.from({length: n}, (_, i) => {
        const x = (z() * 2 - 1) * ancho, zz = z0 + ((z() * D - avanza * D) % D + D) % D, l = (50 + 110 * z()) * larga, q = [[0, 0], [26, l * 0.35], [-12, l * 0.7], [18, l]].map(([a, b]) => [x + a, zz + b]);
        const p = q.map(([a, b]) => cam([a, 0, b])), m = p[0].s;
        return pieza(`${pre}${i}`, cinta(p.map((v) => [v.x, Math.max(v.y, horizonte + 1)]), (u) => (0.4 + 3.2 * S(PI * (0.08 + u * 0.84))) * Math.min(5, m) * 0.6), "#9a86b4");
    });
}
const PISO = (n, y) => rect(n, -600, y, 1880, 1400, "#e9d4dc", {degradado: {tipo: "lineal", de: [0, y], a: [0, 760], colores: [[0, "#fff0dc"], [0.3, "#ecd8dd"], [1, "#b09ac2"]]}});
const fondo = (k, pre, y, e = 1) => { usa(pre + "cielo", k, "Cielo del cañón", [0, 0], {lejos: 0.9}); usa(pre + "mesas", k, "Mesas de sal", [640 - 640 * e, y - 600 * e + 4], {lejos: 0.5, escala: e}); };

// ================================================================ A. sobre el hombro de Kael (respiran; el pelo y la capa ondean)
const camA = camaraEn({en: [0, -236, 0], foco: 900, baja: 2}), yA = 330;
fondo(0, "a_", yA, 0.8);
pon("a_piso", 0, [PISO("a_p", yA), ...suelo("a_g", camA, yA, 41)]);
const guardia = {pos: [0, 0, 0], yaw: 0, tronco: 8, ladeo: 0, giro: 10, cabeza: [2, 0], mD: [20, 16, 26], mI: [-20, 16, 14], bD: [36, 20, 88, 34], bI: [20, 24, 98, 38]};
const VA = asset(peliculaDe("Vora de frente (guardia)", 10, FPS, (i, p) => dibujar(p, {...guardia, pos: [118, 0, 760], yaw: 190, tronco: 8 + S(2 * PI * i / 10), giro: -14}, VORA, camA, i / 10)));
const KA = asset(peliculaDe("Kael de espaldas (guardia)", 10, FPS, (i, p) => dibujar(p, {...guardia, pos: [-128, 0, 350], yaw: 16, tronco: 6 + 1.2 * S(2 * PI * i / 10 + 1), bD: [24, 34, 96, 24], bI: [14, 30, 104, 30]}, KAEL, camA, i / 10)));
usa("a_vora", 0, VA, [0, 0], {acciones: [[0, "Plano"]], claves: {x: [[0, L(0) - 640 + 26], [T.corre, L(0) - 640 - 26]]}});
usa("a_kael", 0, KA, [0, 0], {acciones: [[0, "Plano"]], claves: {x: [[0, L(0) - 640 - 50], [T.corre, L(0) - 640 + 34]]}});

// ================================================================ B. Vora corre hacia la camara
const camB = camaraEn({en: [0, -205, 0], foco: 640, baja: 0}), yB = 362, nB = Math.round((T.puno - T.corre) / 1000 * FPS);
fondo(1, "b_", yB, 1.05);
pon("b_piso", 1, [PISO("b_p", yB)]);
usa("b_grietas", 1, asset(peliculaDe("Suelo que pasa", 8, FPS, (i, p) => suelo(p, camB, yB, 57, {n: 42, avanza: i / 8, z0: 90, z1: 1500, larga: 1.6}))), [0, 0], {acciones: [[T.corre, "Plano"]]});
const paso = (q) => { const s = S(2 * PI * q), c = Math.max(0, C(2 * PI * q)); return [14 + 50 * s, 7, 18 + 88 * c]; };
const corre = (i) => { const q = i / 7, s = S(2 * PI * q), u = i / (nB - 1); return {pos: [44 * S(q * 2.2) * (1 - u), -10 * Math.abs(C(2 * PI * q)), 1120 - 715 * Math.pow(u, 0.72)], yaw: 180, tronco: 30, ladeo: 5 * s, giro: 16 * s, cabeza: [-4, -10 * s], mD: paso(q), mI: paso(q + 0.5), bD: [-12 - 52 * s, 16, 84, 10], bI: [-12 + 52 * s, 16, 84, 10]}; };
const ataque = {tronco: 34, ladeo: -6, giro: -34, cabeza: [-6, 24], mD: [70, 8, 96], mI: [-30, 10, 30], bD: [-40, 30, 100, 6], bI: [62, 26, 8, 6]};
usa("b_vora", 1, asset(peliculaDe("Vora corre de frente", nB, FPS, (i, p) => { const a = corre(i), u = suave(lim((i - nB + 6) / 5)), P = u > 0 ? {...mezclar(a, {...a, ...ataque}, u), pos: a.pos, yaw: 180} : a; return dibujar(p, P, VORA, camB, i / 8, {altura: 168 + 26 * u, puno: {lado: "I", grande: 1 + 1.7 * u}}); })), [0, 0], {acciones: [[T.corre, "Plano", false]]});
pon("b_lineas", 1, alterna("b_l", 3, 83, (i) => focales(`b_f${i}_`, "rgba(255,255,255,0.85)", 34, 61 + i * 5, 520, [640, 330], 0.8)), {claves: {opacidad: [[0, 0, "mantener"], [T.corre, 0, "lineal"], [T.puno - 300, 1]]}});

// ================================================================ C. el puño de Kael viene a la pantalla
const camC = camaraEn({en: [0, -232, 0], foco: 560, baja: 4}), nC = Math.round((T.cara - T.puno) / 1000 * FPS) + 1;
pon("c_fondo", 2, [lleno("c_f", "#f08a3a", {degradado: {tipo: "radial", centro: [640, 330], radio: 900, colores: [[0, "#fff0c0"], [0.3, "#ffb84e"], [0.7, "#d9502a"], [1, "#6a1830"]]}}), ...alterna("c_l", 3, 83, (i) => focales(`c_f${i}_`, i % 2 ? "#fff3cf" : "#ffd98a", 46, 71 + i * 7, 330, [640, 330], 1.2))]);
const arma = {pos: [40, 0, 400], yaw: 160, tronco: 2, ladeo: 4, giro: 46, cabeza: [0, -32], mD: [26, 20, 40], mI: [-26, 20, 22], bD: [-58, 30, 112, 0], bI: [66, 14, 34, 14]}, tira = {...arma, pos: [70, 0, 330], yaw: 182, tronco: 26, ladeo: -6, giro: -36, cabeza: [-4, 24], mD: [-30, 18, 10], mI: [46, 16, 50], bD: [64, 30, 4, 0], bI: [-34, 32, 96, 0]}, fin = {...tira, pos: [78, 0, 312], tronco: 29};
const poseC = claves([[0, arma], [4, {...arma, tronco: -2, giro: 52}], [6, tira, (u) => u * u], [nC, fin]]), grande = (i) => 1 + 3.3 * suave(lim((i - 4) / 2)) + 0.12 * Math.max(0, i - 6);
usa("c_kael", 2, asset(peliculaDe("Kael puño a cámara", nC, FPS, (i, p) => dibujar(p, poseC(i), KAEL, camC, i / 8, {puno: {lado: "D", grande: grande(i)}}))), [0, 0], {acciones: [[T.puno, "Plano", false]]});

// ================================================================ D. Vora recibe el golpe (dibujo a mano; mira a la izquierda)
pon("d_fondo", 3, [lleno("d_f", "#1c3c92", {degradado: {tipo: "radial", centro: [520, 360], radio: 950, colores: [[0, "#dff6ff"], [0.28, "#6cc0f2"], [0.65, "#2a56b8"], [1, "#101540"]]}}), ...alterna("d_l", 3, 100, (i) => focales(`d_f${i}_`, i % 2 ? "#eafaff" : "#a9dcff", 44, 91 + i * 7, 420, [470, 400], 1.1))]);
const g = GOLPE, dos = (b, h, n = 5) => ({a: curva(b, n), h: curva(h, n)});
// parte con dos formas: antes y golpeada
const cambia = (n, {a, h}, color, extra = {}) => ({...pieza(n, a, color), formas: {h: {poligono: pts2(h), ...(extra.degradado2 ? {degradado: extra.degradado2} : {})}}, claves: {forma: [[0, "", "mantener"], [g, "", "salir"], [g + 85, "h", "mantener"]]}, ...(extra.degradado ? {degradado: extra.degradado} : {})});
const borde = (n, {a, h}, w = 4.5) => cambia(n, {a: cinta([...a, a[0], a[1]], () => w), h: cinta([...h, h[0], h[1]], () => w)}, TINTA);
const antes = (n, p) => ({...p, nombre: n, claves: {...(p.claves || {}), opacidad: [[0, 1, "mantener"], [g, 0, "mantener"]]}}), despues = (n, p) => ({...p, nombre: n, claves: {...(p.claves || {}), opacidad: [[0, 0, "mantener"], [g, 1, "mantener"]]}});
// (dibujada mirando a la derecha; el objeto va espejado)
const CRANEO = dos([[-178, -50], [-150, -180], [-30, -262], [90, -238], [152, -140], [152, -62], [146, -22], [166, 26], [152, 96], [124, 158], [66, 210], [16, 204], [-70, 146], [-128, 70]],
    [[-186, -40], [-162, -176], [-40, -262], [84, -240], [148, -146], [146, -72], [128, -34], [104, 16], [78, 64], [112, 118], [70, 206], [10, 214], [-84, 158], [-136, 74]]);
const PIEL = "#d9b3a6", SOM = "#a07882";
const abierto = (pre, x, e) => ({nombre: pre, en: [x, -22], partes: [pieza(pre + "b", curva([[-46 * e, 6], [-22 * e, -18], [18 * e, -22], [48 * e, -6], [34 * e, 18], [-8 * e, 22]], 5), "#ffffff", {degradado: cel([0, -22], [0, 22], 0.36, "#a9a6c8", "#ffffff")}), {nombre: pre + "i", en: [10 * e, -1], circulo: {r: r2(17 * e), ry: 19, lados: 30}, color: "#2f9fe0", borde: T0}, {nombre: pre + "q", en: [10 * e, -1], circulo: {r: r2(6.5 * e), lados: 20}, color: "#0a0612", borde: T0}, {nombre: pre + "w", en: [4 * e, -8], circulo: {r: 4.5, lados: 14}, color: "#ffffff", borde: T0}, pieza(pre + "l", cinta(curva([[-54 * e, 8], [-24 * e, -18], [18 * e, -23], [56 * e, -8]], 5, false), (u) => 2 + 5 * S(PI * Math.min(1, u + 0.1))), TINTA)]});
const cerrado = (pre, x, y, e, dx) => ({nombre: pre, en: [x, y], partes: [tinta(pre + "1", [[-44 * e * dx, -22], [-8 * e * dx, -6], [36 * e * dx, 4]], 12, TINTA), tinta(pre + "2", [[-40 * e * dx, 24], [-6 * e * dx, 10], [36 * e * dx, 4]], 10, TINTA), tinta(pre + "3", [[-52 * e * dx, 2], [-64 * e * dx, -4]], 5, SOM), tinta(pre + "4", [[-50 * e * dx, 14], [-62 * e * dx, 18]], 5, SOM)]});
const OREJA = curva([[-104, -44], [-76, -56], [-62, -28], [-72, 14], [-92, 22], [-106, -8]], 4), BOCA = curva([[2, 120], [34, 104], [84, 108], [98, 134], [80, 176], [34, 182], [4, 156]], 4);
const cabeza = [pieza("d_cuello", curva([[-110, 60, 1], [60, 170, 1], [70, 300], [110, 420, 1], [-190, 420, 1], [-130, 240]], 5), PIEL, {degradado: cel([-150, 300], [90, 200], 0.62, SOM, PIEL)}), tinta("d_ten", [[-70, 150], [-20, 260], [20, 350]], 6, SOM),
    borde("d_crt", CRANEO), cambia("d_cr", CRANEO, PIEL, {degradado: {tipo: "radial", centro: [60, -40], radio: 460, colores: [[0, PIEL], [0.46, PIEL], [0.466, SOM], [1, SOM]]}, degradado2: {tipo: "radial", centro: [30, -60], radio: 460, colores: [[0, PIEL], [0.43, PIEL], [0.436, SOM], [1, SOM]]}}),
    pieza("d_or", OREJA, PIEL), pieza("d_ort", cinta([...OREJA, OREJA[0]], () => 3), TINTA), tinta("d_or2", [[-96, -30], [-78, -38], [-74, -10], [-88, 4]], 5, SOM), pieza("d_pend", [[-88, 24], [-76, 44], [-88, 70], [-100, 44]], "#8fe6ff"),
    ...[[[-150, -120], [-70, -196], [40, -206], [96, -180]], [[-130, -84], [-60, -150], [40, -160], [92, -142]], [[-50, 60], [-24, 94], [-34, 140]], [[-82, 56], [-58, 96], [-70, 136]]].map((l, i) => tinta("d_tat" + i, l, 15, "#2d4fb0")),
    antes("d_o1", abierto("d_o1", 10, 1.05)), antes("d_o2", abierto("d_o2", 116, 0.62)), antes("d_c1", tinta("x", [[-52, -72], [10, -78], [58, -54]], 15, "#3a2436")), antes("d_c2", tinta("x", [[88, -56], [116, -72], [146, -70]], 12, "#3a2436")), antes("d_n", tinta("x", [[88, -20], [112, 52], [84, 64]], 6, TINTA)), antes("d_b", tinta("x", [[46, 128], [80, 122], [112, 126]], 9, "#7a2f4c")),
    despues("d_e1", cerrado("d_e1", 2, -14, 1.05, 1)), despues("d_e2", cerrado("d_e2", 104, -30, 0.5, -1)), despues("d_k1", tinta("x", [[-56, -46], [8, -62], [54, -46]], 16, "#3a2436")), despues("d_k2", tinta("x", [[78, -62], [104, -76], [128, -84]], 12, "#3a2436")), despues("d_nn", tinta("x", [[74, -18], [92, 30], [62, 44]], 6, TINTA)),
    despues("d_bb", {partes: [pieza("d_bb1", BOCA, "#5a1830"), pieza("d_bb2", curva([[10, 122, 1], [36, 108], [82, 112], [92, 130, 1], [50, 126]], 4), "#ffffff"), pieza("d_bb3", curva([[26, 172], [50, 156], [78, 168], [52, 180]], 4), "#d8647a"), pieza("d_bb4", cinta([...BOCA, BOCA[0], BOCA[1]], () => 3.4), TINTA)]}),
    ...[[[44, 16], [66, 40], [60, 74]], [[22, 30], [40, 58], [34, 92]], [[70, 4], [84, 26], [74, 52]]].map((l, i) => despues("d_pl" + i, tinta("x", l, 6, SOM)))];
const COLLAR = curva([[-250, 130, 1], [-150, 210], [10, 270], [120, 250, 1], [190, 330], [330, 400], [380, 620, 1], [-480, 620, 1], [-400, 360], [-300, 240]], 5);
pon("d_vora", 3, [{nombre: "d_todo", en: [760, 372], escala: [-1.22, 1.22], pivote: [0, 200], claves: {x: [[T.cara, 735, "lineal"], [g, 720, "salir"], [g + 260, 860, "suave"], [FIN, 905]], rotacion: [[T.cara, 0, "mantener"], [g, 0, "salir"], [g + 170, 17, "suave"], [FIN, 22]]}, partes: [...cabeza, pieza("d_col", COLLAR, "#8d93a8", {degradado: cel([-300, 400], [300, 360], 0.5, "#4b4e66", "#8d93a8")}), pieza("d_colt", cinta([...COLLAR, COLLAR[0], COLLAR[1]], () => 4.5), TINTA), tinta("d_col2", [[-150, 230], [-60, 360], [-30, 560]], 8, "#4b4e66")]}]);
// el puño entra por la izquierda, se hunde en la mejilla y sigue empujando en camara lenta
const ANTE = curva([[-760, -90], [-300, -104], [-70, -84], [-60, 88], [-300, 118], [-760, 110]], 4), VEN = curva([[-420, -110, 1], [-110, -92, 1], [-104, 96, 1], [-420, 124, 1]], 3), PU = curva([[-76, -82], [10, -100], [84, -72], [104, -20], [98, 52], [50, 96], [-70, 90]], 5);
const piel = ["#9a5c38", "#63341f", "#e0a06a"];
pon("d_puno", 3, [{nombre: "d_p", en: [-300, 420], rotacion: -6, pivote: [0, 0], claves: {x: [[T.cara, -420, "entrar"], [g, 520, "salir"], [g + 200, 655, "suave"], [FIN, 742]], y: [[T.cara, 470, "entrar"], [g, 384, "salir"], [FIN, 352]]}, partes: [
    pieza("d_at", cinta([...ANTE, ANTE[0], ANTE[1]], () => 5), TINTA), pieza("d_a", ANTE, piel[0], {degradado: cel([0, 110], [0, -100], 0.36, piel[1], piel[0], piel[2], 0.84)}), pieza("d_v", VEN, "#d9c9a8", {degradado: cel([0, 110], [0, -100], 0.36, "#9c8a70", "#d9c9a8", "#fff4d8", 0.84)}), ...[-360, -290, -220, -150].map((x, i) => tinta("d_vl" + i, [[x, -104], [x + 26, 0], [x + 4, 112]], 5, "#9c8a70")),
    pieza("d_pt", cinta([...PU, PU[0], PU[1]], () => 5), TINTA), pieza("d_pp", PU, piel[0], {degradado: cel([-20, 100], [20, -100], 0.36, piel[1], piel[0], piel[2], 0.84)}), tinta("d_d1", [[6, -44], [60, -48], [98, -34]], 8, TINTA), tinta("d_d2", [[2, 2], [60, 0], [102, 6]], 8, TINTA), tinta("d_d3", [[4, 46], [56, 46], [92, 46]], 8, TINTA), tinta("d_d4", [[-60, -40], [-10, -66], [20, -30], [8, 30], [-40, 40]], 8, TINTA)]}]);
// estrella del impacto, gotas y astillas de hielo
const ESTR = (n, r, p, sem, c) => { const z = semilla(sem); return pieza(n, Array.from({length: p * 2}, (_, i) => { const a = i / p * PI, q = i % 2 ? r * 0.36 : r * (0.7 + 0.6 * z()); return [q * C(a), q * S(a)]; }), c); };
pon("d_estrella", 3, [{nombre: "d_es", en: [610, 400], pivote: [0, 0], partes: [ESTR("d_es1", 330, 11, 5, "#ffb02e"), ESTR("d_es2", 210, 10, 9, "#ffffff")], claves: {escala_x: [[0, 0.4, "mantener"], [g, 0.4, "salir"], [g + 170, 1.5]], escala_y: [[0, 0.4, "mantener"], [g, 0.4, "salir"], [g + 170, 1.5]]}}], {claves: solo(g, g + 180)});
const za = semilla(321);
pon("d_astillas", 3, Array.from({length: 24}, (_, i) => { const a = -PI * 0.5 + (za() - 0.35) * 2.2, v = 260 + 560 * za(), e = 7 + 17 * za(), x0 = 620, y0 = 380, dx = v * C(a), dy = v * S(a); return {nombre: "d_as" + i, en: [x0, y0], pivote: [0, 0], color: i % 3 ? "#e9fbff" : "#59d4ff", borde: "#2a56b8", poligono: pts2(i % 3 === 2 ? curva([[-e * 0.4, 0], [0, -e * 0.5], [e * 0.4, 0], [0, e * 0.5]], 3) : [[-e, 0], [0, -e * 0.35], [e, 0], [0, e * 0.35]]),
    claves: {x: [[g, x0, "salir"], [g + 420, r2(x0 + dx * 0.72), "lineal"], [FIN, r2(x0 + dx)]], y: [[g, y0, "salir"], [g + 420, r2(y0 + dy * 0.72), "lineal"], [FIN, r2(y0 + dy + 50)]], rotacion: [[g, r2(za() * 90)], [FIN, r2(200 * za())]], opacidad: [[0, 0, "mantener"], [g, 1, "mantener"]]}}; }));
pon("d_negativo", 3, [lleno("d_neg", "#ffffff")], {claves: solo(g - 5, g + 75)});
pon("c_blanco", 2, [lleno("c_bl", "#ffffff")], {claves: {opacidad: [[0, 0, "mantener"], [T.cara - 90, 0, "lineal"], [T.cara - 5, 1]]}});
pon("a_negro", 0, [lleno("a_ne", "#05040a")], {claves: {opacidad: [[0, 1, "suave"], [400, 0]]}});

// ================================================================ camara
const planos = [{t: 0, k: 0, de: [0, 352, 1.04], a: [10, 344, 1.12]}, {t: T.corre, k: 1, de: [0, 360, 1.0], a: [0, 360, 1.06]}, {t: T.puno, k: 2, de: [0, 360, 1.02], a: [0, 360, 1.1]}, {t: T.cara, k: 3, de: [0, 360, 1.04], a: [20, 366, 1.2]}];
const KC = {x: [], y: [], zoom: []};
planos.forEach((p, i) => { const ult = i + 1 === planos.length, t1 = ult ? FIN : planos[i + 1].t - 1; ["x", "y", "zoom"].forEach((q, j) => KC[q].push([p.t, p.de[j] + (j ? 0 : L(p.k)), "suave"], [t1, p.a[j] + (j ? 0 : L(p.k)), ult ? "suave" : "mantener"])); });
// sonidos del proyecto (ya estan subidos)
const q = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.round(t), volumen, ...extra});
const pasos = []; for (let t = T.corre + 120, d = 292; t < T.puno - 250; t += d) pasos.push(q("Golpe", t, r2(0.12 + 0.3 * (t - T.corre) / 2200)));
const sonidos = [q("Viento de sal", 0, 0.6, {recorte: [0, T.puno], fundido: {entrada: 300, salida: 300}}), q("Música: Choque en el cañón", T.corre, 0.5, {recorte: [6100, 6100 + g - T.corre], fundido: {entrada: 60, salida: 60}}), ...pasos, q("Silbido", T.puno + 280, 0.9), q("Golpe", g, 1), q("Choque final", g, 0.75), q("Hielo negro", g + 60, 0.5)];
const escena = {tipo: "escena", nombre: "Prueba de ángulos", duracion: FIN, precision: "decimal", profundidad: false, fps_animacion: FPS, sonidos,
    camara: {tamano: [1280, 720], centro: [L(0), 360], claves: KC, temblor: [{desde: T.corre + 900, hasta: T.puno - 30, amplitud: 9, entrada: 900, decae: false}, {desde: T.puno + 480, hasta: T.cara - 30, amplitud: 12, decae: false}, {desde: g, hasta: g + 800, amplitud: 34}]}, objetos};
for (const x of fs.readdirSync(DIR)) if (/^(asset|nuevo)_\d+\.json$/.test(x)) fs.unlinkSync(path.join(DIR, x));
[1, 2, 3].forEach((i) => fs.copyFileSync(path.join(DIR, "..", `asset_0${i}.json`), path.join(DIR, `asset_0${i}.json`)));
nuevos.forEach((a, i) => { const f = path.join(DIR, `asset_${i + 11}.json`); fs.writeFileSync(f, JSON.stringify(a)); console.log(a.nombre, (fs.statSync(f).size / 1e6).toFixed(2), "MB"); });
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena));
