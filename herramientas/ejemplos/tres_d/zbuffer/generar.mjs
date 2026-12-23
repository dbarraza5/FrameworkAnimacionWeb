// Fase 1A (documento/planeacion_mejoras_motor.md): escena demostrativa de las mejoras 3D.
// Genera dos versiones identicas (sin_zbuffer.json y con_zbuffer.json) de 8 segundos para
// comparar lado a lado en Node o directamente en el editor:
//   1. Dos losas de objetos raiz distintos que se atraviesan en X + columna central (Z-buffer).
//   2. Montaña (terreno) con un explorador 2D que camina desde detras de la cresta hasta adelante.
//   3. Particulas de fuego/chispas 3D que orbitan de detras hacia delante de un muro, conservando
//      la profundidad z de nacimiento de cada particula.
//   4. Pasarela de carton girado (rot_x: 90) que cruza el plano cercano `cerca` sin deformarse.
//   5. Sombras 3D en el piso y rotulo fijo en pantalla.
//   node herramientas/ejemplos/tres_d/zbuffer/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 8000, PISO = 580, CX = 640;
const lleno = (color) => ({color, borde: color});

function crearEscena(zbuffer) {
    const terreno = {
        tipo: "terreno", ancho: 1200, fondo: 960, cuadros: 16,
        picos: [
            {x: -70, z: 430, alto: 310, radio: 340, forma: "cono"},
            {x: 210, z: 580, alto: 230, radio: 280, forma: "suave"},
            {x: -240, z: 640, alto: 170, radio: 220, forma: "suave"},
        ],
        bandas: [[0, "#5c8a58"], [110, "#7c7365"], [210, "#eef2f6"]],
        roca: {color: "#5f5a55", pendiente: 40},
    };

    // Caminata suave del explorador: sale detras de la montaña, cruza el paso entre picos y sale adelante
    const pasosX = [];
    const pasosY = [];
    const pasosZ = [];
    const N = 24;
    for (let i = 0; i <= N; i++) {
        const u = i / N;
        const t = Math.round(u * DUR);
        const x = Math.round(CX + 20 + u * 350);
        const z = Math.round(880 - u * 760);
        const rebote = Math.round(Math.abs(Math.sin(u * Math.PI * 14)) * 10);
        pasosX.push([t, x]);
        pasosY.push([t, PISO - rebote]);
        pasosZ.push([t, z]);
    }

    // Balanceo de piernas y brazo del explorador
    const rotPiernaA = [], rotPiernaB = [], rotBrazo = [];
    for (let i = 0; i <= 16; i++) {
        const t = Math.round((i / 16) * DUR);
        const s = Math.sin((i / 16) * Math.PI * 16);
        rotPiernaA.push([t, Math.round(s * 22)]);
        rotPiernaB.push([t, Math.round(-s * 22)]);
        rotBrazo.push([t, Math.round(-s * 18)]);
    }

    const objetos = [
        // Cielo lejano
        {nombre: "cielo", en: [CX, PISO], z: 12000, rect: [-32000, -22000, 32000, 14000],
            degradado: {tipo: "lineal", de: [0, -10000], a: [0, 1200], colores: [[0, "#2f5d91"], [0.65, "#92bce0"], [1, "#dcebf7"]]}},

        // Suelo base cubriendo todo el encuadre
        {nombre: "suelo", en: [CX, PISO], z: -2000,
            solido: {tipo: "suelo", ancho: 7000, fondo: 6400, cuadros: 16, colores: ["#b7c4a3", "#aab894"]},
            color: "#b7c4a3"},

        // Pasarela de carton girado (rot_x: 90) que cruza por debajo de la camara (prueba recorte `cerca`)
        {nombre: "pasarela", en: [CX - 330, PISO - 2], z: -1200, rot_x: 90, piso: true,
            rect: [-75, -1600, 75, 450], ...lleno("#c9b38c")},

        // 1) Monumento con 3 solidos de objetos raiz distintos que se atraviesan entre si (Z-buffer)
        {nombre: "losa_azul", en: [CX - 330, PISO], z: 220, rot_y: 42,
            solido: {tipo: "caja", ancho: 310, alto: 220, fondo: 34, caras: {arriba: "#63a0e0"}},
            color: "#2b6cb0", sombra3d: {opacidad: 0.35, desenfoque: 2}},
        {nombre: "losa_roja", en: [CX - 330, PISO], z: 220, rot_y: -42,
            solido: {tipo: "caja", ancho: 310, alto: 190, fondo: 34, caras: {arriba: "#e67373"}},
            color: "#c53030", sombra3d: {opacidad: 0.35, desenfoque: 2}},
        {nombre: "columna_oro", en: [CX - 330, PISO], z: 220,
            solido: {tipo: "cilindro", radio: 42, alto: 265, lados: 16, caras: {arriba: "#f6e05e"}},
            color: "#d69e2e", sombra3d: {opacidad: 0.35, desenfoque: 2}},

        // 2) Montaña (terreno) + explorador 2D caminando desde detras de la cresta hasta el frente
        {nombre: "monte", en: [CX + 190, PISO], z: 210, solido: terreno, color: "#5c8a58"},
        {nombre: "explorador", en: [CX + 20, PISO], z: 880,
            claves: {x: pasosX, y: pasosY, z: pasosZ},
            sombra3d: {opacidad: 0.4, desenfoque: 2},
            partes: [
                {nombre: "mochila", poligono: [[-42, -165], [-16, -165], [-16, -95], [-42, -100]], ...lleno("#8b5a2b")},
                {nombre: "pierna_izq", en: [-10, -82], pivote: [0, 0], rect: [-9, 0, 9, 82], ...lleno("#2d3748"), claves: {rotacion: rotPiernaA}},
                {nombre: "pierna_der", en: [10, -82], pivote: [0, 0], rect: [-9, 0, 9, 82], ...lleno("#1a202c"), claves: {rotacion: rotPiernaB}},
                {nombre: "abrigo", poligono: [[-32, -80], [32, -80], [24, -184], [-24, -184]], ...lleno("#e53e3e")},
                {nombre: "brazo", en: [14, -162], pivote: [0, 0], rect: [-8, 0, 8, 66], ...lleno("#c53030"), claves: {rotacion: rotBrazo}},
                {nombre: "cabeza", en: [0, -208], circulo: {r: 23, lados: 18}, ...lleno("#fbd38d")},
                {nombre: "gorro", poligono: [[-26, -216], [0, -252], [26, -216]], ...lleno("#ecc94b")},
            ]},

        // 3) Muro de piedra central para mostrar oclusion real de particulas 3D
        {nombre: "muro_piedra", en: [CX - 95, PISO], z: 140,
            solido: {tipo: "caja", ancho: 145, alto: 205, fondo: 30, caras: {arriba: "#94a3b8"}},
            color: "#64748b", sombra3d: {opacidad: 0.35, desenfoque: 2}},
    ];

    // Particulas de fuego/chispas que viajan de detras del muro hacia delante y vuelven
    const efectos = [{
        tipo: "particulas", nombre: "llamarada", en: [CX - 145, PISO - 110], z: 300,
        claves: {
            x: [[0, CX - 145, "suave"], [2600, CX - 95, "suave"], [5400, CX - 45, "suave"], [DUR, CX - 125]],
            z: [[0, 300, "suave"], [2600, 140, "suave"], [5400, -40, "suave"], [DUR, 280]],
        },
        inicio: 0, fin: DUR, tasa: 55, vida: 1100, velocidad: 48, angulo: -90, dispersion: 55,
        gravedad: -25, tam_ini: 22, tam_fin: 34, color_ini: "#ff7b00", color_fin: "#ffe066",
        suave: "si", opacidad: 0.92,
    }];

    return {
        tipo: "escena",
        nombre: zbuffer ? "Fase 1A — Demo completa (Z-buffer)" : "Fase 1A — Comparación (sin Z-buffer)",
        duracion: DUR,
        sonido: "no_lleva",
        tres_d: {
            cerca: 60,
            piso: PISO,
            luz: {direccion: [-0.55, 1, 0.55], color: "#fff8eb", intensidad: 0.65, ambiente: 0.48},
            ...(zbuffer ? {zbuffer: true} : {}),
        },
        camara: {
            centro: [CX, 340],
            z: -240,
            giro_x: -9,
            claves: {
                x: [[0, CX - 160, "suave"], [4000, CX + 150, "suave"], [DUR, CX - 120]],
                z: [[0, -260, "suave"], [4000, -140, "suave"], [DUR, -260]],
                giro_y: [[0, 11, "suave"], [4000, -10, "suave"], [DUR, 8]],
            },
        },
        objetos,
        efectos,
        dialogos: [{
            estilo: "texto",
            texto: zbuffer ? "FASE 1A — CON Z-BUFFER (tres_d.zbuffer: true)" : "FASE 1A — SIN Z-BUFFER (pintor clasico)",
            en: {cuadro: "arriba-izquierda", desplazar: [28, 24]},
            tamano: 24, color: "#1a202c", fuente: "sans", velocidad: 0, entrada: 0, salida: 0, desde: 0, hasta: DUR,
        }],
    };
}

for (const [archivo, zb] of [["sin_zbuffer.json", false], ["con_zbuffer.json", true]]) {
    fs.writeFileSync(path.join(DIR, archivo), JSON.stringify(crearEscena(zb), null, 1));
}
console.log("Generados sin_zbuffer.json y con_zbuffer.json");
