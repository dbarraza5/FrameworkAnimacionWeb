// Fase B de planeacion_mejoras_animacion.md: escena de prueba de calidad visual.
// Un parque al atardecer (vector con luz, 9:16): el fondo desenfocado con luces que conservan su degradado
// (escena.desenfoque: "capa"), una bicicleta cuyas ruedas tienen huecos de verdad (se ve el fondo entre los
// rayos), un farol colgante que se mece sobre su gancho (pivote en un objeto de la escena) y nubes y arbustos
// con contorno suave. Se generan DOS escenas iguales: con la capa y con el desenfoque de siempre, para comparar.
//   node herramientas/ejemplos/mejoras_v2/fase_b/generar.mjs   -> escena.json + escena_vieja.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, C, P, G, lin, rad2} from "../../vuelo143/mundo.mjs";
import {vineta, azar} from "../../comun/luz.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1040, DUR = 10000;
const r1 = (v) => Math.round(v * 10) / 10;

// ------------------------------------------------------------------ fondo lejano: TODO en una capa borrosa
function fondoLejano() {
    const partes = [];
    // edificios y ventanas encendidas
    for (let i = 0; i < 7; i++) {
        const x = -40 + i * 118, alto = 260 + azar(i) * 220;
        partes.push(R(`edif${i}`, x, 760 - alto, x + 100, 800, "#5a4470", {degradado: lin([0, 760 - alto], [0, 800], [[0, "#6d5486"], [1, "#43325a"]])}));
        for (let k = 0; k < 6; k++) if (azar(i * 7 + k) > 0.45)
            partes.push(R(`ven${i}_${k}`, x + 18 + (k % 2) * 44, 760 - alto + 30 + Math.floor(k / 2) * 60, x + 40 + (k % 2) * 44, 760 - alto + 62 + Math.floor(k / 2) * 60, "#ffd88a"));
    }
    // arboles redondos (contorno suave)
    for (let i = 0; i < 6; i++) {
        const x = 30 + i * 135, y = 740 + azar(i + 20) * 40, r = 70 + azar(i + 30) * 30;
        const pts = Array.from({length: 9}, (_, k) => { const a = k / 9 * Math.PI * 2, rr = r * (0.82 + azar(i * 9 + k) * 0.3); return [r1(Math.cos(a) * rr), r1(Math.sin(a) * rr * 0.85)]; });
        partes.push({nombre: `arbol${i}`, en: [x, y], poligono: pts, suave: true, degradado: rad2(r, [[0, "#4f7a52"], [1, "#2c4a34"]])});
    }
    // luces de la calle a lo lejos: circulos con degradado radial (blanco al centro, color afuera)
    for (let i = 0; i < 9; i++) {
        const x = 40 + i * 82 + azar(i + 40) * 30, y = 690 + azar(i + 50) * 120, r = 26 + azar(i + 60) * 16;
        const col = ["255,200,120", "255,150,110", "255,230,170"][i % 3];
        partes.push(C(`bokeh${i}`, x, y, r, `rgb(${col})`, 32, {mezcla: "suma",
            degradado: rad2(r, [[0, "rgba(255,255,255,0.95)"], [0.45, `rgba(${col},0.75)`], [1, `rgba(${col},0)`]])}));
    }
    return G("fondo_lejano", [0, 0], partes, {desenfoque: 7, capa: 2});
}

// ------------------------------------------------------------------ nubes de contorno suave
const nube = (n, x, y, e) => ({nombre: n, en: [x, y], escala: e, suave: true, capa: 1,
    poligono: [[-120, 20], [-110, -10], [-70, -30], [-40, -60], [10, -66], [50, -40], [90, -44], [120, -14], [126, 20]],
    degradado: lin([0, -66], [0, 20], [[0, "#ffd9c6"], [1, "#f29a8c"]]),
    claves: {x: [[0, x], [DUR, x + 60 * e, "lineal"]]}});

// ------------------------------------------------------------------ la bicicleta (ruedas con huecos)
function rueda(n, x, ms) {
    const rayos = Array.from({length: 12}, (_, k) => R(`${n}_rayo${k}`, -1.2, -50, 1.2, 0, "#d8d8d8", {rotacion: k * 30, pivote: [0, 0]}));
    return G(n, [x, 0], [
        // neumatico y aro: anillos (circulo con un hueco circular)
        C(`${n}_neum`, 0, 0, 62, "#1e1c22", 40, {huecos: [{circulo: {r: 54, lados: 40}}]}),
        C(`${n}_aro`, 0, 0, 54, "#c0c4cc", 40, {huecos: [{circulo: {r: 49, lados: 40}}]}),
        ...rayos,
        C(`${n}_buje`, 0, 0, 7, "#9aa0a8", 16),
    ], {pivote: [0, 0], giro: {desde: 0, hasta: 360, ms}});
}
function bici() {
    const marco = "#d8463c";
    const tubo = (n, a, b, g = 7) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * g / 2, ny = dx / L * g / 2;
        return P(n, [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], marco);
    };
    const T = 3700;    // una vuelta de rueda (2 pi 62 px) a 105 px/s
    return {nombre: "bici", en: [-160, PISO - 62], ancla: [0, 62], capa: 6,
        claves: {x: [[0, -160], [DUR, 900, "lineal"]]},
        partes: [
            rueda("rueda_t", -78, T),
            tubo("vaina", [-78, 0], [0, 2]), tubo("tirante", [-78, 0], [-22, -76]),
            tubo("sillin_tubo", [0, 2], [-26, -88]), tubo("tubo_sup", [-22, -76], [62, -72]), tubo("tubo_inf", [0, 2], [62, -64]),
            tubo("horquilla", [62, -72], [86, 0], 6),
            P("sillin", [[-48, -94], [-6, -98], [-4, -88], [-44, -86]], "#2a2228"),
            tubo("manubrio_tubo", [62, -72], [56, -104], 6), P("manubrio", [[44, -110], [78, -108], [78, -101], [44, -103]], "#2a2228"),
            C("plato", 0, 2, 14, "#9aa0a8", 20, {huecos: [{circulo: 8}]}),
            rueda("rueda_d", 86, T),
        ]};
}

// ------------------------------------------------------------------ farol colgante (pivote en el gancho)
// Regla 67: lo que cuelga se calcula desde su soporte. El gancho (local [0,0]) va DENTRO del brazo del poste,
// y el ancla se pone para que caiga ahi; nunca un numero suelto.
const BRAZO = {x1: 500, y1: 372, x2: 614, y2: 384};
const GANCHO = [520, BRAZO.y1 + 6];
function farol() {
    const meceo = Array.from({length: 11}, (_, k) => [k * 1000, k % 2 ? -14 : 14, "suave"]);
    meceo[0] = [0, 0];
    return {nombre: "farol", en: [GANCHO[0], GANCHO[1] + 200], ancla: [0, 200], pivote: [0, 0], capa: 8,
        claves: {rotacion: meceo},
        partes: [
            R("farol_cadena", -2, -4, 2, 90, "#2c2630"),
            P("farol_techo", [[-34, 110], [0, 88], [34, 110]], "#2c2630"),
            R("farol_caja", -26, 110, 26, 176, "#ffe2a0", {degradado: lin([0, 110], [0, 176], [[0, "#fff4d0"], [1, "#ffc46a"]])}),
            R("farol_marco", -28, 110, 28, 176, "#2c2630", {huecos: [[[-23, 114], [23, 114], [23, 172], [-23, 172]]]}),
            R("farol_base", -20, 176, 20, 186, "#2c2630"),
            C("farol_brillo", 0, 143, 150, "rgb(255,210,140)", 40, {mezcla: "suma", desenfoque: 3,
                degradado: rad2(150, [[0, "rgba(255,236,190,0.75)"], [0.3, "rgba(255,190,110,0.32)"], [1, "rgba(255,170,90,0)"]])}),
        ]};
}

// ------------------------------------------------------------------ armado
const rotulos = [
    [200, 3200, "huecos: entre los rayos de las ruedas se ve el fondo"],
    [3400, 6600, "desenfoque por capa: las luces lejanas conservan su degradado"],
    [6800, 9800, "pivote: el farol se mece colgado de su gancho"],
];
function escena(nombre, capa) {
    return {
        tipo: "escena", nombre, duracion: DUR, sonido: "no_lleva", ...(capa ? {desenfoque: "capa"} : {}),
        camara: {centro: [360, 640], tamano: [720, 1280]},
        objetos: [
            R("cielo", -60, -60, 780, 900, "#f3a07a", {degradado: lin([0, -60], [0, 900], [[0, "#3e2c5e"], [0.45, "#b0607a"], [0.8, "#f6a072"], [1, "#ffd39a"]]), capa: 0}),
            C("sol", 360, 800, 90, "#ffe9b0", 40, {capa: 0, degradado: rad2(90, [[0, "#fffbe8"], [1, "#ffc27a"]])}),
            nube("nube1", 160, 260, 1.1), nube("nube2", 520, 380, 0.8),
            fondoLejano(),
            R("pasto", -60, 860, 780, PISO, "#3f6a48", {degradado: lin([0, 860], [0, PISO], [[0, "#4d7c55"], [1, "#2f5238"]]), capa: 3}),
            {nombre: "arbusto", en: [110, 870], poligono: [[-90, 10], [-80, -30], [-40, -56], [10, -60], [60, -40], [96, -6], [90, 14]], suave: true, capa: 4,
                degradado: rad2(90, [[0, "#5c9462"], [1, "#2e5436"]])},
            R("camino", -60, PISO, 780, 1400, "#8a6a5c", {degradado: lin([0, PISO], [0, 1300], [[0, "#9c7a68"], [1, "#5e4438"]]), capa: 5}),
            bici(),
            R("poste", 600, 380, 614, PISO, "#2c2630", {capa: 7}), R("brazo_poste", BRAZO.x1, BRAZO.y1, BRAZO.x2, BRAZO.y2, "#2c2630", {capa: 7}),
            farol(),
            {...vineta("vineta", 0.35), capa: 50},
        ],
        dialogos: rotulos.map(([desde, hasta, texto]) => ({texto, desde, hasta, estilo: "narrador", posicion: "arriba", velocidad: 90})),
    };
}
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena("Fase B — Bicicleta al atardecer (huecos, desenfoque por capa y pivote)", true), null, 1));
fs.writeFileSync(path.join(DIR, "escena_vieja.json"), JSON.stringify(escena("Fase B — Bicicleta al atardecer (desenfoque de siempre, para comparar)", false), null, 1));
process.stdout.write("escena.json + escena_vieja.json\n");
