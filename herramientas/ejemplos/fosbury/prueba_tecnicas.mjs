// Prueba rapida de las tecnicas (tijera y rodillo ventral) sobre el foso de arena, antes de la galeria. Escribe prueba_tecnicas.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {saltador, TEC_TIJERA, TEC_VENTRAL, TEC_FLOP, GRIS, PX} from "./cuerpo.mjs";
import {crearSalto, muestras} from "./salto.mjs";
import {estadio, salto, GY} from "./mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const tec = process.argv[2] || "tijera", T = {tijera: TEC_TIJERA, ventral: TEC_VENTRAL, flop: TEC_FLOP}[tec];
const BX = 2800, H = Math.round(1.6 * PX), suelo = tec === "flop" ? GY - 110 : GY + 6;
const S = crearSalto({tecnica: T, bx: BX, h: H, sobra: tec === "tijera" ? 26 : 30, suelo, VX: tec === "tijera" ? 0.45 : 0.4});
const LENTO = 2.5, R0 = 1600, FIN = Math.round((S.TL + 900 - R0) * LENTO), real = (s) => R0 + s / LENTO;
const B = salto(BX, H);
const escena = {tipo: "escena", nombre: "Prueba: " + tec, duracion: FIN, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: {papel: {intensidad: 0.16, fibras: 0.5, escala: 1}},
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, BX - 260, "suave"], [FIN, BX + 80]], y: [[0, 800]], zoom: [[0, 1.1]]}},
    objetos: [estadio(-600, 4200), ...B.atras, ...saltador("g_", (s) => S.pose(real(s)), muestras(FIN), {P: GRIS}), ...B.delante], efectos: [], dialogos: []};
fs.writeFileSync(path.join(DIR, "prueba_tecnicas.json"), JSON.stringify(escena));
console.log("prueba_tecnicas.json", tec, FIN, "ms");
