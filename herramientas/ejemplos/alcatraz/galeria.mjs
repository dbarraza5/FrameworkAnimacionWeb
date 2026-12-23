// "La fuga de Alcatraz", fase 3: galeria de lugares y personajes (estilo E5). Escribe escena_galeria.json.
// Una estacion cada 3 s, separadas 30000 en x (para que los cielos de una no se vean en otra); la camara corta de una a otra.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, texto} from "../enfield/base.mjs";
import {Df, mover} from "../camara4/escuela.mjs";
import {renombrar} from "../camara4/tomas.mjs";
import {M, plano, caja, celda, bloque, preso, guardia, cabezaFalsa, PRESOS, pasilloServicio, taller, techo, isla, costa, brillo} from "./mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// los cuatro y el guardia contra una pared con marcas de altura (cada 50 cm), para revisar la escala
const rueda = () => [
    {nombre: "rd_piso", en: [0, 0], z: -1200, solido: {tipo: "suelo", ancho: 2400, fondo: 1800, cuadros: 1, colores: ["#7e7e76", "#7e7e76"]}, color: "#7e7e76"},
    plano("rd_pared", 0, -300, 200, 1600, 600, "#a8b4a2"),
    ...[1, 2, 3, 4].map((k) => plano(`rd_m${k}`, 0, -k * 0.5 * M, 199, 1600, 2, k === 4 ? "#3a423a" : "#6e7c6c")),
    preso("rd_w", -300, 150, "west"), preso("rd_m", -150, 150, "morris"), preso("rd_j", 0, 150, "john"), preso("rd_c", 150, 150, "clarence"),
    guardia("rd_g", 310, 150)];
const cabezas = () => [...celda("cz", 0, 400, {cabeza: true, rejilla: "carton", luz: true, techo: false}),
    {nombre: "cz_piso", en: [0, 0], z: 0, solido: {tipo: "suelo", ancho: 600, fondo: 900, cuadros: 1, colores: ["#86867c", "#86867c"]}, color: "#86867c"}];
const rejillas = () => [{nombre: "rj_piso", en: [0, 0], z: -3000, solido: {tipo: "suelo", ancho: 1200, fondo: 3800, cuadros: 1, colores: ["#7e7e76", "#7e7e76"]}, color: "#7e7e76"},
    ...celda("ra", -230, 400, {cama: false, rejilla: "rejilla", conReja: false, techo: false}), ...celda("rb", 0, 400, {cama: false, rejilla: "agujero", conReja: false, techo: false}),
    ...celda("rc", 230, 400, {cama: false, rejilla: "carton", conReja: false, techo: false})];

// estaciones: lugar, camara (ojo [x, y, z], mira [x, y, z], fov) y titulo
const EST = [
    {t: "BLOQUE B · las cuatro celdas", lugar: () => bloque(), ojo: [0, -1.6 * M, -60], mira: [0, -170, 600], fov: 74},
    {t: "Los cuatro presos y el guardia\n(marcas cada 50 cm)", lugar: rueda, ojo: [0, -1.1 * M, -560], mira: [0, -130, 150], fov: 66},
    {t: "La rejilla: normal · agujero · tapada", lugar: rejillas, ojo: [0, -0.45 * M, -2600], mira: [0, -90, 780], fov: 13},
    {t: "La cabeza falsa en la almohada", lugar: cabezas, ojo: [0, -1.95 * M, 590], mira: [44, -80, 470], fov: 48},
    {t: "Pasillo de servicio (detrás de las celdas)", lugar: () => pasilloServicio(), ojo: [0, -1.55 * M, -160], mira: [0, -180, 800], fov: 66},
    {t: "El taller, arriba del bloque", lugar: () => taller(), ojo: [-150, -1.7 * M, -100], mira: [50, -20, 560], fov: 70},
    {t: "El techo, de noche", lugar: () => techo(), ojo: [-300, -1.6 * M, 60], mira: [0, -150, 900], fov: 66},
    {t: "La isla", lugar: () => isla(), ojo: [0, -240, 300], mira: [0, -330, 3600], fov: 56},
    {t: "La costa (noreste)", lugar: () => costa(), ojo: [0, -1.6 * M, -250], mira: [-150, -60, 900], fov: 70},
];
const PASO = 3000, DUR = EST.length * PASO, SEP = 30000, FOV = 58;
const ang = (P, B) => { const dx = B[0] - P[0], dy = B[1] - P[1], dz = B[2] - P[2]; return {gy: Math.atan2(dx, dz) * 180 / Math.PI, gx: -Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI}; };
const objetos = [];
const K = {x: [], y: [], z: [], giro_y: [], giro_x: [], fov: []}, dialogos = [];
EST.forEach((e, i) => {
    const dx = i * SEP, t0 = i * PASO;
    objetos.push({nombre: `s${i}_negro`, en: [dx, 3000], z: 6500, partes: [{nombre: `s${i}_negro_f`, rect: [-14000, -14000, 14000, 6000], color: "#050606", borde: "rgba(0,0,0,0)"}]}, {nombre: `s${i}_negro2`, en: [dx, 3000], z: -6500, partes: [{nombre: `s${i}_negro2_f`, rect: [-14000, -14000, 14000, 6000], color: "#050606", borde: "rgba(0,0,0,0)"}]}, ...renombrar(mover(e.lugar().filter((o) => !/_fondo$/.test(o.nombre)), dx), `s${i}_`));
    const a = ang(e.ojo, e.mira), paso = (k, v) => K[k].push([t0, r1(v), "mantener"]);
    paso("x", e.ojo[0] + dx); paso("y", e.ojo[1]); paso("z", e.ojo[2] + Df(FOV)); paso("giro_y", a.gy); paso("giro_x", a.gx); paso("fov", e.fov);
    dialogos.push(texto(`${i + 1}. ${e.t}`, t0 + 60, t0 + PASO, 0.08, 30, {fuente: "sans", entrada: 0, color: "#ffffff", sombra: "rgba(0,0,0,0.95)", resplandor: 8}));
});
const c0 = {x: K.x[0][1], y: K.y[0][1]};
const escena = {tipo: "escena", nombre: "0. Galería de lugares y personajes", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva", objetos, efectos: [],
    estilo: {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}},
    tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#fff2dc"}},
    camara: {tamano: [720, 1280], centro: [c0.x, c0.y], fov: FOV, claves: K}, dialogos};
fs.writeFileSync(path.join(DIR, "escena_galeria.json"), JSON.stringify(escena));
console.log("escena_galeria.json", DUR, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB,", objetos.length, "objetos");
