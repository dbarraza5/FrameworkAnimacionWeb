// Fase 2 (documento/planeacion_mejoras_motor.md): escena pesada 2D "Plaza de las fogatas".
// Diseñada para exigir al maximo los 3 cuellos de botella optimizados en Fase 2:
//   1. Cientos de particulas `suave: "si"` (fogata central con mezcla "suma", humo ascendente y chispas).
//   2. Multiples objetos (personajes, arboles, faroles, columnas) con sombras 2D proyectadas desde la fogata.
//   3. Poligonos detallados (32-48 vertices) para estresar `obtenerPuntosContorno`.
//   node herramientas/ejemplos/fase2/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 6000, PISO = 575, CX = 640;
const lleno = (c) => ({color: c, borde: c});

// Poligono ondulado detallado (n lados) para follaje / piedras / adornos
function corona(rx, ry, n = 40, amp = 0.14, fase = 0) {
    const pts = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const k = 1 + amp * Math.sin(a * 7 + fase) + (amp * 0.5) * Math.cos(a * 11 - fase);
        pts.push([Math.round(rx * k * Math.cos(a) * 10) / 10, Math.round(ry * k * Math.sin(a) * 10) / 10]);
    }
    return pts;
}

const objetos = [];

// Cielo nocturno degradado + luna
objetos.push({
    nombre: "cielo", en: [0, 0], plano: -20,
    rect: [0, 0, 1280, 600],
    degradado: {tipo: "lineal", de: [0, 0], a: [0, 560], colores: [[0, "#0b132b"], [0.6, "#1c2541"], [1, "#3a506b"]]},
});
objetos.push({
    nombre: "luna", en: [1040, 130], plano: -19,
    circulo: {r: 46, lados: 36}, ...lleno("#f4f1de"),
});

// Colinas de fondo (poligonos detallados)
objetos.push({
    nombre: "colinas", en: [0, 520], plano: -15,
    poligono: [
        [0, 100], [0, -60], [120, -110], [260, -75], [410, -135], [560, -90],
        [720, -145], [880, -85], [1040, -125], [1180, -70], [1280, -95], [1280, 100],
    ],
    ...lleno("#1b263b"),
});

// Suelo de la plaza con reflejo calido de la fogata
objetos.push({
    nombre: "plaza", en: [0, 500], plano: -10,
    rect: [0, 0, 1280, 220],
    degradado: {tipo: "radial", centro: [640, 80], radio: 580, colores: [[0, "#5c4333"], [0.45, "#362b2b"], [1, "#1b1d28"]]},
});

// Luz de la fogata (pivote animado suavemente para que todas las sombras 2D respiren con el fuego)
const luzX = [], luzY = [];
for (let i = 0; i <= 12; i++) {
    const t = Math.round((i / 12) * DUR);
    luzX.push([t, Math.round(CX + Math.sin(i * 1.9) * 18)]);
    luzY.push([t, Math.round(PISO - 135 + Math.cos(i * 2.3) * 14)]);
}
objetos.push({
    nombre: "luz_fogata", en: [CX, PISO - 135], plano: 0,
    partes: [], claves: {x: luzX, y: luzY},
});

// 6 arboles detallados (copas de 44 vertices) con sombras proyectadas dinamicas
const arboles = [
    [130, 540, 0.95], [270, 560, 0.85], [420, 525, 0.72],
    [870, 528, 0.74], [1025, 558, 0.88], [1155, 542, 0.96],
];
arboles.forEach(([x, y, esc], i) => {
    objetos.push({
        nombre: `arbol_${i + 1}`, en: [x, y], escala: esc, plano: 0,
        sombra: {luz: "luz_fogata", piso: y, aplastar: 0.28, largo: 0.9, opacidad: 0.38, desenfoque: 4, color: "#090b12"},
        partes: [
            {nombre: `tronco_${i + 1}`, rect: [-14, -120, 14, 0], ...lleno("#3d2c2e")},
            {nombre: `copa_a_${i + 1}`, en: [0, -165], poligono: corona(72, 62, 44, 0.14, i * 1.3), ...lleno("#1f3a32")},
            {nombre: `copa_b_${i + 1}`, en: [-16, -185], poligono: corona(46, 40, 36, 0.12, i * 2.1), ...lleno("#2d5244")},
        ],
    });
});

// 4 vecinos alrededor de la fogata (cada uno con sombrero, cabeza de 32 lados, cuerpo y sombra dinamica)
const vecinos = [
    {n: "vecino_1", x0: 420, x1: 455, y: 590, col: "#c8553d", gorro: "#e09f3e"},
    {n: "vecino_2", x0: 515, x1: 500, y: 552, col: "#457b9d", gorro: "#a8dadc"},
    {n: "vecino_3", x0: 775, x1: 790, y: 555, col: "#2a9d8f", gorro: "#e9c46a"},
    {n: "vecino_4", x0: 875, x1: 835, y: 595, col: "#9b5de5", gorro: "#f15bb5"},
];
vecinos.forEach((v, i) => {
    objetos.push({
        nombre: v.n, en: [v.x0, v.y], plano: 0,
        claves: {
            x: [[0, v.x0, "suave"], [3000, v.x1, "suave"], [DUR, v.x0]],
            y: [[0, v.y, "suave"], [1500, v.y - 6, "suave"], [3000, v.y, "suave"], [4500, v.y - 5, "suave"], [DUR, v.y]],
        },
        sombra: {luz: "luz_fogata", piso: v.y, aplastar: 0.3, largo: 1.0, opacidad: 0.42, desenfoque: 3, color: "#080910"},
        partes: [
            {nombre: `${v.n}_piernas`, rect: [-12, -55, 12, 0], ...lleno("#1d1e2c")},
            {nombre: `${v.n}_abrigo`, poligono: [[-26, -50], [26, -50], [18, -125], [-18, -125]], ...lleno(v.col)},
            {nombre: `${v.n}_cabeza`, en: [0, -144], circulo: {r: 19, lados: 32}, ...lleno("#f3c69f")},
            {nombre: `${v.n}_gorro`, en: [0, -162], poligono: corona(22, 11, 28, 0.1, i), ...lleno(v.gorro)},
        ],
    });
});

// Piedras y troncos de la fogata central
const piedras = [];
for (let i = 0; i < 7; i++) {
    const px = -54 + i * 18;
    const py = -4 + Math.abs(i - 3) * 2;
    piedras.push({nombre: `piedra_${i + 1}`, en: [px, py], poligono: corona(14, 9, 24, 0.16, i), ...lleno(i % 2 ? "#5c5f6b" : "#484a54")});
}
objetos.push({
    nombre: "fogata_base", en: [CX, PISO + 6], plano: 0,
    partes: [
        {nombre: "leno_1", poligono: [[-48, -14], [46, -2], [42, 8], [-50, -4]], ...lleno("#4a2c1d")},
        {nombre: "leno_2", poligono: [[-46, 2], [48, -16], [52, -6], [-42, 12]], ...lleno("#5e3824")},
        ...piedras,
    ],
});

// Halo luminoso suave sobre la fogata
objetos.push({
    nombre: "halo_fuego", en: [CX, PISO - 48], plano: 5, mezcla: "suma", opacidad: 0.35,
    claves: {opacidad: [[0, 0.32, "suave"], [1500, 0.44, "suave"], [3000, 0.30, "suave"], [4500, 0.46, "suave"], [DUR, 0.32]]},
    circulo: {r: 155, lados: 36},
    degradado: {tipo: "radial", centro: [0, 0], radio: 155, colores: [[0, "#ff9e2c"], [0.55, "#ff5500"], [1, "rgba(255,80,0,0)"]]},
    borde: "rgba(0,0,0,0)",
});

// 3 emisores pesados de particulas suaves (~260 particulas `suave: "si"` simultaneas)
const efectos = [
    {
        tipo: "particulas", nombre: "humo_fogata", en: [CX, PISO - 65],
        inicio: 0, fin: DUR, tasa: 45, vida: 2400, velocidad: 75, angulo: -90, dispersion: 36,
        gravedad: -12, tam_ini: 28, tam_fin: 82, color_ini: "#55525c", color_fin: "#252936",
        suave: "si", opacidad: 0.42,
    },
    {
        tipo: "particulas", nombre: "llamas_fogata", en: [CX, PISO - 16],
        inicio: 0, fin: DUR, tasa: 110, vida: 950, velocidad: 125, angulo: -90, dispersion: 32,
        gravedad: -40, tam_ini: 34, tam_fin: 12, color_ini: "#ffea56", color_fin: "#e63900",
        suave: "si", opacidad: 0.78, mezcla: "suma",
    },
    {
        tipo: "particulas", nombre: "chispas_fogata", en: [CX, PISO - 32],
        inicio: 0, fin: DUR, tasa: 48, vida: 1800, velocidad: 145, angulo: -90, dispersion: 68,
        gravedad: 25, tam_ini: 12, tam_fin: 4, color_ini: "#fff3b0", color_fin: "#ff6b00",
        suave: "si", opacidad: 0.9, mezcla: "suma",
    },
];

const escena = {
    tipo: "escena",
    nombre: "Fase 2 — Plaza de las fogatas (rendimiento 2D)",
    duracion: DUR,
    profundidad: true,
    sonido: "no_lleva",
    camara: {
        centro: [CX, 360],
        claves: {
            zoom: [[0, 1, "suave"], [3000, 1.07, "suave"], [DUR, 1]],
        },
    },
    objetos,
    efectos,
    dialogos: [{
        estilo: "texto",
        texto: "FASE 2 — RENDIMIENTO: ~280 PARTICULAS SUAVES + 10 SOMBRAS + POLIGONOS DETALLADOS",
        en: {cuadro: "arriba-izquierda", desplazar: [28, 22]},
        tamano: 18, color: "#f4f1de", fuente: "sans", velocidad: 0, entrada: 0, salida: 0, desde: 0, hasta: DUR,
    }],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos, ${efectos.length} emisores de particulas suaves`);
