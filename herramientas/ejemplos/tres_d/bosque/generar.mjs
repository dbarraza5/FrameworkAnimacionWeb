// Fase 1 de planeacion_3d.md: prueba de PROFUNDIDAD Y CAMARA CON PERSPECTIVA.
// Un bosque de pinos-carton a distintas profundidades. La camara avanza entre los arboles
// (travelling en z), se mece de lado a lado y gira un poco (giro_y); al final cierra el campo
// de vision (fov) para acercarse a las montanas. El paralaje sale solo: lo cercano pasa rapido
// y lo lejano casi no se mueve. Las hojas que caen (particulas) estan a su propia profundidad.
// El piso son franjas de pasto, cada una a su z, que juntas dibujan el piso en perspectiva.
//   node herramientas/ejemplos/tres_d/bosque/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 10000, PISO = 620;
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});

// generador pseudoaleatorio fijo (la escena sale siempre igual)
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

// color mezclado hacia el del aire segun la distancia (perspectiva aerea, a mano)
const AIRE = [200, 222, 236];
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const leer = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const brumoso = (h, z) => { const k = Math.max(0, Math.min(0.85, z / 9000)); return hex(leer(h).map((v, i) => v + (AIRE[i] - v) * k)); };

function pino(nombre, x, z, alto) {
    const a = alto, verde = brumoso(azar() < 0.5 ? "#2f6b3a" : "#3b7a3f", z), oscuro = brumoso("#1f4d2c", z), tronco = brumoso("#5a3a22", z);
    const capa = (y0, y1, ancho, color) => ({poligono: [[-ancho, y0], [ancho, y0], [0, y1]], color, borde: color});
    return {nombre, en: [x, PISO], z, partes: [
        {nombre: `${nombre}_tronco`, rect: [-a * 0.04, -a * 0.22, a * 0.04, 0], color: tronco, borde: tronco},
        {nombre: `${nombre}_copa_1`, ...capa(-a * 0.18, -a * 0.62, a * 0.30, oscuro)},
        {nombre: `${nombre}_copa_2`, ...capa(-a * 0.40, -a * 0.84, a * 0.24, verde)},
        {nombre: `${nombre}_copa_3`, ...capa(-a * 0.62, -a * 1.00, a * 0.17, verde)},
    ]};
}

const objetos = [];
// cielo y sol muy lejos (casi no se mueven); montanas lejos
objetos.push({nombre: "cielo", en: [640, PISO], z: 30000, rect: [-60000, -80000, 60000, 2000],
    degradado: lineal([0, -80000], [0, 0], [[0, "#6fb4e6"], [0.85, "#bfe0f2"], [1, "#f4e6c8"]])});
// (a z = 25000 la escala es ~0.058: el sol queda arriba a la derecha, de unos 60 px de radio)
objetos.push({nombre: "sol", en: [6900, -3260], z: 25000, circulo: {r: 1000, lados: 40}, color: "#fff3c4", borde: "#fff3c4"});
// (a z = 14000 la escala es ~0.1: montanas de 140 a 200 px de alto)
for (const [i, m] of [[-4000, 1400], [-800, 2000], [2500, 1600], [5500, 1900]].entries()) {
    const [x, alto] = m;
    objetos.push({nombre: `montana_${i}`, en: [x, PISO], z: 14000, poligono: [[-3800, 0], [-900, -alto * 0.8], [0, -alto], [1300, -alto * 0.7], [4000, 0]],
        color: brumoso("#5f7896", 9000), borde: brumoso("#5f7896", 9000)});
}
// piso: franjas de pasto (de lejos a cerca), cada una tapa la parte de abajo de la anterior
const franjas = [];
for (let z = 12000; z > -1400; z -= Math.max(120, z * 0.18)) franjas.push(Math.round(z));
franjas.forEach((z, i) => {
    const c = brumoso(i % 2 ? "#6aa84f" : "#5e9a46", Math.max(0, z));
    objetos.push({nombre: `pasto_${i}`, en: [640, PISO], z, rect: [-40000, 0, 40000, 6000], color: c, borde: c});
});
// pinos: muchos, repartidos a lo ancho y a lo hondo; los cercanos, a los costados del camino
let n = 0;
for (let z = -600; z < 9000; z += 140 + azar() * 160) {
    const ancho = 700 + Math.max(0, z) * 0.9;
    for (const lado of [-1, 1]) {
        const dist = (z < 2600 ? 260 : 120) + azar() * ancho;
        objetos.push(pino(`pino_${n++}`, Math.round(640 + lado * dist), Math.round(z + azar() * 60), Math.round(300 + azar() * 260)));
    }
}

const escena = {
    tipo: "escena", nombre: "Bosque (3D)", duracion: DUR, sonido: "no_lleva",
    tres_d: {cerca: 150},
    camara: {
        centro: [640, 360],
        claves: {
            // travelling: avanza 2600 en 8 s, y frena
            z: [[0, 0, "entrar"], [2000, 500, "lineal"], [8000, 2600, "salir"], [DUR, 2800]],
            // se mece entre los arboles
            x: [[0, 640, "suave"], [2500, 520, "suave"], [5000, 760, "suave"], [7500, 600, "suave"], [DUR, 640]],
            giro_y: [[0, 0, "suave"], [2500, -6, "suave"], [5000, 7, "suave"], [7500, -3, "suave"], [DUR, 0]],
            // al final se acerca a las montanas cerrando el campo de vision
            fov: [[0, 45], [7500, 45, "suave"], [DUR, 28]],
        },
    },
    objetos,
    efectos: [
        {tipo: "particulas", nombre: "hojas", en: [700, 80], z: 900, inicio: 0, fin: DUR, tasa: 14, vida: 4200, velocidad: 50, angulo: 100,
            dispersion: 70, gravedad: 40, tam_ini: 9, tam_fin: 7, color_ini: "#d98b2b", color_fin: "#a8561c", opacidad: 0.95},
    ],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos (${n} pinos, ${franjas.length} franjas de pasto)`);
