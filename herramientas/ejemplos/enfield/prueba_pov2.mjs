// Enfield, pasada de calidad de la prueba de primera persona (mismo guion que prueba_pov.mjs):
//   1. luz que sale de la camara (la direccion de la luz de la escena sigue a la mirada) y oscuridad por distancia
//   2. polvo flotando (motas en 3D que solo se ven dentro de la luz)
//   3. texturas de los 70: papel tapiz con rombos, molduras, zocalo, puertas con tableros y vetas, alfombra,
//      radiador, interruptor, lampara de techo, cuadros y ventana con cortinas al fondo
//   4. mano mejor dibujada (dos tonos, nudillos, una, manga de lana) con el reflejo calido de la linterna
//   5. camara humana: respira quieta, se pasa un poco al girar y vuelve; barrido en el giro brusco
//   6. acabado de pelicula vieja (estilo.pantalla: grano, parpadeo, vineta, aberracion)
// Mundo: piso en y = 0 (y hacia abajo), z hacia adentro. 1 m = 200 px.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {curva} from "../anime/dibujo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, T0 = "rgba(0,0,0,0)";
const P2 = (l) => l.map(([x, y]) => [r1(x), r1(y)]);
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const tramo = (t, a, b) => sv((t - a) / (b - a));
// se pasa un poco y vuelve (como una cabeza que gira)
const pasa = (t, a, b, c = 1.2) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))), v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
const DUR = 18000;
// claves muestreadas de una funcion cada `paso` ms (quita las repetidas)
const pista = (f, d = 100, paso = 50) => { const TS = Array.from({length: DUR / paso + 1}, (_, i) => i * paso);
    const l = TS.map((t) => [t, Math.round(f(t) * d) / d, "lineal"]); return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]); };
const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// ---------------------------------------------------------------- tiempos (los mismos de la prueba 1)
const T = {prende: 1200, camina: 1600, golpes: 4600, para: 6600, giraDer: 7600, abre: 8600, empuja: 10000, silla: 10600, sillaFin: 13000, voltea: 13400, portazo: 14600, apaga: 14950, rotulo: 15600};

// ---------------------------------------------------------------- camara
const FOV = 62, D = 360 / Math.tan(FOV / 2 * Math.PI / 180), ojo = -330;
const camZ = (z) => r2(z + D);
const pasos = (t) => { const u = tramo(t, T.camina, T.para), v = t > T.camina && t < T.para + 200 ? 1 : 0; return {z: -260 + 590 * (u < 1 ? (u * 0.15 + 0.85 * sv(u)) : 1), bob: v * Math.sin((t - T.camina) / 600 * Math.PI * 2), sway: v * Math.sin((t - T.camina) / 1200 * Math.PI * 2), anda: v}; };
const respira = (t) => (1 - pasos(t).anda) * Math.sin(t / 3400 * Math.PI * 2);
const gy = (t) => 6 * Math.sin(t / 1700) * (t < T.giraDer ? 1 : 0.2) + 72 * pasa(t, T.giraDer, T.giraDer + 1100, 0.9) - 92 * pasa(t, T.voltea, T.voltea + 380, 1.6);
const gx = (t) => -2 - 4 * tramo(t, T.abre, T.abre + 1500) + 4 * tramo(t, T.voltea, T.voltea + 300) + 0.45 * respira(t);
const camX = (t) => 40 * tramo(t, T.empuja, T.empuja + 1600) - 40 * tramo(t, T.voltea, T.voltea + 300);
const camZm = (t) => pasos(t).z + 170 * tramo(t, T.empuja, T.empuja + 1600) - 110 * tramo(t, T.voltea, T.voltea + 300);
const camara = {
    centro: [0, ojo], fov: FOV,
    claves: {
        z: pista((t) => camZ(camZm(t)), 10), x: pista(camX, 10),
        y: pista((t) => ojo + 7 * Math.abs(pasos(t).bob) - 3 + 2.4 * respira(t), 10),
        giro_y: pista(gy, 10), giro_x: pista(gx, 100), giro_z: pista((t) => 0.9 * pasos(t).sway + 0.25 * respira(t), 100),
    },
    temblor: [{desde: T.portazo, hasta: T.portazo + 700, amplitud: 14, decae: true}, {desde: T.golpes, hasta: T.golpes + 1100, amplitud: 2}],
};
// oscuridad por distancia a la camara (0 cerca .. 0.9 lejos), muestreada cada 200 ms
const niebla = (x, z) => pista((t) => { const d = Math.hypot(x - camX(t), z - camZm(t)); return Math.min(0.75, Math.max(0, (d - 380) / 1300)) ; }, 100, 200);

// ---------------------------------------------------------------- linterna (pantalla 720 x 1280)
const z1 = azar(7), ruido = Array.from({length: DUR / 100 + 80}, () => z1() - 0.5);
const tiembla = (t) => { const i = Math.floor(t / 100), f = (t % 100) / 100; return ruido[i] * (1 - f) + ruido[i + 1] * f; };
function luz(t) {
    const P = [[0, 360, 600], [T.giraDer, 370, 600], [T.abre, 520, 560], [T.abre + 900, 560, 600], [T.empuja + 300, 430, 680], [T.silla, 330, 870], [T.silla + 1100, 320, 870], [T.sillaFin, 190, 870], [T.voltea, 200, 860], [T.voltea + 400, 310, 620], [T.portazo, 300, 620], [DUR, 300, 620]];
    let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++;
    const u = sv((t - P[k][0]) / (P[k + 1][0] - P[k][0]));
    let x = P[k][1] + (P[k + 1][1] - P[k][1]) * u, y = P[k][2] + (P[k + 1][2] - P[k][2]) * u;
    const barre = 1 - tramo(t, T.para, T.giraDer);
    x += 70 * Math.sin(t / 1300) * barre; y += 30 * Math.sin(t / 900) * barre;
    const miedo = t > T.silla ? 1 : 0.25;
    x += 26 * miedo * tiembla(t); y += 22 * miedo * tiembla(t + 3700) + 10 * Math.abs(pasos(t).bob) + 3 * respira(t);
    const on = (a, l) => l.reduce((v, [d, b]) => (t >= a + d ? b : v), 0);
    let i = t < T.prende ? 0 : on(T.prende, [[0, 0.6], [70, 0], [160, 1], [240, 0.3], [300, 1]]);
    if (t >= T.apaga) i = on(T.apaga, [[0, 0.3], [90, 1], [160, 0.15], [260, 0.6], [330, 0]]);
    // la pila: un parpadeo muy leve todo el tiempo
    if (i === 1) i = 0.96 + 0.04 * Math.sin(t / 37) * Math.sin(t / 113);
    return {x, y, i};
}
// la luz de la escena va hacia donde mira la camara (un poco hacia abajo y a la izquierda: la linterna va en la mano derecha)
const DIRL = (t) => { const a = (gy(t) - 4) * Math.PI / 180, b = (gx(t) - 6) * Math.PI / 180; return [r2(Math.sin(a) * Math.cos(b)), r2(-Math.sin(b)), r2(Math.cos(a) * Math.cos(b))]; };
const luzEscena = {direccion: DIRL(0), intensidad: 0.9, ambiente: 0.34, cartones: true, color: "#ffe2b8",
    claves: {direccion: Array.from({length: DUR / 100 + 1}, (_, i) => [i * 100, DIRL(i * 100)]), intensidad: pista((t) => 0.9 * luz(t).i, 100, 100)}};

// ---------------------------------------------------------------- casa
const ANCHO = 120, ALTO = 480;
const TAPIZ = {base: "#7a5e30", raya: "#8d6e38", rombo: "#5f4824", punto: "#a3864c", moldura: "#4b3720", zocalo: "#3d2a1d", bisel: "#5a4330"};
const NEGRO = "#040507";
// tramo de pared (carton girado 90: se extiende hacia +z), anclado en su centro, con papel tapiz de rayas y rombos
function pared(n, x, z0, largo) {
    const h = largo / 2, p = [{nombre: n + "_f", rect: [-h, -ALTO, h, 0], color: TAPIZ.base, borde: T0}];
    const dentro = (u) => u > 1 && u < largo - 1;
    for (const u0 of [0, 50]) for (const du of [3, 9]) { const u = u0 + du; if (dentro(u)) p.push({nombre: `${n}_r${p.length}`, rect: [u - h, -ALTO + 36, u + 2 - h, -46], color: TAPIZ.raya, borde: T0}); }
    for (const u of [25, 75]) { if (!dentro(u - 7) || !dentro(u + 7)) continue;
        for (let y = -420 + (u === 75 ? 30 : 0); y < -70; y += 60) {
            p.push({nombre: `${n}_d${p.length}`, poligono: [[u - h, y - 12], [u - h + 7, y], [u - h, y + 12], [u - h - 7, y]], color: TAPIZ.rombo, borde: T0});
            p.push({nombre: `${n}_o${p.length}`, en: [u - h, y], circulo: {r: 2, lados: 8}, color: TAPIZ.punto, borde: T0}); } }
    p.push({nombre: n + "_m", rect: [-h, -ALTO + 28, h, -ALTO + 36], color: TAPIZ.moldura, borde: T0},
        {nombre: n + "_z", rect: [-h, -46, h, 0], color: TAPIZ.zocalo, borde: T0}, {nombre: n + "_b", rect: [-h, -48, h, -43], color: TAPIZ.bisel, borde: T0},
        {nombre: n + "_n", rect: [-h, -ALTO, h, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z0 + h)}});
    return {nombre: n, en: [x, 0], z: z0 + h, rot_y: 90, partes: p};
}
const tramos = (n, x, z0, z1, paso = 100) => { const l = []; for (let z = z0; z < z1; z += paso) l.push(pared(`${n}${l.length}`, x, z, Math.min(paso, z1 - z))); return l; };

// hoja de puerta con bisagra en el ancla; rot_y 90 = cerrada. Tableros en relieve y vetas
function puerta(n, x, z, claves, {ancho = 160, alto = 400} = {}) {
    const C = {hoja: "#b9a986", sombra: "#8a7b5c", luz: "#d3c4a2", veta: "#a49372"}, p = [{nombre: n + "_h", rect: [0, -alto, ancho, 0], color: C.hoja, borde: "#4e3f28"}];
    const tablero = (i, x0, y0, x1, y1) => {
        p.push({nombre: `${n}_t${i}a`, rect: [x0, y0, x1, y1], color: C.sombra, borde: T0},
            {nombre: `${n}_t${i}b`, rect: [x0 + 5, y0 + 5, x1 - 5, y1 - 5], color: C.hoja, borde: T0},
            {nombre: `${n}_t${i}c`, rect: [x0, y0, x1, y0 + 3], color: C.luz, borde: T0}, {nombre: `${n}_t${i}d`, rect: [x0, y0, x0 + 3, y1], color: C.luz, borde: T0});
        for (let k = 0; k < 3; k++) { const vx = x0 + 14 + k * (x1 - x0 - 28) / 2; p.push({nombre: `${n}_t${i}v${k}`, poligono: P2([[vx, y0 + 12], [vx + 1.6, y0 + 12], [vx + 4, (y0 + y1) / 2], [vx + 1.4, y1 - 12], [vx - 0.2, y1 - 12], [vx + 2.4, (y0 + y1) / 2]]), color: C.veta, borde: T0}); }
    };
    tablero(1, 18, -alto + 20, ancho - 18, -alto + 170); tablero(2, 18, -alto + 195, ancho - 18, -30);
    p.push({nombre: n + "_pl", rect: [ancho - 30, -214, ancho - 14, -166], color: "#8f7434", borde: "#4a3a18"},
        {nombre: n + "_p", en: [ancho - 22, -194], circulo: {r: 8, lados: 14}, color: "#c9a24a", borde: "#5a4418"},
        {nombre: n + "_pb", en: [ancho - 24, -197], circulo: {r: 3, lados: 8}, color: "#f0d690", borde: T0},
        {nombre: n + "_cl", rect: [ancho - 23.5, -180, ancho - 20.5, -172], color: "#1a1408", borde: T0},
        {nombre: n + "_n", rect: [0, -alto, ancho, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z + 70)}});
    return {nombre: n, en: [x, 0], z, rot_y: claves.rot_y[0][1], claves, partes: p};
}
// marco de una puerta con moldura (dos tonos)
const marco = (n, x, z, ancho = 160, alto = 400) => ({nombre: n, en: [x, 0], z: z + ancho / 2, rot_y: 90, partes: [
    {nombre: n + "_m1", rect: [-ancho / 2 - 16, -alto - 18, -ancho / 2, 0], color: "#5a4630", borde: T0}, {nombre: n + "_m2", rect: [ancho / 2, -alto - 18, ancho / 2 + 16, 0], color: "#5a4630", borde: T0},
    {nombre: n + "_m3", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, -alto], color: "#5a4630", borde: T0},
    {nombre: n + "_m4", rect: [-ancho / 2 - 16, -alto - 18, -ancho / 2 - 12, 0], color: "#77603f", borde: T0}, {nombre: n + "_m5", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, -alto - 14], color: "#77603f", borde: T0},
    {nombre: n + "_n", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z + ancho / 2)}}]});
const caja = (nombre, x, y, z, ancho, alto, fondo, color, extra = {}) => ({nombre, en: [x, y], z, solido: {tipo: "caja", ancho, alto, fondo}, color, ...extra});

function silla(n, x, z, claves) {
    const P = "#6e4a2c", pata = (i, dx, dz) => ({nombre: `${n}_p${i}`, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 10, alto: 92, fondo: 10}, color: P});
    return {nombre: n, en: [x, 0], z, claves, partes: [
        pata(1, -36, -36), pata(2, 36, -36), pata(3, -36, 36), pata(4, 36, 36),
        {nombre: n + "_tr", en: [0, -30], z: -36, solido: {tipo: "caja", ancho: 72, alto: 5, fondo: 5}, color: P},
        {nombre: n + "_a", en: [0, -92], solido: {tipo: "caja", ancho: 86, alto: 10, fondo: 86}, color: "#86603e"},
        {nombre: n + "_e1", en: [-36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_e2", en: [36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_r", en: [0, -170], z: 38, solido: {tipo: "caja", ancho: 82, alto: 30, fondo: 8}, color: "#86603e"},
        {nombre: n + "_r2", en: [0, -130], z: 38, solido: {tipo: "caja", ancho: 72, alto: 8, fondo: 6}, color: P}]};
}

const PD = {z: 420, an: 160}, PI_ = {z: 700, an: 160};
const pasillo = [
    {nombre: "negro", en: [0, 3000], z: 4000, partes: [{nombre: "negro_f", rect: [-9000, -12000, 9000, 6000], color: "#07080b", borde: T0}]},
    {nombre: "alfombra", en: [0, 0], z: -300, solido: {tipo: "suelo", ancho: ANCHO * 2, fondo: 1300, cuadros: 26, colores: ["#4e3222", "#563726"]}, color: "#523424"},
    ...Array.from({length: 13}, (_, i) => caja("techo" + i, 0, -ALTO, -300 + i * 100, ANCHO * 2 + 20, 12, 100, "#5e594f")),
    ...tramos("pi", -ANCHO, -300, PI_.z), ...tramos("pi_b", -ANCHO, PI_.z + PI_.an, 1000),
    ...tramos("pd", ANCHO, -300, PD.z), ...tramos("pd_b", ANCHO, PD.z + PD.an, 1000),
    // pared del fondo con una ventana y cortinas; afuera, la luna
    {nombre: "fondo", en: [0, 0], z: 1000, partes: [
        {nombre: "fondo_f", rect: [-ANCHO, -ALTO, ANCHO, 0], color: TAPIZ.base, borde: T0},
        {nombre: "fondo_z", rect: [-ANCHO, -46, ANCHO, 0], color: TAPIZ.zocalo, borde: T0},
        {nombre: "fondo_v", rect: [-52, -370, 52, -210], color: "#1d2a44", borde: "#3a2a1a", degradado: {tipo: "lineal", de: [0, -370], a: [0, -210], colores: [[0, "#2c3e62"], [1, "#141c30"]]}},
        {nombre: "fondo_lu", en: [22, -335], circulo: {r: 9, lados: 16}, color: "#e8eef8", borde: T0, mezcla: "suma"},
        {nombre: "fondo_vx", rect: [-3, -370, 3, -210], color: "#2e2216", borde: T0}, {nombre: "fondo_vy", rect: [-52, -293, 52, -287], color: "#2e2216", borde: T0},
        {nombre: "fondo_c1", poligono: [[-70, -385], [-34, -385], [-44, -300], [-36, -195], [-74, -195]], color: "#6b2f26", borde: T0},
        {nombre: "fondo_c2", poligono: [[70, -385], [34, -385], [44, -300], [36, -195], [74, -195]], color: "#6b2f26", borde: T0},
        {nombre: "fondo_cr", rect: [-80, -392, 80, -385], color: "#3a2a1a", borde: T0},
        {nombre: "fondo_n", rect: [-ANCHO, -ALTO, ANCHO, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(0, 1000)}}]},
    {nombre: "fondo_brillo", en: [0, -290], z: 990, partes: [{nombre: "fondo_br", circulo: {r: 120, lados: 30}, color: "#8aa6d8", borde: T0, mezcla: "suma",
        degradado: {tipo: "radial", centro: [0, 0], radio: 120, colores: [[0, "rgba(120,150,210,0.22)"], [1, "rgba(80,110,180,0)"]]}}]},
    marco("marco_d", ANCHO - 1, PD.z), marco("marco_i", -ANCHO + 1, PI_.z),
    // cuarto de la izquierda (a oscuras)
    {nombre: "i_piso", en: [-370, 0], z: 600, solido: {tipo: "suelo", ancho: 500, fondo: 400}, color: "#2a221c"},
    ...Array.from({length: 4}, (_, i) => caja("i_techo" + i, -370, -ALTO, 600 + i * 100, 500, 12, 100, "#24221f")),
    {nombre: "i_izq", en: [-620, 0], z: 800, rot_y: 90, partes: [{nombre: "i_izq_f", rect: [-200, -ALTO, 200, 0], color: "#1e1a16", borde: T0}]},
    {nombre: "i_fondo", en: [-370, 0], z: 1000, partes: [{nombre: "i_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#1a1714", borde: T0}]},
    // mesita con telefono de disco
    {nombre: "mesita", en: [-ANCHO + 30, 0], z: 120, partes: [
        {nombre: "me_t", en: [0, -142], solido: {tipo: "caja", ancho: 56, alto: 8, fondo: 76}, color: "#6a4a30"},
        ...[[-22, -30], [22, -30], [-22, 30], [22, 30]].map(([dx, dz], i) => ({nombre: "me_p" + i, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 6, alto: 142, fondo: 6}, color: "#553a24"})),
        {nombre: "me_c", en: [0, -100], solido: {tipo: "caja", ancho: 50, alto: 22, fondo: 70}, color: "#5e4129"}]},
    {nombre: "telefono", en: [-ANCHO + 30, -150], z: 140, partes: [
        {nombre: "tel_b", poligono: [[-20, 0], [20, 0], [16, -22], [-16, -22]], color: "#2a2422", borde: T0},
        {nombre: "tel_d", en: [0, -12], circulo: {r: 9, lados: 14}, color: "#d8d0c0", borde: T0}, {nombre: "tel_dc", en: [0, -12], circulo: {r: 3, lados: 8}, color: "#2a2422", borde: T0},
        {nombre: "tel_a", poligono: [[-24, -24], [24, -24], [22, -32], [-22, -32]], color: "#2a2422", borde: T0}]},
    // radiador en la pared izquierda
    {nombre: "radiador", en: [-ANCHO + 12, -24], z: 400, partes: [
        ...Array.from({length: 9}, (_, i) => ({nombre: "ra" + i, en: [0, 0], z: -48 + i * 12, solido: {tipo: "caja", ancho: 14, alto: 104, fondo: 7}, color: "#b4ab98"})),
        {nombre: "ra_t", en: [0, -100], solido: {tipo: "caja", ancho: 10, alto: 6, fondo: 104}, color: "#a29a88"}]},
    // lampara de techo (apagada)
    {nombre: "lampara", en: [0, -400], z: 300, partes: [
        {nombre: "la_c", en: [0, -26], solido: {tipo: "caja", ancho: 3, alto: 54, fondo: 3}, color: "#2a2622"},
        {nombre: "la_p", en: [0, 0], solido: {tipo: "cilindro", radio: 34, alto: 26, lados: 14}, color: "#a58a5c"},
        {nombre: "la_f", en: [0, 4], solido: {tipo: "esfera", radio: 9, divisiones: 8}, color: "#d8d2c0"}]},
    // interruptor junto a la puerta del cuarto
    {nombre: "interruptor", en: [ANCHO - 1.5, -250], z: 395, rot_y: 90, partes: [{nombre: "int_p", rect: [-11, -18, 11, 18], color: "#d6ccb4", borde: "#6a5e48"}, {nombre: "int_t", rect: [-3, -8, 3, 4], color: "#8a7e66", borde: T0}]},
    // cuadros: el de la derecha tiembla con los golpes
    {nombre: "cuadro", en: [ANCHO - 2, -300], z: 240, rot_y: 90, pivote: [45, 0], claves: {rotacion: (() => {
        const k = [[0, 0, "mantener"]]; [0, 420, 840].forEach((d) => { const t = T.golpes + d; k.push([t, 0, "lineal"], [t + 60, 4, "lineal"], [t + 140, -3, "lineal"], [t + 240, 1.5, "suave"], [t + 380, 0, "mantener"]); });
        k.push([T.portazo, 0, "lineal"], [T.portazo + 80, -6, "lineal"], [T.portazo + 200, 5, "suave"], [T.portazo + 500, -2]); return k; })()},
        partes: [{nombre: "cuadro_m", rect: [0, -60, 90, 60], color: "#3a2a1a", borde: T0}, {nombre: "cuadro_ml", rect: [0, -60, 90, -56], color: "#6a5232", borde: T0},
            {nombre: "cuadro_f", rect: [8, -52, 82, 52], color: "#4f6a5a", borde: T0}, {nombre: "cuadro_s", rect: [8, -52, 82, 10], color: "#6c8478", borde: T0},
            {nombre: "cuadro_c", poligono: [[8, 52], [30, 10], [50, 30], [82, -10], [82, 52]], color: "#2e3e36", borde: T0},
            {nombre: "cuadro_n", rect: [0, -60, 90, 60], color: NEGRO, borde: T0, claves: {opacidad: niebla(ANCHO, 285)}}]},
    {nombre: "cuadro2", en: [-ANCHO + 2, -310], z: 20, rot_y: 90, partes: [
        {nombre: "cu2_m", rect: [-40, -50, 40, 50], color: "#2e2418", borde: T0}, {nombre: "cu2_f", rect: [-33, -43, 33, 43], color: "#a89c84", borde: T0},
        {nombre: "cu2_o", en: [0, -6], circulo: {r: 20, lados: 16}, color: "#5a4a3a", borde: T0}, {nombre: "cu2_h", rect: [-20, 14, 20, 40], color: "#5a4a3a", borde: T0},
        {nombre: "cu2_n", rect: [-40, -50, 40, 50], color: NEGRO, borde: T0, claves: {opacidad: niebla(-ANCHO, 20)}}]},
];

// cuarto de la derecha (de las ninas): x 120..620, z 380..780. Papel tapiz con florcitas
const flores = (n, w, h, sx, sy) => { const l = []; for (let x = -w / 2 + sx / 2; x < w / 2; x += sx) for (let y = -h + sy / 2; y < -50; y += sy) {
    const ox = (Math.round((y + h) / sy) % 2) * sx / 2, X = x + ox; if (X > w / 2 - 6) continue;
    l.push({nombre: `${n}${l.length}`, en: [X, y], circulo: {r: 4.5, lados: 8}, color: "#566072", borde: T0}, {nombre: `${n}${l.length + 1}c`, en: [X, y], circulo: {r: 1.6, lados: 6}, color: "#8a7458", borde: T0}); } return l; };
const cuarto = [
    {nombre: "c_piso", en: [370, 0], z: 380, solido: {tipo: "suelo", ancho: 500, fondo: 400, cuadros: 14, colores: ["#5a4a3a", "#544536"]}, color: "#574738"},
    {nombre: "c_fondo", en: [370, 0], z: 780, partes: [{nombre: "c_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#333840", borde: T0}, ...flores("c_fo_fl", 500, ALTO, 50, 46),
        {nombre: "c_fondo_z", rect: [-250, -40, 250, 0], color: "#3c3a3a", borde: T0}]},
    ...Array.from({length: 4}, (_, i) => caja("c_techo" + i, 370, -ALTO, 380 + i * 100, 500, 12, 100, "#4c5058")),
    {nombre: "c_der", en: [620, 0], z: 580, rot_y: 90, partes: [{nombre: "c_der_f", rect: [-200, -ALTO, 200, 0], color: "#30353e", borde: T0}, ...flores("c_de_fl", 400, ALTO, 50, 46),
        {nombre: "c_ven", rect: [-90, -380, 90, -170], color: "#9fb4d6", borde: "#2c2a2a", mezcla: "pantalla"},
        {nombre: "c_ven_x", rect: [-4, -380, 4, -170], color: "#2c2a2a", borde: T0}, {nombre: "c_ven_y", rect: [-90, -279, 90, -271], color: "#2c2a2a", borde: T0},
        {nombre: "c_cort1", poligono: [[-112, -392], [-80, -392], [-88, -280], [-80, -160], [-116, -160]], color: "#5c6a5a", borde: T0},
        {nombre: "c_cort2", poligono: [[112, -392], [80, -392], [88, -280], [80, -160], [116, -160]], color: "#5c6a5a", borde: T0},
        {nombre: "c_der_z", rect: [-200, -40, 200, 0], color: "#3c3a3a", borde: T0}]},
    // haz de luna que entra por la ventana
    {nombre: "c_luna", en: [560, -300], z: 600, rot_y: 90, partes: [{nombre: "c_luna_h", poligono: [[-120, -60], [120, -60], [200, 300], [-200, 300]], color: "#9fb4d6", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, -60], a: [0, 300], colores: [[0, "rgba(150,175,220,0.16)"], [1, "rgba(150,175,220,0)"]]}}]},
    {nombre: "cama", en: [530, 0], z: 470, partes: [
        {nombre: "cama_b", solido: {tipo: "caja", ancho: 170, alto: 60, fondo: 260}, color: "#5a4a3a"},
        {nombre: "cama_c", en: [0, -60], solido: {tipo: "caja", ancho: 176, alto: 16, fondo: 230}, color: "#7c6a8c"}, {nombre: "cama_a", en: [0, -60], z: -100, solido: {tipo: "caja", ancho: 120, alto: 22, fondo: 44}, color: "#c8c0b0"},
        {nombre: "cama_k", en: [0, -60], z: -128, solido: {tipo: "caja", ancho: 170, alto: 100, fondo: 14}, color: "#4e3e2e"}]},
    {nombre: "comoda", en: [200, 0], z: 740, partes: [{nombre: "co_c", solido: {tipo: "caja", ancho: 120, alto: 150, fondo: 50}, color: "#5e4632"},
        ...[0, 1, 2].map((i) => ({nombre: "co_j" + i, en: [0, -20 - i * 46], z: -26, solido: {tipo: "caja", ancho: 108, alto: 36, fondo: 2}, color: "#6a5038"}))]},
];

// la silla se desliza sola (en +z: en pantalla cruza de derecha a izquierda, a traves de la luz)
const Z0 = 540, Z1 = 650;
const laSilla = silla("silla", 330, Z0, {z: [[0, Z0, "mantener"], [T.silla, Z0, "entrar"], [T.silla + 600, Z0 + 10, "suave"], [T.silla + 1100, Z0 + 16, "entrar"], [T.sillaFin, Z1, "salir"], [T.sillaFin + 200, Z1 + 4]],
    rot_y: [[0, 0, "mantener"], [T.silla, 0, "suave"], [T.sillaFin, -14, "salir"], [T.sillaFin + 200, -15]]});
const pDer = puerta("puerta_d", ANCHO, PD.z, {rot_y: [[0, 76, "mantener"], [T.abre, 76, "entrar"], [T.abre + 500, 70, "suave"], [T.abre + 1400, 28, "salir"], [T.abre + 1700, 24]]});
const pIzq = puerta("puerta_i", -ANCHO, PI_.z, {rot_y: [[0, 152, "mantener"], [T.voltea + 500, 152, "entrar"], [T.portazo, 90, "lineal"], [T.portazo + 70, 95, "suave"], [T.portazo + 180, 90]]});

// ---------------------------------------------------------------- polvo: motas en 3D (solo se ven dentro de la luz: el velo tapa el resto)
const z2 = azar(19), polvo = [];
const nube = (n, x0, x1, za, zb, cuantas) => { const partes = [];
    for (let i = 0; i < cuantas; i++) { const x = x0 + z2() * (x1 - x0), y = -60 - z2() * 400, zz = za + z2() * (zb - za), r = 0.5 + z2() * 0.45, per = 1800 + z2() * 2600, fase = z2() * 6.28, dx = (z2() - 0.5) * 30, dy = 8 + z2() * 20;
        // sutil: chiquita, casi blanca, titila; no se ve si pasa muy cerca de la camara (se veria como una pelotita)
        const cerca = (t) => { const d = Math.hypot(x - camX(t), zz - camZm(t)); return d < 200 ? 0 : d < 340 ? (d - 200) / 140 : Math.max(0.35, 1 - (d - 340) / 900); };
        partes.push({nombre: `${n}_${i}`, en: [r1(x), r1(y)], z: r1(zz - (za + zb) / 2), circulo: {r: r2(r), lados: 6}, color: "#f6f1e6", borde: T0, mezcla: "suma",
            claves: {x: [[0, r1(x), "suave"], [per, r1(x + dx), "suave"], [per * 2, r1(x), "suave"], [per * 3, r1(x + dx * 0.6)]], y: [[0, r1(y), "lineal"], [DUR, r1(y + dy)]],
                opacidad: pista((t) => cerca(t) * (0.04 + 0.26 * Math.max(0, Math.sin(t / per * 6.28 + fase)) ** 2), 100, 200)}}); }
    return {nombre: n, en: [(x0 + x1) / 2, 0], z: (za + zb) / 2, partes}; };
for (let z = -200; z < 1000; z += 100) polvo.push(nube("polvo" + (z + 200) / 100, -110, 110, z, z + 100, 7));
for (let z = 380; z < 780; z += 100) polvo.push(nube("polvoc" + (z - 380) / 100, 140, 600, z, z + 100, 16));

// ---------------------------------------------------------------- pantalla: velo de la linterna, calido, vineta, barrido
const OSC = (a) => `rgba(2,3,8,${a})`, GR = 4000, R = 290;
const sigue = {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10)};
const velo = {nombre: "velo", pantalla: true, en: [360, 600], pivote: [0, 0], rect: [-GR, -GR, GR, GR], color: OSC(0.96), borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, OSC(0)], [0.35, OSC(0.04)], [0.62, OSC(0.42)], [0.85, OSC(0.86)], [1, OSC(0.96)]]}, claves: sigue};
const calido = {nombre: "calido", pantalla: true, en: [360, 600], pivote: [0, 0], circulo: {r: R, lados: 40}, color: "#ffd9a0", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, "rgba(255,214,150,0.14)"], [0.5, "rgba(255,190,120,0.05)"], [1, "rgba(255,170,100,0)"]]},
    claves: {...sigue, opacidad: pista((t) => luz(t).i, 100)}};
// el centro del haz, un poco mas brillante (el "punto caliente" de una linterna)
const nucleo = {nombre: "nucleo", pantalla: true, en: [360, 600], pivote: [0, 0], circulo: {r: 90, lados: 30}, color: "#fff2d8", borde: T0, mezcla: "suma",
    degradado: {tipo: "radial", centro: [0, 0], radio: 90, colores: [[0, "rgba(255,240,210,0.10)"], [1, "rgba(255,230,190,0)"]]}, claves: {...sigue, opacidad: pista((t) => luz(t).i, 100)}};
const apaga = {nombre: "apaga", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: OSC(1), borde: T0, claves: {opacidad: pista((t) => 1 - luz(t).i)}};
const barrido = {nombre: "barrido", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: OSC(1), borde: T0,
    claves: {opacidad: [[0, 0, "mantener"], [T.voltea, 0, "entrar"], [T.voltea + 150, 0.45, "salir"], [T.voltea + 420, 0]]}};

// ---------------------------------------------------------------- la mano con la linterna
const MX = 560, MY = 1190;
const apunta = (t) => { const l = luz(t); return Math.max(-40, Math.min(10, Math.atan2(l.x - MX, -(l.y - MY)) * 180 / Math.PI)); };
const PIEL = {base: "#d4a07a", sombra: "#ad7552", luz: "#ebc19c", linea: "#6e4430", una: "#e9c2ad"}, LANA = {base: "#3d4a32", sombra: "#2c3624", linea: "#26301f", luz: "#4e5c40"};
const pz = (nombre, pts, color, extra = {}) => ({nombre, poligono: P2(pts), color, borde: T0, ...extra});
const dedo = (i, y, w = 22) => { const a = curva([[-46, y], [-30, y - w / 2 - 1], [20, y - w / 2], [38, y - w / 2 + 2], [44, y], [38, y + w / 2 - 1], [-30, y + w / 2]], 4);
    return [pz(`dedo${i}`, a, PIEL.base, {borde: PIEL.linea}), pz(`dedo${i}s`, [[-40, y + 3], [36, y + 2], [36, y + w / 2 - 2], [-34, y + w / 2 - 1]], PIEL.sombra),
        pz(`dedo${i}n`, curva([[24, y - 7], [36, y - 6], [38, y + 1], [28, y + 2]], 3), PIEL.luz), pz(`dedo${i}l`, [[-8, y - w / 2 + 3], [-6, y - w / 2 + 3], [-5, y + w / 2 - 3], [-7, y + w / 2 - 3]], PIEL.linea)]; };
const mano = {nombre: "mano", pantalla: true, en: [MX, MY], pivote: [0, 0], claves: {
    rotacion: pista(apunta, 10), x: pista((t) => MX + 8 * tiembla(t) * (t > T.silla ? 1 : 0.3), 10), y: pista((t) => MY + 12 * Math.abs(pasos(t).bob) + 3 * respira(t), 10)},
    partes: [
        // manga de chaleco de lana, con canales del tejido
        pz("manga", [[-64, 40], [60, 28], [130, 320], [-34, 330]], LANA.base, {borde: LANA.linea}),
        pz("manga_s", [[20, 40], [60, 28], [130, 320], [60, 326]], LANA.sombra),
        ...[-36, -12, 12, 36].map((d, i) => pz("manga_c" + i, [[d - 1.5, 56], [d + 1.5, 56], [d + 22, 320], [d + 18, 320]], LANA.linea)),
        pz("puno", [[-66, 28], [62, 16], [68, 64], [-60, 76]], LANA.sombra, {borde: LANA.linea}),
        ...Array.from({length: 11}, (_, i) => { const x = -58 + i * 11.6; return pz("puno_r" + i, [[x, 30 - i * 1.1], [x + 2.4, 30 - i * 1.1], [x + 3, 72 - i * 1.1], [x + 0.6, 72 - i * 1.1]], LANA.linea); }),
        // linterna: cuerpo con estrias, boton, cabezal cromado y vidrio
        pz("lint", [[-21, 12], [21, 12], [21, -150], [-21, -150]], "#4f5359", {borde: "#1f2125"}),
        pz("lint_b", [[-13, 10], [-6, 10], [-6, -148], [-13, -148]], "#7d838b"),
        ...Array.from({length: 6}, (_, i) => pz("lint_e" + i, [[-21, -112 - i * 6], [21, -118 - i * 6], [21, -116 - i * 6], [-21, -110 - i * 6]], "#3a3d42")),
        pz("lint_k", [[-6, -136], [6, -136], [6, -146], [-6, -146]], "#7a2a22", {borde: "#2a0e0a"}),
        pz("lint_c", [[-24, -150], [24, -150], [34, -204], [-34, -204]], "#5c6066", {borde: "#1f2125"}),
        pz("lint_cb", [[-16, -150], [-8, -150], [-14, -204], [-24, -204]], "#8e939a"),
        pz("lint_a", [[-36, -204], [36, -204], [36, -214], [-36, -214]], "#9a9ea4", {borde: "#2a2c30"}),
        pz("lint_v", [[-32, -214], [32, -214], [29, -220], [-29, -220]], "#d8c89c", {mezcla: "suma"}),
        // mano que la aprieta: dorso, cuatro dedos, nudillos y pulgar con una
        pz("palma", curva([[-46, -100], [-10, -108], [30, -100], [50, -64], [52, -10], [36, 24], [-34, 30], [-48, -20]], 5), PIEL.base, {borde: PIEL.linea}),
        pz("palma_s", curva([[10, -20], [52, -14], [36, 24], [-34, 30], [-20, 8]], 4), PIEL.sombra),
        ...dedo(1, -86), ...dedo(2, -62), ...dedo(3, -38), ...dedo(4, -15, 20),
        pz("pulgar", curva([[24, -46], [44, -96], [36, -128], [20, -132], [10, -110], [4, -50]], 5), PIEL.base, {borde: PIEL.linea}),
        pz("pulgar_s", curva([[30, -60], [42, -96], [36, -120], [32, -100], [22, -56]], 4), PIEL.sombra),
        pz("una", curva([[16, -126], [30, -128], [32, -114], [18, -112]], 4), PIEL.una, {borde: "#b08070"}),
        pz("pulgar_l", [[12, -92], [30, -96], [30, -94], [12, -90]], PIEL.linea),
        // reflejo calido de la linterna sobre la mano
        {nombre: "mano_luz", en: [0, -170], circulo: {r: 200, lados: 30}, color: "#ffcf96", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, 0], radio: 200, colores: [[0, "rgba(255,210,150,0.22)"], [0.6, "rgba(255,190,120,0.06)"], [1, "rgba(255,180,110,0)"]]},
            claves: {opacidad: pista((t) => luz(t).i, 100)}},
    ]};

// ---------------------------------------------------------------- escena
const texto = (texto, desde, hasta, fy, tamano, extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color: "#e8e2d4", alinear: "centro", vertical: "centro", velocidad: 0, entrada: 300, fuente: "serif", sombra: "rgba(0,0,0,0.9)", resplandor: 6, ...extra});
const escena = {
    tipo: "escena", nombre: "Prueba: primera persona (calidad)", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
    estilo: {pantalla: {barrido: 0, curvatura: 0.03, aberracion: 1.2, ruido: 0.07, vineta: 0.45, parpadeo: 0.035},
        claves: {estatica: [[0, 0.07], [T.voltea, 0.07, "lineal"], [T.voltea + 100, 0.16, "suave"], [T.voltea + 500, 0.07], [T.portazo, 0.07, "lineal"], [T.portazo + 60, 0.2, "suave"], [T.portazo + 600, 0.07]]}},
    tres_d: {cerca: 20, luz: luzEscena},
    camara: {tamano: [720, 1280], ...camara},
    objetos: [...pasillo, ...cuarto, laSilla, pDer, pIzq, ...polvo, ...(process.env.VER ? [mano] : [calido, nucleo, velo, mano, barrido, apaga])],
    efectos: [],
    dialogos: [
        texto("toc", T.golpes + 30, T.golpes + 900, 0.3, 30, {color: "#b8b0a0"}), texto("toc", T.golpes + 450, T.golpes + 1300, 0.34, 30, {color: "#b8b0a0"}), texto("toc", T.golpes + 870, T.golpes + 1700, 0.38, 30, {color: "#b8b0a0"}),
        texto("Enfield, Londres. 1977.", T.rotulo, DUR, 0.47, 44),
        texto("Prueba de calidad · sin sonido", T.rotulo + 800, DUR, 0.54, 24, {color: "#8a8478", fuente: "sans"}),
    ],
};
fs.writeFileSync(path.join(DIR, "prueba_pov2.json"), JSON.stringify(escena));
console.log("prueba_pov2.json", DUR, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB,", escena.objetos.length, "objetos");
