// Prueba de personajes en el estilo "vector con luz" (2026-12-23): 10 s, dos personas originales en un cerro al atardecer.
//   A (0-4,5 s)  plano general: los dos de perfil, frente a frente, con el sol bajo entre ellos (contraluz: filo encendido)
//   B (4,5-10 s) sobre el hombro de el (borroso, delante): ella de cerca habla, parpadea y respira
//   node herramientas/ejemplos/estilos/personajes.mjs  ->  escena_personajes.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, P, G, lin, curva, r1} from "../vuelo143/mundo.mjs";
import {azar, capa, cielo, sol, rayos, nube, resplandor, vineta} from "../comun/luz.mjs";
import {personaLuz, ROPA_LUZ} from "../comun/persona_luz.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DA = 4500, DB = 5500, FIN = DA + DB;
const LUZ = "255,190,130";
const CIELO = [[0, "#26306e"], [0.45, "#8a5a9a"], [0.78, "#f08a6a"], [1, "#ffd9a0"]];

// cordillera: una linea de picos (semilla fija) cerrada hasta abajo
const cordillera = (n, y, alto, color, colorBajo, sem, paso = 90) => {
    const pts = [[-500, 1700]];
    for (let x = -500; x <= 1220; x += paso) pts.push([x, y - alto * (0.35 + 0.65 * azar(sem + x / paso))]);
    pts.push([1220, 1700]);
    return P(n, pts, color, {degradado: lin([0, y - alto], [0, y + 200], [[0, color], [1, colorBajo]])});
};
// el cerro donde estan parados: borde curvo con luz arriba
const cerro = (n, y) => P(n, curva([[-500, y + 40], [-100, y + 6], [360, y - 6], [820, y + 8], [1220, y + 50], [1220, 1800], [-500, 1800]], 6), "#2e2a4a",
    {degradado: lin([0, y - 10], [0, y + 400], [[0, "#8a6a7a"], [0.08, "#4a3e5e"], [1, "#1a1630"]])});
// pasto cercano (borroso, delante): matas de hojas finas
const pasto = (n, y, k = 9) => Array.from({length: k}, (_, i) => { const x = -60 + i * 100 + azar(i) * 40;
    return G(`${n}${i}`, [x, y], Array.from({length: 5}, (_, j) => P(`${n}${i}_${j}`, [[-4 + j * 3, 0], [4 + j * 3, 0], [(j - 2) * 14 + 2, -60 - 40 * azar(i * 5 + j)]], "#141026"))); });

function planoGeneral(d) {
    const el = personaLuz("el", ROPA_LUZ.el, {d, x: 232, y: 1000, e: 0.92, habla: [[600, 2400]], parpadeos: [1900, 4100], fase: 700});
    const ella = personaLuz("ella", ROPA_LUZ.ella, {d, x: 488, y: 1000, e: 0.88, espejo: true, parpadeos: [1200, 3600], viento: 1});
    return [cielo("cielo", CIELO, -100, 1000),
        ...sol("sol", 360, 860, 46, {luz: LUZ}), ...rayos("rayo", 360, 860, d, LUZ, {k: 6, desde: -165, paso: 26}),
        capa("nubes", [nube("n1", 120, 300, 380, "#f6c6b2", "#9a6a8e", {opacidad: 0.8}), nube("n2", 600, 200, 300, "#f6c6b2", "#9a6a8e", {opacidad: 0.7})], d, {vx: 8, z: 0.02, extra: {desenfoque: 3}}),
        capa("montes_lejos", [cordillera("ml", 900, 160, "#9a6a9a", "#d88a8a", 3)], d, {vx: 4, z: 0.02, extra: {desenfoque: 3}}),
        capa("montes_medio", [cordillera("mm", 960, 110, "#5e4a7a", "#8a5a7a", 9, 120)], d, {vx: 10, z: 0.04, extra: {desenfoque: 1}}),
        resplandor("bruma", 360, 900, 700, LUZ, 0.35),
        cerro("cerro", 1000), ...el, ...ella,
        capa("pasto", pasto("ps", 1290), d, {vx: -30, z: 0.1, extra: {desenfoque: 5}}),
        vineta("vin", 0.45)];
}
function planoHombro(d) {
    // ella de cerca: cabeza a ~y 520; el, delante a la izquierda, grande y borroso (foco en ella)
    const ella = personaLuz("ella_c", ROPA_LUZ.ella, {d, x: 480, y: 1500, e: 3.0, espejo: true, habla: [[500, 2900]], parpadeos: [3300, 5000], viento: 1, sombra: false, borde: "#ffd2a0"});
    const el = personaLuz("el_c", ROPA_LUZ.el, {d, x: 70, y: 1840, e: 3.6, parpadeos: [], fase: 700, sombra: false});
    return [cielo("cielo", CIELO, -400, 1200),
        ...sol("sol", 610, 1010, 60, {luz: LUZ}),
        capa("montes_lejos", [cordillera("ml", 1060, 200, "#9a6a9a", "#d88a8a", 3)], d, {vx: 6, z: 0.02, extra: {desenfoque: 7}}),
        capa("montes_medio", [cordillera("mm", 1120, 130, "#5e4a7a", "#8a5a7a", 9, 120)], d, {vx: 12, z: 0.03, extra: {desenfoque: 5}}),
        resplandor("bruma", 600, 1000, 800, LUZ, 0.35),
        capa("ella_capa", ella, d, {z: 0.03, centro: [470, 500]}),
        capa("el_capa", el, d, {vx: -6, z: 0.05, extra: {desenfoque: 7}}),
        vineta("vin", 0.5)];
}

const SUB = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 14, entrada: 120, vertical: "abajo", velocidad: 34};
const dice = (s, a, b, color) => texto(s, a, b, 0.84, 40, {...SUB, color});
const planos = [
    {dur: DA, objs: planoGeneral, de: [360, 660, 1.0], a: [360, 690, 1.07]},
    {dur: DB, objs: planoHombro, de: [380, 640, 1.0], a: [390, 620, 1.05]}];
const textos = [dice("Nunca había subido hasta acá.", 600, 2600, "#bfeaea"), dice("¿Lo ves?", DA + 500, DA + 1500, "#ffe2b0"), dice("Desde aquí se ve todo.", DA + 1600, FIN - 100, "#ffe2b0")];
const {escena, inicios} = montar("Estilos · 4. Personajes con luz", planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: {contraste: 1.05, brillo: 0.02}});
fs.writeFileSync(path.join(DIR, "escena_personajes.json"), JSON.stringify(escena));
console.log("escena_personajes.json", escena.duracion, "ms,", escena.objetos.length, "objetos, planos en", inicios.join(", "));
