// "¿Cómo llegué aquí?", fase 3: el mundo (lugares y personajes) en el acabado E1 (como Alcatraz), elegido por el usuario.
// Plan: documento/planeacion_como_llegue.md · guion v3: documento/guion_como_llegue.md · prueba de estilo: gancho3d.mjs.
//
// ESCALA (regla 35): 140 u = 1 m. y negativa = arriba; el piso es y = 0; z hacia adentro.
//   PARQUE: reja de 1,5 m (210), barrotes cada 14 cm (20 u) que dejan 12 cm libres (17 u).
//   PUENTE: gálibo de 3,60 m (504), la calle a lo largo de x, el puente la cruza (a lo largo de z).
//     Camión con caja: 8,4 m de largo, 2,5 m de ancho, la caja de 1,1 a 3,65 m: se encajó 5 cm (7 u) bajo el puente.
//     Ruedas de 1 m (radio 70); desinfladas, el camión baja ~8 cm (11 u) y pasa.
//   DESFILE: calle a lo largo de x; estandarte de 0,8 × 1,1 m (112 × 154) en un asta de 2,8 m.
//   PERSONAS: niño de 8 años 1,25 m (175, cabeza de 17 cm); estudiantes 1,60 m; adultos 1,62–1,80 m.
// Las poses se manejan desde afuera con funciones del tiempo absoluto T (ms); `ventana(a, b)` elige el tramo que se arma
// en cada escena (las claves salen con t = T − a).
import {r1, T0, sv} from "../enfield/base.mjs";
import {Df, caja} from "../camara4/escuela.mjs";
import {curva, tinta, pieza} from "../cueva/mundo.mjs";
export {caja, r1, T0, pieza, curva, tinta};
export const M = 140, FZ = 400, FOV = 45, DF = Df(FOV);
export const rad = Math.PI / 180;
export const tr = (T, a, b) => sv((T - a) / (b - a));
export const lerp = (a, b, u) => a + (b - a) * u;
export const mezclaV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const fijo = (v) => () => v;

// ================================================================ claves desde funciones del tiempo
let V0 = 0, V1 = 1000;
export const ventana = (a, b) => { V0 = a; V1 = b; };
export const pista = (f, d = 10, paso = 50) => {
    const l = [];
    for (let T = V0; T <= V1 + 0.5; T += paso) l.push([Math.round(T - V0), Math.round(f(T) * d) / d, "lineal"]);
    return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]);
};
// angulo (grados, y hacia abajo) para que un segmento dibujado hacia abajo apunte en (dx, dy)
export const ang = (dx, dy) => Math.atan2(-dx, dy) / rad;
export function ik2(h, m, L1, L2, dobla) {
    const dx = m[0] - h[0], dy = m[1] - h[1], d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, Math.hypot(dx, dy)));
    const a = Math.atan2(dy, dx), b = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
    const e = [h[0] + L1 * Math.cos(a + dobla * b), h[1] + L1 * Math.sin(a + dobla * b)];
    const a1 = ang(e[0] - h[0], e[1] - h[1]), a2 = ang(m[0] - e[0], m[1] - e[1]) - a1;
    return {a1, a2, e};
}
// brazo de dos huesos (pivote en el hombro, antebrazo anidado, mano). objetivo(T) en el marco sin espejar; s = -1 espeja.
export function brazo(n, hombro, L1, L2, ancho, c, objetivo, {dobla = 1, mano = 5, piel, extra = [], s = 1} = {}) {
    const ik = (T) => ik2(hombro, objetivo(T), L1, L2, dobla);
    return {nombre: n, en: [r1(hombro[0] * s), r1(hombro[1])], pivote: [0, 0], claves: {rotacion: pista((T) => s * ik(T).a1)}, partes: [
        pieza(n + "_s", curva([[-ancho / 2, -2], [ancho / 2, -2], [ancho * 0.45, L1], [-ancho * 0.45, L1]], 3), c.manga),
        {nombre: n + "_ab", en: [0, L1], pivote: [0, 0], claves: {rotacion: pista((T) => s * ik(T).a2)}, partes: [
            pieza(n + "_a", curva([[-ancho * 0.42, -3], [ancho * 0.42, -3], [ancho * 0.36, L2], [-ancho * 0.36, L2]], 3), c.ante || c.manga),
            {nombre: n + "_m", en: [0, L2 + mano * 0.6], circulo: {r: mano, lados: 12}, color: piel, borde: T0},
            ...extra]}]};
}
// angulo de mundo de la mano (para contrarrestar el giro del brazo en lo que se agarra)
export const anguloMano = (hombro, L1, L2, dobla, objetivo) => (T) => { const k = ik2(hombro, objetivo(T), L1, L2, dobla); return k.a1 + k.a2; };
export const sol = (n, dx, dy, ancho, alto, fondo, color, dz = 0, tipo = "caja", mas = {}) => ({nombre: n, en: [r1(dx), r1(dy)], z: r1(dz), solido: {tipo, ancho, alto, fondo, ...mas}, color});
export const plano = (n, x, y, z, partes, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_y: 0.01, partes, ...extra});
export const espejo = (pts, s) => pts.map(([x, y, k]) => (k ? [x * s, y, k] : [x * s, y]));
export const elipse = (n, x, y, rx, ry, color, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], elipse: [rx, ry], color, borde: T0, ...extra});
export const circ = (n, x, y, r, color, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], circulo: {r, lados: 16}, color, borde: T0, ...extra});
export const rect = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, rect: [r1(x0), r1(y0), r1(x1), r1(y1)], color, borde: T0, ...extra});

// ================================================================ camara: paradas {t, E (ojo), M (mira), fov?}; se mueve suave entre una y otra
export function camaraRuta(paradas, {temblor = () => 0} = {}) {
    const en = (T) => {
        let i = 0; while (i < paradas.length - 1 && T >= paradas[i + 1].t) i++;
        const a = paradas[i], b = paradas[i + 1];
        let E = a.E, Mi = a.M;
        if (b && b.desde !== undefined && T > b.desde) { const u = tr(T, b.desde, b.t); E = mezclaV(a.E, b.E, u); Mi = mezclaV(a.M, b.M, u); }
        const k = temblor(T);
        E = [E[0] + k * 1.6 * Math.sin(T / 47), E[1] + k * 1.2 * Math.sin(T / 61 + 1), E[2]];
        const dx = Mi[0] - E[0], dy = Mi[1] - E[1], dz = Mi[2] - E[2];
        return {x: E[0], y: E[1], z: E[2], gy: Math.atan2(dx, dz) / rad, gx: -Math.atan2(dy, Math.hypot(dx, dz)) / rad};
    };
    // con `desde` en la parada siguiente: se queda quieta hasta `desde` y llega a `t`
    const c0 = en(V0);
    return {tamano: [720, 1280], centro: [r1(c0.x), r1(c0.y)], fov: FOV, claves: {
        x: pista((T) => en(T).x, 10, 40), y: pista((T) => en(T).y, 10, 40), z: pista((T) => en(T).z + DF, 10, 40),
        giro_y: pista((T) => en(T).gy, 100, 40), giro_x: pista((T) => en(T).gx, 100, 40)}};
}

// ================================================================ acabado E1 (luz y pantalla) y colores de cada lugar
export const TRES_D = {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#fff2dc"}};
export const ESTILO = {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}};
export const GRISES = ["#0a0a0a", "#222222", "#3a3a3a", "#525252", "#6a6a6a", "#828282", "#9a9a9a", "#b2b2b2", "#cacaca", "#e2e2e2", "#f6f6f6"];
export const ESTILO_BN = {...ESTILO, paleta: GRISES, tramado: "ninguno", pixel: 1, contraste: 1.35};
export const VELO_ROJO = (op) => ({nombre: "velo_rojo", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#ff3a2a", borde: T0, mezcla: "multiplicar", claves: {opacidad: pista(op)}});
const cielo = (color) => ({nombre: "cielo", en: [0, 3000], z: 6000, partes: [{nombre: "cielo_f", rect: [-90000, -14000, 90000, 6000], color, borde: T0}]});
const arbol = (n, x, z, e = 1, A = {tronco: "#6a4a32", copa: "#4e7a3a", copa2: "#426c32"}) => ({nombre: n, en: [x, 0], z, escala: e, partes: [
    pieza(n + "_t", [[-7, 0], [7, 0], [5, -120], [-5, -120]], A.tronco),
    circ(n + "_c1", -30, -150, 52, A.copa2), circ(n + "_c2", 28, -160, 50, A.copa2), circ(n + "_c3", 0, -195, 58, A.copa)]});
const casa = (n, x, z, color, A) => ({nombre: n, en: [x, -200], z, rot_y: 0.01, partes: [
    rect(n + "_m", -190, -200, 190, 200, color),
    ...[-110, 0, 110].map((dx, k) => rect(`${n}_v${k}`, dx - 30, -120, dx + 30, -40, A.ventana)),
    {nombre: n + "_t", poligono: [[-205, -200], [205, -200], [0, -300]], color: A.techo, borde: T0}]});

// ================================================================ LUGAR 1: el parque con la reja
const ACERO = "#2c3238", ACERO_L = "#4a5560";
const tramoReja = (n, xc) => ({nombre: n, en: [xc, -105], z: FZ, partes: [
    sol(n + "_pi", -100, 105, 7, 216, 7, ACERO), sol(n + "_pd", 100, 105, 7, 216, 7, ACERO),
    sol(n + "_ba", 0, 105 - 14, 200, 5, 4, ACERO), sol(n + "_bs", 0, 105 - 196, 200, 5, 4, ACERO),
    ...Array.from({length: 10}, (_, i) => sol(`${n}_b${i}`, -90 + i * 20, 105 - 4, 0, 206, 0, ACERO, 0.5, "cilindro", {radio: 1.4, lados: 10})),
    ...Array.from({length: 10}, (_, i) => sol(`${n}_k${i}`, -90 + i * 20, 105 - 210, 0, 6, 0, ACERO_L, 0.5, "cilindro", {radio: 2.4, lados: 10}))]});
export const BARROTES = Array.from({length: 50}, (_, i) => -490 + i * 20);   // x de cada barrote (el niño, entre -10 y 10)
export function parque() {
    const A = {cielo: "#bcd4e4", vereda: ["#b2ada2", "#aca79c"], pasto: ["#6e9a4e", "#64904a"], casas: ["#c8a88a", "#b8c0c8", "#d4c4a0"], techo: "#8a4a3a", ventana: "#3a4a5a"};
    return [
        cielo(A.cielo),
        {nombre: "vereda", en: [0, 0], z: -900, solido: {tipo: "suelo", ancho: 2400, fondo: FZ + 900, cuadros: 40, colores: A.vereda}, color: A.vereda[0]},
        {nombre: "pasto", en: [0, 0], z: FZ, solido: {tipo: "suelo", ancho: 4000, fondo: 3600, cuadros: 30, colores: A.pasto}, color: A.pasto[0]},
        caja("cordon", 0, 0, FZ - 6, 1200, 8, 10, "#9a9a92"),
        {nombre: "banco", en: [170, 0], z: 760, partes: [sol("bn_a", 0, -42, 180, 6, 50, "#8a5a3a"), sol("bn_r", 0, -90, 180, 30, 4, "#8a5a3a", 22),
            sol("bn_p1", -80, 0, 6, 42, 40, ACERO), sol("bn_p2", 80, 0, 6, 42, 40, ACERO)]},
        {nombre: "farol", en: [-260, 0], z: 820, partes: [sol("fa_p", 0, 0, 0, 470, 0, ACERO, 0, "cilindro", {radio: 4, lados: 10}), sol("fa_l", 0, -470, 22, 30, 22, "#f4e8b0")]},
        arbol("arbol1", -520, 1500, 1.4), arbol("arbol2", 120, 1900, 1.6), arbol("arbol3", 640, 1300, 1.3), arbol("arbol4", -150, 2600, 1.8),
        ...[-900, -500, -100, 300, 700].map((x, i) => casa("casa" + i, x, 3400, A.casas[i % 3], A)),
        ...[-400, -200, 0, 200, 400].map((x, i) => tramoReja("reja" + i, x))];
}

// ================================================================ LUGAR 2: la calle bajo el puente
// la calle corre a lo largo de x (de z -490 a 490); el puente la cruza entre x -150 y 150, a 3,60 m
export const PUENTE = {x0: -320, x1: 320, galibo: 504, z0: -620, z1: 980, grueso: 150};
const HORMIGON = "#a8a49a", HORMIGON_S = "#8a867c";
export function puente() {
    const P = PUENTE, rayas = [];
    for (let x = -1900; x <= 1900; x += 240) rayas.push(caja("raya" + rayas.length, x, 0, 0, 120, 0.6, 9, "#e8e4d0"));
    return [
        cielo("#b8ccd8"),
        {nombre: "asfalto", en: [0, 0], z: -1600, solido: {tipo: "suelo", ancho: 5000, fondo: 4000, cuadros: 24, colores: ["#4a4c50", "#46484c"]}, color: "#4a4c50"},
        caja("vereda_c", 0, 0, -560, 5000, 18, 140, "#9a968c"), caja("vereda_l", 0, 0, 560, 5000, 18, 140, "#9a968c"),
        ...rayas,
        // el tablero, la baranda y el cartel de altura maxima (amarillo y negro) en la cara de adelante
        caja("tablero", 0, -P.galibo, (P.z0 + P.z1) / 2, P.x1 - P.x0, P.grueso, P.z1 - P.z0, HORMIGON),
        // las vigas de abajo (se ven al mirar hacia arriba) y la baranda con postes
        ...[-220, -75, 75, 220].map((x, i) => caja("viga" + i, x, -P.galibo + 26, (P.z0 + P.z1) / 2, 40, 26, P.z1 - P.z0 - 20, HORMIGON_S)),
        caja("baranda_c", 0, -P.galibo - P.grueso, P.z0 + 8, P.x1 - P.x0, 70, 12, HORMIGON_S), caja("baranda_l", 0, -P.galibo - P.grueso, P.z1 - 8, P.x1 - P.x0, 70, 12, HORMIGON_S),
        plano("cartel", 0, -P.galibo - 75, P.z0 - 4, [rect("cartel_f", -40, -24, 40, 24, "#f2c230", {borde: "#1a1a1a"}),
            ...[0, 1, 2, 3].map((k) => ({nombre: "cartel_r" + k, poligono: [[-34 + k * 18, 20], [-26 + k * 18, 20], [-18 + k * 18, -20], [-26 + k * 18, -20]], color: "#1a1a1a", borde: T0}))]),
        // columnas: dos adelante (finas, a los costados del punto donde se trabó) y dos atras
        ...[[P.x0 + 30, P.z0 + 40], [P.x1 - 30, P.z0 + 40], [P.x0 + 30, P.z1 - 40], [P.x1 - 30, P.z1 - 40]].map(([x, z], i) => caja("columna" + i, x, 0, z, 46, P.galibo, 46, HORMIGON_S)),
        // el terraplen del fondo, arboles y edificios
        caja("muro_fondo", 0, 0, 1100, 5000, 140, 20, "#8a8a80"),
        arbol("arbol_p1", -900, 1500, 1.5), arbol("arbol_p2", 700, 1700, 1.7), arbol("arbol_p3", 1500, 1400, 1.4),
        ...[-1500, -1100, 900, 1300].map((x, i) => casa("edif" + i, x, 2600, ["#c4b49c", "#a8b4bc", "#c8a890", "#b4b8a8"][i], {techo: "#7a4a3a", ventana: "#3a4a5a"}))];
}
// el camion: avanza hacia +x. x = frente de la caja (lo que se encajo). baja(T): 0..1 (llantas desinfladas)
export const CAMION = {largo: 840, ancho: 350, piso: 154, alto: 511, cabina: 230, z: -60};
export function camion(n, {x, baja = fijo(0), avanza = fijo(0)}) {
    const C = CAMION, zl = C.z - C.ancho / 2 - 3, X = (T) => x + avanza(T);
    const cuerpo = {nombre: n, en: [x, 0], z: C.z, claves: {x: pista(X), y: pista((T) => 11 * baja(T))}, partes: [
        // chasis, caja (blanca con franja azul) y cabina (roja) adelante
        sol(n + "_ch", -C.largo / 2 + C.cabina / 2, -78, C.largo + C.cabina - 40, 32, C.ancho - 60, "#26282c"),
        sol(n + "_ca", -C.largo / 2, -C.piso, C.largo, C.alto - C.piso, C.ancho, "#e8e6e0"),
        sol(n + "_cb", C.cabina / 2 + 6, -96, C.cabina, 240, C.ancho, "#c8352c"),
        sol(n + "_pa", C.cabina + 14, -70, 14, 40, C.ancho - 20, "#3a3c40"),
        // dibujos del lado que mira a la camara (z de adelante): franja, puerta de la caja, ventana y puerta de la cabina, faro
        {nombre: n + "_lado", en: [0, 0], z: -C.ancho / 2 - 3, rot_y: 0.01, partes: [
            rect(n + "_fr", -C.largo + 20, -300, -20, -270, "#2a5aa8"),
            rect(n + "_cr", -C.largo + 6, -C.alto + 10, -C.largo + 14, -C.piso - 10, "#b8b6b0"),
            {nombre: n + "_vi", poligono: [[40, -310], [C.cabina - 20, -310], [C.cabina - 2, -230], [40, -230]], color: "#5a7a96", borde: "#2a2c30"},
            rect(n + "_pu", 34, -320, 150, -110, "rgba(0,0,0,0)", {borde: "#7a1e18"}),
            rect(n + "_pm", 120, -200, 140, -194, "#2a2c30"),
            rect(n + "_fa", C.cabina, -150, C.cabina + 14, -126, "#f4ecc0")]}]};
    // ruedas (planos del lado de la camara): se aplastan abajo al desinflarse
    const rueda = (k, dx) => ({nombre: `${n}_r${k}`, en: [x + dx, -70], z: zl - 2, rot_y: 0.01, claves: {x: pista((T) => X(T) + dx)}, partes: [
        {nombre: `${n}_r${k}_ll`, en: [0, 70], pivote: [0, 0], claves: {escala_y: pista((T) => 1 - 0.14 * baja(T), 100), escala_x: pista((T) => 1 + 0.06 * baja(T), 100)}, partes: [
            {nombre: `${n}_r${k}_n`, en: [0, -70], circulo: {r: 70, lados: 28}, color: "#1c1c1e", borde: T0},
            {nombre: `${n}_r${k}_l`, en: [0, -70], circulo: {r: 40, lados: 20}, color: "#9a9ea4", borde: "#3a3c40"},
            {nombre: `${n}_r${k}_c`, en: [0, -70], circulo: {r: 12, lados: 12}, color: "#5a5e64", borde: T0}]}]});
    return [cuerpo, rueda(0, -C.largo + 110), rueda(1, -C.largo + 260), rueda(2, C.cabina - 70)];
}
// la grua (camion amarillo con pluma), estacionada detras del camion
export function grua(n, x, z) {
    return {nombre: n, en: [x, 0], z, partes: [
        sol(n + "_b", 0, -70, 620, 90, 300, "#e0a820"), sol(n + "_cb", 240, -160, 150, 190, 300, "#e0a820"),
        sol(n + "_to", -120, -160, 90, 70, 90, "#3a3c40"),
        {nombre: n + "_pl", en: [-120, -230], rotacion: -34, partes: [sol(n + "_plc", 230, 0, 470, 34, 34, "#e8b428")]},
        ...[-220, -60, 230].map((dx, k) => ({nombre: `${n}_r${k}`, en: [dx, -60], z: -153, rot_y: 0.01, partes: [circ(`${n}_r${k}_n`, 0, 0, 60, "#1c1c1e"), circ(`${n}_r${k}_l`, 0, 0, 30, "#8a8e94")]}))]};
}
// el martillo neumatico (para el obrero) y los pedazos de asfalto
export const martillo = (n) => [
    rect(n + "_m", -16, -4, 16, 4, "#2a2c30"), rect(n + "_c", -7, 4, 7, 50, "#d23a2e"), rect(n + "_cu", -5, 50, 5, 58, "#3a3c40"),
    {nombre: n + "_pu", poligono: [[-2.4, 58], [2.4, 58], [0.6, 96], [-0.6, 96]], color: "#8a8e94", borde: T0}];

// ================================================================ LUGAR 3: la calle del desfile
export function calleDesfile() {
    const fachada = (n, x, w, color, k) => ({nombre: n, en: [x, -320], z: 900, rot_y: 0.01, partes: [
        rect(n + "_m", -w / 2, -320, w / 2, 320, color),
        ...[-1, 0, 1].flatMap((c) => [0, 1, 2].map((f) => rect(`${n}_v${c}${f}`, c * w / 3.4 - 26, -260 + f * 170, c * w / 3.4 + 26, -170 + f * 170, "#3a4652", {borde: "#e8e2d4"}))),
        rect(n + "_bal", -w / 2 + 30, -112, w / 2 - 30, -104, "#3a3a3a"),
        rect(n + "_cor", -w / 2, -330, w / 2, -320, "#e8e2d4")]});
    // banderines: una guirnalda de triangulos de colores cruzando la calle por arriba
    const guirnalda = (n, z, y0) => ({nombre: n, en: [0, y0], z, rot_y: 0.01, partes: Array.from({length: 26}, (_, i) => {
        const x = -1300 + i * 100, y = 40 * Math.cos((x / 1300) * Math.PI / 2) ** 2;
        return {nombre: `${n}_${i}`, poligono: [[x - 26, y], [x + 26, y], [x, y + 46]], color: ["#c8352c", "#f2c230", "#2a5aa8", "#e8e6e0"][i % 4], borde: T0};
    })});
    const valla = (n, x) => ({nombre: n, en: [x, 0], z: 470, rot_y: 0.01, partes: [
        rect(n + "_a", -100, -110, 100, -104, "#9aa0a6"), rect(n + "_b", -100, -34, 100, -28, "#9aa0a6"),
        ...Array.from({length: 11}, (_, i) => rect(`${n}_v${i}`, -100 + i * 20 - 1.5, -110, -100 + i * 20 + 1.5, -28, "#9aa0a6")),
        rect(n + "_p1", -96, -28, -90, 0, "#7a8086"), rect(n + "_p2", 90, -28, 96, 0, "#7a8086")]});
    return [
        cielo("#c4d8e8"),
        {nombre: "asfalto", en: [0, 0], z: -1400, solido: {tipo: "suelo", ancho: 5000, fondo: 1850, cuadros: 20, colores: ["#5a5c60", "#56585c"]}, color: "#5a5c60"},
        {nombre: "vereda", en: [0, 0], z: 450, solido: {tipo: "suelo", ancho: 5000, fondo: 1000, cuadros: 40, colores: ["#b8b2a6", "#b0aa9e"]}, color: "#b8b2a6"},
        caja("cordon", 0, 0, 445, 5000, 14, 12, "#9a968c"),
        ...[-1200, -800, -400, 0, 400, 800, 1200].map((x, i) => fachada("fach" + i, x, 400, ["#d8c4a4", "#c4ccd0", "#e0b89a", "#cfc8b0", "#b8c4b0", "#e4d2b0", "#c8b0a8"][i], i)),
        guirnalda("guirnalda1", 700, -560), guirnalda("guirnalda2", 300, -600),
        ...[-900, -700, -500, -300, -100, 100, 300, 500, 700, 900].map((x, i) => valla("valla" + i, x))];
}
// el estandarte: asta de 2,8 m con travesaño y la tela colgando. giro(T): grados del asta (0 = escudo de frente);
// abre(T): 0 enrollado arriba, 1 abierto. La cara "frente" tiene el escudo; la de atras, el reverso (apagado; el motor lo espeja).
export const ESTANDARTE = {alto: 392, ancho: 112, tela: 154};
export const escudo = (n, apagado) => {
    const c = apagado ? {azul: "#5a6a8a", oro: "#d8c890", rojo: "#9a6a62", blanco: "#c8c4b8"} : {azul: "#1f3f8a", oro: "#e8b830", rojo: "#c0302a", blanco: "#f4f0e4"};
    // la cara de atras se dibuja como se ve desde atras: el escudo espejado (la estrella a la derecha)
    const X = apagado ? -1 : 1;
    return [
        pieza(n + "_es", curva([[-34, -44], [34, -44], [34, 6], [22, 30], [0, 44], [-22, 30], [-34, 6]], 4), c.oro),
        pieza(n + "_ei", curva([[-28, -38], [28, -38], [28, 4], [18, 25], [0, 37], [-18, 25], [-28, 4]], 4), c.azul),
        // la estrella arriba a la izquierda (asi se nota si esta espejado) y el libro abierto
        // sin en propio: con en, el motor ordena la parte por su ancla y quedaba detras del fondo del escudo (en la cara de atras)
        {nombre: n + "_st", poligono: Array.from({length: 10}, (_, i) => { const r = i % 2 ? 4 : 10, a = -Math.PI / 2 + i * Math.PI / 5; return [r1(-12 * X + r * Math.cos(a)), r1(-22 + r * Math.sin(a))]; }), color: c.oro, borde: T0},
        pieza(n + "_li", [[-18, 2], [0, 6], [18, 2], [18, 22], [0, 26], [-18, 22]], c.blanco),
        tinta(n + "_lm", [[0, 6], [0, 26]], 1.4, c.azul),
        {nombre: n + "_ba", rect: [15 * X - 7, -30, 15 * X + 7, -14], color: c.rojo, borde: T0}];
};
export function estandarte(n, {x, y = 0, z, giro = fijo(0), abre = fijo(1)}) {
    const E = ESTANDARTE, top = -E.alto + 6;
    const tela = (cara) => {
        const apagado = cara === "atras", fondo = apagado ? "#7a3a3a" : "#a8282a";
        return {nombre: `${n}_t${cara[0]}`, cara, en: [0, top], z: cara === "atras" ? 0.6 : -0.6, pivote: [0, 0], claves: {escala_y: pista((T) => Math.max(0.04, abre(T)), 100)}, partes: [
            // la tela va con la misma ancla que el escudo (centro, y 62): si no, vista en angulo el motor la ordenaba delante del escudo
            {nombre: `${n}_t${cara[0]}_g`, en: [0, 62], z: 0, partes: [
                rect(`${n}_t${cara[0]}_f`, -E.ancho / 2, -62, E.ancho / 2, E.tela - 14 - 62, fondo),
                {nombre: `${n}_t${cara[0]}_p`, poligono: [[-E.ancho / 2, E.tela - 14 - 62], [E.ancho / 2, E.tela - 14 - 62], [0, E.tela - 62]], color: fondo, borde: T0},
                ...Array.from({length: 14}, (_, i) => rect(`${n}_t${cara[0]}_fl${i}`, -E.ancho / 2 + i * 8 + 1, E.tela - 16 - 62, -E.ancho / 2 + i * 8 + 5, E.tela - 8 - Math.abs(6.5 - i) * 1.8 + 6 - 62, apagado ? "#a89868" : "#e8b830"))]},
            // el escudo esta de un solo lado; atras la tela es lisa, con la costura del dobladillo de los aros
            ...(apagado ? [rect(`${n}_ta_c`, -E.ancho / 2 + 2, 11, E.ancho / 2 - 2, 12.4, "#5a2424")]
                : [{nombre: `${n}_tf_e`, en: [0, 62], z: -1.5, claves: {opacidad: pista((T) => (abre(T) > 0.45 ? 1 : 0), 100)}, partes: escudo(`${n}_tf_e`, false)}])]};
    };
    // el rollo de tela: baja mientras se desenrolla y se achica
    const rollo = {nombre: n + "_ro", en: [0, top], z: -2.5, claves: {y: pista((T) => top + (E.tela - 10) * abre(T)), opacidad: pista((T) => abre(T) > 0.97 ? 0 : 1, 100), escala_y: pista((T) => 1 - 0.5 * abre(T), 100)}, partes: [
        {nombre: n + "_rof", rect: [-E.ancho / 2 - 2, -9, E.ancho / 2 + 2, 9], color: "#a8282a", borde: "#5a1414",
            degradado: {tipo: "lineal", de: [0, -9], a: [0, 9], colores: [[0, "#6a1414"], [0.45, "#c84a40"], [1, "#5a1010"]]}}]};
    // el asta va en el eje; la tela (con su travesaño) cuelga delante de ella, a 6 cm. Con media vuelta queda detras
    // y el palo cruza por delante de la tela: asi se ve el error del desfile.
    const D = 8;
    return {nombre: n, en: [x, y], z, rot_y: 0.01, claves: {rot_y: pista((T) => giro(T) + 0.01)}, partes: [
        {nombre: n + "_asg", en: [0, 0], z: 0, partes: [rect(n + "_as", -3, -E.alto, 3, 0, "#6a4a2a", {borde: "#3a2614"}), circ(n + "_pu", 0, -E.alto - 6, 7, "#e8b830")]},
        {nombre: n + "_tg", en: [0, 0], z: -D, partes: [
            rect(n + "_tr", -E.ancho / 2 - 8, top - 3, E.ancho / 2 + 8, top + 3, "#5a3a1e"),
            circ(n + "_tri", -E.ancho / 2 - 9, top, 4, "#e8b830"), circ(n + "_trd", E.ancho / 2 + 9, top, 4, "#e8b830"),
            tela("frente"), tela("atras"), rollo,
            // los aros de la cortina, abrazando la varilla (por delante y por detras de la tela)
            ...[-1, 1].map((lado) => ({nombre: `${n}_ar${lado > 0 ? "d" : "t"}`, en: [0, 0], z: lado * 1.2, partes: Array.from({length: 6}, (_, i) =>
                ({nombre: `${n}_ar${lado > 0 ? "d" : "t"}${i}`, en: [r1(-E.ancho / 2 + 9 + i * (E.ancho - 18) / 5), top], rect: [-2.6, -7, 2.6, 7], color: "#d8b040", borde: "#6a5010"}))}))]}]};
}
// lo que lleva una mano de deCostado: gira para quedar a `angulo(T)` grados en el mundo (contrarresta el brazo) y el puño va encima (regla 46)
export const enPuno = (n, piezas, {hombro = [2, -192], L1 = 46, L2 = 42, dobla = -1, objetivo, angulo, piel}) => [
    {nombre: n, en: [0, 45], claves: {rotacion: pista((T) => angulo(T) - anguloMano(hombro, L1, L2, dobla, objetivo)(T))}, partes: piezas},
    circ(n + "_puno", 0, 44, 6, piel)];
export const botella = (n) => [
    pieza(n + "_c", curva([[-5, 4], [5, 4], [5.5, -14], [3, -19], [2, -26], [-2, -26], [-3, -19], [-5.5, -14]], 3), "#e8c44a"),
    rect(n + "_t", -2.4, -29, 2.4, -25.5, "#c0392b"), rect(n + "_e", -4, -12, 4, -4, "#f4f0e0")];
// destornillador grande (en la mano: dibujado hacia abajo desde la mano). Medido: ~28 cm, 1,5 veces uno comun (regla 47)
export const destornillador = (n, color = "#d23a2e") => [
    {nombre: n, en: [0, 0], escala: 0.36, partes: [
        pieza(n + "_m", curva([[-6, -14], [6, -14], [7, 18], [4, 24], [-4, 24], [-7, 18]], 3), color),
        rect(n + "_r", -6.5, 0, 6.5, 4, "#f2c230"),
        rect(n + "_v", -1.8, 24, 1.8, 74, "#b8bcc2"),
        {nombre: n + "_p", poligono: [[-3.4, 74], [3.4, 74], [1, 84], [-1, 84]], color: "#8a8e94", borde: T0}]}];

// ================================================================ PERSONAJES
// ---------------------------------------------------------------- el niño de frente (8 años, 1,25 m); con cabezaAparte, la cabeza es otro objeto (la reja)
export const NINO = {piel: "#e2a982", piel_s: "#c68a62", pelo: "#3a2616", remera: "#f0a63a", raya: "#d24a32", short: "#3b5b8c", zapa: "#d23a2e", media: "#f4f2ea"};
// boca(T): "panico" | "seria" | "sonrisa"; mira(T): [dx, dy] de las pupilas; cejas(T): grados (+ = puntas de adentro arriba)
export function caraNino(n, p, {mira = fijo([0, 0]), boca = fijo("seria"), cejas = fijo(0), sudor = fijo(0)}) {
    const ojo = (s) => [elipse(`${n}_ob${s}`, s * 5, -15, 3.6, 3.9, "#fbf8f0"),
        {nombre: `${n}_ojo${s}`, en: [s * 5, -15], partes: [{nombre: `${n}_pm${s}`, claves: {x: pista((T) => mira(T)[0]), y: pista((T) => mira(T)[1])}, partes: [
            circ(`${n}_pu${s}`, 0, 0, 2, "#2a1c14"), circ(`${n}_bri${s}`, 0.8, -0.9, 0.65, "#ffffff")]}]}];
    const es = (v) => (T) => (boca(T) === v ? 1 : 0);
    return [
        elipse(n + "_oi", -12, -14, 2.6, 3.6, p.piel_s), elipse(n + "_od", 12, -14, 2.6, 3.6, p.piel_s),
        pieza(n + "_cara", curva([[0, 0], [7, -1.6], [11, -7], [12, -15], [11, -23], [6, -29], [0, -30], [-6, -29], [-11, -23], [-12, -15], [-11, -7], [-7, -1.6]], 4), p.piel),
        elipse(n + "_mej", -7.5, -8.5, 2.6, 1.6, "#e8907e", {opacidad: 0.35}), elipse(n + "_mej2", 7.5, -8.5, 2.6, 1.6, "#e8907e", {opacidad: 0.35}),
        ...ojo(-1), ...ojo(1),
        {nombre: n + "_cei", en: [-5, -21], claves: {rotacion: pista((T) => -cejas(T))}, partes: [tinta(n + "_cei_t", [[-3.4, 0.2], [0, -0.6], [3.4, -0.2]], 1.1, p.pelo)]},
        {nombre: n + "_ced", en: [5, -21], claves: {rotacion: pista((T) => cejas(T))}, partes: [tinta(n + "_ced_t", [[-3.4, -0.2], [0, -0.6], [3.4, 0.2]], 1.1, p.pelo)]},
        pieza(n + "_na", curva([[0, -12.5], [1.6, -9.6], [0.4, -8.8], [-1.4, -9.4]], 3), p.piel_s),
        {nombre: n + "_bp", en: [0, -5.2], claves: {opacidad: pista(es("panico"), 100)}, partes: [
            elipse(n + "_bo", 0, 0, 3, 3.4, "#4a1416"), elipse(n + "_di", 0, -2.4, 2.2, 0.8, "#f4f0e8"), elipse(n + "_le", 0, 2.1, 1.9, 1, "#c85a56")]},
        {nombre: n + "_bs", claves: {opacidad: pista(es("seria"), 100)}, partes: [tinta(n + "_bs_t", [[-2.6, -5], [0, -5.4], [2.6, -5]], 1.2, "#8a3e34")]},
        {nombre: n + "_bz", claves: {opacidad: pista(es("sonrisa"), 100)}, partes: [
            pieza(n + "_bz_b", curva([[-4.6, -6.6], [4.6, -6.6], [2.8, -3.4], [0, -2.6], [-2.8, -3.4]], 3), "#5a1a1c"),
            pieza(n + "_bz_d", [[-4, -6.6], [4, -6.6], [3.4, -5.6], [-3.4, -5.6]], "#f4f0e8")]},
        pieza(n + "_pe", curva([[-12.6, -16], [-13, -24], [-8, -31], [0, -33.5], [8, -31.5], [13, -25], [12.8, -16], [10.5, -22], [6, -25], [2, -23.5], [-2, -25.5], [-6, -24], [-10, -21]], 4), p.pelo),
        pieza(n + "_pe2", [[-3, -32], [-1, -36], [1, -32.5]], p.pelo),
        {nombre: n + "_su", en: [12.5, -24], claves: {opacidad: pista((T) => 0.9 * sudor(T), 100), y: pista((T) => sudor(T) ? ((T % 1400) / 1400) * 9 : 0)}, partes: [
            pieza(n + "_su_g", curva([[0, -2.5], [1.4, 0.4], [0, 1.6], [-1.4, 0.4]], 3), "#cfe8ff")]}];
}
// manos(T): [[xi, yi], [xd, yd]] respecto de los pies; piernas(T): [gi, gd] grados desde la cadera;
// baja(T): cuanto se agacha (u, el cuerpo baja y las rodillas se doblan hacia afuera)
// inclinado hacia la reja: el tronco se ve mas corto y un poco mas ancho (se acerca), la cabeza baja sobre los hombros
export const INCLINA = {alto: 0.8, ancho: 1.05, cabeza: -133};
export function ninoFrente(n, {x, z, p = NINO, manos = fijo([[-24, -100], [24, -100]]), piernas = fijo([0, 0]), mov = {}, cabezaAparte = false, zCabeza = FZ - 18, cara = {}, movCabeza = null}) {
    const pierna = (s) => ({nombre: `${n}_pg${s}`, en: [s * 5.5, -72], pivote: [0, 0], claves: {rotacion: pista((T) => piernas(T)[s < 0 ? 0 : 1])}, partes: [
        pieza(`${n}_pi${s}`, curva([[-3.4, 0], [3.4, 0], [3, 32], [2.6, 58], [-2, 58], [-2.6, 32]], 3), p.piel),
        rect(`${n}_me${s}`, -3, 57, 3, 66, p.media),
        pieza(`${n}_za${s}`, curva([[s * -4, 72], [s * 6.5, 72], [s * 6.5, 68], [s * 3.5, 64], [s * -3, 64]], 3), p.zapa)]});
    // el tronco; con cabezaAparte se inclina hacia adelante (hacia la camara): visto de frente se acorta desde la cintura,
    // los hombros suben hasta la barbilla y el cuello queda tapado por la cabeza (regla 45)
    const partesTronco = [
        pieza(n + "_re", curva([[-16, -94], [16, -94], [17, -124], [21, -133], [12, -140], [5, -141], [-5, -141], [-12, -140], [-21, -133], [-17, -124]], 3), p.remera),
        rect(n + "_ra", -16.6, -116, 16.6, -110, p.raya),
        ...(cabezaAparte ? [] : [rect(n + "_cu", -4, -148, 4, -139, p.piel_s)]),
        ...[-1, 1].map((s) => brazo(n + "_br" + (s < 0 ? "i" : "d"), [s * 17, -135], 22, 21, 9, {manga: p.remera, ante: p.piel}, (T) => manos(T)[s < 0 ? 0 : 1], {dobla: s, mano: 4, piel: p.piel}))];
    const tronco = cabezaAparte ? {nombre: n + "_tronco", en: [0, 0], pivote: [0, -94], escala: [INCLINA.ancho, INCLINA.alto], partes: partesTronco}
        : {nombre: n + "_tronco", en: [0, 0], partes: partesTronco};
    const cuerpo = {nombre: n, en: [x, 0], z, ...(Object.keys(mov).length ? {claves: Object.fromEntries(Object.entries(mov).map(([k, f]) => [k, pista(f)]))} : {}), partes: [
        pierna(-1), pierna(1),
        pieza(n + "_sh", curva([[-15, -68], [-1.5, -69], [0, -76], [1.5, -69], [15, -68], [16, -97, 1], [-16, -97, 1]], 3), p.short),
        tronco,
        ...(cabezaAparte ? [] : [{nombre: n + "_cab", en: [0, -146], partes: caraNino(n + "_c", p, cara)}])]};
    if (!cabezaAparte) return [cuerpo];
    // movCabeza: claves propias de la cabeza (x, y, z, opacidad, absolutas); si no, sigue la x del cuerpo
    const mc = movCabeza || (mov.x ? {x: mov.x} : {});
    return [cuerpo, {nombre: n + "_cabeza", en: [x, INCLINA.cabeza], z: zCabeza, ...(Object.keys(mc).length ? {claves: Object.fromEntries(Object.entries(mc).map(([k, f]) => [k, pista(f)]))} : {}), partes: caraNino(n + "_c", p, cara)}];
}
// ---------------------------------------------------------------- un chico o una chica de perfil (mirando a +x; s = -1 lo espeja)
// alto en m (dibujo de 1,25 m); pelo: "corto" | "cola"; manos(T): [[x, y] de atras, [x, y] de adelante], sin espejar
export const NINA = {piel: "#c98e66", piel_s: "#a87048", pelo: "#1e1410", remera: "#4a9a8a", raya: "#f4f0e4", short: "#7a4a8a", zapa: "#f4f0e4", media: "#f4f2ea"};
export function chicoPerfil(n, {x, z, s = 1, alto = 1.25, p = NINA, pelo = "cola", manos = fijo([[-4, -96], [6, -96]]), andar = fijo(0), mochila = false, boca = fijo("seria"), mov = {}, cabezaAparte = false, zCabeza = FZ - 18, movCabeza = {}}) {
    const C = (q) => espejo(q, s), E = alto / 1.25;
    const pierna = (k, col) => ({nombre: `${n}_pg${k}`, en: [0, -72], pivote: [0, 0], claves: {rotacion: pista((T) => s * k * 24 * andar(T) * Math.sin(T / 1000 * Math.PI * 2 * 3))}, partes: [
        pieza(`${n}_pi${k}`, curva(C([[-4.5, 0], [4.5, 0], [4, 56], [-3.5, 56]]), 3), col),
        pieza(`${n}_za${k}`, curva(C([[-5, 56], [5, 56], [8, 60], [13, 62], [13, 66], [-5, 66]]), 3), p.zapa)]});
    const es = (v) => (T) => (boca(T) === v ? 1 : 0);
    const hombro = [0, -133];
    const br = (k) => brazo(`${n}_br${k}`, hombro, 22, 21, 8.5, {manga: p.remera, ante: p.piel}, (T) => manos(T)[k], {dobla: -1, mano: 4, piel: p.piel, s});
    const claves = (m) => (Object.keys(m).length ? {claves: Object.fromEntries(Object.entries(m).map(([k, f]) => [k, pista(f)]))} : {});
    const cabeza = [
        ...(pelo === "cola" ? [pieza(n + "_cola", curva(C([[-10, -168], [-20, -162], [-24, -146], [-18, -140], [-14, -154], [-9, -160]]), 3), p.pelo)] : []),
        pieza(n + "_ca", curva(C([[-12, -152], [-13, -166], [-6, -175], [6, -176], [12, -168], [13, -161], [15.5, -157.5], [12.6, -155], [12.4, -151], [8, -147.5], [0, -146], [-8, -147.5]]), 3), p.piel),
        elipse(n + "_or", s * -1, -160, 2.4, 3.4, p.piel_s),
        pieza(n + "_pe", curva(C([[-13, -152], [-14, -168], [-6, -179], [7, -179], [14, -170], [8, -171], [2, -169], [-3, -170], [-4, -161], [-9, -156]]), 3), p.pelo),
        elipse(n + "_ob", s * 8, -162, 1.9, 2.3, "#fbf8f0"), circ(n + "_pu", s * 8.8, -162, 1.3, "#2a1c14"),
        tinta(n + "_ce", C([[5, -167], [8.5, -168.5], [12, -167]]), 1.1, p.pelo),
        {nombre: n + "_bs", claves: {opacidad: pista(es("seria"), 100)}, partes: [tinta(n + "_bs_t", C([[9.5, -152], [12.5, -152.4]]), 1.1, "#8a3e34")]},
        {nombre: n + "_bz", claves: {opacidad: pista(es("sonrisa"), 100)}, partes: [pieza(n + "_bz_t", curva(C([[8.5, -153], [13, -153.6], [11.5, -150.6]]), 2), "#5a1a1c")]}];
    // con cabezaAparte, la cabeza es otro objeto (a su propia z: queda del lado de afuera de la reja mientras el cuerpo pasa)
    if (cabezaAparte) return [
        {nombre: n, en: [x, 0], z, escala: r1(E * 1000) / 1000, ...claves(mov), partes: [
            br(0), pierna(1, p.piel), pierna(-1, p.piel),
            ...(mochila ? [pieza(n + "_mo", curva(C([[-10, -136], [-22, -132], [-24, -104], [-10, -100]]), 3), "#d8a030")] : []),
            pieza(n + "_sh", curva(C([[-9, -66], [9, -66], [10, -98], [-10, -98]]), 3), p.short),
            pieza(n + "_re", curva(C([[-10, -95], [10, -95], [11, -122], [8, -139], [0, -142], [-8, -139], [-11, -120]]), 3), p.remera),
            rect(n + "_cu", s > 0 ? -3 : -4, -149, s > 0 ? 4 : 3, -139, p.piel_s),
            br(1)]},
        {nombre: n + "_cabeza", en: [x, -146], z: zCabeza, escala: r1(E * 1000) / 1000, ...claves(movCabeza), partes: [{nombre: n + "_cg", en: [0, 146], partes: cabeza}]}];
    return {nombre: n, en: [x, 0], z, escala: r1(E * 1000) / 1000, ...claves(mov), partes: [
        br(0), pierna(1, p.piel), pierna(-1, p.piel),
        ...(pelo === "cola" ? [pieza(n + "_cola", curva(C([[-10, -168], [-20, -162], [-24, -146], [-18, -140], [-14, -154], [-9, -160]]), 3), p.pelo)] : []),
        ...(mochila ? [pieza(n + "_mo", curva(C([[-10, -136], [-22, -132], [-24, -104], [-10, -100]]), 3), "#d8a030")] : []),
        pieza(n + "_sh", curva(C([[-9, -66], [9, -66], [10, -98], [-10, -98]]), 3), p.short),
        pieza(n + "_re", curva(C([[-10, -95], [10, -95], [11, -122], [8, -139], [0, -142], [-8, -139], [-11, -120]]), 3), p.remera),
        rect(n + "_cu", s > 0 ? -3 : -4, -149, s > 0 ? 4 : 3, -139, p.piel_s),
        pieza(n + "_ca", curva(C([[-12, -152], [-13, -166], [-6, -175], [6, -176], [12, -168], [13, -161], [15.5, -157.5], [12.6, -155], [12.4, -151], [8, -147.5], [0, -146], [-8, -147.5]]), 3), p.piel),
        elipse(n + "_or", s * -1, -160, 2.4, 3.4, p.piel_s),
        pieza(n + "_pe", curva(C([[-13, -152], [-14, -168], [-6, -179], [7, -179], [14, -170], [8, -171], [2, -169], [-3, -170], [-4, -161], [-9, -156]]), 3), p.pelo),
        elipse(n + "_ob", s * 8, -162, 1.9, 2.3, "#fbf8f0"), circ(n + "_pu", s * 8.8, -162, 1.3, "#2a1c14"),
        tinta(n + "_ce", C([[5, -167], [8.5, -168.5], [12, -167]]), 1.1, p.pelo),
        {nombre: n + "_bs", claves: {opacidad: pista(es("seria"), 100)}, partes: [tinta(n + "_bs_t", C([[9.5, -152], [12.5, -152.4]]), 1.1, "#8a3e34")]},
        {nombre: n + "_bz", claves: {opacidad: pista(es("sonrisa"), 100)}, partes: [pieza(n + "_bz_t", curva(C([[8.5, -153], [13, -153.6], [11.5, -150.6]]), 2), "#5a1a1c")]},
        br(1)]};
}
// ---------------------------------------------------------------- adulto de perfil (dibujo de 1,70 m = 238; mirando a +x)
// c: colores; mano1/mano2(T): la mano de adelante / la de atras, sin escala ni espejo; andar(T): 0..1; extraMano: lo que lleva la mano de adelante
export function deCostado(n, {x, z, s = 1, alto = 1.7, c, cabeza = [], cuerpo = [], mano1 = fijo([10, -110]), mano2 = fijo([-6, -110]), andar = fijo(0), extraMano = [], extraMano2 = [], mov = {}, boca = "seria", dobla1 = -1, dobla2 = -1}) {
    const E = alto / 1.7, C = (p) => espejo(p, s);
    const pierna = (k, col) => ({nombre: `${n}_pn${k > 0 ? "d" : "t"}`, en: [0, -110], pivote: [0, 0], claves: {rotacion: pista((T) => s * k * 26 * andar(T) * Math.sin(T / 1000 * Math.PI * 2 * 3.2))}, partes: [
        pieza(`${n}_pn${k}_p`, curva(C([[-8, -2], [8, -2], [7, 60], [6, 100], [-6, 100], [-7, 60]]), 3), col),
        pieza(`${n}_pn${k}_z`, curva(C([[-8, 100], [7, 100], [10, 104], [19, 106], [19, 110], [-8, 110]]), 3), c.zapato)]});
    const torso = [
        pieza(n + "_to", curva(C(c.falda ? [[-13, -104], [13, -104], [16, -150], [15, -190], [6, -200], [-9, -199], [-15, -160]] : [[-13, -104], [13, -104], [16, -150], [15, -190], [6, -200], [-9, -199], [-15, -160]]), 3), c.ropa),
        ...(c.falda ? [pieza(n + "_fa", curva(C([[-15, -110], [15, -110], [22, -52], [-20, -52]]), 3), c.falda)] : []),
        rect(n + "_cu", s > 0 ? -3 : -6, -210, s > 0 ? 6 : 3, -198, c.piel_s),
        pieza(n + "_ca", curva(C([[-12, -214], [-13, -230], [-6, -240], [6, -240], [13, -232], [14, -225], [18, -220], [14, -216], [14, -211], [9, -207], [1, -205], [-7, -207]]), 3), c.piel),
        elipse(n + "_or", s * -1, -224, 2.6, 4, c.piel_s),
        pieza(n + "_pe", curva(C(c.peinado || [[-14, -214], [-15, -232], [-6, -243], [7, -243], [14, -234], [10, -233], [4, -236], [-2, -234], [-4, -224], [-9, -220]]), 3), c.pelo),
        circ(n + "_oj", s * 9, -226, 1.6, "#1e1612"),
        tinta(n + "_ce", C([[5, -231], [9, -232.5], [13, -231]]), 1.5, c.pelo),
        boca === "abierta" ? pieza(n + "_bo", curva(C([[10, -213], [14, -214], [13, -209]]), 2), "#5a1e1e") : tinta(n + "_bo", C([[10, -212], [13.5, -213]]), 1.4, "#7a3a30"),
        ...cuerpo, ...cabeza];
    const hombro = [2, -192], brazoDe = (k, obj, extra) => brazo(`${n}_br${k}`, hombro, 46, 42, 11, {manga: k === 1 ? c.ropa_s : c.ropa, ante: k === 1 ? c.ropa_s : c.ropa}, obj, {dobla: k === 2 ? dobla1 : dobla2, mano: 5.5, piel: c.piel, extra, s});
    return {nombre: n, en: [r1(x), 0], z: r1(z), escala: r1(E * 1000) / 1000, ...(Object.keys(mov).length ? {claves: Object.fromEntries(Object.entries(mov).map(([k, f]) => [k, pista(f)]))} : {}), partes: [
        brazoDe(1, mano2, extraMano2), pierna(1, c.pantalon_s), pierna(-1, c.pantalon), ...torso, brazoDe(2, mano1, extraMano)]};
}
// el que tira sentado en el piso (rodillas arriba, pies hacia lo que tira, torso echado atras); inclina(T) grados (- = atras)
export function sentadoTira(n, {x, z, s = 1, c, inclina, mano1, mano2, mov = {}}) {
    const C = (p) => espejo(p, s), HIP = [0, -16];
    const pierna = (k, col, dx) => [
        pieza(`${n}_pm${k}`, curva(C([[-10 + dx, -26], [6 + dx, -30], [30 + dx, -58], [38 + dx, -52], [36 + dx, -40], [40 + dx, -6], [30 + dx, -6], [28 + dx, -40], [8 + dx, -10], [-8 + dx, -4]]), 3), col),
        pieza(`${n}_zm${k}`, curva(C([[28 + dx, 0], [50 + dx, 0], [50 + dx, -5], [40 + dx, -10], [29 + dx, -10]]), 3), c.zapato)];
    const aTorso = (f) => (T) => { const r = -inclina(T) * rad, m = f(T), dx = m[0] - HIP[0], dy = m[1] - HIP[1];
        return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
    const hombro = [2, -84];
    const sup = [
        pieza(n + "_to", curva(C([[-13, 4], [13, 4], [16, -42], [15, -82], [6, -92], [-9, -91], [-15, -52]]), 3), c.ropa),
        rect(n + "_cu", s > 0 ? -3 : -6, -102, s > 0 ? 6 : 3, -90, c.piel_s),
        pieza(n + "_ca", curva(C([[-12, -106], [-13, -122], [-6, -132], [6, -132], [13, -124], [14, -117], [18, -112], [14, -108], [14, -103], [9, -99], [1, -97], [-7, -99]]), 3), c.piel),
        pieza(n + "_pe", curva(C([[-14, -106], [-15, -124], [-6, -135], [7, -135], [14, -126], [8, -126], [0, -128], [-4, -116], [-9, -112]]), 3), c.pelo),
        circ(n + "_oj", s * 9, -118, 1.6, "#1e1612"),
        tinta(n + "_ce", C([[5, -124], [9, -125.5], [13, -123]]), 1.6, c.pelo),
        pieza(n + "_bo", curva(C([[10, -105], [14, -106], [13, -102]]), 2), "#5a1e1e")];
    const br = (k, f) => brazo(`${n}_br${k}`, hombro, 52, 48, 11, {manga: k === 1 ? c.ropa_s : c.ropa}, aTorso(f), {dobla: 1, mano: 5.5, piel: c.piel, s});
    return {nombre: n, en: [r1(x), 0], z: r1(z), ...(Object.keys(mov).length ? {claves: Object.fromEntries(Object.entries(mov).map(([k, f]) => [k, pista(f)]))} : {}), partes: [
        ...pierna(1, c.pantalon_s, -4), elipse(n + "_cola", 0, 0, 16, 6, c.pantalon_s), ...pierna(2, c.pantalon, 0),
        {nombre: n + "_sup", en: HIP, pivote: [0, 0], claves: {rotacion: pista((T) => s * inclina(T))}, partes: [br(1, mano2), ...sup, br(2, mano1)]}]};
}
// ---------------------------------------------------------------- adulto de frente (publico del desfile): quieto, brazos al costado o aplaudiendo
// boca: "seria" | "sonrisa" | "abierta", o una funcion del tiempo que devuelve una de ellas; mov: claves del objeto (x, y, opacidad...)
export function deFrente(n, {x, z, alto = 1.7, c, aplaude = fijo(0), manos = null, boca = "seria", mov = {}}) {
    const bf = typeof boca === "function" ? boca : fijo(boca), esB = (v) => (T) => (bf(T) === v ? 1 : 0);
    const E = alto / 1.7, ojo = (s) => circ(`${n}_o${s}`, s * 5, -222, 1.5, "#1b1520");
    const mano = (s) => (T) => { const a = aplaude(T), w = Math.sin(T / 120 + x) * 0.5 + 0.5; if (manos) return manos(T)[s < 0 ? 0 : 1]; return a ? [s * (3 + 6 * w), -150] : [s * 25, -110]; };
    return {nombre: n, en: [r1(x), 0], z: r1(z), escala: r1(E * 1000) / 1000, ...(Object.keys(mov).length ? {claves: Object.fromEntries(Object.entries(mov).map(([k, f]) => [k, pista(f)]))} : {}), partes: [
        pieza(n + "_pi", curva([[-16, 0], [-17, -112], [-1, -112], [-4, 0]], 3), c.pantalon_s), pieza(n + "_pd", curva([[16, 0], [17, -112], [1, -112], [4, 0]], 3), c.pantalon),
        rect(n + "_zi", -18, -8, -3, 0, c.zapato), rect(n + "_zd", 3, -8, 18, 0, c.zapato),
        pieza(n + "_t", curva([[-18, -110], [-19, -160], [-23, -200], [-12, -208], [12, -208], [23, -200], [19, -160], [18, -110]], 3), c.ropa),
        rect(n + "_cu", -5, -216, 5, -206, c.piel_s),
        pieza(n + "_ca", curva([[-12, -222], [-13, -236], [-10, -246], [0, -249], [10, -246], [13, -236], [12, -222], [6, -213], [-6, -213]], 3), c.piel),
        pieza(n + "_pe", curva(c.peinado || [[-13, -230], [-13, -248], [0, -255], [13, -248], [13, -230], [8, -244], [-6, -245]], 3), c.pelo),
        ojo(-1), ojo(1), tinta(n + "_cei", [[-8, -228], [-5, -229], [-2, -228]], 1.2, c.pelo), tinta(n + "_ced", [[2, -228], [5, -229], [8, -228]], 1.2, c.pelo),
        ...(typeof boca === "function" ? [
            {nombre: n + "_bz", claves: {opacidad: pista(esB("sonrisa"), 100)}, partes: [pieza(n + "_bz_t", curva([[-4, -218], [4, -218], [0, -214.5]], 2), "#5a1a1c")]},
            {nombre: n + "_bs", claves: {opacidad: pista(esB("seria"), 100)}, partes: [tinta(n + "_bs_t", [[-3, -217], [0, -216], [3, -217]], 1.2, "#7a3a30")]},
            {nombre: n + "_ba", claves: {opacidad: pista(esB("abierta"), 100)}, partes: [elipse(n + "_ba_t", 0, -216, 2.6, 3, "#4a1416")]}]
        : [boca === "sonrisa" ? pieza(n + "_bo", curva([[-4, -218], [4, -218], [0, -214.5]], 2), "#5a1a1c") : boca === "abierta" ? elipse(n + "_bo", 0, -216, 2.6, 3, "#4a1416") : tinta(n + "_bo", [[-3, -217], [0, -216], [3, -217]], 1.2, "#7a3a30")]),
        ...[-1, 1].map((s) => brazo(`${n}_b${s < 0 ? "i" : "d"}`, [s * 20, -200], 46, 42, 11, {manga: c.ropa_s || c.ropa}, mano(s), {dobla: -s, mano: 5.5, piel: c.piel}))]};
}

// ================================================================ ROPA (paletas de cada personaje)
export const ROPA = {
    mujer: {ropa: "#5a7fb8", ropa_s: "#46699e", pantalon: "#5a4a68", pantalon_s: "#4a3c58", zapato: "#2a2228", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#6a3a22",
        peinado: [[-14, -212], [-16, -234], [-6, -244], [8, -244], [15, -234], [10, -232], [3, -236], [-3, -233], [-5, -222], [-8, -206], [-16, -196], [-20, -204]]},
    hombre: {ropa: "#4f7a4a", ropa_s: "#3e6439", pantalon: "#34495e", pantalon_s: "#2a3a4c", zapato: "#2a1e16", piel: "#c68e62", piel_s: "#a67248", pelo: "#2e2016"},
    bombero: {ropa: "#c9a256", ropa_s: "#aa8642", pantalon: "#3a3630", pantalon_s: "#2e2a26", zapato: "#141210", piel: "#cf9670", piel_s: "#b07a56", pelo: "#2a1e16"},
    ingeniero: {ropa: "#5a6a7a", ropa_s: "#4a5a6a", pantalon: "#3a3a40", pantalon_s: "#2e2e34", zapato: "#2a1e16", piel: "#b88058", piel_s: "#986440", pelo: "#3a3a3a"},
    obrero: {ropa: "#3a5a8a", ropa_s: "#2e4a74", pantalon: "#4a4a50", pantalon_s: "#3c3c42", zapato: "#3a2a1a", piel: "#a8704a", piel_s: "#885836", pelo: "#1e1610"},
    estudiante: {ropa: "#f0eee8", ropa_s: "#d8d6d0", pantalon: "#23305a", pantalon_s: "#1c274a", zapato: "#141414", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#2a1a10"}};
// cascos y chalecos (en el marco de la cabeza de deCostado)
export const casco = (n, color) => [pieza(n, curva([[-16, -222], [-15, -238], [-6, -247], [8, -247], [16, -238], [17, -226], [30, -224], [30, -220], [-20, -220]], 3), color)];
export const cascoObra = (n, color) => [pieza(n, curva([[-17, -224], [-15, -238], [-6, -246], [8, -246], [15, -238], [16, -226], [22, -224], [22, -221], [-19, -221]], 3), color)];
export const bandas = (n, color = "#e8e070") => [rect(n + "1", -15.5, -150, 16, -146, color), rect(n + "2", -15.5, -116, 16, -112, color)];
export const chaleco = (n) => [pieza(n, curva([[-14, -108], [14, -108], [15.5, -150], [14, -186], [-14, -186], [-15, -150]], 3), "#f07a1a"), rect(n + "_b", -15, -150, 15.5, -144, "#e8e8d0")];
