// Fase 3 de planeacion_3d.md: prueba de PRIMITIVAS 3D CON LUZ ("Ciudad de cajas").
// Edificios (cajas), casas con techo a dos aguas (extruir), arboles (cilindro + esfera) y un auto
// (caja + cilindros acostados como ruedas) que avanza por la calle, sobre un suelo en damero.
// La camara orbita alrededor del centro mirandolo (mira) y la luz pasa de la manana a la tarde
// (claves de la direccion de la luz).
//   node herramientas/ejemplos/tres_d/ciudad/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 10000, PISO = 620, CX = 640, CZ = 1300;
const D0 = 640 / Math.tan(22.5 * Math.PI / 180);
let semilla = 11;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});

const objetos = [];
objetos.push({nombre: "cielo", en: [CX, PISO], z: 24000, rect: [-40000, -40000, 40000, 3000], degradado: lineal([0, -30000], [0, 0], [[0, "#5f9fd6"], [1, "#dfe9ee"]])});
// suelo en damero (asfalto) y vereda de pasto alrededor
objetos.push({nombre: "pasto", en: [CX, PISO + 1], z: -2000, solido: {tipo: "suelo", ancho: 9000, fondo: 7500, cuadros: 6}, color: "#6f9e57"});
objetos.push({nombre: "suelo", en: [CX, PISO], z: 0, solido: {tipo: "suelo", ancho: 2200, fondo: 2600, cuadros: 10, colores: ["#9a9ea3", "#8e9297"]}, color: "#9a9ea3"});

// edificios: dos filas a los costados de la calle (x = CX)
const COLORES = ["#c96f4a", "#d9b45a", "#7aa0c4", "#b8b3a8", "#8fb07d", "#c98fa3"];
let n = 0;
for (const lado of [-1, 1]) {
    for (let z = 450; z < 2500; z += 260 + azar() * 60) {
        const ancho = 150 + azar() * 90, fondo = 150 + azar() * 70, alto = 160 + azar() * 380;
        const x = CX + lado * (230 + ancho / 2 + azar() * 140);
        const c = COLORES[Math.floor(azar() * COLORES.length)];
        objetos.push({nombre: `edificio_${n++}`, en: [Math.round(x), PISO], z: Math.round(z),
            solido: {tipo: "caja", ancho: Math.round(ancho), alto: Math.round(alto), fondo: Math.round(fondo), caras: {arriba: "#6b6b70"}}, color: c});
    }
}
// casas con techo a dos aguas (pentagono extruido) cerca de la camara
[[CX - 160, 520], [CX + 170, 620]].forEach(([x, z], i) => {
    objetos.push({nombre: `casa_${i}`, en: [x, PISO], z, rot_y: i ? -20 : 15,
        solido: {tipo: "extruir", forma: [[-70, 0], [70, 0], [70, -80], [0, -135], [-70, -80]], fondo: 150, caras: {costado: "#a3473a"}}, color: "#efe2c6"});
});
// arboles: tronco (cilindro) y copa (esfera)
[[CX - 150, 820], [CX + 150, 1000], [CX - 150, 1350], [CX + 150, 1650], [CX - 150, 2000]].forEach(([x, z], i) => {
    objetos.push({nombre: `arbol_${i}`, en: [x, PISO], z, partes: [
        {nombre: `arbol_${i}_tronco`, solido: {tipo: "cilindro", radio: 10, alto: 60, lados: 10}, color: "#7a5132"},
        {nombre: `arbol_${i}_copa`, en: [0, -50], solido: {tipo: "esfera", radio: 42, divisiones: 8}, color: "#4f8f3c"},
    ]});
});
// auto: carroceria, cabina y 4 ruedas (cilindros acostados: rotacion 2D de 90 = eje x)
const rueda = (nombre, x, z) => ({nombre, en: [x, -16], z, rotacion: 90, pivote: [0, -8], solido: {tipo: "cilindro", radio: 16, alto: 16, lados: 14, caras: {arriba: "#888", abajo: "#888"}}, color: "#222226"});
objetos.push({nombre: "auto", en: [CX - 40, PISO], z: 300, claves: {z: [[0, 300, "suave"], [DUR, 2100, "suave"]]}, partes: [
    {nombre: "carroceria", en: [0, -12], solido: {tipo: "caja", ancho: 90, alto: 34, fondo: 190}, color: "#d23a3a"},
    {nombre: "cabina", en: [0, -46], z: 10, solido: {tipo: "caja", ancho: 76, alto: 30, fondo: 100, caras: {frente: "#9fc3dd", atras: "#9fc3dd"}}, color: "#c23434"},
    rueda("rueda_1", -44, -62), rueda("rueda_2", 44, -62), rueda("rueda_3", -44, 62), rueda("rueda_4", 44, 62),
]});

// camara en orbita: posicion (x, z) en un arco alrededor del centro, a 420 sobre el piso
const R = 2300, claves_x = [], claves_z = [];
for (let t = 0; t <= DUR; t += 500) {
    const a = (-38 + 76 * t / DUR) * Math.PI / 180;
    claves_x.push([t, Math.round(CX + R * Math.sin(a))]);
    claves_z.push([t, Math.round(CZ - R * Math.cos(a) + D0)]);   // z de la camara: su posicion + D0
}

const escena = {
    tipo: "escena", nombre: "Ciudad de cajas (3D)", duracion: DUR, sonido: "no_lleva",
    tres_d: {
        cerca: 60,
        // la luz pasa de la manana (viene de la izquierda, baja) a la tarde (de la derecha)
        luz: {color: "#fff6e6", intensidad: 0.75, ambiente: 0.42,
            claves: {direccion: [[0, [1, 0.55, 0.35], "suave"], [DUR, [-1, 0.55, 0.35]]]}},
    },
    camara: {centro: [CX, -60], mira: [CX, 520, CZ], claves: {x: claves_x, z: claves_z}},
    objetos,
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos (${n} edificios)`);
