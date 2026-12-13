// Fase 4 de planeacion_3d.md: escena INTEGRADORA.
// Un auto (caja + ruedas cilindro) avanza por una calle entre edificios, con humo de escape
// (particulas a su profundidad). La camara lo sigue desde atras y lo mira (mira: "auto"). Una
// vecina de carton (dibujo plano) lo saluda con la mano y habla en un globo que la sigue en 3D.
// Edificios, auto y vecina proyectan sombra sobre el piso (sombra3d) con la luz de la tarde.
//   node herramientas/ejemplos/tres_d/integracion/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 10000, PISO = 620, CX = 640;
const D0 = 640 / Math.tan(22.5 * Math.PI / 180);
let semilla = 5;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const lleno = (color) => ({color, borde: color});

const objetos = [];
objetos.push({nombre: "cielo", en: [CX, PISO], z: 24000, rect: [-40000, -40000, 40000, 3000], degradado: lineal([0, -30000], [0, 0], [[0, "#f2a65e"], [1, "#fde4bd"]])});
objetos.push({nombre: "pasto", en: [CX, PISO + 1], z: -1500, solido: {tipo: "suelo", ancho: 9000, fondo: 9000, cuadros: 6}, color: "#7c9e5a"});
objetos.push({nombre: "calle", en: [CX, PISO], z: -400, solido: {tipo: "suelo", ancho: 700, fondo: 4200, cuadros: 14, colores: ["#5d6066", "#565960"]}, color: "#5d6066"});

// edificios a los costados, con sombra
const COLORES = ["#d58b5f", "#e0c27a", "#8fb0cf", "#c9c2b5", "#a7c18f", "#d4a0b2"];
let n = 0;
for (const lado of [-1, 1]) {
    for (let z = 300; z < 3600; z += 300 + azar() * 80) {
        if (lado === 1 && z > 1250 && z < 1800) continue;          // hueco: la vereda de la vecina
        const ancho = 160 + azar() * 80, fondo = 170 + azar() * 60, alto = 180 + azar() * 360;
        objetos.push({nombre: `edificio_${n++}`, en: [Math.round(CX + lado * (380 + ancho / 2)), PISO], z: Math.round(z),
            solido: {tipo: "caja", ancho: Math.round(ancho), alto: Math.round(alto), fondo: Math.round(fondo), caras: {arriba: "#77777d"}},
            color: COLORES[Math.floor(azar() * COLORES.length)], sombra3d: {opacidad: 0.4}});
    }
}

// auto: avanza y frena
const Z_AUTO = [[0, 150, "suave"], [8000, 2700, "salir"], [DUR, 2750]];
const rueda = (nombre, x, z) => ({nombre, en: [x, -16], z, rotacion: 90, pivote: [0, -8],
    solido: {tipo: "cilindro", radio: 16, alto: 16, lados: 14, caras: {arriba: "#9a9a9a", abajo: "#9a9a9a"}}, color: "#202024"});
objetos.push({nombre: "auto", en: [CX - 60, PISO], z: 150, claves: {z: Z_AUTO}, sombra3d: {opacidad: 0.5, desenfoque: 4}, partes: [
    {nombre: "carroceria", en: [0, -12], solido: {tipo: "caja", ancho: 90, alto: 34, fondo: 190}, color: "#d23a3a"},
    {nombre: "cabina", en: [0, -46], z: 10, solido: {tipo: "caja", ancho: 76, alto: 30, fondo: 100, caras: {frente: "#a8cbe3", atras: "#a8cbe3"}}, color: "#c23434"},
    rueda("rueda_1", -44, -62), rueda("rueda_2", 44, -62), rueda("rueda_3", -44, 62), rueda("rueda_4", 44, 62),
]});

// vecina de carton (frente a la camara siempre), con sombra; saluda cuando pasa el auto
objetos.push({nombre: "vecina", en: [CX + 330, PISO], z: 1500, sombra3d: {opacidad: 0.45}, partes: [
    {nombre: "piernas", poligono: [[-14, -70], [14, -70], [12, 0], [-12, 0]], ...lleno("#3b3550")},
    {nombre: "vestido", poligono: [[-34, -70], [34, -70], [20, -160], [-20, -160]], ...lleno("#2f8f8a")},
    {nombre: "brazo", poligono: [[-5, 0], [5, 0], [5, -60], [-5, -60]], en: [24, -150], pivote: [0, 0], ...lleno("#e8b48f"),
        claves: {rotacion: [[0, 160], [2600, 160, "suave"], [3000, 30, "suave"], [3400, 60, "suave"], [3800, 30, "suave"], [4200, 60, "suave"], [4600, 30, "suave"], [5200, 160]]}},
    {nombre: "cabeza", en: [0, -182], circulo: {r: 22, lados: 20}, ...lleno("#f0c39f")},
    {nombre: "pelo", poligono: [[-24, -186], [-18, -206], [0, -212], [18, -206], [24, -186], [26, -150], [16, -172], [-16, -172], [-26, -150]], ...lleno("#5a3424")},
]});

// humo del escape: a la profundidad del auto (un poco atras)
const Z_HUMO = Z_AUTO.map(([t, z, i]) => (i ? [t, z - 105, i] : [t, z - 105]));

// camara: atras y a la izquierda del auto, mirandolo
const Z_CAM = Z_AUTO.map(([t, z, i]) => (i ? [t, Math.round(z - 1000 + D0), i] : [t, Math.round(z - 1000 + D0)]));

const escena = {
    tipo: "escena", nombre: "Integración (3D)", duracion: DUR, sonido: "no_lleva",
    tres_d: {cerca: 80, luz: {direccion: [-0.9, 1, 0.5], color: "#fff0dc", intensidad: 0.7, ambiente: 0.45}},
    camara: {centro: [CX - 260, 330], mira: "auto", claves: {z: Z_CAM}},
    objetos,
    efectos: [{tipo: "particulas", nombre: "humo", en: [CX - 75, PISO - 18], z: 45, claves: {z: Z_HUMO},
        inicio: 0, fin: 8200, tasa: 22, vida: 1300, velocidad: 25, angulo: -110, dispersion: 35, gravedad: -30,
        tam_ini: 6, tam_fin: 26, color_ini: "#d6d6d6", color_fin: "#f4f1ec", suave: "si", opacidad: 0.55}],
    dialogos: [{quien: "vecina", texto: "¡Ahí va de nuevo el auto rojo!", desde: 2600, hasta: 4400}],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos (${n} edificios)`);
