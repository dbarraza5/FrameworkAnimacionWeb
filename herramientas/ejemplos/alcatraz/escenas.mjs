// "La fuga de Alcatraz", fase 4: escenas 1 a 5 (estilo E5: 3D simple, en color, sin filtro; sin sonido, con subtitulos).
// Guion: documento/guion_alcatraz.md (v2). Plan: documento/planeacion_alcatraz.md. Escala 140 u/m (reglas 35 y 36).
// Escribe escena_1.json ... escena_5.json.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto} from "../enfield/base.mjs";
import {Df, mover} from "../camara4/escuela.mjs";
import {renombrar} from "../camara4/tomas.mjs";
import {e5, D5, SUB5} from "./gancho3d.mjs";
import {M, caja, celda, bloque, preso, cabezaFalsa, cabezaFalsaPartes, PRESOS, taller, isla, brillo, concertina} from "./mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// ================================================================ comunes
export const SUB = SUB5;
export const sub = (s, t0, t1) => texto(s, t0, t1, 0.8, 40, SUB);
export const ESTILO = {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}};
export const TRES_D = {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#fff2dc"}};
export const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export const tr = (t, a, b) => sv((t - a) / (b - a));
export const mezcla = (A, B, u) => A.map((v, i) => v + (B[i] - v) * u);
export const ang = (P, B) => { const dx = B[0] - P[0], dy = B[1] - P[1], dz = B[2] - P[2]; return {gy: Math.atan2(dx, dz) * 180 / Math.PI, gx: -Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI}; };
const FOV = 58, SEP = 30000, PASO = 50;
export const negro = (n, x, z) => ({nombre: n, en: [r1(x), 3000], z, partes: [{nombre: n + "_f", rect: [-14000, -14000, 14000, 6000], color: "#050606", borde: T0}]});
// pantalla del ojo (para poner rotulos debajo de cosas): fraccion [x, y] del cuadro de 720 x 1280
export function aPantalla(P, B, fov, Q) {
    const f = norm(B.map((v, i) => v - P[i])), r = norm([f[2], 0, -f[0]]), d = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
    const v = Q.map((q, i) => q - P[i]), pz = dot(v, f), D = 360 / Math.tan(fov * Math.PI / 360);
    return [0.5 + dot(v, r) * D / pz / 720, 0.5 + dot(v, d) * D / pz / 1280];
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };

// tomas: [{desde, hasta, objetos: [...] (tiempos de la escena, coordenadas del lugar), cam: (t) => {P, B, fov}}]
// cada toma va a SEP * i en x; la camara corta (mantener) de una a otra. Los "_fondo" de los lugares se cambian por negros acotados.
export function armar(nombre, dur, tomas, dialogos, {tres_d = TRES_D, estilo = ESTILO} = {}) {
    const objetos = [], K = {x: [], y: [], z: [], giro_y: [], giro_x: [], fov: []};
    tomas.forEach((tm, i) => {
        const dx = i * SEP;
        objetos.push(negro(`t${i}_negro`, dx, 6500), negro(`t${i}_negro2`, dx, -6500),
            ...renombrar(mover(tm.objetos.filter((o) => !/_fondo$/.test(o.nombre)), dx), `t${i}_`));
        for (let t = tm.desde; t < tm.hasta; t += PASO) {
            const ult = t + PASO >= tm.hasta, tt = ult ? tm.hasta - 1 : t, c = tm.cam(tt), a = ang(c.P, c.B), it = ult ? "mantener" : "lineal";
            K.x.push([tt, r1(c.P[0] + dx), it]); K.y.push([tt, r1(c.P[1]), it]); K.z.push([tt, r1(c.P[2] + Df(FOV)), it]);
            K.giro_y.push([tt, r1(a.gy * 10) / 10, it]); K.giro_x.push([tt, r1(a.gx * 10) / 10, it]); K.fov.push([tt, r1(c.fov), it]);
        }
    });
    // saca las claves intermedias que no cambian nada
    for (const k of Object.keys(K)) K[k] = K[k].filter((c, i, l) => !i || i === l.length - 1 || c[2] === "mantener" || l[i - 1][2] === "mantener" || c[1] !== l[i - 1][1] || c[1] !== l[i + 1][1]);
    return {tipo: "escena", nombre, duracion: dur, precision: "decimal", profundidad: false, sonido: "no_lleva", objetos, efectos: [], estilo, tres_d,
        camara: {tamano: [720, 1280], centro: [K.x[0][1], K.y[0][1]], fov: FOV, claves: K}, dialogos};
}
// claves muestreadas de una funcion del tiempo
export const muestras = (t0, t1, f, paso = 50, d = 10) => { const l = []; for (let t = t0; t <= t1; t += paso) l.push([t, Math.round(f(t) * d) / d]); return l; };
export const op = (...l) => l.map(([t, v, i]) => (i ? [t, v, i] : [t, v]));

// mano de preso (carton): la mano en el origen y la manga que sale hacia abajo y hacia `lado`; `util`: partes extra en la mano
export const PIEL = "#d8a47c", CAM = "#9fb4c8", CAM_S = "#7f94aa";
export const mano = (n, x, y, z, lado, util = [], extra = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), partes: [
    {nombre: n + "_mg", poligono: [[-5, 2], [5, 2], [lado * 70 + 14, 150], [lado * 70 - 14, 150]], color: lado > 0 ? CAM_S : CAM, borde: T0},
    ...util, {nombre: n + "_m", poligono: [[-6, -5], [3, -7], [7, -2], [6, 5], [-2, 7], [-7, 3]], color: PIEL, borde: T0},
    {nombre: n + "_d", poligono: [[-6, -5], [-10, -9], [-7, -11], [-2, -7]].map(([a, b]) => [a * lado, b]), color: PIEL, borde: T0}], ...extra});   // el pulgar hacia adentro (hacia el otro lado de la manga)
const cuchara = (n) => [{nombre: n + "_c1", poligono: [[-2, -1], [-16, -6], [-17, -4], [-2, 2]], color: "#b8bcc0", borde: T0},
    {nombre: n + "_c2", en: [-20, -6], circulo: {r: 3.4, lados: 10}, color: "#d0d4d8", borde: T0}];
const taladro = (n) => [{nombre: n + "_t1", rect: [-8, -10, 16, 8], color: "#5a5e62", borde: T0}, {nombre: n + "_t2", rect: [-2, -14, 10, -10], color: "#3a3e42", borde: T0},
    {nombre: n + "_t3", rect: [-26, -3, -8, -1], color: "#c8ccd0", borde: T0}, {nombre: n + "_t4", rect: [12, -6, 22, 4], color: "#8a5a3a", borde: T0}];

// ================================================================ escena 1: el gancho (la E5 aprobada) con la fecha chica arriba
const e1 = {...e5, nombre: "1. Gancho", dialogos: [...D5.slice(0, 3), texto("Alcatraz, 12 de junio de 1962", 200, e5.duracion, 0.085, 24, {...SUB, vertical: undefined, color: "#e8e2d4"})]};

// ================================================================ escena 2: la isla de noche (8 s)
const T2 = 8500;   // voz (2026-12-21): era 8000
const e2 = armar("2. Alcatraz", T2, [{desde: 0, hasta: T2, objetos: isla(),
    cam: (t) => { const u = tr(t, 0, T2); return {P: mezcla([-260, -520, -1400], [0, -240, 1300], u), B: mezcla([0, -320, 3600], [0, -340, 3600], u), fov: 58 - 4 * u}; }}],
    [sub("Una de las cárceles más seguras\nde Estados Unidos.", 200, 3900), sub("Una isla rodeada de agua helada\ny corrientes fuertes.", 4000, T2 - 100)]);

// ================================================================ escena 3: los cuatro (9 s). Cuatro celdas en fila; los nombres aparecen debajo de cada uno
const ORDEN = ["morris", "john", "clarence", "west"];
// voz (2026-12-21): cada nombre aparece cuando el narrador lo dice; la escena pasa de 9 a 10 s
const T3 = 10000, n3 = [4180, 5460, 6660, 8180], CX = (i) => -345 + i * 230;
const obj3 = [...bloque({presos: ORDEN}),
    // la luz de cada celda se enciende cuando aparece su nombre
    ...ORDEN.map((q, i) => ({...brillo(`luzn${i}`, CX(i) - 40, -150, 560, 170, 0.4, "255,236,200"), claves: {opacidad: op([0, 0], [n3[i], 0], [n3[i] + 400, 1, "suave"])}}))];
// toma cerca: la camara frente a cada celda (a 2,1 m de la reja), quieta 700 ms y pasa a la siguiente en 450 ms
const CER = {y: -1.55 * M, z: 110, fov: 60, by: -120};
const xCerca = (t) => { for (let i = 0; i < 4; i++) { const t1 = n3[i] + 700; if (t < t1) return CX(i); if (i < 3 && t < n3[i + 1]) return CX(i) + 230 * sv((t - t1) / (n3[i + 1] - t1)); } return CX(3); };
const camCerca = (t) => { const x = xCerca(t); return {P: [x, CER.y, CER.z], B: [x, CER.by, 600], fov: CER.fov}; };
const [sx3, sy3] = aPantalla([0, CER.y, CER.z], [0, CER.by, 600], CER.fov, [0, 20, 400]);
const rot3 = ORDEN.map((q, i) => texto(PRESOS[q].nombre, n3[i] + 100, i < 3 ? n3[i + 1] : T3, r1(Math.min(0.74, sy3) * 1000) / 1000, 34,
    {fuente: "sans", entrada: 200, color: "#ffffff", sombra: "rgba(0,0,0,0.95)", resplandor: 8}));
const e3 = armar("3. Los cuatro", T3, [
    {desde: 0, hasta: n3[0], objetos: obj3, cam: (t) => ({P: mezcla([-120, -1.6 * M, -330], [0, -1.6 * M, -200], tr(t, 0, n3[0])), B: [0, -170, 600], fov: 74})},
    {desde: n3[0], hasta: T3, objetos: obj3, cam: camCerca}],
    [sub("Cuatro presos, ladrones de bancos,\narmaron un plan.", 200, n3[0] - 100), ...rot3]);

// ================================================================ escena 4: las rejillas (14 s)
// A (0-4,6 s) la rejilla de cerca, una cuchara raspa los bordes; B (4,7-9,2 s) sacan la rejilla, el agujero crece con un taladro
// hecho con un motor de aspiradora y lo tapan con un carton pintado; C (9,3-14 s) Morris toca la concertina y las notas suben por el pasillo
const RX = -53, RY = -36, RZ = 780;   // centro de la rejilla de la celda (x 0, frente en z 400)
const A4 = 4700, B4 = 9300;
const rejA = {nombre: "rejilla", en: [RX, RY], z: RZ - 4, rot_y: 0.01, claves: {opacidad: op([0, 1], [A4 + 200, 1], [A4 + 500, 0, "suave"]), y: op([0, RY], [A4 + 200, RY], [A4 + 500, RY + 14, "suave"])},
    partes: [{nombre: "rj_m", rect: [-17, -14, 17, 14], color: "#4a524a", borde: "#1a1e1a"}, ...[0, 1, 2].map((k) => ({nombre: `rj_l${k}`, rect: [-13, -9 + k * 8, 13, -6 + k * 8], color: "#141814", borde: T0})),
        // raspaduras alrededor (aparecen con la cuchara)
        {nombre: "rj_r", poligono: [[-19, -16], [19, -16], [19, 16], [-19, 16], [-19, -13], [-17, -14], [-17, 14], [17, 14], [17, -14], [-17, -14], [-19, -13]], color: "#c8c4b4", borde: T0,
            claves: {opacidad: op([0, 0], [600, 0], [4200, 0.9, "lineal"])}}]};
const agujero = {nombre: "agujero", en: [RX, RY + 2], z: RZ - 3, rot_y: 0.01, partes: [{nombre: "ag_h", poligono: [[-23, -18], [0, -20], [23, -19], [26, 0], [24, 20], [0, 22], [-25, 21], [-27, 0]], color: "#0a0c0a", borde: "#8a8a80"}],
    claves: {escala_x: op([0, 0.72], [A4 + 300, 0.72], [B4 - 1600, 1, "suave"]), escala_y: op([0, 0.72], [A4 + 300, 0.72], [B4 - 1600, 1, "suave"])}};
const tapa = {nombre: "tapa", en: [RX - 160, RY + 2], z: RZ - 5, rot_y: 0.01, claves: {x: op([0, RX - 160], [B4 - 1400, RX - 160], [B4 - 700, RX, "suave"]), opacidad: op([0, 0], [B4 - 1400, 0], [B4 - 1200, 1])},
    partes: [{nombre: "tp_c", poligono: [[-30, -24], [30, -25], [32, 25], [-31, 26]], color: "#66726a", borde: "#4a524a"},
        {nombre: "tp_r", rect: [-17, -14, 17, 14], color: "#4e5850", borde: "#2a302a"}, ...[0, 1, 2].map((k) => ({nombre: `tp_l${k}`, rect: [-13, -9 + k * 8, 13, -7 + k * 8], color: "#262c26", borde: T0}))]};
// la mano con la cuchara recorre el borde de la rejilla y raspa (vaiven corto)
const borde = (u) => { const p = [[-19, -15], [19, -15], [19, 15], [-19, 15], [-19, -15]], s = (u % 1) * 4, i = Math.floor(s), f = s - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; };
const manoC = mano("mano_c", RX + 40, RY + 30, RZ - 8, 1, cuchara("mano_c"), {claves: {
    x: muestras(0, A4, (t) => RX + 20 + borde(t / 4200)[0] + 2.5 * Math.sin(t / 45)), y: muestras(0, A4, (t) => RY + 6 + borde(t / 4200)[1] + 1.5 * Math.cos(t / 45)),
    opacidad: op([0, 1], [A4, 1], [A4 + 1, 0, "mantener"])}});
const manoT = mano("mano_t", RX + 60, RY + 10, RZ - 8, 1, taladro("mano_t"), {claves: {
    x: op([0, RX + 90], [A4 + 400, RX + 90], ...muestras(A4 + 700, B4 - 1700, (t) => RX + 30 + 12 * tr(t, A4 + 700, B4 - 1700) + 1.2 * Math.sin(t / 17))),
    y: op([0, RY + 60], [A4 + 400, RY + 60], [A4 + 700, RY + 6, "suave"], ...muestras(A4 + 750, B4 - 1700, (t) => RY + 6 - 16 * Math.sin(t / 600) + 1.2 * Math.cos(t / 13)), [B4 - 1400, RY + 70, "suave"]),
    opacidad: op([0, 0], [A4 + 400, 0], [A4 + 401, 1, "mantener"], [B4 - 1400, 1], [B4 - 1399, 0, "mantener"])}});
// pedacitos de cemento que caen al piso (y 0)
const migas = Array.from({length: 9}, (_, k) => { const t0 = 700 + k * (k < 4 ? 900 : 480), x = RX - 16 + ((k * 13) % 32), z = RZ - 6 - (k % 3) * 4;
    return {nombre: `miga${k}`, en: [r1(x), RY + 14], z, rot_y: 0.01, partes: [{nombre: `miga${k}_p`, poligono: [[-2, -1.4], [2, -2], [2.4, 1.4], [-1.6, 1.8]], color: "#b8b4a6", borde: T0}],
        claves: {y: op([0, RY + 14], [t0, RY + 14], [t0 + 380, -1, "entrar"]), opacidad: op([0, 0], [t0, 0], [t0 + 1, 1, "mantener"])}}; });
// la camara mira a la altura de la rejilla (horizontal): asi la rejilla, 1 u delante del muro, queda mas cerca que el ancla del muro
const celdaM0 = celda("cm", 0, 400, {rejilla: "nada", techo: false, cama: true, enseres: false});   // plano cercano de la rejilla: sin enseres (el inodoro taparia la mano)
const celdaM = [...celdaM0, agujero, rejA, tapa, ...migas, manoT, manoC, {nombre: "cm_piso", en: [0, 0], z: 0, solido: {tipo: "suelo", ancho: 600, fondo: 900, cuadros: 1, colores: ["#86867c", "#86867c"]}, color: "#86867c"},
];
// C: Morris (celda 0 del bloque, x -345) toca la concertina; las notas salen al pasillo
const MX = -345 - 48, MZ = 550;
const notas = Array.from({length: 7}, (_, k) => { const t0 = B4 + 300 + k * 620;
    return {nombre: `nota${k}`, en: [MX + 10, -225], z: 330, escala: 0.9, partes: [{nombre: `nota${k}_c`, en: [0, 0], circulo: {r: 6, lados: 12}, color: "#f4e6b8", borde: T0},
        {nombre: `nota${k}_p`, rect: [4.5, -26, 7, 0], color: "#f4e6b8", borde: T0}, {nombre: `nota${k}_b`, poligono: [[7, -26], [16, -18], [14, -15], [7, -21]], color: "#f4e6b8", borde: T0}],
        claves: {x: op([0, MX + 10], [t0, MX + 10], [t0 + 2400, MX + 260 + (k % 3) * 50, "lineal"]), y: op([0, -225], [t0, -225], [t0 + 1200, -262 - (k % 2) * 8, "suave"], [t0 + 2400, -248 + (k % 3) * 6, "suave"]),
            rotacion: op([0, 0], [t0, -10], [t0 + 1200, 12, "suave"], [t0 + 2400, -8, "suave"]), opacidad: op([0, 0], [t0, 0], [t0 + 250, 1], [t0 + 1700, 1], [t0 + 2400, 0])}}; });
const conc = {...concertina("conc", MX, -112, MZ - 8, 0.6), escala: 1, claves: {escala_x: muestras(B4, 14000, (t) => 1 + 0.25 * Math.sin((t - B4) / 260), 50, 100)}};
const bloqueC = [...bloque({presos: [{quien: "morris", brazos: "trabaja"}, "john", "clarence", "west"]}), conc, ...notas];
const e4 = armar("4. Las rejillas", 14000, [
    {desde: 0, hasta: B4, objetos: celdaM, cam: (t) => ({P: mezcla([RX + 6, RY, 640], [RX + 2, RY, 675], tr(t, 0, B4)), B: [RX, RY, RZ], fov: 46})},
    {desde: B4, hasta: 14000, objetos: bloqueC, cam: (t) => ({P: mezcla([MX + 170, -1.55 * M, 150], [MX + 120, -1.55 * M, 210], tr(t, B4, 14000)), B: [MX + 20, -180, MZ], fov: 48})}],
    [sub("Al fondo de cada celda,\nbajo el lavabo,\nhabía una rejilla.", 200, 4600), sub("Durante seis meses\nla agrandaron en secreto.", 4700, 9200),
     sub("Morris tocaba el acordeón\npara tapar el ruido.", B4 + 100, 14000)]);

// ================================================================ escena 5: las cabezas (10 s), en el taller
// A (0-5,2 s) las manos moldean una cabeza de yeso gris y la pintan; B (5,3-8 s) le pegan el pelo; C (8-10 s) la camara se aleja: cuatro cabezas en fila
const HX = -136, HY = -88, HZ = 465, E5C = 0.3;   // la segunda cabeza de la fila (taller: x -168 + i * 32)
const pts = cabezaFalsaPartes("cb_", {pelo: PRESOS.john.pelo, rota: false});
const yeso = {nombre: "cb_yeso", en: [HX, HY], z: HZ - 0.5, escala: E5C, partes: pts.filter((p) => /hc_b|hc_i|hcara/.test(p.nombre)).map((p) => ({...p, nombre: p.nombre + "y", color: /hc_i/.test(p.nombre) ? "#3a3830" : "#c4c0b2", degradado: undefined})),
    claves: {opacidad: op([0, 1], [4300, 1], [4400, 0])}};
const pintada = {nombre: "cb_pint", en: [HX, HY], z: HZ, escala: E5C, partes: pts.filter((p) => !/hpe/.test(p.nombre)),
    claves: {opacidad: op([0, 0], [2700, 0], [4400, 1, "suave"])}};
const pelo = {nombre: "cb_pelo", en: [HX, HY - 40], z: HZ - 1, escala: E5C, partes: pts.filter((p) => /hpe/.test(p.nombre)),
    claves: {y: op([0, HY - 40], [5600, HY - 40], [6700, HY, "suave"]), opacidad: op([0, 0], [5300, 0], [5600, 1])}};
const brocha = (n) => [{nombre: n + "_b1", poligono: [[-1, -1], [-22, -12], [-21, -14], [0, -3]], color: "#8a5a3a", borde: T0}, {nombre: n + "_b2", poligono: [[-21, -12], [-28, -17], [-26, -19], [-20, -15]], color: "#d8a47c", borde: T0}];
const manos5 = [
    mano("m5i", HX - 22, HY + 4, HZ - 8, -1, [], {claves: {x: op([0, HX - 22], ...muestras(200, 2600, (t) => HX - 20 + 4 * Math.sin(t / 160)), [2900, HX - 70, "suave"], [5600, HX - 70], [6000, HX - 18, "suave"], [6900, HX - 18], [7300, HX - 70, "suave"]), opacidad: op([0, 1], [7300, 1], [7700, 0, "suave"]),
        y: op([0, HY + 4], ...muestras(200, 2600, (t) => HY + 2 + 6 * Math.cos(t / 220)), [2900, HY + 30, "suave"], [5600, HY + 30], [6000, HY - 6, "suave"], [6900, HY - 6], [7300, HY + 60, "suave"], [7700, HY + 140, "suave"])}}),
    mano("m5d", HX + 22, HY + 4, HZ - 8, 1, [], {claves: {x: op([0, HX + 22], ...muestras(200, 2600, (t) => HX + 20 - 4 * Math.sin(t / 170)), [2900, HX + 70, "suave"], [5600, HX + 70], [6000, HX + 18, "suave"], [6900, HX + 18], [7300, HX + 70, "suave"]), opacidad: op([0, 1], [7300, 1], [7700, 0, "suave"]),
        y: op([0, HY + 4], ...muestras(200, 2600, (t) => HY + 2 - 6 * Math.cos(t / 200)), [2900, HY + 30, "suave"], [5600, HY + 30], [6000, HY - 6, "suave"], [6900, HY - 6], [7300, HY + 60, "suave"], [7700, HY + 140, "suave"])}}),
    mano("m5p", HX + 30, HY + 2, HZ - 9, 1, brocha("m5p"), {claves: {opacidad: op([0, 0], [2900, 0], [3000, 1], [4800, 1], [4900, 0]),
        x: op([0, HX + 30], ...muestras(3000, 4800, (t) => HX + 26 + 8 * Math.sin(t / 140))), y: op([0, HY + 2], ...muestras(3000, 4800, (t) => HY - 2 + 10 * Math.sin(t / 330)))}})];
const taller5 = taller({balsaHecha: 0.5}).map((o) => (o.nombre === "ta_cab1" ? null : /^ta_cab\d/.test(o.nombre) ? {...o, claves: {...(o.claves || {}), opacidad: op([0, 0], [7900, 0], [8500, 1, "suave"])}} : o)).filter(Boolean);
const e5c = armar("5. Las cabezas", 10000, [{desde: 0, hasta: 10000, objetos: [...taller5, yeso, pintada, pelo, ...manos5],
    cam: (t) => { const u = tr(t, 7900, 9600); return {P: mezcla([HX - 4, HY - 20, HZ - 135], [-110, -1.45 * M, HZ - 330], u), B: mezcla([HX, HY + 4, HZ], [-120, -86, HZ], u), fov: 28 + 22 * u}; }}],
    [sub("Con jabón, papel\ny polvo de cemento\nhicieron cabezas de yeso.", 200, 5200), sub("Pelo del piso\nde la peluquería.", 5300, 8000)]);

if (process.argv[1] && process.argv[1].endsWith("escenas.mjs")) for (const [f, e] of [["escena_1.json", e1], ["escena_2.json", e2], ["escena_3.json", e3], ["escena_4.json", e4], ["escena_5.json", e5c]]) {
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms", Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); }
