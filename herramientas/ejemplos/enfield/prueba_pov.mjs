// Enfield, fase 1: prueba tecnica de primera persona (3D) con linterna.
//   0.0 s  negro; se enciende la linterna (parpadea)
//   1.6 s  camina por el pasillo (se mece); 4.6 s golpes: tiembla el cuadro
//   7.6 s  gira la cabeza a la derecha; la puerta del cuarto se abre sola
//  10.6 s  la silla se desliza sola; la linterna tiembla
//  13.4 s  voltea de golpe a la izquierda; 14.6 s portazo; se apaga la linterna
//  15.6 s  negro y rotulo
// Mundo: piso en y = 0 (y hacia abajo), z hacia adentro. 1 m = 200 px.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const r2 = (v) => Math.round(v * 100) / 100, T0 = "rgba(0,0,0,0)";
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const tramo = (t, a, b) => sv((t - a) / (b - a));
const DUR = 18000, PASO = 50, TS = Array.from({length: DUR / PASO + 1}, (_, i) => i * PASO);
// claves muestreadas de una funcion (quita las repetidas)
const pista = (f, d = 100) => { const l = TS.map((t) => [t, Math.round(f(t) * d) / d, "lineal"]); return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]); };

// ---------------------------------------------------------------- tiempos
const T = {prende: 1200, camina: 1600, golpes: 4600, para: 6600, giraDer: 7600, abre: 8600, empuja: 10000, silla: 10600, sillaFin: 13000, voltea: 13400, portazo: 14600, apaga: 14950, rotulo: 15600};

// ---------------------------------------------------------------- casa
const ANCHO = 120, ALTO = 480, PARED = {base: "#8a6c3a", raya: "#a07c40", zocalo: "#4a3324"};
const FOV = 62, D = 360 / Math.tan(FOV / 2 * Math.PI / 180);
const ojo = -330;

// tramo de pared plana (carton girado 90 grados: se extiende hacia +z), con papel tapiz a rayas y zocalo
function pared(n, x, z0, largo, {color = PARED} = {}) {
    const rayas = [];
    const h = largo / 2;   // anclado en el centro del tramo (en 3D se ordena y se oculta por el ancla)
    for (let u = 10; u < largo - 6; u += 26) rayas.push({nombre: `${n}_r${rayas.length}`, rect: [u - h, -ALTO, u + 7 - h, -40], color: color.raya, borde: T0});
    return {nombre: n, en: [x, 0], z: z0 + h, rot_y: 90, partes: [
        {nombre: n + "_f", rect: [-h, -ALTO, h, 0], color: color.base, borde: T0}, ...rayas,
        {nombre: n + "_z", rect: [-h, -40, h, 0], color: color.zocalo, borde: T0}]};
}
// una pared en tramos (el pintor ordena mejor piezas cortas)
const tramos = (n, x, z0, z1, paso = 100) => { const l = []; for (let z = z0; z < z1; z += paso) l.push(pared(`${n}${l.length}`, x, z, Math.min(paso, z1 - z))); return l; };

// hoja de puerta con bisagra en el ancla; rot_y 90 = cerrada (a lo largo de la pared, hacia +z)
function puerta(n, x, z, claves, {ancho = 160, alto = 400, color = "#cfc2a0", sombra = "#a89a78"} = {}) {
    const tablero = (i, x0, y0, x1, y1) => ({nombre: `${n}_t${i}`, rect: [x0, y0, x1, y1], color: sombra, borde: T0});
    return {nombre: n, en: [x, 0], z, rot_y: claves.rot_y[0][1], claves, partes: [
        {nombre: n + "_h", rect: [0, -alto, ancho, 0], color, borde: "#5c4a30"},
        tablero(1, 18, -alto + 20, ancho - 18, -alto + 170), tablero(2, 18, -alto + 195, ancho - 18, -30),
        {nombre: n + "_p", en: [ancho - 22, -190], circulo: {r: 8, lados: 12}, color: "#c9a24a", borde: "#6a5220"}]};
}
// marco oscuro de una puerta (el hueco) sobre la pared
const marco = (n, x, z, ancho = 160, alto = 400) => ({nombre: n, en: [x, 0], z, rot_y: 90, partes: [
    {nombre: n + "_m1", rect: [-12, -alto - 14, 0, 0], color: "#4a3a26", borde: T0}, {nombre: n + "_m2", rect: [ancho, -alto - 14, ancho + 12, 0], color: "#4a3a26", borde: T0},
    {nombre: n + "_m3", rect: [-12, -alto - 14, ancho + 12, -alto], color: "#4a3a26", borde: T0}]});

// muebles como solidos
const caja = (nombre, x, y, z, ancho, alto, fondo, color) => ({nombre, en: [x, y], z, solido: {tipo: "caja", ancho, alto, fondo}, color});

// la silla (de cocina, de madera): un objeto con partes solidas
function silla(n, x, z, claves) {
    const P = "#7a5232", pata = (i, dx, dz) => ({nombre: `${n}_p${i}`, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 10, alto: 92, fondo: 10}, color: P});
    return {nombre: n, en: [x, 0], z, claves, partes: [
        pata(1, -36, -36), pata(2, 36, -36), pata(3, -36, 36), pata(4, 36, 36),
        {nombre: n + "_a", en: [0, -92], solido: {tipo: "caja", ancho: 86, alto: 10, fondo: 86}, color: "#8a6040"},
        {nombre: n + "_e1", en: [-36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_e2", en: [36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_r", en: [0, -170], z: 38, solido: {tipo: "caja", ancho: 82, alto: 30, fondo: 8}, color: "#8a6040"}]};
}

// pasillo: de z -300 a 1000; cuarto a la derecha (puerta en z 420..580); puerta a la izquierda (z 700..860)
const PD = {z: 420, an: 160}, PI_ = {z: 700, an: 160};
const pasillo = [
    {nombre: "alfombra", en: [0, 0], z: -300, solido: {tipo: "suelo", ancho: ANCHO * 2, fondo: 1300, cuadros: 0}, color: "#5e3d2b"},
    ...Array.from({length: 13}, (_, i) => caja("techo" + i, 0, -ALTO, -300 + i * 100, ANCHO * 2 + 20, 12, 100, "#6a6458")),
    ...tramos("pi", -ANCHO, -300, PI_.z), ...tramos("pi_b", -ANCHO, PI_.z + PI_.an, 1000),
    ...tramos("pd", ANCHO, -300, PD.z), ...tramos("pd_b", ANCHO, PD.z + PD.an, 1000),
    // pared del fondo, de frente
    {nombre: "fondo", en: [0, 0], z: 1000, partes: [{nombre: "fondo_f", rect: [-ANCHO, -ALTO, ANCHO, 0], color: PARED.base, borde: T0},
        {nombre: "fondo_v", rect: [-50, -360, 50, -220], color: "#1c2436", borde: "#3a2a1a"}, {nombre: "fondo_vx", rect: [-3, -360, 3, -220], color: "#3a2a1a", borde: T0}]},
    marco("marco_d", ANCHO - 1, PD.z), marco("marco_i", -ANCHO + 1, PI_.z),
    // fondo oscuro muy lejos: tapa cualquier hueco entre piezas
    {nombre: "negro", en: [0, 3000], z: 4000, partes: [{nombre: "negro_f", rect: [-9000, -12000, 9000, 6000], color: "#07080b", borde: T0}]},
    // cuarto de la izquierda (a oscuras): piso, techo y paredes
    {nombre: "i_piso", en: [-370, 0], z: 600, solido: {tipo: "suelo", ancho: 500, fondo: 400}, color: "#2a221c"},
    ...Array.from({length: 4}, (_, i) => caja("i_techo" + i, -370, -ALTO, 600 + i * 100, 500, 12, 100, "#24221f")),
    {nombre: "i_izq", en: [-620, 0], z: 800, rot_y: 90, partes: [{nombre: "i_izq_f", rect: [-200, -ALTO, 200, 0], color: "#1e1a16", borde: T0}]},
    {nombre: "i_fondo", en: [-370, 0], z: 1000, partes: [{nombre: "i_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#1a1714", borde: T0}]},
    // mesita con telefono a la izquierda
    caja("mesita", -ANCHO + 30, 0, 120, 50, 150, 70, "#6a4a30"),
    {nombre: "telefono", en: [-ANCHO + 30, -150], z: 140, partes: [
        {nombre: "tel_b", poligono: [[-20, 0], [20, 0], [16, -22], [-16, -22]], color: "#2a2422", borde: T0},
        {nombre: "tel_d", en: [0, -12], circulo: {r: 9, lados: 14}, color: "#d8d0c0", borde: T0},
        {nombre: "tel_a", poligono: [[-24, -24], [24, -24], [22, -32], [-22, -32]], color: "#2a2422", borde: T0}]},
    // cuadro en la pared derecha: tiembla con los golpes
    {nombre: "cuadro", en: [ANCHO - 2, -300], z: 240, rot_y: 90, pivote: [45, 0], claves: {rotacion: (() => {
        const k = [[0, 0, "mantener"]]; [0, 420, 840].forEach((d) => { const t = T.golpes + d; k.push([t, 0, "lineal"], [t + 60, 4, "lineal"], [t + 140, -3, "lineal"], [t + 240, 1.5, "suave"], [t + 380, 0, "mantener"]); });
        k.push([T.portazo, 0, "lineal"], [T.portazo + 80, -6, "lineal"], [T.portazo + 200, 5, "suave"], [T.portazo + 500, -2]); return k; })()},
        partes: [{nombre: "cuadro_m", rect: [0, -60, 90, 60], color: "#3a2a1a", borde: T0}, {nombre: "cuadro_f", rect: [8, -52, 82, 52], color: "#4f6a5a", borde: T0},
            {nombre: "cuadro_c", poligono: [[8, 52], [30, 10], [50, 30], [82, -10], [82, 52]], color: "#2e3e36", borde: T0}]},
];

// cuarto de la derecha (de las ninas): x 120..620, z 380..780
const cuarto = [
    {nombre: "c_piso", en: [370, 0], z: 380, solido: {tipo: "suelo", ancho: 500, fondo: 400}, color: "#6b5a48"},
    // (las paredes grandes se anclan en su centro: en 3D se ordenan por la profundidad del ancla)
    {nombre: "c_fondo", en: [370, 0], z: 780, partes: [{nombre: "c_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#3e444e", borde: T0},
        {nombre: "c_fondo_z", rect: [-250, -40, 250, 0], color: "#3c3a3a", borde: T0}]},
    ...Array.from({length: 4}, (_, i) => caja("c_techo" + i, 370, -ALTO, 380 + i * 100, 500, 12, 100, "#5c6068")),
    {nombre: "c_der", en: [620, 0], z: 580, rot_y: 90, partes: [{nombre: "c_der_f", rect: [-200, -ALTO, 200, 0], color: "#3a404a", borde: T0},
        // ventana con luz de luna
        {nombre: "c_ven", rect: [-90, -380, 90, -170], color: "#9fb4d6", borde: "#2c2a2a", mezcla: "pantalla"},
        {nombre: "c_ven_x", rect: [-4, -380, 4, -170], color: "#2c2a2a", borde: T0}, {nombre: "c_ven_y", rect: [-90, -279, 90, -271], color: "#2c2a2a", borde: T0}]},
    caja("cama", 530, 0, 470, 170, 70, 260, "#8a96a8"),
    caja("cama_cab", 530, -70, 450, 170, 90, 16, "#5a4a3a"),
    caja("comoda", 200, 0, 740, 120, 150, 50, "#5e4632"),
];

// la silla se desliza sola (de izquierda a derecha, con un tironcito)
// (se mueve en +z: en pantalla cruza de derecha a izquierda, a traves de la luz)
const Z0 = 540, Z1 = 650;
const laSilla = silla("silla", 330, Z0, {z: [[0, Z0, "mantener"], [T.silla, Z0, "entrar"], [T.silla + 600, Z0 + 10, "suave"], [T.silla + 1100, Z0 + 16, "entrar"], [T.sillaFin, Z1, "salir"], [T.sillaFin + 200, Z1 + 4]],
    rot_y: [[0, 0, "mantener"], [T.silla, 0, "suave"], [T.sillaFin, -14, "salir"], [T.sillaFin + 200, -15]]});

// puertas
const pDer = puerta("puerta_d", ANCHO, PD.z, {rot_y: [[0, 76, "mantener"], [T.abre, 76, "entrar"], [T.abre + 500, 70, "suave"], [T.abre + 1400, 28, "salir"], [T.abre + 1700, 24]]});
const pIzq = puerta("puerta_i", -ANCHO, PI_.z, {rot_y: [[0, 152, "mantener"], [T.voltea + 500, 152, "entrar"], [T.portazo, 90, "lineal"], [T.portazo + 70, 95, "suave"], [T.portazo + 180, 90]]});

// ---------------------------------------------------------------- camara
const camZ = (z) => r2(z + D);
const pasos = (t) => { const u = tramo(t, T.camina, T.para), v = t > T.camina && t < T.para + 200 ? 1 : 0; return {z: -260 + 590 * (u < 1 ? (u * 0.15 + 0.85 * sv(u)) : 1), bob: v * Math.sin((t - T.camina) / 600 * Math.PI * 2), sway: v * Math.sin((t - T.camina) / 1200 * Math.PI * 2)}; };
const giro = (t) => {
    let g = 0;
    g += 6 * Math.sin(t / 1700) * (t < T.giraDer ? 1 : 0.2);           // mira un poco a los lados mientras camina
    g += 72 * tramo(t, T.giraDer, T.giraDer + 1000);                    // gira a la derecha
    g -= 92 * tramo(t, T.voltea, T.voltea + 320);                       // voltea de golpe a la izquierda
    return g;
};
const camara = {
    centro: [0, ojo], fov: FOV,
    claves: {
        z: pista((t) => camZ(pasos(t).z + 170 * tramo(t, T.empuja, T.empuja + 1600) - 110 * tramo(t, T.voltea, T.voltea + 300)), 10),
        x: pista((t) => 40 * tramo(t, T.empuja, T.empuja + 1600) - 40 * tramo(t, T.voltea, T.voltea + 300), 10),
        y: pista((t) => ojo + 7 * Math.abs(pasos(t).bob) - 3, 10),
        giro_y: pista(giro, 10),
        giro_x: pista((t) => -2 - 4 * tramo(t, T.abre, T.abre + 1500) + 4 * tramo(t, T.voltea, T.voltea + 300), 10),
        giro_z: pista((t) => 0.9 * pasos(t).sway, 100),
    },
    temblor: [{desde: T.portazo, hasta: T.portazo + 700, amplitud: 14, decae: true}, {desde: T.golpes, hasta: T.golpes + 1100, amplitud: 2}],
};

// ---------------------------------------------------------------- linterna (en pantalla, 720 x 1280)
// luz(t): donde apunta en la pantalla (x, y), tamano e, intensidad i
const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const z1 = azar(7), ruido = Array.from({length: DUR / 100 + 80}, () => z1() - 0.5);
const tiembla = (t) => { const i = Math.floor(t / 100), f = (t % 100) / 100; return ruido[i] * (1 - f) + ruido[i + 1] * f; };
function luz(t) {
    // a donde apunta (pantalla), de punto en punto; mientras camina, barre a los lados
    const P = [[0, 360, 600], [T.giraDer, 370, 600], [T.abre, 520, 560], [T.abre + 900, 560, 600], [T.empuja + 300, 430, 680], [T.silla, 330, 850], [T.silla + 1100, 320, 850], [T.sillaFin, 190, 850], [T.voltea, 200, 840], [T.voltea + 400, 310, 620], [T.portazo, 300, 620], [DUR, 300, 620]];
    let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++;
    const u = sv((t - P[k][0]) / (P[k + 1][0] - P[k][0]));
    let x = P[k][1] + (P[k + 1][1] - P[k][1]) * u, y = P[k][2] + (P[k + 1][2] - P[k][2]) * u;
    const barre = 1 - tramo(t, T.para, T.giraDer);
    x += 70 * Math.sin(t / 1300) * barre; y += 30 * Math.sin(t / 900) * barre;
    const miedo = t > T.silla ? 1 : 0.25;
    x += 26 * miedo * tiembla(t); y += 22 * miedo * tiembla(t + 3700);
    x += 10 * Math.abs(pasos(t).bob) * 0; y += 10 * Math.abs(pasos(t).bob);
    // parpadeo al prender y al apagarse
    const on = (a, l) => l.reduce((v, [d, b]) => (t >= a + d ? b : v), 0);
    let i = t < T.prende ? 0 : on(T.prende, [[0, 0.6], [70, 0], [160, 1], [240, 0.3], [300, 1]]);
    if (t >= T.apaga) i = on(T.apaga, [[0, 0.3], [90, 1], [160, 0.15], [260, 0.6], [330, 0]]);
    return {x, y, e: 1, i};
}
const OSC = (a) => `rgba(2,3,8,${a})`, GR = 4000, R = 270;
const velo = {nombre: "velo", pantalla: true, en: [360, 600], pivote: [0, 0], rect: [-GR, -GR, GR, GR], color: OSC(0.95), borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, OSC(0)], [0.4, OSC(0.05)], [0.7, OSC(0.5)], [0.9, OSC(0.88)], [1, OSC(0.95)]]},
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10)}};
const apaga = {nombre: "apaga", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: OSC(1), borde: T0, claves: {opacidad: pista((t) => 1 - luz(t).i)}};
const calido = {nombre: "calido", pantalla: true, en: [360, 600], pivote: [0, 0], circulo: {r: R, lados: 40}, color: "#ffd9a0", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, "rgba(255,214,150,0.18)"], [0.5, "rgba(255,190,120,0.07)"], [1, "rgba(255,170,100,0)"]]},
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10), opacidad: pista((t) => luz(t).i, 100)}};
// vineta: oscurece los bordes de la pantalla
const vineta = {nombre: "vineta", pantalla: true, en: [360, 640], pivote: [0, 0], rect: [-500, -800, 500, 800], color: T0, borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: 820, colores: [[0, OSC(0)], [0.6, OSC(0)], [1, OSC(0.7)]]}};

// la mano con la linterna (abajo a la derecha), apunta a la luz
const MX = 560, MY = 1190;
const apunta = (t) => { const l = luz(t); return Math.max(-40, Math.min(10, Math.atan2(l.x - MX, -(l.y - MY)) * 180 / Math.PI)); };
const mano = {nombre: "mano", pantalla: true, en: [MX, MY], pivote: [0, 0], claves: {
    rotacion: pista(apunta, 10), x: pista((t) => MX + 8 * tiembla(t) * (t > T.silla ? 1 : 0.3), 10), y: pista((t) => MY + 12 * Math.abs(pasos(t).bob), 10)},
    partes: [
        // manga de chaleco de lana
        {nombre: "manga", poligono: [[-62, 40], [58, 30], [120, 300], [-30, 320]], color: "#3e4a32", borde: "#232a1c"},
        {nombre: "puno", poligono: [[-64, 30], [60, 20], [66, 62], [-58, 74]], color: "#323c28", borde: "#232a1c"},
        // linterna
        {nombre: "lint", poligono: [[-21, 10], [21, 10], [21, -150], [-21, -150]], color: "#55595f", borde: "#26282c"},
        {nombre: "lint_b", poligono: [[-12, 8], [-5, 8], [-5, -148], [-12, -148]], color: "#7f858d", borde: T0},
        {nombre: "lint_c", poligono: [[-26, -150], [26, -150], [34, -205], [-34, -205]], color: "#686c73", borde: "#26282c"},
        {nombre: "lint_v", poligono: [[-34, -205], [34, -205], [30, -214], [-30, -214]], color: "#fff1c8", borde: T0, mezcla: "suma"},
        // mano que la aprieta
        {nombre: "palma", poligono: [[-44, -10], [-38, -78], [-6, -96], [40, -86], [48, -20], [30, 26], [-30, 30]], color: "#d9a882", borde: "#7a4e36"},
        {nombre: "dedo1", poligono: [[-40, -76], [26, -86], [32, -70], [-38, -58]], color: "#cf9c77", borde: "#7a4e36"},
        {nombre: "dedo2", poligono: [[-42, -52], [30, -60], [34, -44], [-42, -34]], color: "#cf9c77", borde: "#7a4e36"},
        {nombre: "dedo3", poligono: [[-42, -28], [30, -36], [32, -20], [-40, -10]], color: "#cf9c77", borde: "#7a4e36"},
        {nombre: "pulgar", poligono: [[20, -40], [40, -110], [26, -124], [8, -96], [6, -40]], color: "#d9a882", borde: "#7a4e36"},
    ]};

// ---------------------------------------------------------------- escena
const texto = (texto, desde, hasta, fy, tamano, extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color: "#e8e2d4", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 300, fuente: "serif", sombra: "rgba(0,0,0,0.9)", resplandor: 6, ...extra});
const escena = {
    tipo: "escena", nombre: "Prueba: primera persona", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
    estilo: {papel: {intensidad: 0.1, fibras: 0.3, escala: 1}},
    tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.6], intensidad: 0.45, ambiente: 0.55, cartones: true}},
    camara: {tamano: [720, 1280], ...camara},
    objetos: [...pasillo, ...cuarto, laSilla, pDer, pIzq, ...(process.env.VER ? [mano] : [calido, velo, vineta, mano, apaga])],
    efectos: [],
    dialogos: [
        texto("toc", T.golpes + 30, T.golpes + 900, 0.3, 30, {color: "#b8b0a0"}), texto("toc", T.golpes + 450, T.golpes + 1300, 0.34, 30, {color: "#b8b0a0"}), texto("toc", T.golpes + 870, T.golpes + 1700, 0.38, 30, {color: "#b8b0a0"}),
        texto("Enfield, Londres. 1977.", T.rotulo, DUR, 0.47, 44),
        texto("Prueba de primera persona · sin sonido", T.rotulo + 800, DUR, 0.54, 24, {color: "#8a8478", fuente: "sans"}),
    ],
};
fs.writeFileSync(path.join(DIR, "prueba_pov.json"), JSON.stringify(escena));
console.log("prueba_pov.json", DUR, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB,", escena.objetos.length, "objetos");
