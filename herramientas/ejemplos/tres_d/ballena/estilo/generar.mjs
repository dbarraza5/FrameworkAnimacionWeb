// "La ballena explosiva" en 3D (documento/planeacion_ballena_3d.md), fase 2: PRUEBA DE ESTILO.
// Vertical 9:16. La playa de Florence en 3D con estilo infografia plana: el cachalote (solido
// extruido, ~14 m), dunas, la camioneta de Carreteras y un auto (solidos con ruedas), el cartel
// "PLAYA = CARRETERA", el trabajador con el detonador, dos curiosos y una gaviota (cartones: los
// assets planos de la version 2D, en asset_NN.json). Sol de la tarde con sombras; luz tambien en
// los cartones. Arriba, un rotulo EN PANTALLA (no pasa por la camara 3D). La camara gira despacio.
//   node herramientas/ejemplos/tres_d/ballena/estilo/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {rueda} from "../mundo.mjs";          // (la rueda bien orientada: eje a lo largo de z)

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 6000, PISO = 1100, CX = 360;
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const lleno = (color) => ({color, borde: color});
// escala: una persona (asset) mide ~240 px = 1,7 m -> 1 m ~ 140 px; el cachalote de 14 m ~ 1960 px

// paleta de la infografia plana (version 2D): colores vivos
const C = {cielo: ["#7cc4ec", "#d8f0fa"], mar: "#2f86c4", arena: "#f2d398", duna: "#e6bf7c", ballena: "#9fb0c8", lomo: "#7b8ba5",
    vientre: "#c9d2de", camioneta: "#f0a33a", cabina: "#f5f1e6", auto: "#2ba59a", vidrio: "#bfe3f2", rueda: "#2b2b33"};


// cachalote: perfil de costado (cabeza cuadrada a la derecha, cola a la izquierda), con grosor
const PERFIL = [[-980, -10], [-1130, -120], [-1070, -20], [-1120, 30], [-960, 0], [-700, 0], [-200, 0], [500, 0], [940, 0],
    [985, -60], [990, -230], [960, -330], [700, -370], [200, -340], [-300, -260], [-700, -130]];
const ballena = {nombre: "ballena", en: [CX + 260, PISO], z: 2300, rot_y: -34, sombra3d: {opacidad: 0.3}, partes: [
    {nombre: "cuerpo", solido: {tipo: "extruir", forma: PERFIL, fondo: 360, caras: {costado: C.lomo}}, color: C.ballena},
    // ojo y boca de carton sobre el costado que mira a la camara (z = -fondo/2)
    {nombre: "ojo", en: [800, -150], z: -182, circulo: {r: 16, lados: 14}, ...lleno("#1f2633")},
    {nombre: "boca", en: [620, -36], z: -182, rect: [-260, -5, 340, 5], ...lleno(C.lomo)},
    {nombre: "vientre", en: [300, -14], z: -181, poligono: [[-900, 14], [600, 14], [640, -40], [-700, -30]], ...lleno(C.vientre)},
]};

const objetos = [
    {nombre: "cielo", en: [CX, PISO], z: 30000, rect: [-60000, -80000, 60000, 3000], degradado: lineal([0, -40000], [0, 0], [[0, C.cielo[0]], [1, C.cielo[1]]])},
    {nombre: "sol", en: [CX - 9000, PISO - 21000], z: 28000, circulo: {r: 1800, lados: 40}, ...lleno("#fff1b8")},
    {nombre: "mar", en: [CX, PISO + 2], z: 3200, solido: {tipo: "suelo", ancho: 40000, fondo: 22000}, color: C.mar},
    {nombre: "arena", en: [CX, PISO], z: -1200, solido: {tipo: "suelo", ancho: 9000, fondo: 4600}, color: C.arena},
    // dunas al costado izquierdo, hacia el fondo
    {nombre: "dunas", en: [CX - 1300, PISO], z: 1900, rot_y: 70, sombra3d: {opacidad: 0.25},
        solido: {tipo: "extruir", forma: [[-1400, 0], [-1000, -180], [-600, -110], [-150, -300], [300, -160], [800, -260], [1400, 0]], fondo: 500}, color: C.duna},
    ballena,
    // camioneta de Carreteras
    {nombre: "camioneta", en: [CX + 380, PISO], z: 1250, rot_y: 35, sombra3d: {opacidad: 0.35}, partes: [
        {nombre: "caja_camioneta", en: [-60, -30], solido: {tipo: "caja", ancho: 230, alto: 80, fondo: 150}, color: C.camioneta},
        {nombre: "cabina_camioneta", en: [115, -30], solido: {tipo: "caja", ancho: 120, alto: 140, fondo: 150, caras: {derecha: C.vidrio}}, color: C.cabina},
        rueda("rueda_c1", -110, -60), rueda("rueda_c2", 120, -60), rueda("rueda_c3", -110, 60), rueda("rueda_c4", 120, 60),
    ]},
    // auto "recien comprado"
    {nombre: "auto", en: [CX - 300, PISO], z: 760, rot_y: -20, sombra3d: {opacidad: 0.35}, partes: [
        {nombre: "carroceria", en: [0, -24], solido: {tipo: "caja", ancho: 320, alto: 56, fondo: 150}, color: C.auto},
        {nombre: "techo", en: [-20, -80], solido: {tipo: "caja", ancho: 170, alto: 50, fondo: 130, caras: {izquierda: C.vidrio, derecha: C.vidrio}}, color: C.auto},
        rueda("rueda_a1", -105, -58, 26), rueda("rueda_a2", 105, -58, 26), rueda("rueda_a3", -105, 58, 26), rueda("rueda_a4", 105, 58, 26),
    ]},
    // cartones (assets planos de la version 2D)
    {instancia: "Cartel de carretera (plano)", nombre: "cartel", en: [CX - 170, PISO], z: 1450, escala: 0.8, sombra3d: {opacidad: 0.3}},
    {instancia: "Detonador (plano)", nombre: "detonador", en: [CX + 70, PISO], z: 430, sombra3d: {opacidad: 0.3}},
    {instancia: "Trabajador (plano)", nombre: "trabajador", en: [CX + 150, PISO], z: 450, sombra3d: {opacidad: 0.3}},
    {instancia: "Curioso 1 (plano)", nombre: "curioso", en: [CX - 60, PISO], z: 1650, evento: "Taparse la nariz", sombra3d: {opacidad: 0.3}},
    {instancia: "Público 1 (plano)", nombre: "publico", en: [CX + 40, PISO], z: 1750, sombra3d: {opacidad: 0.3}},
    {instancia: "Gaviota (plano)", nombre: "gaviota", en: [CX - 80, PISO], z: 420, evento: "Picotear", sombra3d: {opacidad: 0.3}},
    // rotulo en pantalla (no pasa por la camara 3D): franja arriba, en px del cuadro (720 x 1280)
    {nombre: "franja_rotulo", en: [360, 166], pantalla: true, rect: [-300, -40, 300, 40], ...lleno("rgba(20, 30, 45, 0.78)")},
];

const escena = {
    tipo: "escena", nombre: "Ballena 3D: estilo", duracion: DUR, sonido: "no_lleva",
    tres_d: {cerca: 40, luz: {direccion: [0.6, 0.9, 0.8], color: "#fff4e0", intensidad: 0.7, ambiente: 0.45, cartones: true}},
    camara: {tamano: [720, 1280], centro: [CX, PISO - 230], mira: [CX + 40, PISO - 230, 1250],
        claves: {x: [[0, CX - 150, "suave"], [DUR, CX + 150]], z: [[0, 620, "suave"], [DUR, 760]]}},
    objetos,
    dialogos: [{estilo: "texto", texto: "1970 · FLORENCE, OREGÓN", desde: 0, hasta: DUR, en: {cuadro: [0.5, 0.13]}, tamano: 34, color: "#ffffff", alinear: "centro", velocidad: 0}],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos`);
