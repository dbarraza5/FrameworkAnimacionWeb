// "La fuga de Alcatraz" (1962), fase 3: lugares y personajes en 3D de cartones (estilo E5: color, sin filtro).
// Plan: documento/planeacion_alcatraz.md. Reglas 35 y 36: TODO a la misma escala y funcionando como en la realidad.
//
// ESCALA: 140 unidades = 1 m. y negativa = arriba; el piso es y = 0.
//   celda 1,5 × 2,7 × 2,1 m (210 × 380 × 300) · cama 0,75 × 1,9 × 0,4 m · persona ~1,75 m (245) · cabeza ~23 cm
//   pasillo de servicio ~1 m de ancho · reja: marco, 4 planchuelas, barrotes cada ~9 cm, puerta corrediza
// TRAMPA: una `caja` (y todo solido) se apoya por su BASE: `en y` es la parte de abajo, no el centro.
// Los objetos que se mueven juntos van en UN objeto con partes (si no, el orden de dibujo en 3D falla).
import {r1, T0} from "../enfield/base.mjs";
import {caja} from "../camara4/escuela.mjs";
import {curva, tinta, pieza, cel} from "../cueva/mundo.mjs";
export const M = 140;
export {caja};

// ================================================================ ayudas
export const plano = (n, x, y, z, w, h, color, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_y: 0.01, partes: [{nombre: n + "_r", rect: [-w / 2, -h / 2, w / 2, h / 2], color, borde: T0}], ...extra});
export const sol = (n, dx, dy, ancho, alto, fondo, color, dz = 0, tipo = "caja") => ({nombre: n, en: [r1(dx), r1(dy)], z: r1(dz), solido: {tipo, ancho, alto, fondo}, color});
const cil = (n, dx, dy, radio, alto, color, dz = 0, lados = 14) => ({nombre: n, en: [r1(dx), r1(dy)], z: r1(dz), solido: {tipo: "cilindro", radio, alto, lados}, color});
export const VERDE = {alta: "#a8b4a2", baja: "#6e7c6c", zoc: "#3a423a"};
export const ACERO = "#262a2e";
// pared lateral (rot_y 90) en tramos anclados a media altura, con la franja baja oscura y el zocalo
// atras: el ancla va `atras` unidades mas al fondo (z+) que el dibujo: la pared se ordena como fondo y no tapa la cama ni
// a quien este adentro (el orden usa el ancla). Solo sirve si la camara no mira hacia z negativo desde adentro.
export const lado = (n, x, z0, z1, alto = 300, c = VERDE, atras = 0) => { const l = []; for (let z = z0; z < z1 - 0.5; z += 95) { const f = Math.min(95, z1 - z), m = z + f / 2, A = atras;
    l.push({nombre: `${n}${l.length}`, en: [r1(x), -alto / 2], z: r1(m + A), rot_y: 90, partes: [
        {nombre: `${n}${l.length}_a`, rect: [-f / 2 - A, -alto / 2, f / 2 - A, alto / 2 - 150], color: c.alta, borde: T0},
        {nombre: `${n}${l.length}_b`, rect: [-f / 2 - A, alto / 2 - 150, f / 2 - A, alto / 2 - 12], color: c.baja, borde: T0},
        {nombre: `${n}${l.length}_z`, rect: [-f / 2 - A, alto / 2 - 12, f / 2 - A, alto / 2], color: c.zoc, borde: T0}]}); } return l; };
// plano de frente (z) partido en tramos de `paso`, cada uno anclado en su centro: un plano ancho anclado en una punta
// desaparece entero cuando el ancla queda detras de la camara
export const planoTramos = (n, x, y, z, w, h, color, paso = 50) => Array.from({length: Math.ceil(w / paso)}, (_, i) => { const a = Math.min(paso, w - i * paso), cx = x - w / 2 + i * paso + a / 2;
    return plano(`${n}${i}`, cx, y, z, a, h, color); });
// la manta con el cuerpo debajo (de perfil, extruida a lo ancho de la cama): hombros, cadera, rodillas y pies; el borde de la sabana doblado
export const mantaCuerpo = (n, x, y, b0, b1, color = "#7a849a") => { const L = b1 - b0, k = L / 266;
    const P = [[-95, 0], [-95, -22], [-85, -34], [-62, -42], [-35, -40], [-10, -36], [15, -41], [40, -38], [70, -28], [100, -24], [118, -31], [128, -27], [131, -12], [131, 0]];
    return {nombre: n, en: [r1(x), r1(y)], z: r1((b0 + b1) / 2), rot_y: 90, partes: [
        {nombre: n + "_c", en: [0, 0], solido: {tipo: "extruir", forma: P.map(([a, b]) => [r1(a * k), b]), fondo: 92}, color},
        {nombre: n + "_s", en: [0, 0], solido: {tipo: "extruir", forma: [[-97, 0], [-97, -24], [-87, -36], [-78, -39], [-78, 0]].map(([a, b]) => [r1(a * k), b]), fondo: 95}, color: "#e6e2d6"}]}; };
// brillo de luz (carton sumado)
export const brillo = (n, x, y, z, r, a, rgb = "225,238,215") => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), partes: [{nombre: n + "_g", circulo: {r, lados: 24}, color: "#ffffff", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]}}]});
// fondo negro lejano (delante y detras), como en Cámara 4
export const fondo = (n, color = "#050606", z = 6000) => ({nombre: n, en: [0, 3000], z, partes: [{nombre: n + "_f", rect: [-90000, -14000, 90000, 6000], color, borde: T0}]});

// ================================================================ reja de celda: un paño (marco, planchuelas, barrotes) en UN objeto
export const pano = (n, x, z) => ({nombre: n, en: [r1(x), -150], z: r1(z), partes: [
    sol(n + "_mi", -50, 150, 6, 300, 6, ACERO), sol(n + "_md", 50, 150, 6, 300, 6, ACERO),
    ...[-6, -104, -204, -294].map((y, i) => sol(`${n}_pl${i}`, 0, y + 154, 100, 8, 3, ACERO)),
    ...Array.from({length: 7}, (_, i) => sol(`${n}_b${i}`, -36 + i * 12, 144, 3, 284, 3, ACERO, 0.5))]});
// reja de una celda centrada en x: paño fijo a la derecha; la puerta (izquierda) cerrada o corrida delante del fijo
export const reja = (n, x, z, abierta = false) => [pano(n + "f", x + 52, z), pano(n + "p", abierta ? x + 52 : x - 52, z - (abierta ? 9 : 0)),
    caja(n + "_riel", x, -310, z - 5, 240, 6, 10, ACERO)];

// ================================================================ la cabeza falsa (yeso pintado, pelo de peluqueria, cuello hueco, un pedazo roto)
const PIEL = "#d8a47c", PIEL_S = "#b07c58";
export const cabezaFalsaPartes = (p = "", {pelo = "#2a1e16", rota = true} = {}) => [
    pieza(p + "hc_b", curva([[-34, 24], [34, 24], [40, 50], [0, 60], [-40, 50]], 4), PIEL_S),
    pieza(p + "hc_i", curva([[-25, 33], [25, 33], [30, 50], [0, 58], [-30, 50]], 4), "#1e1a16"),
    tinta(p + "hc_y", [[-27, 34], [0, 31], [27, 34]], 3, "#f4efe2"),
    pieza(p + "hcara", curva([[0, -50], [32, -40], [44, -6], [38, 24], [18, 38], [-18, 38], [-38, 24], [-44, -6], [-32, -40]], 4), PIEL, {degradado: cel([-40, 20], [40, -30], 0.34, PIEL_S, PIEL)}),
    pieza(p + "hpe", curva([[-40, -22], [-38, -44], [-18, -60], [10, -60], [34, -48], [44, -24], [30, -34], [12, -40], [-10, -38], [-28, -30]], 4), pelo),
    tinta(p + "hoj1", [[-24, -6], [-15, -2], [-7, -5]], 4, "#4a2e22"), tinta(p + "hoj2", [[8, -6], [16, -1], [25, -5]], 4, "#4a2e22"),
    tinta(p + "hce1", [[-26, -18], [-16, -22], [-6, -19]], 4, "#3a2618"), tinta(p + "hce2", [[7, -19], [17, -23], [27, -18]], 4, "#3a2618"),
    tinta(p + "hbo", [[-9, 22], [0, 24], [9, 21]], 3.4, "#8a4a3a"),
    ...(rota ? [pieza(p + "hro", [[20, 0], [36, -6], [42, 8], [38, 22], [26, 28], [18, 16], [24, 12]], "#f4efe2")] : [])];
// el dibujo mide ~110 de alto: a escala 0,3 son ~33 (23 cm)
export const cabezaFalsa = (n, x, y, z, {rot = 0, pelo, rota = true, claves, rot_x} = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), escala: 0.3, pivote: [0, 0], ...(rot_x !== undefined ? {rot_x} : {}),
    partes: cabezaFalsaPartes(n + "_", {pelo, rota}), ...(rot || claves ? {claves: {...(rot ? {rotacion: [[0, rot]]} : {}), ...(claves || {})}} : {})});

// ================================================================ los cuatro presos (cartones; NO copian caras reales: se distinguen por pelo, alto y cuerpo)
// camisa de trabajo celeste y pantalon azul oscuro; ojos de punto, sin boca marcada
const PIELES = {a: ["#d8a47c", "#b07c58"], b: ["#e0b088", "#b8865e"], c: ["#cf9870", "#a8724e"]};
export const PRESOS = {
    morris: {nombre: "Frank Morris", alto: 1.70, ancho: 1, pelo: "#1c1612", peinado: "atras", piel: "a"},
    john: {nombre: "John Anglin", alto: 1.78, ancho: 1, pelo: "#6a4a2e", peinado: "raya", piel: "b"},
    clarence: {nombre: "Clarence Anglin", alto: 1.80, ancho: 1.04, pelo: "#5e4028", peinado: "onda", piel: "b"},
    west: {nombre: "Allen West", alto: 1.75, ancho: 1.12, pelo: "#c8a870", peinado: "corto", piel: "c"}};
const PEINADOS = {
    atras: [[-13, -238], [-13, -250], [-6, -256], [8, -256], [14, -250], [13, -238], [8, -246], [-6, -247]],
    raya: [[-13, -236], [-14, -250], [-4, -257], [10, -256], [15, -248], [13, -236], [10, -246], [-2, -250], [-8, -246]],
    onda: [[-14, -234], [-15, -251], [-6, -258], [6, -259], [15, -252], [15, -236], [11, -244], [4, -250], [-4, -247], [-10, -244]],
    corto: [[-12, -240], [-12, -250], [0, -254], [12, -250], [12, -240], [6, -246], [-6, -246]]};
// dibujado a 1,75 m (245); escala = alto / 1,75. vista "frente" | "espalda". brazos: "abajo" | "trabaja" (manos adelante, a la altura de la cintura)
export function preso(n, x, z, quien, {vista = "frente", brazos = "abajo", claves} = {}) {
    const P = PRESOS[quien], [pi, ps] = PIELES[P.piel], a = P.ancho, E = P.alto / 1.75, atras = vista === "espalda";
    const CAM = "#9fb4c8", CAM_S = "#7f94aa", PAN = "#3c4a5e", PAN_S = "#2e3a4c";
    const brazo = (s) => brazos === "trabaja"
        ? [{nombre: `${n}_b${s > 0 ? "d" : "i"}`, poligono: [[s * 23 * a, -200], [s * 27 * a, -160], [s * 14, -132], [s * 8, -138], [s * 18 * a, -162], [s * 16 * a, -196]], color: s > 0 ? CAM_S : CAM, borde: T0},
            {nombre: `${n}_m${s > 0 ? "d" : "i"}`, en: [s * 10, -134], circulo: {r: 5.5, lados: 10}, color: pi, borde: T0}]
        : [{nombre: `${n}_b${s > 0 ? "d" : "i"}`, poligono: [[s * 22 * a, -202], [s * 29 * a, -160], [s * 28 * a, -112], [s * 20 * a, -112], [s * 20 * a, -160], [s * 15 * a, -196]], color: s > 0 ? CAM_S : CAM, borde: T0},
            {nombre: `${n}_m${s > 0 ? "d" : "i"}`, en: [s * 24 * a, -107], circulo: {r: 5.5, lados: 10}, color: pi, borde: T0}];
    const cuerpo = [
        {nombre: n + "_pi", poligono: [[-16 * a, 0], [-17 * a, -112], [-1, -112], [-4, 0]], color: PAN_S, borde: T0},
        {nombre: n + "_pd", poligono: [[16 * a, 0], [17 * a, -112], [1, -112], [4, 0]], color: PAN, borde: T0},
        {nombre: n + "_zi", poligono: [[-18 * a, 0], [-18 * a, -8], [-3, -8], [-3, 0]], color: "#1a1612", borde: T0}, {nombre: n + "_zd", poligono: [[18 * a, 0], [18 * a, -8], [3, -8], [3, 0]], color: "#1a1612", borde: T0},
        ...(atras ? [] : brazo(-1)), ...(atras ? brazo(1) : []),
        {nombre: n + "_t", poligono: [[-18 * a, -110], [-19 * a, -160], [-23 * a, -200], [-12, -208], [12, -208], [23 * a, -200], [19 * a, -160], [18 * a, -110]], color: CAM, borde: T0},
        {nombre: n + "_ts", poligono: [[6, -112], [18 * a, -110], [19 * a, -160], [23 * a, -200], [14, -204], [10, -160]], color: CAM_S, borde: T0},
        ...(atras ? [] : [{nombre: n + "_cl", poligono: [[-9, -208], [0, -196], [9, -208], [4, -206], [0, -200], [-4, -206]], color: "#7f94aa", borde: T0},
            ...[-180, -160, -140].map((y, i) => ({nombre: `${n}_bo${i}`, en: [0, y], circulo: {r: 1.6, lados: 6}, color: "#e8ecf0", borde: T0}))]),
        ...(atras ? brazo(-1) : brazo(1)),
        {nombre: n + "_cu", rect: [-5, -216, 5, -206], color: ps, borde: T0},
        {nombre: n + "_ca", poligono: [[-12, -222], [-13, -236], [-10, -246], [0, -249], [10, -246], [13, -236], [12, -222], [6, -214], [-6, -214]], color: pi, borde: T0},
        ...(atras ? [{nombre: n + "_nu", poligono: [[-13, -222], [-14, -250], [0, -256], [14, -250], [13, -222], [0, -226]], color: P.pelo, borde: T0}]
            : [{nombre: n + "_pe", poligono: PEINADOS[P.peinado], color: P.pelo, borde: T0},
               {nombre: n + "_oi", en: [-5, -232], circulo: {r: 1.5, lados: 6}, color: "#1b1520", borde: T0}, {nombre: n + "_od", en: [5, -232], circulo: {r: 1.5, lados: 6}, color: "#1b1520", borde: T0},
               {nombre: n + "_ci", rect: [-8, -237, -2, -236], color: P.pelo, borde: T0}, {nombre: n + "_cd", rect: [2, -237, 8, -236], color: P.pelo, borde: T0},
               {nombre: n + "_na", rect: [-0.8, -231, 0.8, -225], color: ps, borde: T0}])];
    return {nombre: n, en: [r1(x), 0], z: r1(z), escala: r1(E * 100) / 100, partes: cuerpo, ...(claves ? {claves} : {})};
}

// ================================================================ el guardia (1,78 m), de espaldas, con gorra; puede inclinarse desde la cadera
export function guardia(n, x, z, {inclina, brazo} = {}) {
    const G = {camisa: "#3c4454", sombra: "#2a303c", pantalon: "#1c1e24", gorra: "#1e2430", piel: "#8a6a52"}, EG = 250 / 382;
    return {nombre: n, en: [r1(x), r1(-150 * EG)], z: r1(z), escala: r1(EG * 1000) / 1000, partes: [
        {nombre: n + "_pi", poligono: [[-26, 150], [-24, -10], [-2, -10], [-6, 150]], color: G.pantalon, borde: T0},
        {nombre: n + "_pd", poligono: [[26, 150], [24, -10], [2, -10], [6, 150]], color: G.pantalon, borde: T0},
        {nombre: n + "_sup", pivote: [0, -10], ...(inclina ? {claves: {rotacion: inclina}} : {}), partes: [
            {nombre: n + "_bi", poligono: [[-44, -150], [-52, -90], [-50, -36], [-40, -36], [-38, -90]], color: G.camisa, borde: T0},
            {nombre: n + "_t", poligono: [[-30, -10], [-34, -80], [-44, -150], [-30, -168], [30, -168], [44, -150], [34, -80], [30, -10]], color: G.camisa, borde: T0},
            {nombre: n + "_ts", poligono: [[10, -20], [30, -10], [34, -80], [44, -150], [30, -160], [18, -90]], color: G.sombra, borde: T0},
            {nombre: n + "_cin", poligono: [[-31, -16], [31, -16], [31, -6], [-31, -6]], color: "#14161a", borde: T0},
            {nombre: n + "_cu", rect: [-8, -180, 8, -166], color: G.piel, borde: T0},
            {nombre: n + "_ca", poligono: [[-18, -180], [-22, -200], [-20, -218], [18, -218], [20, -200], [18, -180]], color: "#14110e", borde: T0},
            {nombre: n + "_go", poligono: [[-24, -212], [-22, -232], [22, -232], [24, -212]], color: G.gorra, borde: T0},
            {nombre: n + "_vi", poligono: [[-26, -212], [26, -212], [22, -206], [-22, -206]], color: "#0e1014", borde: T0},
            {nombre: n + "_bd", pivote: [40, -148], ...(brazo ? {claves: {rotacion: brazo}} : {}), partes: [
                {nombre: n + "_bdm", poligono: [[46, -156], [34, -158], [38, -30], [50, -30]], color: G.sombra, borde: T0},
                {nombre: n + "_bdh", en: [44, -24], circulo: {r: 8, lados: 12}, color: G.piel, borde: T0}]}]}]};
}

// ================================================================ enseres de la celda (ambientacion, 2026-12-18)
// FUENTE: "Regulations for Inmates, U.S.P. Alcatraz" (revisado 1956), reproducido en https://www.alcatrazhistory.com/regpage2.htm :
//   equipo de cada celda: 2 estantes, 4 perchas de pared, taza, cenicero, auriculares de radio, papelera, rollo de papel;
//   en los estantes (diagrama): hasta 12 libros, taza de afeitar, jabon, polvo dental, espejo, toalla, saco y gorra, impermeable;
//   mesa y asiento plegables; "Don't paste or tack anything on the walls" y "NO ... PICTURE FRAMES WILL BE ALLOWED" (sin posters);
//   en el piso solo zapatos, pantuflas, papelera, tablero de dibujo e instrumentos; zapatos e instrumentos debajo de la cama;
//   frazada extra doblada al pie de la cama. Inodoro y lavabo en la pared del fondo (Wikipedia, "Alcatraz Federal Penitentiary").
//   West tocaba el acordeon y Morris encargo uno igual (Wikipedia, "June 1962 Alcatraz escape"): estuche bajo la cama de los dos.
// Variantes: las cuatro celdas no son iguales (orden de las escenas: morris, john, clarence, west). Sin texto legible ni fotos.
// libros: cuantos; mesa: "abierta" | "plegada"; percha: lo colgado (toalla, saco, impermeable, bata); estuche: acordeon bajo la cama
export const ENSERES = [
    {libros: 5, lado: 1, mesa: "plegada", percha: ["toalla", "saco"], estuche: true, frazada: true},       // Morris
    {libros: 3, lado: -1, mesa: "abierta", percha: ["impermeable", "toalla"], estuche: false, frazada: false, papel: true},   // John
    {libros: 7, lado: 1, mesa: "abierta", percha: ["toalla", "bata"], estuche: false, frazada: true},      // Clarence
    {libros: 2, lado: -1, mesa: "plegada", percha: ["saco", "toalla"], estuche: true, frazada: false}];    // West
export const ENSERES_GEN = {libros: 4, lado: 1, mesa: "abierta", percha: ["toalla", "saco"], estuche: false, frazada: true};
const LOMOS = ["#6a3a2a", "#2e4a5a", "#5a5a3a", "#7a6a4a", "#3a3a4a", "#8a7a5a", "#4a2e2e", "#3e5a48"];
// partes planas de la pared del fondo (coordenadas del muro: x desde el centro, y = mundo + 150); el estante 1 ya existe (y -40)
function fondoEnseres(n, v) {
    const p = [], R = (k, x0, y0, x1, y1, color, borde = T0) => p.push({nombre: `${n}_e${k}`, rect: [x0, y0, x1, y1], color, borde});
    // el segundo estante (1,66 m) y las mensulas de los dos
    R("e2", 10, -86, 100, -80, "#5a4a38");
    [12, 96].forEach((x, i) => { R(`m1${i}`, x, -34, x + 3, -26, "#4a3c2e"); R(`m2${i}`, x, -80, x + 3, -72, "#4a3c2e"); });
    // estante 2: libros de canto (sin titulos), de un lado u otro segun la celda
    let x = v.lado > 0 ? 14 : 96;
    for (let i = 0; i < v.libros; i++) { const w = 5 + ((i * 7) % 3), h = 17 + ((i * 5) % 7), x0 = v.lado > 0 ? x : x - w;
        R(`lb${i}`, x0, -86 - h, x0 + w, -86, LOMOS[(i * 3 + v.libros) % LOMOS.length], "#1e1a16"); x += v.lado * (w + 0.6); }
    // estante 2 (el otro extremo): la taza de afeitar y el polvo dental
    const o = v.lado > 0 ? 80 : 20;
    R("mug", o, -97, o + 9, -86, "#e0dcd0", "#8a8a80"); R("pd", o + 11, -96, o + 17, -86, "#b85a3a", "#5a2a1a");
    // estante 1: el rollo de papel, la taza, el espejo apoyado, el jabon, el cenicero y los auriculares de la radio
    const q = v.lado > 0 ? 0 : 6;
    R("rp", 16 + q, -50, 26 + q, -40, "#ece8dc", "#a8a49a"); R("tz", 32 + q, -49, 40 + q, -40, "#c8ccc8", "#6a6e6a");
    R("es", 46 + q, -56, 58 + q, -40, "#9fb0b8", "#5a5e5a"); R("jb", 62 + q, -44, 72 + q, -40, "#e8e0c0");
    R("ce", 76 + q, -43, 86 + q, -40, "#5a5c5a");
    p.push({nombre: `${n}_eau`, poligono: [[88, -40], [88, -46], [91, -50], [95, -51], [99, -50], [99, -40], [97, -40], [97, -48], [94, -49], [91, -46], [90, -40]], color: "#2a2a2c", borde: T0});
    // las perchas (debajo del estante 1) con lo colgado: toalla, saco con gorra, impermeable o bata
    const colg = {toalla: ["#e6e2d6", 22, 44], saco: ["#2e3646", 30, 88], impermeable: ["#4a5440", 30, 96], bata: ["#7a7a82", 30, 92]};
    v.percha.forEach((cual, i) => { const [color, w, h] = colg[cual], cx = 32 + i * 40;
        R(`pg${i}`, cx - 2, -32, cx + 2, -26, "#2a2a28");
        p.push({nombre: `${n}_ec${i}`, poligono: [[cx - w / 2 + 3, -26], [cx + w / 2 - 3, -26], [cx + w / 2, -18], [cx + w / 2 - 1, -26 + h], [cx - w / 2 + 1, -26 + h], [cx - w / 2, -18]], color, borde: "rgba(0,0,0,0.25)"});
        if (cual === "toalla") R(`tf${i}`, cx - w / 2 + 1, -26 + h - 8, cx + w / 2 - 1, -26 + h - 5, "#c8c4b6");
        if (cual === "saco") R(`go${i}`, cx - 9, -40, cx + 9, -34, "#262c38"); });
    return p;
}
// la mesa y el asiento plegables (acero pintado) contra la pared izquierda, con la papelera debajo: UN objeto
function mueblesCelda(n, x, z0, v) {
    const XL = x - 105, MZ = z0 + 265, A = "#6a7268";
    const partes = v.mesa === "abierta"
        ? [sol(n + "_mt", 21, -105, 38, 4, 70, A), sol(n + "_mb", 3, -88, 4, 18, 54, "#4e5450"),
           sol(n + "_as", 16, -63, 30, 4, 34, A, 58), sol(n + "_ab", 3, -50, 4, 14, 26, "#4e5450", 58)]
        : [sol(n + "_mt", 3, -38, 4, 70, 70, A), sol(n + "_as", 3, -36, 4, 30, 34, A, 58)];
    if (v.papel) partes.push(sol(n + "_pp", 22, -109, 22, 1, 28, "#ece6d4", -8), sol(n + "_lp", 26, -110, 2, 1, 18, "#c89a3a", 10));
    partes.push({...cil(n + "_pa", 22, 0, 10, 26, "#4a4e48", -12, 12)});
    return {nombre: n + "_mueb", en: [r1(XL), 0], z: r1(MZ), partes};
}
// el inodoro de loza contra la pared del fondo, junto al lavabo (sin tapa)
const inodoro = (n, x, z1) => ({nombre: n + "_ino", en: [r1(x - 4), 0], z: r1(z1 - 26), partes: [
    cil(n + "_inb", 0, 0, 17, 44, "#d8d6cc", 0, 16), cil(n + "_ina", 0, -44, 15, 1, "#7a7c76", 0, 16)]});

// ================================================================ la celda (1,5 × 2,7 × 2,1 m), con el frente en z0
// rejilla: "rejilla" (normal) | "agujero" (agrandada: hueco oscuro, la rejilla en el piso) | "carton" (tapada con carton pintado)
// cama: true; preso: {quien, vista} parado adentro; cabeza: true (en la almohada); abierta: puerta corrida
export function celda(n, x, z0, {rejilla = "rejilla", cama = true, preso: pr = null, cabeza = false, bulto = true, abierta = false, luz = true, techo = true, conReja = true, enseres = ENSERES_GEN} = {}) {
    const z1 = z0 + 380, A = 300, l = [], V = enseres;   // enseres: false = celda vacia (sin objetos personales)
    l.push({nombre: n + "_muro", en: [r1(x), -A / 2], z: z1 + 200, rot_y: 0.01, partes: [
        {nombre: n + "_fa", rect: [-105, -150, 105, 0], color: VERDE.alta, borde: T0}, {nombre: n + "_fb", rect: [-105, 0, 105, 138], color: VERDE.baja, borde: T0},
        {nombre: n + "_fz", rect: [-105, 138, 105, 150], color: VERDE.zoc, borde: T0},
        // lavabo a 80 cm del piso, del lado libre (izquierda); la rejilla de ventilacion (~25 × 20 cm) debajo
        {nombre: n + "_lv", rect: [-78, 38, -28, 56], color: "#d8d6cc", borde: "#3a3e3a"}, {nombre: n + "_ca", rect: [-54, 56, -50, 96], color: "#8a8c88", borde: T0},
        ...(rejilla === "nada" ? [] : rejilla === "rejilla" ? [{nombre: n + "_rj", rect: [-70, 100, -36, 128], color: "#4a524a", borde: "#1a1e1a"},
            ...[0, 1, 2].map((k) => ({nombre: `${n}_rl${k}`, rect: [-66, 105 + k * 8, -40, 108 + k * 8], color: "#141814", borde: T0}))]
          : rejilla === "agujero" ? [{nombre: n + "_ag", poligono: [[-76, 96], [-30, 94], [-27, 132], [-79, 134]], color: "#0a0c0a", borde: "#5a5a52"}]
          : [{nombre: n + "_ct", poligono: [[-77, 95], [-29, 94], [-27, 133], [-78, 134]], color: "#66726a", borde: "#4a524a"},
             ...[0, 1, 2].map((k) => ({nombre: `${n}_cl${k}`, rect: [-66, 105 + k * 8, -40, 107 + k * 8], color: "#2a302a", borde: T0}))]),
        {nombre: n + "_es", rect: [10, -40, 100, -34], color: "#5a4a38", borde: T0}, ...(V ? fondoEnseres(n, V) : [])].map((p) => ({...p, z: -200}))});   // ancla 200 detras: el muro se ordena como fondo
    l.push(...lado(n + "_li", x - 105, z0, z1, 300, VERDE, 250), ...lado(n + "_ld", x + 105, z0, z1, 300, VERDE, 250));
    if (techo) l.push(caja(n + "_te", x, -A, z0 + 190, 230, 8, 380, "#8a8e86"));
    if (cama) {
        const BX = x + 52, B0 = z0 + 40, B1 = B0 + 1.9 * M;
        l.push({nombre: n + "_cama", en: [r1(BX), 0], z: r1((B0 + B1) / 2), partes: [
            ...[[-48, -127], [48, -127], [-48, 127], [48, 127]].map(([dx, dz], i) => sol(`${n}_cp${i}`, dx, 0, 5, 40, 5, "#2a2c30", dz)),
            sol(n + "_cb", 0, -40, 104, 6, 266, "#3a3c42"), sol(n + "_cc", 0, -46, 100, 12, 262, "#c8c2ae"),
            sol(n + "_ca2", 0, -58, 70, 9, 38, "#e6e2d6", -107),
            // enseres: frazada gris (cama hecha, si no hay bulto), la extra doblada al pie, zapatos en el borde y el estuche del acordeon debajo
            ...(V ? [sol(n + "_zp1", -46, 0, 9, 7, 24, "#2a2018", 10), sol(n + "_zp2", -35, 0, 9, 7, 24, "#2a2018", 14)] : []),
            ...(V && V.estuche ? [sol(n + "_ac", 6, 0, 48, 26, 58, "#3a2a20", -30), sol(n + "_acm", 6, -26, 14, 3, 4, "#1a1410", -30)] : []),
        ]});
        if (bulto) l.push(mantaCuerpo(n + "_manta", BX, -58, B0, B1));
        // cama hecha (sin bulto): la frazada gris y la extra doblada al pie. Objeto aparte anclado arriba del colchon, como la manta:
        // como parte de la cama se ordenaba detras del colchon
        else if (V) l.push({nombre: n + "_frz", en: [r1(BX), -58], z: r1((B0 + B1) / 2), partes: [sol(n + "_fr", 0, 0, 102, 2, 214, "#6e7078", 24),
            ...(V.frazada ? [sol(n + "_fx", 0, -2, 92, 8, 30, "#585a62", 112)] : [])]});
        // acostada boca arriba en la almohada (la cara mira al techo, la coronilla a la cabecera): nadie duerme con la cara girada a la reja
        if (cabeza) l.push(cabezaFalsa(n + "_cab", BX, -74, B0 + 34, {rot: 180, rot_x: 70, rota: false}));
    }
    if (V) l.push(mueblesCelda(n, x, z0, V), inodoro(n, x, z1));
    if (pr) l.push(preso(n + "_pr", x - 48, z0 + 150, pr.quien, {vista: pr.vista || "frente", brazos: pr.brazos}));
    if (luz) l.push(brillo(n + "_luz", x - 20, -170, z0 + 220, 200, 0.22));
    if (conReja) l.push(...reja(n + "_rj", x, z0, abierta));
    return l;
}

// ================================================================ el bloque B: cuatro celdas en fila (las de los cuatro), con el piso de arriba y su baranda
// el pasillo ("Broadway") delante; el frente de las celdas esta en z = 400
// celdas: opciones extra por celda (cabeza, bulto, luz...); lamparas: false de noche
// el frente de una celda vecina, plano (se ve lejos, a los costados): interior en penumbra, la cama, el estante y la reja.
// Va partido en los mismos tramos que el muro (planoTramos de 100 en bl_pi / bl_pd), cada pedazo recortado a su tramo.
function celdasVecinas() {
    const piezas = [], dib = [];
    for (const k of [-4, -3, -2, -1, 4, 5, 6, 7]) { const c = -345 + k * 230;
        dib.push([c - 100, -150, c + 100, 150, "#4e5850"], [c - 70, -120, c + 70, 110, "#66705f"], [c - 70, 110, c + 70, 150, "#5a5a52"],
            [c + 2, 92, c + 98, 110, "#a8a292"], [c + 8, -42, c + 92, -39, "#4a3e30"], [c - 60, 40, c - 30, 52, "#8c8a80"]);
        for (const s of [-1, 1]) { const pc = c + s * 52;
            dib.push([pc - 50, -150, pc - 46, 150, "#262a2e"], [pc + 46, -150, pc + 50, 150, "#262a2e"]);
            for (const y of [-146, -50, 50, 140]) dib.push([pc - 50, y, pc + 50, y + 6, "#262a2e"]);
            for (let b = 0; b < 7; b++) dib.push([pc - 37.5 + b * 12, -150, pc - 34.5 + b * 12, 150, "#2e3236"]); } }
    const tramos = [...Array.from({length: 9}, (_, i) => [-1330 + i * 100, Math.min(100, 860 - i * 100)]), ...Array.from({length: 9}, (_, i) => [470 + i * 100, Math.min(100, 860 - i * 100)])];
    tramos.forEach(([x0, a], t) => { const x1 = x0 + a, cx = x0 + a / 2, partes = [];
        dib.forEach(([a0, b0, a1, b1, color], j) => { const u0 = Math.max(a0, x0), u1 = Math.min(a1, x1); if (u1 - u0 > 0.4) partes.push({nombre: `bl_v${t}_${j}`, rect: [r1(u0 - cx), b0, r1(u1 - cx), b1], color, borde: T0}); });
        if (partes.length) piezas.push({nombre: `bl_v${t}`, en: [r1(cx), -150], z: 397, rot_y: 0.01, partes}); });
    return piezas;
}
export function bloque({presos = ["west", "morris", "john", "clarence"], vista = "frente", celdas = [], lamparas = true, vecinas = true} = {}) {
    const l = [fondo("bl_fondo"), {nombre: "bl_piso", en: [0, 0], z: -400, solido: {tipo: "suelo", ancho: 2400, fondo: 1400, cuadros: 1, colores: ["#86867c", "#86867c"]}, color: "#86867c"}];
    presos.forEach((q, i) => l.push(...celda(`c${i}`, -345 + i * 230, 400, {preso: !q ? null : typeof q === "string" ? {quien: q, vista} : q, bulto: false, enseres: ENSERES[i] || ENSERES_GEN, ...(celdas[i] || {})})));
    // las celdas vecinas (a los costados de las cuatro): frentes planos 4 u delante de cada tramo del muro, anclados en el mismo x (reglas 19 y 37)
    if (vecinas) l.push(...celdasVecinas());
    // paredes de concreto entre celdas (el frente) y el muro de las celdas de las puntas
    for (let i = 0; i <= 4; i++) l.push(plano(`bl_pm${i}`, -460 + i * 230, -150, 401, 20, 300, "#8e9a8c"));
    l.push(...planoTramos("bl_pi", -900, -150, 401, 860, 300, "#8e9a8c", 100), ...planoTramos("bl_pd", 900, -150, 401, 860, 300, "#8e9a8c", 100));
    // el piso de arriba: losa, baranda y las rejas de las celdas de arriba (sugeridas)
    l.push(caja("bl_losa", 0, -300, 340, 2400, 14, 120, "#7a7e76"),
        ...Array.from({length: 25}, (_, i) => caja(`bl_bp${i}`, -1200 + i * 100, -314, 284, 4, 110, 4, ACERO)), caja("bl_ba", 0, -424, 284, 2400, 5, 5, ACERO),
        // el piso de arriba (muro y sus 8 rejas) es UN objeto: sueltas, las rejas se ordenaban detras del muro y aparecian de a una
        // las partes de un objeto tambien se ordenan por su ancla: el muro va en un tramo por celda y cada reja 2 u delante del suyo
        // (con un solo muro anclado al centro, las rejas de los costados quedaban detras y aparecian de a una)
        {nombre: "bl_arriba", en: [0, -470], z: 601, rot_y: 0.01, partes: [
            ...Array.from({length: 12}, (_, i) => ({nombre: `bl_am${i}`, en: [-1265 + i * 230, 0], z: -199, rect: [-116, -160, 116, 160], color: "#8e9a8c", borde: T0})),
            ...Array.from({length: 8}, (_, i) => ({nombre: `bl_ra${i}`, en: [-805 + i * 230, 10], z: -201, partes: [
                {nombre: `bl_ra${i}_h`, rect: [-100, -140, 100, 150], color: "#1e2226", borde: T0},
                ...Array.from({length: 9}, (_, k) => ({nombre: `bl_ra${i}_b${k}`, rect: [-92 + k * 23, -140, -88 + k * 23, 150], color: "#3e4448", borde: T0})),
                ...[-60, 60].map((y, k) => ({nombre: `bl_ra${i}_p${k}`, rect: [-100, y, 100, y + 5], color: "#3e4448", borde: T0}))]}))]},
        // techo alto con lamparas colgantes
        caja("bl_techo", 0, -1000, 0, 2400, 10, 1400, "#4a4e4a"),
        ...[-600, 0, 600].flatMap((x, i) => [caja(`bl_lc${i}`, x, -700, 380, 2, 300, 2, "#1a1a1a"), caja(`bl_lp${i}`, x, -690, 380, 40, 14, 40, "#d8dccc"), ...(lamparas ? [brillo(`bl_lb${i}`, x, -600, 380, 380, 0.2)] : [])]));
    return l;
}

// ================================================================ el pasillo de servicio: detras de las celdas, ~1 m de ancho, lleno de caños
// las rejillas de las celdas dan aca: se ven los huecos a 20 cm del piso. Camara mirando a lo largo (z)
export function pasilloServicio({huecos = [0, 1, 2]} = {}) {
    const l = [fondo("ps_fondo"), {nombre: "ps_piso", en: [0, 0], z: -200, solido: {tipo: "suelo", ancho: 300, fondo: 1600, cuadros: 1, colores: ["#4a4a44", "#4a4a44"]}, color: "#4a4a44"}];
    const W = 70, H = 600, C = {alta: "#5a5e56", baja: "#4a4e46", zoc: "#2a2c28"};
    l.push(...lado("ps_i", -W, -200, 1400, H, C), ...lado("ps_d", W, -200, 1400, H, C));
    // caños verticales y horizontales sobre las dos paredes
    for (let k = 0; k < 6; k++) { const z = 60 + k * 230;
        l.push(cil(`ps_cv${k}`, -W + 10, 0, 5, H, "#6a5a48", z), cil(`ps_cw${k}`, W - 10, 0, 4, H, "#5a5e62", z + 100)); }
    l.push(caja("ps_ch1", -W + 8, -380, 600, 8, 8, 1600, "#6a5a48"), caja("ps_ch2", -W + 8, -260, 600, 6, 6, 1600, "#5a5e62"),
        caja("ps_ch3", W - 8, -320, 600, 10, 10, 1600, "#6a5a48"), caja("ps_ch4", W - 8, -180, 600, 6, 6, 1600, "#4e5256"));
    // los huecos de las rejillas en la pared derecha (a la altura del lavabo de cada celda)
    huecos.forEach((i) => l.push({nombre: `ps_h${i}`, en: [W - 1, -28], z: 200 + i * 230, rot_y: 90, partes: [{nombre: `ps_h${i}_r`, rect: [-24, -14, 24, 14], color: "#0a0a08", borde: "#6a6a60"}]}));
    // techo oscuro y una lampara de servicio
    l.push(caja("ps_techo", 0, -H, 600, 2 * W + 20, 10, 1600, "#2a2c28"), caja("ps_lp", 0, -H + 40, 500, 10, 14, 10, "#e8e0c0"), brillo("ps_lb", 0, -H + 60, 500, 300, 0.24, "255,230,190"));
    return l;
}

// ================================================================ el taller arriba del bloque: piso vacio, vigas, la balsa a medio coser, impermeables, la concertina
export const IMPER = "#4a5440";   // impermeable de goma (verde oliva oscuro)
export function balsa(n, x, y, z, {hecha = 1, rot = 0} = {}) {
    // balsa de ~1,8 x 4,2 m (6 x 14 pies): ovalo inflado de impermeable (acostado con rot_x) con el piso mas oscuro;
    // hecha < 1: una parte todavia sin pegar (pedazo de impermeable plano y abierto al costado)
    const L = 4.2 * M / 2, A = 1.8 * M / 2, ov = (rx, ry) => Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2; return [r1(Math.cos(a) * rx), r1(Math.sin(a) * ry)]; });
    return {nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_x: 90, ...(rot ? {rot_y: rot} : {}), partes: [
        {nombre: n + "_a", en: [0, 0], solido: {tipo: "extruir", forma: ov(L, A), fondo: 36}, color: IMPER},
        {nombre: n + "_p", en: [0, 0], z: -19, solido: {tipo: "extruir", forma: ov(L - 34, A - 34), fondo: 2}, color: "#353d2e"},
        ...(hecha < 1 ? [{nombre: n + "_s", en: [0, 0], z: 0, solido: {tipo: "extruir", forma: [[r1(L * (1 - 2 * (1 - hecha))), r1(-A)], [r1(L + 40), r1(-A - 30)], [r1(L + 60), r1(A + 20)], [r1(L * (1 - 2 * (1 - hecha))), r1(A)]], fondo: 2}, color: "#5a6650"}] : [])]};
}
export const concertina = (n, x, y, z, abierta = 1) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), partes: [
    sol(n + "_t1", -18 - 10 * abierta, 0, 12, 34, 30, "#6a3a2a"), sol(n + "_t2", 18 + 10 * abierta, 0, 12, 34, 30, "#6a3a2a"),
    ...Array.from({length: 5}, (_, i) => sol(`${n}_f${i}`, -12 - 6 * abierta + i * (6 + 3 * abierta), -2, 4, 30, 28, i % 2 ? "#e8e0c8" : "#c8b890"))]});
export const remo = (n, x, y, z, rot = 0) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_x: 90, ...(rot ? {rot_y: rot} : {}), partes: [
    {nombre: n + "_m", en: [0, 0], solido: {tipo: "extruir", forma: [[-90, -4], [40, -4], [50, -14], [100, -14], [100, 14], [50, 14], [40, 4], [-90, 4]], fondo: 3}, color: "#b8925a"}]});
export function taller({balsaHecha = 0.7, cabezas = true, conRemo = false} = {}) {
    const l = [fondo("ta_fondo"), {nombre: "ta_piso", en: [0, 0], z: -200, solido: {tipo: "suelo", ancho: 1600, fondo: 1400, cuadros: 1, colores: ["#5a5650", "#5a5650"]}, color: "#5a5650"}];
    // techo bajo inclinado con vigas; paredes oscuras de ladrillo
    l.push(plano("ta_pared", 0, -250, 1100, 1600, 500, "#4a3e34"), ...lado("ta_li", -700, -200, 1100, 500, {alta: "#4a3e34", baja: "#3e342c", zoc: "#2a2420"}));
    l.push(...lado("ta_ld", 700, -200, 1100, 500, {alta: "#4a3e34", baja: "#3e342c", zoc: "#2a2420"}), caja("ta_techo", 0, -440, 450, 1420, 8, 1300, "#2e2620"));
    for (let k = 0; k < 7; k++) l.push(caja(`ta_vg${k}`, 0, -400 + k * 6, k * 170, 1600, 18, 22, "#3a3028"));
    // impermeables: en el piso, abiertos y apilados (planos acostados con su forma)
    const imp = (n, x, z, rot) => ({nombre: n, en: [r1(x), -2], z: r1(z), rot_x: 90, rot_y: rot, partes: [{nombre: n + "_f", poligono: [[-40, -60], [40, -60], [52, 50], [20, 60], [-20, 60], [-52, 50]], color: IMPER, borde: "#2e3428"},
        {nombre: n + "_b", poligono: [[-52, -50], [-90, -10], [-84, 0], [-46, -36]], color: "#424a38", borde: T0}, {nombre: n + "_c", poligono: [[52, -50], [90, -10], [84, 0], [46, -36]], color: "#424a38", borde: T0}]});
    l.push(imp("ta_i1", -380, 420, 20), imp("ta_i2", -300, 520, -30), imp("ta_i3", -420, 600, 60), imp("ta_i4", 380, 380, -15));
    l.push(balsa("ta_balsa", 60, -2, 600, {hecha: balsaHecha}), concertina("ta_conc", 300, 0, 470), ...(conRemo ? [remo("ta_remo", -120, -2, 340, 30)] : []));
    // chalecos: dos almohadones de impermeable
    l.push(caja("ta_ch1", 330, 0, 640, 60, 16, 46, IMPER), caja("ta_ch2", 400, 0, 660, 60, 16, 46, "#525c46"));
    // las cabezas en fila sobre una caja de madera (escena 5)
    if (cabezas) l.push(caja("ta_mesa", -120, 0, 470, 160, 70, 60, "#6a5038"),
        ...["morris", "john", "clarence", "west"].map((q, i) => cabezaFalsa(`ta_cab${i}`, -168 + i * 32, -88, 465, {pelo: PRESOS[q].pelo, rota: false})));
    // una lampara de mano (la unica luz)
    l.push(caja("ta_lp", 200, 0, 520, 12, 24, 12, "#c8a050"), brillo("ta_lb", 200, -40, 520, 420, 0.3, "255,214,150"));
    // ambientacion (2026-12-18): las cañerias de vapor contra la pared del fondo (con su calor sellaron las costuras: Wikipedia),
    // planchas de madera terciada apoyadas (de ahi salieron los remos; sin forma de remo, regla 39), mas impermeables apilados
    // (usaron mas de 50) y una revista abierta en el piso (Morris saco el diseño de Popular Mechanics; sin texto legible)
    // las cañerias van en UN objeto anclado arriba de todo (y -270): con el ancla en el piso la pared del fondo se dibujaba encima
    l.push({nombre: "ta_vap", en: [0, -270], z: 1070, partes: [sol("ta_vap1", 0, 120, 1500, 10, 10, "#7a6650"), sol("ta_vap2", 0, 84, 1500, 7, 7, "#6a5a48"),
        ...[-560, -20, 520].map((x, i) => ({...cil(`ta_vpv${i}`, x, 270, 5, 150, "#6a5a48", 0, 10)}))]},
        plano("ta_terc1", -470, -95, 1055, 120, 190, "#a8885a"), plano("ta_terc2", -395, -70, 1050, 90, 140, "#b8966a"),
        imp("ta_i5", 30, 345, 35), imp("ta_i6", 120, 385, 70), imp("ta_i7", -430, 830, -40),
        {nombre: "ta_rev", en: [195, -1], z: 320, rot_x: 90, rot_y: -20, escala: 0.75, partes: [{nombre: "ta_rev_h", rect: [-24, -16, 24, 16], color: "#bcb4a2", borde: "#7a7262"},
            {nombre: "ta_rev_f", rect: [2, -12, 20, 2], color: "#8a6a4a", borde: T0}, {nombre: "ta_rev_l", rect: [0, -16, 1, 16], color: "#a89e88", borde: T0}]});
    return l;
}

// ================================================================ el techo del bloque, de noche: el ventilador por donde salieron, el reflector de una torre, la ciudad
export function techo() {
    const l = [fondo("te_fondo", "#0c1424")];
    l.push({nombre: "te_cielo", en: [0, -1200], z: 4000, partes: [{nombre: "te_cie", rect: [-6000, -3000, 6000, 1200], color: "#0e1a30", borde: T0,
        degradado: {tipo: "lineal", de: [0, -3000], a: [0, 1200], colores: [[0, "#060a16"], [1, "#1c2a44"]]}}]});
    // la ciudad de San Francisco lejos: una franja de luces
    l.push({nombre: "te_ciudad", en: [0, -170], z: 3900, partes: [{nombre: "te_cb", rect: [-4000, -60, 4000, 20], color: "#141c2a", borde: T0},
        ...Array.from({length: 60}, (_, i) => ({nombre: `te_cl${i}`, en: [-3800 + i * 128 + (i * 37) % 50, -30 + (i * 53) % 40], circulo: {r: 6, lados: 6}, color: i % 3 ? "#ffd890" : "#fff0c8", borde: T0}))]});
    l.push({nombre: "te_losa", en: [0, 0], z: -200, solido: {tipo: "suelo", ancho: 2000, fondo: 1600, cuadros: 1, colores: ["#4a4a48", "#4a4a48"]}, color: "#4a4a48"});
    // la caja del ventilador (por donde salieron: sacaron los remaches de la tapa)
    l.push(caja("te_vent", -80, 0, 500, 120, 70, 120, "#6a6c68"), cil("te_vtapa", -80, -70, 52, 10, "#7a7c78", 500, 20),
        cil("te_vtapa2", 80, 0, 52, 8, "#5a5c58", 380, 20));   // la tapa sacada, en el piso
    // baranda baja y el borde del techo
    l.push(caja("te_borde", 0, 0, 1400, 2000, 40, 20, "#5a5a56"));
    // ambientacion (generico): otras salidas de ventilacion del techo y un caño bajo (el ventilador de la fuga sigue siendo el mas grande)
    l.push(caja("te_v2", 420, 0, 860, 70, 50, 70, "#5e605c"), cil("te_v2t", 420, -50, 30, 8, "#6a6c68", 860, 14),
        caja("te_v3", -620, 0, 980, 60, 44, 60, "#5e605c"), cil("te_v3t", -620, -44, 26, 8, "#6a6c68", 980, 14),
        caja("te_cn", -200, -8, 1150, 1100, 8, 8, "#3e3e3c"));
    // torre de vigilancia lejos con su reflector y el haz que barre
    l.push(caja("te_torre", 900, 0, 2600, 80, 700, 80, "#2a2e36"), caja("te_casilla", 900, -700, 2600, 160, 90, 160, "#3a3e46"),
        {nombre: "te_haz", en: [900, -740], z: 2580, claves: {rotacion: [[0, -30], [6000, 30, "suave"]]}, pivote: [0, 0], partes: [{nombre: "te_hz", poligono: [[0, 0], [-1800, 900], [-1500, 1300]], color: "#fff8dc", borde: T0, mezcla: "suma",
            degradado: {tipo: "lineal", de: [0, 0], a: [-1700, 1100], colores: [[0, "rgba(255,248,220,0.35)"], [1, "rgba(255,248,220,0)"]]}}]},
        brillo("te_rf", 900, -740, 2570, 60, 0.8, "255,250,230"));
    return l;
}

// ================================================================ la isla de noche, de lejos: la roca, el bloque de celdas, el faro, el agua y la ciudad
export function isla() {
    const l = [fondo("is_fondo", "#0a1222", 7000)];
    l.push({nombre: "is_cielo", en: [0, -2000], z: 6000, partes: [{nombre: "is_cie", rect: [-12000, -6000, 12000, 2000], color: "#0e1a30", borde: T0,
        degradado: {tipo: "lineal", de: [0, -6000], a: [0, 2000], colores: [[0, "#050912"], [1, "#22304c"]]}}]});
    l.push({nombre: "is_ciudad", en: [0, 30], z: 5800, partes: [{nombre: "is_cb", rect: [-9000, -120, 9000, 30], color: "#141c2a", borde: T0},
        ...Array.from({length: 90}, (_, i) => ({nombre: `is_cl${i}`, en: [-8800 + i * 196 + (i * 37) % 80, -80 + (i * 53) % 90], circulo: {r: 12, lados: 6}, color: i % 3 ? "#ffd890" : "#fff0c8", borde: T0}))]});
    l.push({nombre: "is_agua", en: [0, 0], z: -2000, solido: {tipo: "suelo", ancho: 20000, fondo: 7700, cuadros: 1, colores: ["#0e1c2e", "#0e1c2e"]}, color: "#0e1c2e"});
    // la roca de la isla (~180 × 500 m es enorme: aca va a escala de "maqueta" lejana; todo lo de la isla mantiene su proporcion)
    l.push({nombre: "is_roca", en: [0, 4], z: 3000, solido: {tipo: "terreno", ancho: 3200, fondo: 1400, cuadros: 18, picos: [{x: 0, z: 700, alto: 420, radio: 1300}, {x: -700, z: 600, alto: 260, radio: 700}],
        ruido: {alto: 50, semilla: 7}, bandas: [[0, "#3a3a34"], [120, "#4a4a40"], [300, "#56564a"]], roca: {color: "#2e2e2a"}}, color: "#4a4a40"});
    // el bloque de celdas (edificio largo y claro), el faro y la torre de agua
    l.push(caja("is_bloque", 80, -400, 3650, 1100, 230, 380, "#b8b4a4"), ...Array.from({length: 12}, (_, i) => ({nombre: `is_vn${i}`, en: [-420 + i * 90, -520], z: 3455, rot_y: 0.01, partes: [{nombre: `is_vn${i}_r`, rect: [-20, -40, 20, 40], color: i % 4 ? "#2a2e36" : "#e8d8a0", borde: T0}]})),
        caja("is_faro", -560, -380, 3600, 70, 330, 70, "#d8d4c8"), caja("is_faro_l", -560, -710, 3600, 90, 50, 90, "#e8e0b0"), brillo("is_faro_b", -560, -735, 3590, 260, 0.6, "255,240,200"),
        caja("is_tagua", 760, -360, 3500, 140, 160, 140, "#8a8a82"));
    // dos haces de reflector sobre el agua
    for (const [i, x, a] of [[0, -300, [[0, -20], [6000, 20, "suave"]]], [1, 500, [[0, 25], [6000, -15, "suave"]]]]) l.push({nombre: `is_hz${i}`, en: [x, -480], z: 3380, pivote: [0, 0], claves: {rotacion: a}, partes: [{nombre: `is_hz${i}_p`, poligono: [[0, 0], [-500, 700], [500, 700]], color: "#fff8dc", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, 0], a: [0, 700], colores: [[0, "rgba(255,248,220,0.3)"], [1, "rgba(255,248,220,0)"]]}}]});
    return l;
}

// ================================================================ la costa noreste de noche: rocas, la planta electrica, el agua; la balsa
export function costa({balsaEnAgua = true, haz = false} = {}) {
    const l = [fondo("co_fondo", "#0a1222")];
    l.push({nombre: "co_cielo", en: [0, -1500], z: 5000, partes: [{nombre: "co_cie", rect: [-8000, -4000, 8000, 1500], color: "#0e1a30", borde: T0,
        degradado: {tipo: "lineal", de: [0, -4000], a: [0, 1500], colores: [[0, "#050912"], [1, "#1a2640"]]}}]});
    l.push({nombre: "co_agua", en: [0, 4], z: 500, solido: {tipo: "suelo", ancho: 8000, fondo: 5000, cuadros: 1, colores: ["#10202e", "#10202e"]}, color: "#10202e"});
    // la orilla: terreno de rocas que baja al agua (de cerca a lejos sube)
    l.push({nombre: "co_rocas", en: [0, 6], z: -300, solido: {tipo: "terreno", ancho: 1600, fondo: 800, cuadros: 16, alturas: [[60, 40, 30, 40, 60], [10, 0, -10, 0, 10], [-30, -40, -40, -40, -30]],
        ruido: {alto: 26, semilla: 3}, bandas: [[-40, "#2a2a28"], [0, "#3a3a34"], [30, "#4a4a42"]], roca: {color: "#26262a"}}, color: "#3a3a34"});
    // la planta electrica: edificio con chimenea, a la izquierda
    l.push(caja("co_planta", -760, 0, 1100, 360, 260, 240, "#6a6660"), caja("co_chim", -680, -260, 1100, 40, 300, 40, "#5a5650"), brillo("co_pl", -640, -200, 970, 120, 0.25, "255,220,160"));
    if (balsaEnAgua) l.push(balsa("co_balsa", 140, -4, 900, {rot: 20}));
    // el reflector de la isla, lejos a la izquierda, barriendo el agua
    if (haz) l.push({nombre: "co_haz", en: [-1400, -500], z: 2600, pivote: [0, 0], claves: {rotacion: [[0, -8], [6000, 14, "suave"]]}, partes: [{nombre: "co_hz", poligono: [[0, 0], [900, 560], [1300, 380]], color: "#fff8dc", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, 0], a: [1100, 470], colores: [[0, "rgba(255,248,220,0.4)"], [1, "rgba(255,248,220,0)"]]}}]}, brillo("co_rf", -1400, -500, 2590, 50, 0.9, "255,250,230"));
    return l;
}
