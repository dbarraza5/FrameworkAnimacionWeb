// "¿Cómo llegué aquí?", fase 2: el gancho en 3D (escenas 1 a 3 del guion v3, 0:00–0:24), en tres acabados.
// Plan: documento/planeacion_como_llegue.md · guion: documento/guion_como_llegue.md (versión 3).
//   E1: como Alcatraz (cartones con luz, viñeta) · E2: cómic (luz plana y contorno) · E3: luz suave de tarde (resplandor)
// Cada acabado son dos escenas: "a" (0–16 s: el niño trabado y el caos en rojo) y "b" (16–24 s: la pausa en blanco y negro).
//
// ESCALA (regla 35): 140 u = 1 m. y negativa = arriba; el piso es y = 0.
//   reja de parque 1,5 m (210) · barrotes cada 20 u (14 cm), de 2,8 u: quedan 17 u libres (12 cm)
//   niño de 8 años 1,25 m (175) · cabeza 24 u de ancho (17 cm), 30 de alto · adultos 1,65–1,80 m (231–252)
// La reja corre a lo largo de x en z = FZ. El niño pasó el cuerpo (está del lado de adentro, z > FZ) y la cabeza quedó afuera.
// Los adultos van de perfil (cartones dibujados de costado): la mujer del aceite y el bombero, del lado de la cámara;
// el hombre que tira de las piernas, del lado del cuerpo.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto, sv} from "../enfield/base.mjs";
import {Df, caja} from "../camara4/escuela.mjs";
import {curva, tinta, pieza} from "../cueva/mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const FZ = 400, FOV = 45, DF = Df(FOV);
// momentos (ms del gancho entero)
const ALEJA = 3500, ROJO = 7000, MUJER = 7000, VIERTE = 8100, HOMBRE = 9300, BOMBERO = 11800, CHISPA = 13000, PAUSA = 16000, FIN = 24000;
const MIDE1 = 18800, MIDE2 = 20200, SUBE = 21400;
const tr = (T, a, b) => sv((T - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const rad = Math.PI / 180;

// ---------------------------------------------------------------- claves desde funciones del tiempo absoluto T
let V0 = 0, V1 = PAUSA;   // ventana de la escena que se arma
const pista = (f, d = 10, paso = 50) => {
    const l = [];
    for (let T = V0; T <= V1 + 0.5; T += paso) l.push([Math.round(T - V0), Math.round(f(T) * d) / d, "lineal"]);
    return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]);
};
// angulo de rotacion (grados, y hacia abajo) para que un segmento dibujado hacia abajo apunte en (dx, dy)
const ang = (dx, dy) => Math.atan2(-dx, dy) / rad;
// brazo de dos huesos: codo por cinematica inversa; dobla = 1 | -1 (hacia que lado sale el codo)
function ik2(h, m, L1, L2, dobla) {
    const dx = m[0] - h[0], dy = m[1] - h[1], d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, Math.hypot(dx, dy)));
    const a = Math.atan2(dy, dx), b = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const e = [h[0] + L1 * Math.cos(a + dobla * b), h[1] + L1 * Math.sin(a + dobla * b)];
    const a1 = ang(e[0] - h[0], e[1] - h[1]), a2 = ang(m[0] - e[0], m[1] - e[1]) - a1;
    return {a1, a2, e};
}
// un brazo: grupo con pivote en el hombro, antebrazo anidado con pivote en el codo, mano al final
function brazo(n, hombro, L1, L2, ancho, c, objetivo, {dobla = 1, mano = 5, piel, extra = [], s = 1} = {}) {
    const ik = (T) => { const m = objetivo(T); return ik2(hombro, [m[0], m[1]], L1, L2, dobla); };
    return {nombre: n, en: [r1(hombro[0] * s), r1(hombro[1])], pivote: [0, 0], claves: {rotacion: pista((T) => s * ik(T).a1)}, partes: [
        pieza(n + "_s", curva([[-ancho / 2, -2], [ancho / 2, -2], [ancho * 0.45, L1], [-ancho * 0.45, L1]], 3), c.manga),
        {nombre: n + "_ab", en: [0, L1], pivote: [0, 0], claves: {rotacion: pista((T) => s * ik(T).a2)}, partes: [
            pieza(n + "_a", curva([[-ancho * 0.42, -3], [ancho * 0.42, -3], [ancho * 0.36, L2], [-ancho * 0.36, L2]], 3), c.ante || c.manga),
            {nombre: n + "_m", en: [0, L2 + mano * 0.6], circulo: {r: mano, lados: 12}, color: piel, borde: T0},
            ...extra]}]};
}

// ================================================================ la reja (un objeto por tramo de 200: postes, barras y barrotes)
const ACERO = "#2c3238", ACERO_L = "#4a5560";
const sol = (n, dx, dy, ancho, alto, fondo, color, dz = 0, tipo = "caja", mas = {}) => ({nombre: n, en: [r1(dx), r1(dy)], z: r1(dz), solido: {tipo, ancho, alto, fondo, ...mas}, color});
const tramoReja = (n, xc) => ({nombre: n, en: [xc, -105], z: FZ, partes: [
    sol(n + "_pi", -100, 105, 7, 216, 7, ACERO), sol(n + "_pd", 100, 105, 7, 216, 7, ACERO),
    sol(n + "_ba", 0, 105 - 14, 200, 5, 4, ACERO), sol(n + "_bs", 0, 105 - 196, 200, 5, 4, ACERO),
    ...Array.from({length: 10}, (_, i) => sol(`${n}_b${i}`, -90 + i * 20, 105 - 4, 0, 206, 0, ACERO, 0.5, "cilindro", {radio: 1.4, lados: 10})),
    ...Array.from({length: 10}, (_, i) => sol(`${n}_k${i}`, -90 + i * 20, 105 - 210, 0, 6, 0, ACERO_L, 0.5, "cilindro", {radio: 2.4, lados: 10}))]});
const reja = [-400, -200, 0, 200, 400].map((x, i) => tramoReja("reja" + i, x));

// ================================================================ el lugar: vereda de este lado, pasto y parque del otro
function lugar(A) {
    const arbol = (n, x, z, e = 1) => ({nombre: n, en: [x, 0], z, escala: e, partes: [
        pieza(n + "_t", [[-7, 0], [7, 0], [5, -120], [-5, -120]], A.tronco),
        {nombre: n + "_c1", en: [-30, -150], circulo: {r: 52, lados: 20}, color: A.copa2, borde: T0},
        {nombre: n + "_c2", en: [28, -160], circulo: {r: 50, lados: 20}, color: A.copa2, borde: T0},
        {nombre: n + "_c3", en: [0, -195], circulo: {r: 58, lados: 20}, color: A.copa, borde: T0}]});
    return [
        {nombre: "cielo", en: [0, 3000], z: 6000, partes: [{nombre: "cielo_f", rect: [-90000, -14000, 90000, 6000], color: A.cielo, borde: T0}]},
        {nombre: "vereda", en: [0, 0], z: -900, solido: {tipo: "suelo", ancho: 2400, fondo: FZ + 900, cuadros: 40, colores: A.vereda}, color: A.vereda[0]},
        {nombre: "pasto", en: [0, 0], z: FZ, solido: {tipo: "suelo", ancho: 4000, fondo: 3600, cuadros: 30, colores: A.pasto}, color: A.pasto[0]},
        caja("cordon", 0, 0, FZ - 6, 1200, 8, 10, A.cordon),
        // el parque: banco, farol, arboles y casas al fondo
        {nombre: "banco", en: [170, 0], z: 760, partes: [sol("bn_a", 0, -42, 180, 6, 50, A.madera), sol("bn_r", 0, -90, 180, 30, 4, A.madera, 22),
            sol("bn_p1", -80, 0, 6, 42, 40, ACERO), sol("bn_p2", 80, 0, 6, 42, 40, ACERO)]},
        {nombre: "farol", en: [-260, 0], z: 820, partes: [sol("fa_p", 0, 0, 0, 470, 0, ACERO, 0, "cilindro", {radio: 4, lados: 10}), sol("fa_l", 0, -470, 22, 30, 22, A.farol)]},
        arbol("arbol1", -520, 1500, 1.4), arbol("arbol2", 120, 1900, 1.6), arbol("arbol3", 640, 1300, 1.3), arbol("arbol4", -150, 2600, 1.8),
        ...[-900, -500, -100, 300, 700].map((x, i) => ({nombre: "casa" + i, en: [x, -200], z: 3400, rot_y: 0.01, partes: [
            {nombre: `casa${i}_m`, rect: [-190, -200, 190, 200], color: A.casas[i % A.casas.length], borde: T0},
            ...[-110, 0, 110].map((dx, k) => ({nombre: `casa${i}_v${k}`, rect: [dx - 30, -120, dx + 30, -40], color: A.ventana, borde: T0})),
            {nombre: `casa${i}_t`, poligono: [[-205, -200], [205, -200], [0, -300]], color: A.techo, borde: T0}]}))];
}

// ================================================================ el niño (8 años, 1,25 m): el cuerpo del otro lado de la reja
const NI = {piel: "#e2a982", piel_s: "#c68a62", pelo: "#3a2616", remera: "#f0a63a", raya: "#d24a32", short: "#3b5b8c", zapa: "#d23a2e", media: "#f4f2ea"};
// las manos: agarradas de los barrotes; en el caos manotean; en la pausa, quietas
const manoNino = (s) => (T) => {
    const base = [s * 30, -158];
    const u = tr(T, ROJO, ROJO + 300) * (1 - tr(T, PAUSA - 1, PAUSA));
    const w = (T - ROJO) / 1000 * Math.PI * 2;
    return [base[0] + u * s * (14 + 10 * Math.sin(w * 2.1 + s)), base[1] - u * (18 + 14 * Math.sin(w * 2.7 + 1.3 * s))];
};
// el tirón de las piernas (el cuerpo se corre hacia adentro y vuelve)
const tiron = (T) => tironEn(Math.min(T, PAUSA));
const tironEn = (T) => tr(T, HOMBRE + 600, HOMBRE + 800) * (0.5 + 0.5 * Math.sin((T - HOMBRE) / 1000 * Math.PI * 2 * 2.4));
function ninoCuerpo() {
    const p = NI;
    const pierna = (s) => [
        pieza("n_pi" + s, curva([[s * 2.5, -72], [s * 9, -72], [s * 8.5, -40], [s * 8, -14], [s * 3.5, -14], [s * 3, -40]], 3), p.piel),
        {nombre: "n_me" + s, rect: s < 0 ? [-8.5, -15, -3, -6] : [3, -15, 8.5, -6], color: p.media, borde: T0},
        pieza("n_za" + s, curva([[s * 1.5, 0], [s * 12, 0], [s * 12, -4], [s * 9, -8], [s * 2.5, -8]], 3), p.zapa),
        {nombre: "n_su" + s, rect: s < 0 ? [-12.5, -1.5, -1, 0] : [1, -1.5, 12.5, 0], color: "#f0eee6", borde: T0}];
    return {nombre: "nino", en: [0, 0], z: FZ + 8, claves: {z: pista((T) => FZ + 8 + 5 * tiron(T)), x: pista((T) => 1.5 * tiron(T))}, partes: [
        ...pierna(-1), ...pierna(1),
        pieza("n_sh", curva([[-15, -68], [-1.5, -69], [0, -76], [1.5, -69], [15, -68], [16, -97, 1], [-16, -97, 1]], 3), p.short),
        pieza("n_re", curva([[-16, -94], [16, -94], [17, -124], [21, -133], [12, -140], [5, -141], [-5, -141], [-12, -140], [-21, -133], [-17, -124]], 3), p.remera),
        {nombre: "n_ra", rect: [-16.6, -116, 16.6, -110], color: p.raya, borde: T0},
        {nombre: "n_cu", rect: [-4, -148, 4, -139], color: p.piel_s, borde: T0},
        ...[-1, 1].map((s) => brazo("n_br" + (s < 0 ? "i" : "d"), [s * 17, -135], 22, 21, 9, {manga: p.remera, ante: p.piel}, manoNino(s), {dobla: s, mano: 4, piel: p.piel}))]};
}
// la cabeza, del lado de la camara: panico (boca abierta, ojos que buscan) y, en la pausa, mira a camara
function ninoCabeza() {
    const p = NI;
    const mira = (T) => {   // pupilas: [dx, dy]
        if (T >= PAUSA) return [0, 0];
        if (T >= ROJO) { const k = Math.floor((T - ROJO) / 420); return [[-1.4, -0.6], [1.4, -0.8], [-1.2, 0.2], [1.3, -0.2]][k % 4]; }
        return [Math.sin(T / 340) * 1.3, -0.4];
    };
    const panico = (T) => T < PAUSA ? 1 : 0;
    const ojo = (s) => [
        {nombre: "c_ob" + s, en: [s * 5, -15], elipse: [3.6, 3.9], color: "#fbf8f0", borde: T0},
        // las claves x / y de una parte reemplazan su en: la pupila va dentro de un grupo ubicado en el ojo
        {nombre: "c_ojo" + s, en: [s * 5, -15], partes: [{nombre: "c_pm" + s, claves: {x: pista((T) => mira(T)[0]), y: pista((T) => mira(T)[1])}, partes: [
            {nombre: "c_pu" + s, circulo: {r: 2, lados: 14}, color: "#2a1c14", borde: T0},
            {nombre: "c_bri" + s, en: [0.8, -0.9], circulo: {r: 0.65, lados: 8}, color: "#ffffff", borde: T0}]}]}];
    // 18 u delante de la reja: con menos, el motor ordenaba los barrotes delante de la cara
    return {nombre: "cabeza", en: [0, -146], z: FZ - 18, claves: {x: pista((T) => 0.6 * tiron(T))}, partes: [
        {nombre: "c_oi", en: [-12, -14], elipse: [2.6, 3.6], color: p.piel_s, borde: T0}, {nombre: "c_od", en: [12, -14], elipse: [2.6, 3.6], color: p.piel_s, borde: T0},
        pieza("c_cara", curva([[0, 0], [7, -1.6], [11, -7], [12, -15], [11, -23], [6, -29], [0, -30], [-6, -29], [-11, -23], [-12, -15], [-11, -7], [-7, -1.6]], 4), p.piel),
        {nombre: "c_mej", en: [-7.5, -8.5], elipse: [2.6, 1.6], color: "#e8907e", borde: T0, opacidad: 0.35}, {nombre: "c_mej2", en: [7.5, -8.5], elipse: [2.6, 1.6], color: "#e8907e", borde: T0, opacidad: 0.35},
        ...ojo(-1), ...ojo(1),
        // cejas: de panico (las puntas de adentro arriba); en la pausa, rectas
        {nombre: "c_cei", en: [-5, -21], claves: {rotacion: pista((T) => panico(T) ? -16 : -2)}, partes: [tinta("c_cei_t", [[-3.4, 0.2], [0, -0.6], [3.4, -0.2]], 1.1, "#3a2616")]},
        {nombre: "c_ced", en: [5, -21], claves: {rotacion: pista((T) => panico(T) ? 16 : 2)}, partes: [tinta("c_ced_t", [[-3.4, -0.2], [0, -0.6], [3.4, 0.2]], 1.1, "#3a2616")]},
        pieza("c_na", curva([[0, -12.5], [1.6, -9.6], [0.4, -8.8], [-1.4, -9.4]], 3), p.piel_s),
        // boca abierta de panico; en la pausa, una boca chica y seria
        {nombre: "c_boca", en: [0, -5.2], claves: {opacidad: pista(panico), escala_y: pista((T) => T < PAUSA ? 1 + 0.25 * Math.sin(T / 160) : 1, 100)}, partes: [
            {nombre: "c_bo", elipse: [3, 3.4], color: "#4a1416", borde: T0}, {nombre: "c_di", en: [0, -2.4], elipse: [2.2, 0.8], color: "#f4f0e8", borde: T0},
            {nombre: "c_le", en: [0, 2.1], elipse: [1.9, 1], color: "#c85a56", borde: T0}]},
        {nombre: "c_bs", claves: {opacidad: pista((T) => 1 - panico(T))}, partes: [tinta("c_bs_t", [[-2.6, -5], [0, -5.4], [2.6, -5]], 1.2, "#8a3e34")]},
        pieza("c_pe", curva([[-12.6, -16], [-13, -24], [-8, -31], [0, -33.5], [8, -31.5], [13, -25], [12.8, -16], [10.5, -22], [6, -25], [2, -23.5], [-2, -25.5], [-6, -24], [-10, -21]], 4), p.pelo),
        pieza("c_pe2", [[-3, -32], [-1, -36], [1, -32.5]], p.pelo),
        // el aceite en el pelo: un brillo que crece cuando le echan aceite
        pieza("c_ac", curva([[-9, -26], [-3, -31], [5, -30.5], [9, -26], [4, -28], [-3, -28.5]], 3), "#fff6d0", {opacidad: 0, mezcla: "suma", claves: {opacidad: pista((T) => 0.55 * tr(T, VIERTE + 200, VIERTE + 900))}}),
        // la gota de sudor
        {nombre: "c_su", en: [12.5, -24], claves: {opacidad: pista((T) => T < PAUSA ? 0.9 : 0), y: pista((T) => T < PAUSA ? ((T % 1400) / 1400) * 9 : 0)}, partes: [
            pieza("c_su_g", curva([[0, -2.5], [1.4, 0.4], [0, 1.6], [-1.4, 0.4]], 3), "#cfe8ff")]}]};
}

// ================================================================ los adultos, de perfil (mirando a +x; s = -1 los espeja)
const espejo = (pts, s) => pts.map(([x, y, k]) => (k ? [x * s, y, k] : [x * s, y]));
// de pie, 1,70 m dibujado (238); `escala` lo lleva a su altura
function deCostado(n, {x, z, s = 1, alto = 1.7, c, cabeza = [], mano1, mano2, andar, extraMano = [], carga}) {
    const E = alto / 1.7, C = (p) => espejo(p, s);
    const piernaAndar = (k) => (T) => (andar && andar(T)) ? k * 26 * Math.sin(T / 1000 * Math.PI * 2 * 3.2) : 0;
    const pierna = (k, col) => ({nombre: `${n}_pn${k > 0 ? "d" : "t"}`, en: [0, -110], pivote: [0, 0], claves: {rotacion: pista((T) => s * piernaAndar(k)(T))}, partes: [
        pieza(`${n}_pn${k}_p`, curva(C([[-8, -2], [8, -2], [7, 60], [6, 100], [-6, 100], [-7, 60]]), 3), col),
        pieza(`${n}_pn${k}_z`, curva(C([[-8, 100], [7, 100], [10, 104], [19, 106], [19, 110], [-8, 110]]), 3), c.zapato)]});
    const torso = [
        pieza(n + "_to", curva(C([[-13, -104], [13, -104], [16, -150], [15, -190], [6, -200], [-9, -199], [-15, -160]]), 3), c.ropa),
        {nombre: n + "_cu", rect: s > 0 ? [-3, -210, 6, -198] : [-6, -210, 3, -198], color: c.piel_s, borde: T0},
        pieza(n + "_ca", curva(C([[-12, -214], [-13, -230], [-6, -240], [6, -240], [13, -232], [14, -225], [18, -220], [14, -216], [14, -211], [9, -207], [1, -205], [-7, -207]]), 3), c.piel),
        pieza(n + "_pe", curva(C(c.peinado || [[-14, -214], [-15, -232], [-6, -243], [7, -243], [14, -234], [10, -233], [4, -236], [-2, -234], [-4, -224], [-9, -220]]), 3), c.pelo),
        {nombre: n + "_oj", en: [s * 9, -226], circulo: {r: 1.6, lados: 8}, color: "#1e1612", borde: T0},
        tinta(n + "_ce", C([[5, -231], [9, -232.5], [13, -231]]), 1.5, c.pelo),
        tinta(n + "_bo", C([[10, -212], [13.5, -213]]), 1.4, "#7a3a30"),
        ...cabeza];
    const hombro = [2, -192], brazoDe = (k, obj, extra) => brazo(`${n}_br${k}`, hombro, 46, 42, 11, {manga: k === 1 ? c.ropa_s : c.ropa, ante: k === 1 ? c.ropa_s : c.ropa}, obj, {dobla: -1, mano: 5.5, piel: c.piel, extra, s});
    // mano1 / mano2: puntos (sin escala, mirando a +x) en funcion de T
    const loc = (f) => (T) => { const m = f(T); return [m[0], m[1]]; };
    return {nombre: n, en: [r1(x), 0], z: r1(z), escala: r1(E * 1000) / 1000, ...(carga ? {claves: carga} : {}), partes: [
        brazoDe(1, loc(mano2), []), pierna(1, c.pantalon_s), pierna(-1, c.pantalon), ...torso, brazoDe(2, loc(mano1), extraMano)]};
}
// sentado en el piso (el hombre que tira de las piernas): las rodillas arriba, los pies contra los del niño, el torso
// echado hacia atras y girando en la cadera (asi su cabeza queda lejos de la del niño)
function arrodillado(n, {x, z, s = 1, c, inclina, mano1, mano2, carga}) {
    const C = (p) => espejo(p, s), HIP = [0, -16];
    const pierna = (k, col, dx) => [
        pieza(`${n}_pm${k}`, curva(C([[-10 + dx, -26], [6 + dx, -30], [30 + dx, -58], [38 + dx, -52], [36 + dx, -40], [40 + dx, -6], [30 + dx, -6], [28 + dx, -40], [8 + dx, -10], [-8 + dx, -4]]), 3), col),
        pieza(`${n}_zm${k}`, curva(C([[28 + dx, 0], [50 + dx, 0], [50 + dx, -5], [40 + dx, -10], [29 + dx, -10]]), 3), c.zapato)];
    const piernas = [...pierna(1, c.pantalon_s, -4), {nombre: n + "_cola", en: [0, 0], elipse: [16, 6], color: c.pantalon_s, borde: T0}, ...pierna(2, c.pantalon, 0)];
    // los puntos de las manos estan en el marco del mundo (sin girar); se pasan al marco del torso girado
    const aTorso = (f) => (T) => { const r = -inclina(T) * rad, m = f(T), dx = m[0] - HIP[0], dy = m[1] - HIP[1];
        return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
    const hombro = [2, -84];
    const sup = [
        pieza(n + "_to", curva(C([[-13, 4], [13, 4], [16, -42], [15, -82], [6, -92], [-9, -91], [-15, -52]]), 3), c.ropa),
        {nombre: n + "_cu", rect: s > 0 ? [-3, -102, 6, -90] : [-6, -102, 3, -90], color: c.piel_s, borde: T0},
        pieza(n + "_ca", curva(C([[-12, -106], [-13, -122], [-6, -132], [6, -132], [13, -124], [14, -117], [18, -112], [14, -108], [14, -103], [9, -99], [1, -97], [-7, -99]]), 3), c.piel),
        pieza(n + "_pe", curva(C([[-14, -106], [-15, -124], [-6, -135], [7, -135], [14, -126], [8, -126], [0, -128], [-4, -116], [-9, -112]]), 3), c.pelo),
        {nombre: n + "_oj", en: [s * 9, -118], circulo: {r: 1.6, lados: 8}, color: "#1e1612", borde: T0},
        tinta(n + "_ce", C([[5, -124], [9, -125.5], [13, -123]]), 1.6, c.pelo),
        pieza(n + "_bo", curva(C([[10, -105], [14, -106], [13, -102]]), 2), "#5a1e1e")];
    const br = (k, f) => brazo(`${n}_br${k}`, hombro, 52, 48, 11, {manga: k === 1 ? c.ropa_s : c.ropa}, aTorso(f), {dobla: 1, mano: 5.5, piel: c.piel, s});
    return {nombre: n, en: [r1(x), 0], z: r1(z), ...(carga ? {claves: carga} : {}), partes: [
        ...piernas,
        {nombre: n + "_sup", en: HIP, pivote: [0, 0], claves: {rotacion: pista((T) => s * inclina(T))}, partes: [br(1, mano2), ...sup, br(2, mano1)]}]};
}

// ---------------------------------------------------------------- la mujer del aceite: llega corriendo, levanta la botella y la vuelca sobre el pelo
const MX0 = -330, MX = -78, ME = 1.62 / 1.7;
const mujerX = (T) => lerp(MX0, MX, tr(T, MUJER, MUJER + 650));
const CABEZA_TOP = [0, -178];   // arriba del pelo del niño (mundo)
// la mano, en el marco de la figura (sin escala): de reposo a sobre la cabeza del niño
const manoMujer = (T) => { const u = tr(T, MUJER + 650, MUJER + 1000);
    const alto = [(CABEZA_TOP[0] - 22 - MX) / ME, (CABEZA_TOP[1] - 48) / ME], baja = [14, -110];
    const tiembla = T > VIERTE && T < PAUSA ? Math.sin(T / 55) * 1.2 : 0;
    return [lerp(baja[0], alto[0], u), lerp(baja[1], alto[1], u) + tiembla]; };
const BOT_INCL = (T) => lerp(0, 125, tr(T, VIERTE - 200, VIERTE + 150));
function mujer() {
    const c = {ropa: "#5a7fb8", ropa_s: "#46699e", pantalon: "#5a4a68", pantalon_s: "#4a3c58", zapato: "#2a2228", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#6a3a22",
        peinado: [[-14, -212], [-16, -234], [-6, -244], [8, -244], [15, -234], [10, -232], [3, -236], [-3, -233], [-5, -222], [-8, -206], [-16, -196], [-20, -204]]};
    // la botella en la mano: se gira en el marco del mundo (contrarresta el giro del brazo)
    const brazoA = (T) => { const m = manoMujer(T); return ik2([2, -192], m, 46, 42, -1); };
    const botella = {nombre: "mu_bot", en: [0, 45], pivote: [0, 0], claves: {rotacion: pista((T) => { const k = brazoA(T); return BOT_INCL(T) - k.a1 - k.a2; })}, partes: [
        pieza("mu_bot_c", curva([[-5, 4], [5, 4], [5.5, -14], [3, -19], [2, -26], [-2, -26], [-3, -19], [-5.5, -14]], 3), "#e8c44a"),
        {nombre: "mu_bot_t", rect: [-2.4, -29, 2.4, -25.5], color: "#c0392b", borde: T0},
        {nombre: "mu_bot_e", rect: [-4, -12, 4, -4], color: "#f4f0e0", borde: T0}]};
    return deCostado("mujer", {x: MX, z: FZ - 34, alto: 1.62, c, mano1: manoMujer, mano2: (T) => [-4, -108], andar: (T) => T > MUJER && T < MUJER + 650, extraMano: [botella],
        carga: {x: pista(mujerX)}});
}
// el chorro de aceite: de la boca de la botella al pelo
function chorro() {
    const mano = manoMujer(VIERTE + 300), a = BOT_INCL(VIERTE + 300) * rad, boca = [mano[0] + 27 * Math.sin(a), mano[1] - 27 * Math.cos(a)];
    const B = [MX + boca[0] * ME, boca[1] * ME];
    const op = (T) => tr(T, VIERTE, VIERTE + 120) * (1 - tr(T, PAUSA - 900, PAUSA - 600)) + (T >= PAUSA ? 0 : 0);
    return {nombre: "chorro", en: [0, 0], z: FZ - 12, claves: {opacidad: pista(op)}, partes: [
        pieza("ch_1", curva([[B[0], B[1]], [B[0] + 1.6, B[1] + 2], [(B[0] + CABEZA_TOP[0]) / 2 + 1, (B[1] + CABEZA_TOP[1]) / 2], [CABEZA_TOP[0] + 1.4, CABEZA_TOP[1] + 2], [CABEZA_TOP[0] - 1, CABEZA_TOP[1] + 2], [(B[0] + CABEZA_TOP[0]) / 2 - 0.6, (B[1] + CABEZA_TOP[1]) / 2]], 3), "#e8b630", {opacidad: 0.85}),
        ...[0, 1, 2].map((i) => ({nombre: "ch_g" + i, en: [CABEZA_TOP[0] + (i - 1) * 6, CABEZA_TOP[1] + 4], claves: {y: pista((T) => ((T + i * 230) % 700) / 700 * 16), opacidad: pista((T) => T < PAUSA ? 1 - ((T + i * 230) % 700) / 700 : 0.6)},
            circulo: {r: 1.2, lados: 8}, color: "#f0c040", borde: T0}))]};
}

// ---------------------------------------------------------------- el hombre: llega deslizandose de rodillas y tira de las piernas
const HX0 = 330, HX = 44;
const hombreX = (T) => lerp(HX0, HX, tr(T, HOMBRE, HOMBRE + 450));
const hombreInclina = (T) => { const a = tr(T, HOMBRE + 400, HOMBRE + 600);
    return lerp(-30, -14, a) - 14 * tironEn(Math.min(T, PAUSA)); };   // negativo = echado hacia atras (s = -1 espeja)
function hombre() {
    const c = {ropa: "#4f7a4a", ropa_s: "#3e6439", pantalon: "#34495e", pantalon_s: "#2a3a4c", zapato: "#2a1e16", piel: "#c68e62", piel_s: "#a67248", pelo: "#2e2016"};
    // manos en las pantorrillas del niño (mundo -> marco del hombre: x relativo y espejado)
    const aMarco = (wx, wy) => (T) => { const x = hombreX(T); return [-(wx + 1.5 * tiron(T) - x), wy]; };
    const lejos = (T) => T < HOMBRE + 420 ? [30, -60] : aMarco(4, -30)(T), cerca = (T) => T < HOMBRE + 420 ? [36, -50] : aMarco(9, -26)(T);
    return arrodillado("hombre", {x: HX, z: FZ + 4, s: -1, c, inclina: hombreInclina, mano1: cerca, mano2: lejos, carga: {x: pista(hombreX)}});
}

// ---------------------------------------------------------------- el bombero con la amoladora, en un barrote lejos de la cabeza
const BX0 = -440, BX = -168, BE = 1.8 / 1.7, CORTE = [-110, -118];
const bomberoX = (T) => lerp(BX0, BX, tr(T, BOMBERO, BOMBERO + 700));
function bombero() {
    const c = {ropa: "#c9a256", ropa_s: "#aa8642", pantalon: "#3a3630", pantalon_s: "#2e2a26", zapato: "#141210", piel: "#cf9670", piel_s: "#b07a56", pelo: "#2a1e16"};
    const banda = (n, y) => ({nombre: n, rect: [-15.5, y, 16, y + 4], color: "#e8e070", borde: T0});
    const casco = [pieza("bo_cas", curva([[-16, -222], [-15, -238], [-6, -247], [8, -247], [16, -238], [17, -226], [30, -224], [30, -220], [-20, -220]], 3), "#c8281e"),
        {nombre: "bo_cas_e", en: [2, -236], circulo: {r: 3.4, lados: 10}, color: "#f0c030", borde: T0}, banda("bo_b1", -150), banda("bo_b2", -116)];
    const manos = (k) => (T) => { const u = tr(T, BOMBERO + 700, BOMBERO + 1000);
        const obj = [(CORTE[0] - 24 * BE - BX) / BE - k * 8, CORTE[1] / BE + k * 4], reposo = [10 + k * 4, -112];
        const vib = T > CHISPA && T < PAUSA ? Math.sin(T / 22) * 0.8 : 0;
        return [lerp(reposo[0], obj[0], u) + vib, lerp(reposo[1], obj[1], u) + vib]; };
    // la amoladora en la mano de adelante: cuerpo, mango y disco que toca el barrote
    const amol = {nombre: "bo_am", en: [0, 47], pivote: [0, 0], claves: {rotacion: pista((T) => { const k = ik2([2, -192], manos(0)(T), 46, 42, -1); return -90 - k.a1 - k.a2; })}, partes: [
        pieza("bo_am_c", curva([[-5, -4], [5, -4], [6, 16], [-6, 16]], 3), "#2a5aa8"),
        {nombre: "bo_am_g", rect: [-4, 16, 4, 19], color: "#4a4a4a", borde: T0},
        {nombre: "bo_am_p", en: [-3, 21], elipse: [4, 11], color: "#3a3a3a", borde: T0},
        {nombre: "bo_am_d", en: [0, 23], elipse: [2.2, 10], color: "#9a9ea2", borde: T0}]};
    return deCostado("bombero", {x: BX, z: FZ - 26, alto: 1.8, c, cabeza: casco, mano1: manos(0), mano2: manos(1), andar: (T) => T > BOMBERO && T < BOMBERO + 700, extraMano: [amol],
        carga: {x: pista(bomberoX)}});
}
// las chispas: rayas que saltan del barrote hacia abajo y hacia la camara; en la pausa quedan congeladas
function chispas() {
    const N = 22, VIDA = 360, partes = [];
    for (let i = 0; i < N; i++) {
        const fase = (i * 137) % VIDA, ang = (200 + (i * 47) % 110) * rad, vel = 70 + (i * 29) % 60;
        const pos = (T) => { const t = ((Math.min(T, PAUSA) - CHISPA + fase) % VIDA) / VIDA; return t; };
        const on = (T) => T >= CHISPA ? 1 : 0;
        partes.push({nombre: "chi" + i, en: [0, 0], rotacion: r1(ang / rad + 90),
            claves: {x: pista((T) => on(T) * Math.cos(ang) * vel * pos(T) * -1), y: pista((T) => on(T) * (Math.sin(-ang) * vel * pos(T) * -1 + 40 * pos(T) * pos(T))),
                opacidad: pista((T) => on(T) * (1 - pos(T)), 100)},
            rect: [-0.5, -4.5, 0.5, 4.5], color: "#ffd860", borde: T0, mezcla: "suma"});
    }
    partes.push({nombre: "chi_luz", circulo: {r: 26, lados: 20}, color: "#ffffff", borde: T0, mezcla: "suma", claves: {opacidad: pista((T) => T >= CHISPA ? 0.7 + (T < PAUSA ? 0.3 * Math.sin(T / 30) : 0) : 0, 100)},
        degradado: {tipo: "radial", centro: [0, 0], radio: 26, colores: [[0, "rgba(255,226,140,0.9)"], [1, "rgba(255,226,140,0)"]]}});
    return {nombre: "chispas", en: CORTE, z: FZ - 8, partes};
}

// ================================================================ la camara
// cada tramo: ojo y punto que mira. En la pausa queda de frente (sin giro), para medir sobre la pantalla.
const E0 = [34, -150, 300], M0 = [2, -152, 400];   // de tres cuartos: se ven los barrotes junto al cuello
const E1 = [55, -150, -50], M1 = [0, -108, 400];
const E2 = [-18, -150, 130], M2 = [-14, -112, 400];
const E3 = [-62, -152, 40], M3 = [-58, -112, 400];
const EF = [0, -140, 280], MF = [0, -140, 1400];
const mezclaV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function camEn(T) {
    let E = E0, M = M0;
    const u1 = tr(T, ALEJA, ALEJA + 3000), u2 = tr(T, ROJO - 80, ROJO + 320), u3 = tr(T, BOMBERO - 100, BOMBERO + 700), u4 = tr(T, 17000, 18600);
    E = mezclaV(mezclaV(mezclaV(mezclaV(E0, E1, u1), E2, u2), E3, u3), EF, u4);
    M = mezclaV(mezclaV(mezclaV(mezclaV(M0, M1, u1), M2, u2), M3, u3), MF, u4);
    // el temblor del caos (camara en mano); en la pausa, quieta
    const k = T >= ROJO && T < PAUSA ? 1 : 0;
    E = [E[0] + k * 1.6 * Math.sin(T / 47), E[1] + k * 1.2 * Math.sin(T / 61 + 1), E[2]];
    // el niño cerca: E0 deriva despacio
    if (T < ALEJA) E = [E[0] + Math.sin(T / 900) * 2, E[1], E[2] - T / ALEJA * 8];
    const dx = M[0] - E[0], dy = M[1] - E[1], dz = M[2] - E[2];
    return {x: E[0], y: E[1], z: E[2], gy: Math.atan2(dx, dz) / rad, gx: -Math.atan2(dy, Math.hypot(dx, dz)) / rad};
}
const camara = () => { const c0 = camEn(V0); return {tamano: [720, 1280], centro: [r1(c0.x), r1(c0.y)], fov: FOV, claves: {
    x: pista((T) => camEn(T).x, 10, 40), y: pista((T) => camEn(T).y, 10, 40), z: pista((T) => camEn(T).z + DF, 10, 40),
    giro_y: pista((T) => camEn(T).gy, 100, 40), giro_x: pista((T) => camEn(T).gx, 100, 40)}}; };
// proyeccion con la camara de la pausa (de frente): punto del mundo -> px de pantalla
const proy = ([x, y, z]) => { const d = z - EF[2]; return [360 + (x - EF[0]) * DF / d, 640 + (y - EF[1]) * DF / d]; };

// ================================================================ la regla de la pausa (en pantalla): mide la cabeza y despues el hueco
function regla(texto2) {
    const zc = FZ - 18, A = proy([-12, -162, zc]), B = proy([12, -162, zc]);
    const yh = proy([0, -184, zc])[1], baja = proy([0, -161, zc])[1] - yh, G0 = proy([-8.6, -108, FZ]), G1 = proy([8.6, -108, FZ]);
    const anchoC = B[0] - A[0], anchoG = G1[0] - G0[0];
    // los topes bajan `b` px: en la cabeza llegan a los costados (a la altura de los ojos)
    const marca = (n, w, y, color, claves, b = 16) => ({nombre: n, pantalla: true, en: [360, r1(y)], claves, partes: [
        {nombre: n + "_r", rect: [-w / 2, -4, w / 2, 4], color, borde: "#111111"},
        {nombre: n + "_i", rect: [-w / 2 - 2, -16, -w / 2 + 2, b], color, borde: "#111111"},
        {nombre: n + "_d", rect: [w / 2 - 2, -16, w / 2 + 2, b], color, borde: "#111111"},
        ...Array.from({length: 9}, (_, i) => ({nombre: `${n}_t${i}`, rect: [-w / 2 + (i + 1) * w / 10 - 0.6, -8, -w / 2 + (i + 1) * w / 10 + 0.6, 0], color: "#1a1a1a", borde: T0}))]});
    // la de la cabeza aparece, y despues sube hasta el hueco: no entra
    // la de la cabeza baja hasta el hueco (encima de la del hueco): es mas ancha, no entra
    const cab = marca("regla_cab", anchoC, yh, "#ffffff", {opacidad: pista((T) => tr(T, MIDE1, MIDE1 + 250)), escala_x: pista((T) => tr(T, MIDE1, MIDE1 + 450), 100),
        y: pista((T) => lerp(yh, G0[1] - 34, tr(T, SUBE, SUBE + 700)))}, baja);
    const hue = marca("regla_hueco", anchoG, G0[1], "#ffffff", {opacidad: pista((T) => tr(T, MIDE2, MIDE2 + 250)), escala_x: pista((T) => tr(T, MIDE2, MIDE2 + 450), 100)});
    const fy = (y) => r1(y / 1280 * 1000) / 1000;
    const lado = (x, y, c) => ({...texto2, vertical: "centro", color: c, en: {cuadro: [r1(x / 720 * 1000) / 1000, fy(y)]}});
    const etiquetas = [texto("17 cm", MIDE1 + 300, FIN, 0, 30, lado(B[0] + 70, yh, "#f4d03f")),
        texto("12 cm", MIDE2 + 300, FIN, 0, 30, lado(G0[0] - 70, G0[1], "#ffffff"))];
    // las etiquetas de cm se mueven con la regla de la cabeza: la primera se apaga cuando sube
    etiquetas[0].hasta = SUBE + 100 - PAUSA; etiquetas[0].desde -= PAUSA; etiquetas[1].desde -= PAUSA; etiquetas[1].hasta -= PAUSA;
    return {objetos: [cab, hue], textos: [...etiquetas, texto("17 cm", SUBE + 700 - PAUSA, FIN - PAUSA, 0, 30, lado(B[0] + 70, G0[1] - 34, "#f4d03f"))]};
}

// ================================================================ acabados
const BASE_AMB = {tronco: "#6a4a32", madera: "#8a5a3a", farol: "#f4e8b0", cordon: "#9a9a92", ventana: "#3a4a5a"};
const ACABADOS = {
    E1: {nombre: "E1. Como Alcatraz", amb: {...BASE_AMB, cielo: "#bcd4e4", vereda: ["#b2ada2", "#aca79c"], pasto: ["#6e9a4e", "#64904a"], copa: "#4e7a3a", copa2: "#426c32", casas: ["#c8a88a", "#b8c0c8", "#d4c4a0"], techo: "#8a4a3a"},
        tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#fff2dc"}},
        estilo: {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}}},
    E2: {nombre: "E2. Cómic (luz plana y contorno)", amb: {...BASE_AMB, cielo: "#9fd0f0", vereda: ["#c6c0b2", "#bfb9ab"], pasto: ["#78b450", "#70aa4a"], copa: "#58a040", copa2: "#4a8c36", casas: ["#f0b070", "#a8c8e8", "#f4dc90"], techo: "#c05040"},
        tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.25, ambiente: 0.9, cartones: true}},
        estilo: {contorno: {grosor: 2, color: "#1a1410", umbral: 46}, pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0, vineta: 0.2, parpadeo: 0}}},
    E3: {nombre: "E3. Luz suave de tarde", amb: {...BASE_AMB, cielo: "#f0c89a", vereda: ["#c2a68c", "#bba086"], pasto: ["#8a9a4e", "#7e8e48"], copa: "#6a7a3a", copa2: "#5a6a32", casas: ["#d89a7a", "#c4a4a8", "#e0b888"], techo: "#8a4030", farol: "#ffe0a0"},
        tres_d: {cerca: 20, luz: {direccion: [-0.7, 0.8, 0.5], intensidad: 0.55, ambiente: 0.62, cartones: true, color: "#ffd8a8"}},
        estilo: {resplandor: {umbral: 0.72, radio: 18, intensidad: 0.7}, pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.015, vineta: 0.38, parpadeo: 0}}}};
const GRISES = ["#0a0a0a", "#222222", "#3a3a3a", "#525252", "#6a6a6a", "#828282", "#9a9a9a", "#b2b2b2", "#cacaca", "#e2e2e2", "#f6f6f6"];
const SUB = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 160, vertical: "abajo", color: "#ffffff"};

function escenas(clave) {
    const A = ACABADOS[clave], sal = [];
    for (const parte of ["a", "b"]) {
        [V0, V1] = parte === "a" ? [0, PAUSA] : [PAUSA, FIN];
        const objs = [...lugar(A.amb), ...reja, hombre(), ninoCuerpo(), ninoCabeza(), mujer(), chorro(), bombero(), chispas()];
        let dialogos, estilo = A.estilo;
        if (parte === "a") {
            // el velo rojo del caos (multiplica: se ve todo, teñido)
            objs.push({nombre: "velo_rojo", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#ff3a2a", borde: T0, mezcla: "multiplicar",
                claves: {opacidad: pista((T) => 0.55 * tr(T, ROJO - 60, ROJO + 120))}});
            dialogos = [texto("Todos intentaron\nsacarle la cabeza.", 200, 3300, 0.8, 40, SUB), texto("Nadie preguntó\ncómo la metió.", 3500, 6900, 0.8, 40, SUB),
                texto("Le echaron aceite,", 7100, 9200, 0.8, 40, SUB), texto("lo jalaron de los pies…", 9300, 11700, 0.8, 40, SUB),
                texto("y llamaron a los bomberos\npara cortar los fierros.", 11800, 15900, 0.8, 40, SUB)];
        } else {
            const r = regla(SUB);
            objs.push(...r.objetos);
            // blanco y negro: la misma imagen llevada a grises (y el contorno del cómic, si lo tiene)
            estilo = {...A.estilo, paleta: GRISES, tramado: "ninguno", pixel: 1, contraste: 1.35};   // con mas contraste: la remera naranja y el pasto daban el mismo gris
            delete estilo.resplandor;
            dialogos = [texto("Si la cabeza no cabe\nentre los barrotes…", 2000, 5800, 0.87, 40, SUB), texto("¿cómo entró?", 5900, 8000, 0.87, 48, SUB), ...r.textos];
        }
        sal.push({tipo: "escena", nombre: `${A.nombre} · ${parte === "a" ? "1–2: trabado y caos" : "3: pausa en blanco y negro"}`, duracion: V1 - V0, precision: "decimal", profundidad: false, sonido: "no_lleva",
            objetos: objs, efectos: [], tres_d: A.tres_d, estilo, camara: camara(), dialogos, archivo: `escena_${clave.toLowerCase()}${parte}.json`});
    }
    return sal;
}

const solo = process.argv.slice(2);
for (const clave of Object.keys(ACABADOS)) {
    if (solo.length && !solo.includes(clave)) continue;
    for (const e of escenas(clave)) { const f = e.archivo; delete e.archivo; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); }
}
