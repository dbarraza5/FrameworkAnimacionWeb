// "La fuga de Alcatraz", fase 2: el gancho en 3D de cartones ("como Cámara 4": 3D y simple).
//   E4: con el filtro de vigilancia y rotulos de epoca (Alcatraz no tenia camaras en 1962: sin "CAM" ni "REC")
//   E5: el mismo 3D, en color y sin filtro
// Escribe escena_g_camara.json y escena_g_3d.json.
//
// ESCALA (correccion del usuario, 2026-12-17: "las proporciones las tienes que vigilar"): 140 unidades = 1 metro.
//   celda 1,5 × 2,7 × 2,1 m = 210 × 380 × 300 · cama 0,75 × 1,9 m, 0,4 m de alto · guardia 1,78 m = 250 · cabeza ~23 cm = 32
// La celda: frente de reja con PUERTA CORREDIZA de barrotes (marco y planchuelas); esta abierta, corrida detras de la parte fija.
// El guardia entro: esta adentro, se inclina sobre la cama y toca al "preso"; la camara esta en el pasillo, a la altura de los ojos.
// y negativa = arriba; el piso es y = 0. La celda va de x -105 a 105, de z 400 (la reja) a 780 (el fondo).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto, pistaDe} from "../enfield/base.mjs";
import {Df, caja, fondoNegro} from "../camara4/escuela.mjs";
import {CCTV, OSD, hhmmss, hora} from "../camara4/tomas.mjs";
import {curva, tinta, pieza, cel} from "../cueva/mundo.mjs";
import {lado as ladoM, planoTramos, mantaCuerpo} from "./mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 9000, TOCA = 1300, CAE = 2500, PISO = 3000, QUIETA = 4100, ZOOM1 = 4300, ZOOM2 = 5300, TEXTO = 4700;
const pista = pistaDe(DUR);
const M = 140;   // unidades por metro

// ================================================================ la celda
const CEL = {x0: -105, x1: 105, z0: 400, z1: 780, alto: 300};
const VERDE = {alta: "#a8b4a2", baja: "#6e7c6c", zoc: "#3a423a"};
const plano = (n, x, y, z, w, h, color) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_y: 0.01, partes: [{nombre: n + "_r", rect: [-w / 2, -h / 2, w / 2, h / 2], color, borde: T0}]});
// pared lateral en tramos anclados a media altura (lecciones de Cámara 4)
const lado = (n, x, z0, z1) => { const l = []; for (let z = z0; z < z1; z += 95) { const f = Math.min(95, z1 - z), c = z + f / 2;
    l.push({nombre: `${n}${l.length}`, en: [x, -CEL.alto / 2], z: r1(c), rot_y: 90, partes: [
        {nombre: `${n}${l.length}_a`, rect: [-f / 2, -CEL.alto / 2, f / 2, 0], color: VERDE.alta, borde: T0},
        {nombre: `${n}${l.length}_b`, rect: [-f / 2, 0, f / 2, CEL.alto / 2 - 12], color: VERDE.baja, borde: T0},
        {nombre: `${n}${l.length}_z`, rect: [-f / 2, CEL.alto / 2 - 12, f / 2, CEL.alto / 2], color: VERDE.zoc, borde: T0}]}); } return l; };
const celda = [
    {nombre: "piso", en: [0, 0], z: -200, solido: {tipo: "suelo", ancho: 1000, fondo: 1000, cuadros: 20, colores: ["#7c7e76", "#6a6c64"]}, color: "#74766e"},
    // pared del fondo: el lavabo (a 80 cm) y la rejilla de ventilacion debajo, del lado libre (izquierda); un estante sobre la cama
    {nombre: "c_fondo", en: [0, -CEL.alto / 2], z: CEL.z1 + 200, rot_y: 0.01, partes: [
        {nombre: "cf_a", rect: [-105, -150, 105, 0], color: VERDE.alta, borde: T0}, {nombre: "cf_b", rect: [-105, 0, 105, 138], color: VERDE.baja, borde: T0},
        {nombre: "cf_z", rect: [-105, 138, 105, 150], color: VERDE.zoc, borde: T0},
        {nombre: "cf_lv", rect: [-78, 38, -28, 56], color: "#d8d6cc", borde: "#3a3e3a"},
        {nombre: "cf_rj", rect: [-70, 96, -36, 124], color: "#3a423a", borde: "#1a1e1a"},
        ...[0, 1, 2].map((k) => ({nombre: "cf_rl" + k, rect: [-66, 101 + k * 8, -40, 104 + k * 8], color: "#141814", borde: T0})),
        {nombre: "cf_es", rect: [10, -40, 100, -34], color: "#5a4a38", borde: T0}].map((p) => ({...p, z: -200}))},
    // anclas 250 detras: las paredes se ordenan como fondo (antes la derecha tapaba la cama)
    ...ladoM("c_izq", CEL.x0, CEL.z0, CEL.z1, CEL.alto, VERDE, 250), ...ladoM("c_der", CEL.x1, CEL.z0, CEL.z1, CEL.alto, VERDE, 250),
    caja("c_techo", 0, -CEL.alto, (CEL.z0 + CEL.z1) / 2, 230, 8, CEL.z1 - CEL.z0, "#8a8e86"),
    // el frente del bloque: las celdas vecinas (pared entre rejas) y el muro sobre la reja
    // en tramos de 50: anchos y anclados en el centro, desaparecian enteros durante el acercamiento
    ...planoTramos("fr_i", -280, -170, CEL.z0 + 2, 350, 340, "#7e8a7c"), ...planoTramos("fr_d", 280, -170, CEL.z0 + 2, 350, 340, "#7e8a7c"),
    ...planoTramos("fr_s", 0, -322, CEL.z0 + 2, 210, 44, "#6e7a6c")];
// ---------------------------------------------------------------- la reja: dos paños de 105 de ancho (marco, planchuelas y barrotes cada ~11 cm)
const ACERO = "#262a2e";
// OJO: una caja se apoya por su BASE (en y = abajo de la caja), no por su centro.
// cada paño es UN objeto con sus piezas solidas: asi se ordena entero respecto de la cama (sueltas, la cama tapaba la parte de abajo)
const sol = (n, dx, dy, ancho, alto, fondo, dz = 0) => ({nombre: n, en: [r1(dx), r1(dy)], z: dz, solido: {tipo: "caja", ancho, alto, fondo}, color: ACERO});
const pano = (n, xc, z) => ({nombre: n, en: [xc, -150], z, partes: [
    sol(n + "_mi", -50, 150, 6, 300, 6), sol(n + "_md", 50, 150, 6, 300, 6),                                   // marco
    ...[-6, -104, -204, -294].map((y, i) => sol(`${n}_pl${i}`, 0, y + 154, 100, 8, 3)),                       // planchuelas
    ...Array.from({length: 7}, (_, i) => sol(`${n}_b${i}`, -36 + i * 12, 144, 3, 284, 3, 0.5))]});              // barrotes
// la parte fija va a la derecha (delante de la cama); la puerta esta abierta, corrida delante de ella: el hueco queda a la izquierda
const reja = [pano("rf", 52, CEL.z0), pano("rp", 52, CEL.z0 - 9),
    caja("riel", 0, -310, CEL.z0 - 5, 240, 6, 10, ACERO)];   // el riel de la puerta, arriba
// ---------------------------------------------------------------- la cama contra la pared derecha (0,75 × 1,9 m); la almohada del lado de la reja
const BX = 52, BZ0 = 440, BZ1 = 440 + 1.9 * M;
const cama = [
    ...[[BX - 48, BZ0 + 6], [BX + 48, BZ0 + 6], [BX - 48, BZ1 - 6], [BX + 48, BZ1 - 6]].map(([x, z], i) => caja("cm_p" + i, x, 0, z, 5, 40, 5, "#2a2c30")),
    caja("cm_b", BX, -40, (BZ0 + BZ1) / 2, 104, 6, BZ1 - BZ0, "#3a3c42"),
    caja("cm_col", BX, -46, (BZ0 + BZ1) / 2, 100, 12, BZ1 - BZ0 - 4, "#c8c2ae"),
    caja("cm_al", BX, -58, BZ0 + 26, 70, 9, 38, "#e6e2d6")];
// la manta: el bulto de toallas y ropa con forma de cuerpo, del cuello a los pies
const manta = [mantaCuerpo("manta", BX, -58, BZ0, BZ1)];
// ================================================================ la cabeza falsa (carton de frente; el dibujo de gancho.mjs)
const PIEL = "#d8a47c", PIEL_S = "#b07c58", PELO = "#2a1e16";
const cabezaPartes = [
    pieza("hc_b", curva([[-34, 24], [34, 24], [40, 50], [0, 60], [-40, 50]], 4), PIEL_S),
    pieza("hc_i", curva([[-25, 33], [25, 33], [30, 50], [0, 58], [-30, 50]], 4), "#1e1a16"),
    tinta("hc_y", [[-27, 34], [0, 31], [27, 34]], 3, "#f4efe2"),
    pieza("hcara", curva([[0, -50], [32, -40], [44, -6], [38, 24], [18, 38], [-18, 38], [-38, 24], [-44, -6], [-32, -40]], 4), PIEL, {degradado: cel([-40, 20], [40, -30], 0.34, PIEL_S, PIEL)}),
    pieza("hpe", curva([[-40, -22], [-38, -44], [-18, -60], [10, -60], [34, -48], [44, -24], [30, -34], [12, -40], [-10, -38], [-28, -30]], 4), PELO),
    tinta("hoj1", [[-24, -6], [-15, -2], [-7, -5]], 4, "#4a2e22"), tinta("hoj2", [[8, -6], [16, -1], [25, -5]], 4, "#4a2e22"),
    tinta("hce1", [[-26, -18], [-16, -22], [-6, -19]], 4, "#3a2618"), tinta("hce2", [[7, -19], [17, -23], [27, -18]], 4, "#3a2618"),
    tinta("hbo", [[-9, 22], [0, 24], [9, 21]], 3.4, "#8a4a3a"),
    pieza("hro", [[20, 0], [36, -6], [42, 8], [38, 22], [26, 28], [18, 16], [24, 12]], "#f4efe2")];
// el dibujo mide ~110 de alto (del pelo al cuello): a escala 0,3 son ~33 = 23 cm
const E = 0.3, HX = BX - 8, HY = -83, HZ = BZ0 + 30;
// en la almohada (girada: el cuello hacia la manta); al toque se ladea, cae por el borde de la cama hacia el lado libre y rueda hacia la puerta
const cabeza = {nombre: "cabeza", en: [HX, HY], z: HZ, escala: E, pivote: [0, 0], partes: cabezaPartes, claves: {
    x: [[0, HX], [TOCA + 400, HX, "suave"], [CAE, HX - 4, "suave"], [CAE + 220, HX - 30, "lineal"], [PISO, -14, "lineal"], [PISO + 240, -30, "suave"], [QUIETA, -52]],
    y: [[0, HY], [CAE, HY + 1, "suave"], [CAE + 220, HY + 2, "suave"], [PISO, -12, "lineal"], [PISO + 120, -24, "suave"], [PISO + 240, -12, "suave"], [QUIETA, -12]],
    z: [[0, HZ], [PISO, HZ, "suave"], [QUIETA, HZ - 40]],
    rotacion: [[0, 90], [TOCA + 300, 90, "suave"], [TOCA + 700, 84, "suave"], [CAE, 82, "suave"], [CAE + 220, 40, "lineal"], [PISO, -30, "lineal"], [PISO + 240, -70, "suave"], [QUIETA, -160]]}};

// ================================================================ el guardia (1,78 m): adentro de la celda, de espaldas, se inclina sobre la cama
// el dibujo mide 382 (de los pies a la gorra); a escala 0,655 son 250. Los pies en y = 0: en = -150 × 0,655
const G = {camisa: "#3c4454", sombra: "#2a303c", pantalon: "#1c1e24", gorra: "#1e2430", piel: "#8a6a52"}, EG = 250 / 382;
const inclina = pista((t) => { const s = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
    return 4 + 20 * s(t / TOCA) + 4 * s((t - TOCA) / 800) - 22 * s((t - CAE - 200) / 1000); });
const brazoD = pista((t) => { const s = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
    return -22 - 18 * s(t / TOCA) - 6 * s((t - TOCA) / 500) + 30 * s((t - CAE - 200) / 900); });
const guardia = {nombre: "guardia", en: [-36, r1(-150 * EG)], z: BZ0 + 60, escala: EG, partes: [
    {nombre: "g_pi", poligono: [[-26, 150], [-24, -10], [-2, -10], [-6, 150]], color: G.pantalon, borde: T0},
    {nombre: "g_pd", poligono: [[26, 150], [24, -10], [2, -10], [6, 150]], color: G.pantalon, borde: T0},
    {nombre: "g_zi", poligono: [[-28, 150], [-28, 138], [-4, 138], [-4, 150]], color: "#0c0c0e", borde: T0}, {nombre: "g_zd", poligono: [[28, 150], [28, 138], [4, 138], [4, 150]], color: "#0c0c0e", borde: T0},
    // la parte de arriba se inclina desde la cadera hacia la cama (a la derecha)
    {nombre: "g_sup", pivote: [0, -10], claves: {rotacion: inclina}, partes: [
        {nombre: "g_bi", poligono: [[-44, -150], [-52, -90], [-50, -36], [-40, -36], [-38, -90]], color: G.camisa, borde: T0},
        {nombre: "g_t", poligono: [[-30, -10], [-34, -80], [-44, -150], [-30, -168], [30, -168], [44, -150], [34, -80], [30, -10]], color: G.camisa, borde: T0},
        {nombre: "g_ts", poligono: [[10, -20], [30, -10], [34, -80], [44, -150], [30, -160], [18, -90]], color: G.sombra, borde: T0},
        {nombre: "g_ci", poligono: [[-31, -16], [31, -16], [31, -6], [-31, -6]], color: "#14161a", borde: T0},
        {nombre: "g_cu", rect: [-8, -180, 8, -166], color: G.piel, borde: T0},
        {nombre: "g_ca", poligono: [[-18, -180], [-22, -200], [-20, -218], [18, -218], [20, -200], [18, -180]], color: "#14110e", borde: T0},
        {nombre: "g_go", poligono: [[-24, -212], [-22, -232], [22, -232], [24, -212]], color: G.gorra, borde: T0},
        {nombre: "g_vi", poligono: [[-26, -212], [26, -212], [22, -206], [-22, -206]], color: "#0e1014", borde: T0},
        // brazo derecho: baja hacia la almohada y toca
        {nombre: "g_bd", pivote: [40, -148], claves: {rotacion: brazoD}, partes: [
            {nombre: "g_bdm", poligono: [[46, -156], [34, -158], [38, -30], [50, -30]], color: G.sombra, borde: T0},
            {nombre: "g_bdh", en: [44, -24], circulo: {r: 8, lados: 12}, color: G.piel, borde: T0}]}]}]};

// ================================================================ luces
const brillo = (n, x, y, z, r, a) => ({nombre: n, en: [x, y], z, partes: [{nombre: n + "_g", circulo: {r, lados: 24}, color: "#e8f0e0", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, `rgba(225,238,215,${a})`], [1, "rgba(225,238,215,0)"]]}}]});
// la lampara del pasillo queda detras de la camara en el acercamiento: se apaga suave antes (si no, salta)
const luces = [{...brillo("lampara", -200, -330, 300, 240, 0.2), claves: {opacidad: [[0, 1], [1700, 1], [2300, 0, "suave"]]}}, brillo("luz_celda", 40, -150, 600, 220, 0.28)];

// ================================================================ camara: en el pasillo, a la altura de los ojos (1,6 m), mirando por el hueco de la puerta
// despues de la caida, el acercamiento en dos pasos hasta la cabeza en el piso
const FOV0 = 58, OJO = [-230, -1.55 * M, 190], MIRA0 = [10, -95, 520], BLANCO = [-52, -12, HZ - 40];
const angulos = (P, B) => { const dx = B[0] - P[0], dy = B[1] - P[1], dz = B[2] - P[2]; return {gy: Math.atan2(dx, dz) * 180 / Math.PI, gx: -Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI}; };
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const cam = (t, libre = 0) => {
    const u1 = sv((t - ZOOM1) / 500), u2 = sv((t - ZOOM2) / 800), a = sv(t / ZOOM1) * (1 - sv((t - ZOOM1) / 900)) * libre;
    const P = OJO.map((v, i) => v + (BLANCO[i] - v) * 0.5 * u2 + [40, 0, 70][i] * a);
    const m0 = angulos(P, MIRA0), m1 = angulos(P, BLANCO), w = Math.max(u1, u2);
    return {x: P[0], y: P[1], z: P[2], gy: m0.gy + (m1.gy - m0.gy) * w, gx: m0.gx + (m1.gx - m0.gx) * w, fov: FOV0 - 16 * u1 - 10 * u2};
};
const camara = (libre) => ({tamano: [720, 1280], centro: [cam(0, libre).x, cam(0, libre).y], fov: FOV0, claves: {x: pista((t) => cam(t, libre).x, 10, 40), y: pista((t) => cam(t, libre).y, 10, 40),
    z: pista((t) => cam(t, libre).z + Df(FOV0), 10, 40), giro_y: pista((t) => cam(t, libre).gy, 100, 40), giro_x: pista((t) => cam(t, libre).gx, 100, 40), fov: pista((t) => cam(t, libre).fov, 100, 40)}});
const OBJ = [fondoNegro(), ...celda, ...cama, cabeza, ...manta, guardia, ...reja, ...luces];

// ================================================================ E4: filtro de vigilancia, rotulos de epoca y saltos de señal
const est_k = [[0, 0.9, "mantener"], [160, 0.35, "mantener"], [260, 0.07, "mantener"]];
for (const t0 of [PISO + 40, ZOOM1]) est_k.push([t0 - 1, 0.07, "mantener"], [t0, 0.7, "mantener"], [t0 + 90, 0.25, "mantener"], [t0 + 150, 0.75, "mantener"], [t0 + 250, 0.07, "mantener"]);
const T0S = hora(6, 59, 52);
const D4 = [texto("BLOQUE B · ALCATRAZ", 120, DUR, 0.062, 26, {...OSD, alinear: "izquierda", en: {cuadro: [0.1, 0.062]}}),
    texto("12 JUN 1962", 120, DUR, 0.062, 26, {...OSD, alinear: "derecha", en: {cuadro: [0.9, 0.062]}})];
for (let k = 0; k * 1000 < DUR; k++) D4.push(texto(hhmmss(T0S + k), k * 1000 + (k ? 0 : 120), Math.min(DUR, (k + 1) * 1000), 0.1, 24, {...OSD, alinear: "derecha", en: {cuadro: [0.9, 0.1]}}));
const SUB = {...OSD, sombra: "rgba(0,0,0,0.95)", resplandor: 10, entrada: 160, vertical: "abajo", color: "#ffffff"};
D4.push(texto("Un guardia toca\na un preso dormido…", 200, 2400, 0.8, 40, SUB), texto("y su cabeza cae al suelo.", 2500, 4500, 0.8, 40, SUB),
    texto("ERA DE\nMENTIRA.", TEXTO, DUR, 0.3, 96, {...OSD, color: "#f4f0d8", entrada: 300, resplandor: 22, sombra: "rgba(0,0,0,0.95)"}));
const base = {tipo: "escena", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva", objetos: OBJ, efectos: []};
const e4 = {...base, nombre: "E4. Estilo Cámara 4 (rótulos de época)", estilo: {...CCTV, claves: {estatica: est_k}},
    tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.55, ambiente: 0.55, cartones: true}}, camara: camara(0), dialogos: D4};

// ================================================================ E5: el mismo 3D, en color y sin filtro; la camara entra despacio
export const SUB5 = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 160, vertical: "abajo", color: "#ffffff"};
export const D5 = [texto("Un guardia toca\na un preso dormido…", 0, 2400, 0.8, 40, SUB5), texto("y su cabeza cae al suelo.", 2500, 4500, 0.8, 40, SUB5),
    texto("ERA DE\nMENTIRA.", TEXTO, DUR, 0.3, 96, {...SUB5, vertical: undefined, color: "#ffe2a0", entrada: 300, resplandor: 24}),
    texto("ALCATRAZ · 12 DE JUNIO DE 1962", TEXTO + 900, DUR, 0.8, 26, {...SUB5, color: "#e8e2d4"})];
export const e5 = {...base, nombre: "E5. 3D simple (sin filtro)", estilo: {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}},
    tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#fff2dc"}}, camara: camara(1), dialogos: D5};

for (const [f, e] of [["escena_g_camara.json", e4], ["escena_g_3d.json", e5]]) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); }
