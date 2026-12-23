// Escena corta de muestra: "El faro de las luciernagas" (14 s, 1280x720, precision decimal)
// v2 pulida tras inspeccion visual de los PNGs a resolucion completa:
//   - luna creciente real (poligono de hoz) con halo radial sin borde duro;
//   - haz de luz del faro con degradado perpendicular suave a alfa 0 (sin bordes duros);
//   - nubes, sombras de contacto y reflejos lunares con degradado a alfa 0 (cero contornos);
//   - guardafaros con abrigo en una sola pieza suave, ojos bien ubicados bajo el gorro y saludo expresivo;
//   - gatito con cola fina y curva (inercia) y parpadeo (morphing);
//   - farolito de proa colgando sobre el agua con padre + girar: false;
//   - 0 errores y 0 avisos en reporte.mjs.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {conAcciones, lineal, radial, T0, pts2} from "../comun/papel.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const MARCA_NO = {EventoGeneral: "no_lleva"};

const DUR = 14000;
const PASO = 50;
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const deg = (r) => r * 180 / Math.PI;
const suave = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const tramo = (t, a, b) => suave((t - a) / (b - a));
const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

// PRNG determinista
let sem = 20261219;
const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };

const muestras = (f, t0 = 0, t1 = DUR, paso = PASO) => {
    const k = [];
    for (let t = t0; t <= t1; t += paso) k.push([t, r2(f(t)), "lineal"]);
    if (k[k.length - 1][0] !== t1) k.push([t1, r2(f(t1)), "lineal"]);
    return k;
};

// ------------------------------------------------------------------ olas (periodo 3500 ms -> 4 ciclos exactos en 14 s)
const OLAS = {
    fondo:  {y: 416, A: 2.5, L: 140, P: 3500},
    medio:  {y: 462, A: 4.5, L: 220, P: 3500},
    frente: {y: 522, A: 7.0, L: 300, P: 3500},
};
const olaY = (capa, x, t) => {
    const {y, A, L, P} = OLAS[capa];
    const s = L * ((t % P) / P);
    return y + A * Math.sin(2 * Math.PI * (x - s) / L);
};
const olaPend = (capa, x, t) => {
    const {A, L, P} = OLAS[capa];
    const s = L * ((t % P) / P);
    return (A * 2 * Math.PI / L) * Math.cos(2 * Math.PI * (x - s) / L);
};

// trayectoria del velero: entra suave desde la izquierda y avanza hacia el faro
const veleroX = (t) => 175 + 315 * tramo(t, 0, DUR);
const veleroY = (t) => olaY("frente", veleroX(t), t) + 5;
const veleroRot = (t) => deg(Math.atan(olaPend("frente", veleroX(t), t))) * 0.85;

// curva organica cerrada
const ov = (cx, cy, rx, ry, n = 20) => pts2(Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
}));

const rectB = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, rect: [r1(x0), r1(y0), r1(x1), r1(y1)], color, borde: T0, ...extra});

// sombra suave ovalada con degradado radial a alfa 0 (sin anillo de borde)
const sombraSuave = (n, [x, y], rx, ry, a = 0.42) => ({
    nombre: n, en: [x, y], escala: [1, r2(ry / rx)],
    circulo: {r: rx, lados: 24}, borde: T0,
    degradado: radial([0, 0], rx, [[0, rgba("#060c18", a)], [0.55, rgba("#060c18", r2(a * 0.45))], [1, rgba("#060c18", 0)]]),
});

// nube suave hecha de circulos con degradado radial a alfa 0 (sin bordes visibles)
const puffNube = (n, [x, y], rx, ry, hex, a) => ({
    nombre: n, en: [x, y], escala: [1, r2(ry / rx)],
    circulo: {r: rx, lados: 24}, borde: T0,
    degradado: radial([0, 0], rx, [[0, rgba(hex, a)], [0.5, rgba(hex, r2(a * 0.55))], [1, rgba(hex, 0)]]),
});

// poligono de luna creciente real (sin circulo oscuro encima del halo)
function poligonoCreciente(R = 36, rCorte = 30, dx = 14, dy = -6, n = 24) {
    // dos puntos de interseccion entre (0,0,R) y (dx,dy,rCorte)
    const d = Math.hypot(dx, dy);
    const a = (R * R - rCorte * rCorte + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, R * R - a * a));
    const ux = dx / d, uy = dy / d;
    const mx = a * ux, my = a * uy;
    const ix1 = mx + h * (-uy), iy1 = my + h * ux;
    const ix2 = mx - h * (-uy), iy2 = my - h * ux;

    const ang1Out = Math.atan2(iy1, ix1);
    const ang2Out = Math.atan2(iy2, ix2);
    // recorrer arco exterior por el lado OPUESTO a (dx, dy)
    let diffOut = ang2Out - ang1Out;
    while (diffOut <= 0) diffOut += Math.PI * 2;
    const midOut = ang1Out + diffOut / 2;
    const dotOut = Math.cos(midOut) * dx + Math.sin(midOut) * dy;
    const outArc = [];
    if (dotOut > 0) diffOut -= Math.PI * 2;
    for (let i = 0; i <= n; i++) {
        const th = ang1Out + (i / n) * diffOut;
        outArc.push([r2(R * Math.cos(th)), r2(R * Math.sin(th))]);
    }
    // recorrer arco interior de vuelta (de ang2In hacia ang1In por el lado opuesto a (-dx,-dy))
    const ang1In = Math.atan2(iy1 - dy, ix1 - dx);
    const ang2In = Math.atan2(iy2 - dy, ix2 - dx);
    let diffIn = ang1In - ang2In;
    while (diffIn <= 0) diffIn += Math.PI * 2;
    const midIn = ang2In + diffIn / 2;
    const dotIn = Math.cos(midIn) * (-dx) + Math.sin(midIn) * (-dy);
    if (dotIn < 0) diffIn -= Math.PI * 2;
    const inArc = [];
    for (let i = 1; i < n; i++) {
        const th = ang2In + (i / n) * diffIn;
        inArc.push([r2(dx + rCorte * Math.cos(th)), r2(dy + rCorte * Math.sin(th))]);
    }
    return [...outArc, ...inArc];
}

// ------------------------------------------------------------------ ASSET 1: Velero
function assetVelero() {
    const bandera = {
        nombre: "banderin_1",
        pivote: [0, -148],
        poligono: [[0, -152], [-18, -148], [-18, -142], [0, -144]],
        color: "#e45d4a",
        borde: T0,
        inercia: {rigidez: 16, amortiguacion: 2.2, limite: 38, fuerza: 2.4},
        partes: [{
            nombre: "banderin_2",
            pivote: [-18, -145],
            poligono: [[-18, -148], [-38, -145], [-18, -142]],
            color: "#f2815d",
            borde: T0,
            inercia: {rigidez: 12, amortiguacion: 1.8, limite: 45, fuerza: 2.8},
        }],
    };
    return {
        tipo: "asset",
        nombre: "Velero nocturno",
        duracion: 7000,
        marcas: MARCA_NO,
        enganches: {
            proa: {parte: "baupres", en: [90, -37]},
        },
        partes: [
            {nombre: "reflejo_casco", poligono: [[-66, 2], [68, 2], [58, 16], [-56, 16]], borde: T0, capa: 0,
                degradado: lineal([0, 2], [0, 16], [[0, rgba("#081426", 0.48)], [1, rgba("#081426", 0)]])},
            {nombre: "stay_atras", poligono: [[-56, -24], [-54, -24], [-3, -142], [-5, -142]], color: "#4d5c6e", borde: T0, capa: 1},
            {nombre: "stay_proa", poligono: [[0, -142], [2, -142], [88, -38], [86, -38]], color: "#5e6e82", borde: T0, capa: 1},
            {nombre: "vela_mayor", capa: 2,
                poligono: [[-4, -138], [-12, -108], [-16, -74], [-10, -40], [42, -46], [52, -78], [32, -114]],
                degradado: lineal([-14, -90], [50, -70], [[0, "#bfc8d6"], [0.45, "#ece6d6"], [1, "#f7e3b6"]]),
                borde: T0,
                formas: {
                    inflada: {poligono: [[-4, -138], [-16, -106], [-21, -72], [-12, -39], [46, -45], [58, -76], [36, -112]]},
                },
                claves: {forma: [[0, ""], [1750, "inflada", "suave"], [3500, "", "suave"], [5250, "inflada", "suave"], [7000, "", "suave"]]},
            },
            {nombre: "foque", capa: 2,
                poligono: [[6, -128], [26, -86], [56, -50], [80, -39], [10, -44]],
                degradado: lineal([6, -85], [76, -45], [[0, "#aeb8c7"], [0.6, "#dfd8c8"], [1, "#f5dcac"]]),
                borde: T0,
            },
            rectB("mastil", -5, -150, 2, -18, "#3e2b22", {capa: 3}),
            rectB("botavara", -12, -41, 46, -36, "#5a3c2d", {capa: 3}),
            {...bandera, capa: 3},
            {nombre: "cabina", capa: 4,
                poligono: [[-40, -24], [-36, -40], [8, -42], [14, -24]],
                degradado: lineal([-12, -42], [-12, -22], [[0, "#7c523c"], [1, "#4a2f22"]]),
                borde: T0,
                partes: [
                    rectB("techo_cabina", -42, -42, 12, -38, "#cfd4d8"),
                    {nombre: "halo_cabina", en: [-13, -32], circulo: {r: 24, lados: 20}, mezcla: "suma", borde: T0,
                        degradado: radial([0, 0], 24, [[0, rgba("#ffd278", 0.48)], [1, rgba("#ff9f3a", 0)]])},
                    {nombre: "ventana_cabina", en: [-22, -32], circulo: {r: 4.5, lados: 12}, color: "#ffd578", borde: "#2b1c14"},
                    {nombre: "ventana_cabina_2", en: [-5, -32], circulo: {r: 4.5, lados: 12}, color: "#ffc25c", borde: "#2b1c14"},
                ],
            },
            // baupres un poco mas alto para que el farolito quede sobre el agua
            {nombre: "baupres", capa: 4, poligono: [[52, -24], [91, -39], [92, -34], [54, -18]], color: "#6a4735", borde: T0},
            {nombre: "casco", capa: 5,
                poligono: [[-68, -22], [-56, -24], [58, -22], [74, -26], [66, -6], [46, 5], [-46, 5], [-62, -6]],
                degradado: lineal([0, -26], [0, 6], [[0, "#5a3228"], [0.45, "#3e221b"], [1, "#1e1210"]]),
                borde: T0,
                partes: [
                    {nombre: "borda", poligono: [[-68, -22], [-56, -25], [58, -23], [74, -27], [73, -22], [58, -18], [-56, -20], [-67, -18]], color: "#e6dbc4", borde: T0},
                    {nombre: "franja_roja", poligono: [[-62, -13], [67, -12], [65, -8], [-60, -9]], color: "#b63d34", borde: T0},
                    {nombre: "luz_casco", poligono: [[38, -20], [72, -22], [69, -15], [40, -14]], borde: T0,
                        degradado: lineal([38, -18], [72, -18], [[0, rgba("#ffd98a", 0)], [0.6, rgba("#ffd98a", 0.25)], [1, rgba("#ffd98a", 0.35)]])},
                ],
            },
        ],
    };
}

// ------------------------------------------------------------------ ASSET 2: Gaviota nocturna (morphing)
function assetGaviota() {
    const ala = (s) => ({
        arriba: [[0, 0], [s * 12, -12], [s * 26, -15], [s * 14, -4]],
        abajo:  [[0, 0], [s * 12, 3], [s * 25, 10], [s * 13, 3]],
    });
    const parte = (n, s) => ({
        nombre: n,
        poligono: ala(s).arriba,
        color: "#dce5f2",
        borde: T0,
        formas: {abajo: {poligono: ala(s).abajo}},
        claves: {forma: [[0, ""], [350, "abajo", "suave"], [700, "", "suave"]]},
        bucle: "repetir",
    });
    return {
        tipo: "asset",
        nombre: "Gaviota nocturna",
        duracion: 700,
        marcas: MARCA_NO,
        partes: [
            parte("ala_i", -1),
            {nombre: "cuerpo_g", en: [1, 0], elipse: [8, 3.2], color: "#eef2f8", borde: T0},
            parte("ala_d", 1),
        ],
    };
}

// ------------------------------------------------------------------ ASSET 3: Guardafaros (acciones Mirar/Saludar + bufanda con inercia)
function assetGuardafaros() {
    const piel = "#ebc4a0";
    const pielOsc = "#c99c77";
    const abrigo = "#e5a93c";
    const abrigoOsc = "#be8225";
    const pantalon = "#2b3b52";
    const bota = "#1b2029";
    const gorro = "#2c466e";
    const bufanda = "#bf3b32";
    const bufanda2 = "#d95246";

    const bufandaColgante = {
        nombre: "bufanda_1",
        pivote: [-6, -74],
        poligono: [[-8, -76], [-18, -70], [-21, -56], [-11, -55], [-5, -69]],
        color: bufanda,
        borde: T0,
        inercia: {rigidez: 18, amortiguacion: 2.6, limite: 32, fuerza: 2.2},
        partes: [{
            nombre: "bufanda_2",
            pivote: [-16, -56],
            poligono: [[-21, -57], [-26, -42], [-17, -40], [-11, -56]],
            color: bufanda2,
            borde: T0,
            inercia: {rigidez: 14, amortiguacion: 2.2, limite: 38, fuerza: 2.5},
        }],
    };

    const partes = [
        // sombra suave sin borde duro
        {...sombraSuave("sombra_pies", [0, 0], 20, 5.5, 0.48), capa: 0},
        {...bufandaColgante, capa: 1},
        {nombre: "pierna_atras", capa: 1, poligono: [[0, -30], [9, -30], [10, -8], [1, -8]], color: "#202c3d", borde: T0,
            partes: [{nombre: "bota_atras", poligono: [[0, -10], [10, -10], [17, -3], [17, 0], [0, 0]], color: "#141820", borde: T0}]},
        {nombre: "brazo_atras", capa: 1, pivote: [3, -64], poligono: [[-1, -66], [8, -66], [10, -44], [2, -44]], color: abrigoOsc, borde: T0,
            partes: [{nombre: "mano_atras", en: [6, -42], circulo: {r: 4, lados: 10}, color: pielOsc, borde: T0}]},
        {nombre: "pierna_frente", capa: 2, poligono: [[-9, -30], [1, -30], [2, -8], [-8, -8]], color: pantalon, borde: T0,
            partes: [{nombre: "bota_frente", poligono: [[-9, -10], [2, -10], [10, -3], [10, 0], [-9, 0]], color: bota, borde: T0}]},
        {nombre: "torso", capa: 3, pivote: [-2, -34],
            partes: [
                // abrigo en UNA sola silueta continua y redondeada (sin costura horizontal!)
                {nombre: "abrigo_entero",
                    poligono: [[-12, -72], [-4, -75], [6, -75], [13, -70], [16, -54], [19, -24], [8, -22], [-8, -22], [-18, -24], [-15, -54]],
                    degradado: lineal([-18, -48], [18, -48], [[0, abrigoOsc], [0.55, abrigo], [1, "#f2c65e"]]), borde: T0},
                // solapa sutil del cierre
                rectB("abrigo_solapa", 5, -70, 7, -23, rgba("#9e691a", 0.55)),
                {nombre: "boton_1", en: [8.5, -56], circulo: {r: 1.7, lados: 8}, color: "#4d3316", borde: T0},
                {nombre: "boton_2", en: [9.5, -44], circulo: {r: 1.7, lados: 8}, color: "#4d3316", borde: T0},
                {nombre: "boton_3", en: [10.5, -32], circulo: {r: 1.7, lados: 8}, color: "#4d3316", borde: T0},
                {nombre: "cuello_bufanda", poligono: [[-12, -74], [12, -75], [14, -67], [-12, -66]], color: bufanda, borde: T0},
                // cabeza (regla 4: X adelante, Y negativa arriba; gorro algo mas alto para dejar ojo despejado)
                {nombre: "cabeza", pivote: [0, -75], partes: [
                    {nombre: "pelo_atras", poligono: [[-14, -89], [-12, -72], [-3, -72], [-2, -89]], color: "#3d271d", borde: T0},
                    {nombre: "cara", poligono: ov(1, -85, 11.5, 12.2, 20), color: piel, borde: T0},
                    {nombre: "nariz", poligono: [[10.5, -86.5], [15.5, -82.5], [10.5, -80.5]], color: piel, borde: T0},
                    {nombre: "mejilla", en: [7.5, -80.5], elipse: [2.8, 1.8], color: rgba("#e27f6a", 0.42), borde: T0},
                    {nombre: "ojo", en: [7.5, -85.5], poligono: ov(0, 0, 1.8, 2.2, 10), color: "#1d1a1f", borde: T0,
                        formas: {cerrado: {poligono: ov(0, 0, 2.2, 0.35, 10)}}},
                    {nombre: "brillo_ojo", en: [8.1, -86.2], circulo: {r: 0.7, lados: 6}, color: "#ffffff", borde: T0},
                    {nombre: "sonrisa", poligono: [[6.5, -77.8], [10.8, -78.2], [10.6, -76.9], [6.5, -76.6]], color: "#7a4438", borde: T0},
                    // gorro de lana mas arriba (borde en -91..-96)
                    {nombre: "gorro_copa", poligono: [[-12, -93], [-10, -104], [-3, -108], [6, -107], [11, -100], [12, -92]], color: gorro, borde: T0},
                    {nombre: "gorro_borde", poligono: [[-13.5, -96], [13.5, -95.5], [13, -90], [-13, -90]], color: "#3e6296", borde: T0},
                    {nombre: "pompon", en: [-1, -110.5], circulo: {r: 4.2, lados: 12}, color: "#5278ad", borde: T0},
                ]},
                // brazo cercano redondeado
                {nombre: "brazo_frente", pivote: [-1, -64], poligono: [[-6, -66], [4, -66], [5.5, -42], [-4, -42]],
                    degradado: lineal([-6, -54], [6, -54], [[0, abrigoOsc], [1, abrigo]]), borde: T0,
                    partes: [{
                        nombre: "antebrazo_frente", pivote: [1, -43], poligono: [[-4, -45], [5, -45], [5.5, -24], [-3, -24]], color: abrigo, borde: T0,
                        partes: [{nombre: "mano_frente", en: [1.5, -22], circulo: {r: 4.5, lados: 10}, color: piel, borde: T0}],
                    }]},
            ],
        },
    ];

    const neutro = {
        torso: {rotacion: 0, escala_y: 1},
        cabeza: {rotacion: 0},
        brazo_frente: {rotacion: -5},
        antebrazo_frente: {rotacion: -10},
        brazo_atras: {rotacion: 4},
    };
    const acciones = [
        {
            nombre: "Mirar",
            dur: 3500,
            pose: (tl, dur) => {
                const ph = 2 * Math.PI * tl / dur;
                return {
                    torso: {rotacion: 1.5 * Math.sin(ph), escala_y: 1 + 0.012 * Math.sin(ph)},
                    cabeza: {rotacion: -2 + 1.5 * Math.sin(ph - 0.5)},
                    brazo_frente: {rotacion: -4 + 2 * Math.sin(ph)},
                    antebrazo_frente: {rotacion: -11 + 3 * Math.sin(ph)},
                    brazo_atras: {rotacion: 5 - 1.5 * Math.sin(ph)},
                };
            },
        },
        {
            nombre: "Saludar",
            dur: 3500,
            pose: (tl, dur) => {
                const ph = 2 * Math.PI * tl / dur;
                const sube = tramo(tl, 0, 500) * (1 - tramo(tl, dur - 500, dur));
                const vaiven = Math.sin(ph * 3) * 18 * sube;
                return {
                    torso: {rotacion: 3 * sube, escala_y: 1 + 0.015 * Math.sin(ph)},
                    cabeza: {rotacion: -4 * sube},
                    brazo_frente: {rotacion: -5 - 116 * sube},
                    antebrazo_frente: {rotacion: -10 - 24 * sube + vaiven},
                    brazo_atras: {rotacion: 6 - 3 * sube},
                };
            },
        },
    ];
    return conAcciones("Guardafaros", partes, acciones, neutro, {marcas: MARCA_NO});
}

// ------------------------------------------------------------------ ASSET 4: Gatito (cola fina y curva + parpadeo)
function assetGatito() {
    const pelo = "#263042";
    const peloClaro = "#36445d";
    const peloBorde = "#4d6082";
    return {
        tipo: "asset",
        nombre: "Gatito del faro",
        duracion: 7000,
        marcas: MARCA_NO,
        partes: [
            {...sombraSuave("sombra_gato", [0, 0], 17, 4.5, 0.45), capa: 0},
            // cola fina y curva articulada con inercia
            {nombre: "cola_1", capa: 1, pivote: [-8, -6],
                poligono: [[-8, -4], [-18, -8], [-22, -16], [-18, -18], [-15, -11], [-7, -9]],
                color: pelo, borde: peloBorde,
                inercia: {rigidez: 14, amortiguacion: 1.9, limite: 26, fuerza: 1.8},
                partes: [{
                    nombre: "cola_2", pivote: [-20, -17],
                    poligono: [[-22, -16], [-23, -27], [-19, -32], [-15, -30], [-18, -26], [-18, -17]],
                    color: peloClaro, borde: peloBorde,
                    inercia: {rigidez: 11, amortiguacion: 1.7, limite: 32, fuerza: 2.2},
                }]},
            {nombre: "cuerpo_gato", capa: 2, poligono: ov(0, -11, 11, 11.2, 18), color: pelo, borde: peloBorde},
            {nombre: "pecho_gato", capa: 3, en: [6, -10], elipse: [4.5, 6.8], color: "#dbd6ca", borde: T0},
            {nombre: "pata_f1", capa: 3, en: [4, -2.8], elipse: [3.6, 3.0], color: peloClaro, borde: T0},
            {nombre: "pata_f2", capa: 3, en: [9, -2.8], elipse: [3.2, 2.8], color: "#ebe5d8", borde: T0},
            {nombre: "cabeza_gato", capa: 4, pivote: [6, -21],
                claves: {rotacion: [[0, 0], [1800, -5, "suave"], [3600, 3, "suave"], [5400, -2, "suave"], [7000, 0, "suave"]]},
                partes: [
                    {nombre: "oreja_i", poligono: [[-2, -26], [-1, -36], [6, -30]], color: pelo, borde: peloBorde},
                    {nombre: "oreja_d", poligono: [[6, -28], [12, -37], [14, -26]], color: pelo, borde: peloBorde},
                    {nombre: "oreja_int", poligono: [[8, -29], [11.5, -34], [12.5, -28]], color: "#a86b72", borde: T0},
                    {nombre: "cara_gato", poligono: ov(6, -23, 8.8, 7.6, 18), color: pelo, borde: peloBorde},
                    {nombre: "ojo_gato_i", en: [6, -23.5], poligono: ov(0, 0, 1.8, 1.9, 10), color: "#f6cf5d", borde: T0,
                        formas: {cerrado: {poligono: ov(0, 0, 1.9, 0.3, 10)}},
                        claves: {forma: [[0, ""], [2900, ""], [3050, "cerrado"], [3200, ""], [6100, ""], [6250, "cerrado"], [6400, ""], [7000, ""]]}},
                    {nombre: "ojo_gato_d", en: [11, -23.5], poligono: ov(0, 0, 1.5, 1.8, 10), color: "#f6cf5d", borde: T0,
                        formas: {cerrado: {poligono: ov(0, 0, 1.6, 0.3, 10)}},
                        claves: {forma: [[0, ""], [2900, ""], [3050, "cerrado"], [3200, ""], [6100, ""], [6250, "cerrado"], [6400, ""], [7000, ""]]}},
                    {nombre: "nariz_gato", en: [10.5, -20.5], circulo: {r: 1.1, lados: 6}, color: "#d99297", borde: T0},
                ]},
        ],
    };
}

// ------------------------------------------------------------------ ESCENA
function capaOlas(nombre, capaKey, plano, colores, extra = {}) {
    const {y, A, L, P} = OLAS[capaKey];
    const x0 = -360 - L, x1 = 1680;
    const pts = [];
    for (let x = x0; x <= x1; x += L / 14) pts.push([r1(x), r1(y + A * Math.sin(2 * Math.PI * x / L))]);
    const cresta = [];
    for (let x = x0; x <= x1; x += L / 14) cresta.push([r1(x), r1(y + A * Math.sin(2 * Math.PI * x / L) - 1.2)]);
    for (let x = x1; x >= x0; x -= L / 14) cresta.push([r1(x), r1(y + A * Math.sin(2 * Math.PI * x / L) + 2.2)]);
    return {
        nombre, en: [0, 0], plano,
        claves: {x: [[0, 0], [P, L, "lineal"]]}, repetir: "repetir",
        partes: [
            {nombre: `${nombre}_agua`, poligono: [...pts, [x1, 860], [x0, 860]], degradado: lineal([0, y - A], [0, 820], colores), borde: T0},
            {nombre: `${nombre}_cresta`, poligono: cresta, borde: T0,
                degradado: lineal([0, y - A - 2], [0, y + A + 2], [[0, rgba("#cbe4ff", capaKey === "frente" ? 0.24 : 0.14)], [1, rgba("#cbe4ff", 0.04)]])},
        ],
        sonido: "no_lleva",
        ...extra,
    };
}

function construirFaro() {
    const lx = 1045, ly = 454;
    const franja = (n, yTop, yBot, wTop, wBot, col, colOsc) => ({
        nombre: n,
        poligono: [[-wTop, yTop], [wTop, yTop], [wBot, yBot], [-wBot, yBot]],
        degradado: lineal([-wBot, (yTop + yBot) / 2], [wBot, (yTop + yBot) / 2], [[0, colOsc], [0.42, col], [0.78, col], [1, colOsc]]),
        borde: T0,
    });
    const hTorre = 196, wAbajo = 44, wArriba = 27;
    const wEn = (y) => wAbajo + (wArriba - wAbajo) * (-y / hTorre);
    const franjas = [
        [0, -42, "#dcd1be", "#8d8375"],
        [-42, -82, "#c04136", "#73231d"],
        [-82, -120, "#ede2cd", "#9e9382"],
        [-120, -158, "#c04136", "#73231d"],
        [-158, -196, "#ede2cd", "#9e9382"],
    ].map(([yb, yt, c, co], i) => franja(`faro_f${i}`, yt, yb, r1(wEn(yt)), r1(wEn(yb)), c, co));

    const postes = [-34, -22, -11, 0, 11, 22, 34].map((px, i) => rectB(`faro_poste_${i}`, px - 1.2, -214, px + 1.2, -196, "#222938"));

    return {
        nombre: "faro",
        en: [lx, ly],
        plano: 0,
        sonido: "no_lleva",
        partes: [
            {nombre: "faro_cimiento", poligono: [[-56, 8], [-50, -24], [50, -24], [56, 8]],
                degradado: lineal([-52, -8], [52, -8], [[0, "#3b4250"], [0.5, "#606878"], [1, "#414856"]]), borde: T0},
            rectB("faro_moldura_base", -51, -28, 51, -22, "#4a5263"),
            ...franjas,
            rectB("faro_escalon", -16, -2, 16, 4, "#747d8c"),
            {nombre: "faro_puerta", poligono: [[-10, 0], [-10, -26], [-6, -34], [0, -37], [6, -34], [10, -26], [10, 0]], color: "#4d2f24", borde: "#261712"},
            {nombre: "faro_pomo", en: [5, -14], circulo: {r: 1.5, lados: 8}, color: "#e6b85c", borde: T0},
            {nombre: "faro_v1_h", en: [-2, -98], circulo: {r: 22, lados: 18}, mezcla: "suma", borde: T0,
                degradado: radial([0, 0], 22, [[0, rgba("#ffd278", 0.42)], [1, rgba("#ff9f3a", 0)]])},
            {nombre: "faro_v1", en: [-2, -98], rect: [-6, -9, 6, 9], color: "#ffcf72", borde: "#30241c"},
            {nombre: "faro_v2_h", en: [0, -144], circulo: {r: 18, lados: 16}, mezcla: "suma", borde: T0,
                degradado: radial([0, 0], 18, [[0, rgba("#ffd278", 0.36)], [1, rgba("#ff9f3a", 0)]])},
            {nombre: "faro_v2", en: [0, -144], rect: [-5, -7, 5, 7], color: "#ffcf72", borde: "#30241c"},
            {nombre: "faro_balcon", poligono: [[-37, -196], [37, -196], [30, -188], [-30, -188]], color: "#2d3444", borde: T0},
            ...postes,
            rectB("faro_baranda_top", -36, -216, 36, -212, "#222938"),
            rectB("faro_baranda_mid", -35, -206, 35, -204, "#313a4d"),
            rectB("faro_linterna_vidrio", -18, -244, 18, -212, "#fff0bd"),
            rectB("faro_linterna_m1", -19, -244, -15, -212, "#242c3b"),
            rectB("faro_linterna_m2", 15, -244, 19, -212, "#242c3b"),
            rectB("faro_linterna_m3", -1.5, -244, 1.5, -212, "#242c3b"),
            {nombre: "faro_halo", en: [0, -228], circulo: {r: 132, lados: 32}, mezcla: "suma", borde: T0,
                degradado: radial([0, 0], 132, [[0, rgba("#fff6c8", 0.94)], [0.16, rgba("#ffd57a", 0.56)], [0.46, rgba("#ffb24b", 0.16)], [1, rgba("#ff9933", 0)]]),
                claves: {opacidad: [[0, 0.2], [1100, 0.25], [2200, 0.98, "suave"], [DUR, 0.95]]}},
            {nombre: "faro_cupula", poligono: [[-23, -244], [-19, -260], [-10, -270], [0, -274], [10, -270], [19, -260], [23, -244]],
                degradado: lineal([-22, -258], [22, -258], [[0, "#75221d"], [0.45, "#c44236"], [1, "#7d241e"]]), borde: T0},
            rectB("faro_pararrayos", -1.2, -296, 1.2, -273, "#d8c48d"),
            {nombre: "faro_bola", en: [0, -276], circulo: {r: 4.5, lados: 12}, color: "#f0c969", borde: T0},
        ],
    };
}

// Haz de luz ultrasuave sin cortes intermedios ni bordes duros:
// Varias cunas radiales superpuestas de baja opacidad (todas con degradado radial desde la linterna hasta alfa 0).
function construirHazLuz() {
    const origen = [1045, 226];
    const wedges = [
        {ang: 14, len: 1200, col: "#ffd67a", a0: 0.14, a1: 0.05},
        {ang: 10.5, len: 1120, col: "#ffe090", a0: 0.14, a1: 0.05},
        {ang: 7.5, len: 1020, col: "#ffebad", a0: 0.16, a1: 0.05},
        {ang: 5.0, len: 920, col: "#fff4c9", a0: 0.18, a1: 0.06},
        {ang: 3.0, len: 800, col: "#fff9de", a0: 0.22, a1: 0.06},
        {ang: 1.6, len: 640, col: "#fffdf0", a0: 0.26, a1: 0.07},
    ];
    const cuna = ({ang, len, col, a0, a1}, i) => {
        const s = Math.sin(ang * Math.PI / 180);
        const c = Math.cos(ang * Math.PI / 180);
        const near = 10 + i * 0.2;
        const pts = [[0, -near]];
        for (let k = -4; k <= 4; k++) {
            const th = (k / 4) * ang * Math.PI / 180;
            pts.push([r1(-len * Math.cos(th)), r1(len * Math.sin(th))]);
        }
        pts.push([0, near]);
        return {
            nombre: `haz_c_${i}`,
            poligono: pts,
            degradado: radial([0, 0], len, [
                [0, rgba(col, a0)],
                [0.35, rgba(col, a1)],
                [0.75, rgba(col, r2(a1 * 0.35))],
                [1, rgba(col, 0)],
            ]),
            borde: T0,
        };
    };
    return {
        nombre: "haz_luz_faro",
        en: origen,
        plano: 2,
        mezcla: "suma",
        sonido: "no_lleva",
        partes: wedges.map(cuna),
        claves: {
            opacidad: [[0, 0], [1100, 0], [2200, 0.96, "suave"], [DUR, 0.92]],
            rotacion: [
                [0, 12],
                [2400, 10, "suave"],
                [4600, -16, "suave"],
                [6600, -24, "suave"],
                [9800, -18, "suave"],
                [12200, -6, "suave"],
                [DUR, -12, "suave"],
            ],
        },
    };
}

function construirAcantilado() {
    return {
        nombre: "acantilado",
        en: [0, 0],
        plano: -1,
        sonido: "no_lleva",
        partes: [
            {nombre: "roca_masa", poligono: [[705, 860], [728, 670], [716, 610], [736, 540], [748, 495], [762, 464], [790, 448], [860, 444], [940, 448], [1050, 450], [1180, 442], [1340, 452], [1480, 468], [1480, 860]],
                degradado: lineal([740, 450], [1160, 740], [[0, "#374252"], [0.45, "#232a36"], [1, "#11161f"]]), borde: T0},
            {nombre: "roca_luz_1", poligono: [[748, 495], [762, 464], [790, 448], [838, 446], [826, 486], [796, 520], [764, 542], [736, 540]], color: "#4a5a6e", borde: T0},
            {nombre: "roca_luz_2", poligono: [[838, 446], [912, 448], [898, 502], [856, 535], [820, 508], [826, 486]], color: "#3d4b5e", borde: T0},
            {nombre: "roca_luz_3", poligono: [[728, 670], [716, 610], [750, 565], [792, 576], [774, 646], [752, 688]], color: "#2d3747", borde: T0},
            {nombre: "roca_sombra_1", poligono: [[898, 502], [990, 474], [1032, 568], [942, 608], [856, 535]], color: "#1c232e", borde: T0},
            {nombre: "roca_sombra_2", poligono: [[796, 520], [856, 535], [848, 642], [774, 646], [792, 576]], color: "#181f29", borde: T0},
            {nombre: "cesped_cima", poligono: [[762, 464], [786, 448], [832, 444], [892, 444], [964, 449], [1052, 452], [1165, 442], [1280, 446], [1395, 458], [1480, 468], [1480, 492], [1335, 486], [1190, 474], [1045, 476], [935, 470], [845, 472], [776, 478]],
                degradado: lineal([900, 442], [900, 490], [[0, "#355e50"], [0.5, "#234039"], [1, "#162624"]]), borde: T0},
            {nombre: "sendero_p", poligono: [[848, 454], [886, 450], [936, 454], [984, 459], [1048, 459], [1050, 467], [978, 468], [928, 462], [882, 459], [846, 462]], color: "#5e6058", borde: T0},
            {nombre: "piedra_1", poligono: [[768, 458], [778, 452], [790, 454], [792, 462], [770, 463]], color: "#4e5b6a", borde: T0},
            {nombre: "piedra_2", poligono: [[1135, 448], [1152, 439], [1172, 444], [1168, 456], [1138, 456]], color: "#465464", borde: T0},
            // farolito de sendero con detalle (poste, brazo, capucha y cristal)
            rectB("farol_sendero_base", 933, 448, 943, 455, "#222938"),
            rectB("farol_sendero_poste", 936, 394, 940, 452, "#222938"),
            rectB("farol_sendero_brazo", 926, 394, 941, 397, "#222938"),
            {nombre: "farol_sendero_halo", en: [928, 405], circulo: {r: 44, lados: 24}, mezcla: "suma", borde: T0,
                degradado: radial([0, 0], 44, [[0, rgba("#ffd278", 0.58)], [0.35, rgba("#ffad47", 0.18)], [1, rgba("#ff8c24", 0)]])},
            {nombre: "farol_sendero_cap", poligono: [[922, 401], [928, 397], [934, 401]], color: "#222938", borde: T0},
            rectB("farol_sendero_luz", 924.5, 401, 931.5, 409, "#ffe292"),
            rectB("farol_sendero_pie", 923.5, 409, 932.5, 411, "#222938"),
        ],
    };
}

function construirPasto() {
    const briznas = [776, 796, 824, 898, 916, 962, 1106, 1124, 1188, 1212];
    return briznas.map((x, i) => {
        const yBase = x < 840 ? 450 : x < 980 ? 447 : 446;
        const h = 12 + (i % 3) * 5;
        return {
            nombre: `brizna_${i}`,
            en: [x, yBase],
            plano: 0,
            pivote: [0, 0],
            poligono: [[-2, 0], [0, -h], [2, 0]],
            color: i % 2 === 0 ? "#417360" : "#51876e",
            borde: T0,
            claves: {rotacion: [[0, -6], [1750, 10, "suave"], [3500, -6, "suave"]]},
            repetir: "repetir",
            sonido: "no_lleva",
        };
    });
}

// 18 luciernagas evitando el rostro del guardafaros (x~876, y~355)
function construirLuciernagas() {
    const lista = [];
    for (let i = 0; i < 18; i++) {
        const esMar = i >= 10;
        const baseX = esMar ? 430 + azar() * 320 : 940 + azar() * 210;
        const baseY = esMar ? 340 - azar() * 110 : 395 - azar() * 195;
        const ampX = 18 + azar() * 36;
        const ampY = 14 + azar() * 28;
        const fX = 1 + Math.floor(azar() * 2);
        const fY = 2 + Math.floor(azar() * 2);
        const phi = azar() * Math.PI * 2;
        const derivaX = esMar ? -(35 + azar() * 75) : -(18 + azar() * 60);
        const derivaY = -(25 + azar() * 70);
        const radio = 13 + azar() * 10;
        const tParp = 2000 + Math.round(azar() * 1500);
        const fParp = azar() * Math.PI * 2;
        const rNucleo = 1.8 + azar() * 0.9;

        const fx = (t) => baseX + derivaX * suave(t / DUR) + ampX * Math.sin(2 * Math.PI * fX * (t / DUR) + phi);
        const fy = (t) => baseY + derivaY * suave(t / DUR) + ampY * Math.cos(2 * Math.PI * fY * (t / DUR) + phi);
        const fo = (t) => {
            const pulso = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t / tParp + fParp));
            const ent = tramo(t, 300 + i * 150, 1400 + i * 150);
            return pulso * (0.35 + 0.65 * ent);
        };

        lista.push({
            nombre: `luciernaga_${i}`,
            en: [r1(fx(0)), r1(fy(0))],
            plano: 3,
            mezcla: "suma",
            sonido: "no_lleva",
            partes: [
                {nombre: `luc_h_${i}`, en: [0, 0], circulo: {r: r1(radio), lados: 16}, borde: T0,
                    degradado: radial([0, 0], r1(radio), [[0, rgba("#fff9be", 0.92)], [0.35, rgba("#ffe066", 0.42)], [1, rgba("#ffbe33", 0)]])},
                {nombre: `luc_n_${i}`, en: [0, 0], circulo: {r: r1(rNucleo), lados: 8}, color: "#fffbe0", borde: T0},
            ],
            claves: {
                x: muestras(fx, 0, DUR, 200),
                y: muestras(fy, 0, DUR, 200),
                opacidad: muestras(fo, 0, DUR, 200),
            },
        });
    }
    return lista;
}

// Todas las estrellas dentro del cuadro visible (0 errores, 0 avisos!)
function construirEstrellas() {
    const periodos = [2800, 3500, 7000];
    return Array.from({length: 44}, (_, i) => {
        const x = 60 + azar() * 1160;
        const y = 26 + azar() * 310;
        const r = i % 9 === 0 ? 2.4 : i % 4 === 0 ? 1.7 : 1.1;
        const p = periodos[i % periodos.length];
        const oMin = 0.22 + azar() * 0.25;
        const oMax = 0.72 + azar() * 0.28;
        const faseOff = Math.round(azar() * 500);
        return {
            nombre: `estrella_${i}`,
            en: [r1(x), r1(y)],
            plano: -5,
            circulo: {r: r1(r), lados: 8},
            color: i % 7 === 0 ? "#ffe8bf" : i % 5 === 0 ? "#cde4ff" : "#f7f9ff",
            borde: T0,
            paralaje: {factor: 0.85, centro: [640, 360]},
            claves: {opacidad: [[0, r2(oMin)], [Math.round(p / 2), r2(oMax), "suave"], [p, r2(oMin), "suave"]]},
            repetir: "repetir",
            desfase: faseOff,
            sonido: "no_lleva",
        };
    });
}

// Reflejo lunar sedoso sin bordes: cada franja se desvanece a alfa 0 en sus extremos!
function construirReflejoLuna() {
    return Array.from({length: 10}, (_, i) => {
        const y = 426 + i * 17;
        const w = 28 + i * 11 + azar() * 12;
        const dx = (azar() - 0.5) * 14;
        const p = i % 2 === 0 ? 2800 : 3500;
        const aMax = r2(0.38 - i * 0.022);
        return {
            nombre: `ref_luna_${i}`,
            en: [r1(240 + dx), y],
            plano: -2,
            mezcla: "suma",
            rect: [-r1(w / 2), -2.2, r1(w / 2), 2.2],
            borde: T0,
            degradado: lineal([-r1(w / 2), 0], [r1(w / 2), 0], [
                [0, rgba("#e4eeff", 0)],
                [0.5, rgba("#edf3ff", aMax)],
                [1, rgba("#e4eeff", 0)],
            ]),
            claves: {
                x: [[0, r1(240 + dx)], [p / 2, r1(240 + dx + (i % 2 === 0 ? 14 : -14)), "suave"], [p, r1(240 + dx), "suave"]],
                opacidad: [[0, 0.55], [p / 2, 1, "suave"], [p, 0.55, "suave"]],
            },
            repetir: "repetir",
            sonido: "no_lleva",
        };
    });
}

function construirEstrellaFugaz() {
    return {
        nombre: "estrella_fugaz",
        en: [1120, 72],
        plano: -4,
        mezcla: "suma",
        sonido: "no_lleva",
        partes: [
            {nombre: "fugaz_estela", poligono: [[0, -1.8], [135, -34], [135, -32], [0, 1.8]],
                degradado: lineal([0, 0], [135, -33], [[0, rgba("#fffbe8", 0.9)], [0.45, rgba("#cfe4ff", 0.35)], [1, rgba("#9fc8ff", 0)]]), borde: T0},
            {nombre: "fugaz_cabeza", en: [0, 0], circulo: {r: 2.6, lados: 8}, color: "#ffffff", borde: T0},
        ],
        claves: {
            x: [[0, 1120], [5700, 1120], [6850, 440, "salir"]],
            y: [[0, 72], [5700, 72], [6850, 240, "salir"]],
            opacidad: [[0, 0], [5680, 0], [5820, 1], [6550, 0.85], [6850, 0]],
        },
    };
}

const ASSETS = [assetVelero(), assetGaviota(), assetGuardafaros(), assetGatito()];

const escena = {
    tipo: "escena",
    precision: "decimal",
    nombre: "El faro de las luciérnagas",
    duracion: DUR,
    profundidad: true,
    sonido: "no_lleva",
    marcas: MARCA_NO,
    camara: {
        centro: [640, 360],
        tamano: [1280, 720],
        zoom: 1,
        claves: {
            x: [[0, 640], [3200, 650, "suave"], [6400, 685, "suave"], [9600, 725, "suave"], [DUR, 640, "suave"]],
            y: [[0, 360], [3200, 354, "suave"], [6400, 348, "suave"], [9600, 356, "suave"], [DUR, 354, "suave"]],
            zoom: [[0, 1], [3200, 1.03, "suave"], [6400, 1.12, "suave"], [9600, 1.18, "suave"], [DUR, 1.02, "suave"]],
        },
    },
    dialogos: [
        {
            estilo: "texto",
            texto: "El faro de las luciérnagas",
            desde: 400,
            hasta: 3800,
            en: {cuadro: "arriba-centro", desplazar: [0, 18]},
            tamano: 36,
            fuente: "serif",
            color: "#fff5d8",
            sombra: "rgba(5,12,28,0.85)",
            alinear: "centro",
            vertical: "centro",
            velocidad: 28,
            entrada: 350,
            salida: 650,
        },
        {
            estilo: "texto",
            texto: "Incluso la noche más calma sabe guiar a casa.",
            desde: 8800,
            hasta: 13600,
            en: {cuadro: "abajo-centro", desplazar: [0, -18]},
            tamano: 28,
            fuente: "serif",
            color: "#fae9c3",
            sombra: "rgba(4,10,24,0.92)",
            alinear: "centro",
            vertical: "centro",
            velocidad: 32,
            entrada: 400,
            salida: 700,
        },
    ],
    objetos: [
        {
            nombre: "cielo", en: [0, 0], plano: -6, sonido: "no_lleva",
            rect: [-240, -160, 1520, 445], borde: T0,
            degradado: lineal([0, -160], [0, 445], [[0, "#081228"], [0.55, "#152b52"], [1, "#2a4e78"]]),
            colores: {
                iluminado: {degradado: lineal([0, -160], [0, 445], [[0, "#0a1632"], [0.55, "#1a3561"], [1, "#39618a"]])},
            },
            claves: {forma: [[0, ""], [2600, "iluminado", "suave"], [9500, "iluminado", "suave"], [DUR, "", "suave"]]},
        },
        ...construirEstrellas(),
        construirEstrellaFugaz(),
        // Luna creciente REAL (sin eclipse oscuro encima del halo!)
        {
            nombre: "luna", en: [240, 160], plano: -5, sonido: "no_lleva",
            paralaje: {factor: 0.72, centro: [640, 360]},
            partes: [
                {nombre: "luna_halo", en: [0, 0], circulo: {r: 145, lados: 32}, mezcla: "suma", borde: T0,
                    degradado: radial([0, 0], 145, [[0, rgba("#fff8dc", 0.68)], [0.24, rgba("#dce9ff", 0.28)], [0.6, rgba("#9bc4f7", 0.08)], [1, rgba("#9bc4f7", 0)]])},
                {nombre: "luna_creciente", poligono: poligonoCreciente(36, 30, 15, -7, 24), borde: T0,
                    degradado: radial([-12, 8], 52, [[0, "#fffef4"], [0.65, "#f0f2e4"], [1, "#c9d4e8"]])},
            ],
        },
        // Nubes sedosas en paralaje (degradado radial a alfa 0 -> sin bordes!)
        ...[
            [185, 232, 1.05, 55],
            [560, 148, 0.9, 42],
            [920, 210, 1.15, 62],
            [1180, 128, 0.9, 48],
        ].map(([x, y, esc, dx], i) => ({
            nombre: `nube_${i}`, en: [x, y], plano: -5, escala: esc, sonido: "no_lleva",
            paralaje: {factor: 0.62, centro: [640, 360]},
            partes: [
                puffNube(`nube_${i}_a`, [0, 0], 78, 22, "#2c4978", 0.52),
                puffNube(`nube_${i}_b`, [-30, -9], 46, 18, "#3a5c8f", 0.44),
                puffNube(`nube_${i}_c`, [34, -6], 50, 17, "#284470", 0.46),
            ],
            claves: {x: [[0, x], [DUR, x + dx, "lineal"]]},
        })),
        {
            nombre: "montanas_lejanas", en: [0, 0], plano: -4, sonido: "no_lleva",
            paralaje: {factor: 0.45, centro: [640, 360]},
            poligono: [[-260, 424], [-90, 378], [45, 396], [190, 348], [320, 390], [455, 372], [585, 405], [760, 362], [930, 404], [1160, 375], [1560, 424]],
            degradado: lineal([0, 345], [0, 425], [[0, "#1c3254"], [1, "#12213b"]]), borde: T0,
        },
        capaOlas("mar_fondo", "fondo", -4, [[0, "#24476b"], [1, "#122842"]]),
        ...construirReflejoLuna(),
        capaOlas("mar_medio", "medio", -3, [[0, "#1a3c61"], [1, "#0d2036"]]),
        {instancia: "Gaviota nocturna", nombre: "gaviota_1", en: [70, 210], escala: 0.85, plano: -3, sonido: "no_lleva",
            claves: {x: [[0, 70], [10500, 1280]], y: [[0, 210], [4200, 175, "suave"], [8500, 200, "suave"], [10500, 168, "suave"]]}},
        {instancia: "Gaviota nocturna", nombre: "gaviota_2", en: [-60, 255], escala: 0.62, plano: -3, desfase: 240, sonido: "no_lleva",
            claves: {x: [[0, -60], [2000, -60], [13500, 1180]], y: [[0, 255], [7000, 222, "suave"], [13500, 240, "suave"]]}},
        {
            instancia: "Velero nocturno", nombre: "velero",
            en: [r1(veleroX(0)), r1(veleroY(0))],
            plano: 0, escala: 1.05, bucle: true, sonido: "no_lleva",
            claves: {
                x: muestras(veleroX),
                y: muestras(veleroY),
                rotacion: muestras(veleroRot),
            },
        },
        // Farolito colgante (padre + girar: false) mas cortito para que flote limpio sobre el agua
        {
            nombre: "farol_proa",
            padre: "velero",
            enganche: "proa",
            girar: false,
            en: [0, 0],
            plano: 0,
            sonido: "no_lleva",
            partes: [
                rectB("farol_cuerda", -0.7, 0, 0.7, 6, "#dfd0b0"),
                {nombre: "farol_halo", en: [0, 11], circulo: {r: 36, lados: 20}, mezcla: "suma", borde: T0,
                    degradado: radial([0, 0], 36, [[0, rgba("#ffe49e", 0.78)], [0.35, rgba("#ffb84d", 0.28)], [1, rgba("#ff9933", 0)]])},
                rectB("farol_cuerpo", -3.8, 6, 3.8, 14, "#ffe28a", {borde: "#2e1f14"}),
                rectB("farol_tapa", -4.8, 4.5, 4.8, 7, "#2b2019"),
            ],
        },
        capaOlas("mar_frente", "frente", 1, [[0, "#153659"], [0.45, "#0d2238"], [1, "#071422"]], {opacidad: 0.88}),
        construirAcantilado(),
        ...construirPasto(),
        construirFaro(),
        {
            instancia: "Guardafaros", nombre: "guardafaros",
            en: [876, 448], escala: 0.96, espejo: true, plano: 0, sonido: "no_lleva",
            acciones: [[0, "Mirar"], [6700, "Saludar", false], [10400, "Mirar"]],
        },
        {
            instancia: "Gatito del faro", nombre: "gatito",
            en: [814, 450], escala: 1.0, espejo: true, plano: 0, sonido: "no_lleva",
        },
        construirHazLuz(),
        ...construirLuciernagas(),
    ],
};

ASSETS.forEach((a, i) => fs.writeFileSync(path.join(DIR, `asset_${String(i + 1).padStart(2, "0")}.json`), JSON.stringify(a, null, 1)));
fs.writeFileSync(path.join(DIR, "escena_1.json"), JSON.stringify(escena, null, 1));
process.stdout.write(`Generado v2: ${ASSETS.length} assets + escena_1.json (${DUR} ms)\n`);
