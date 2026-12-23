// Fase 2: el gancho (escena 1) y una escena de prueba con el salto completo, para revisar el Flop.
//   node herramientas/ejemplos/fosbury/gancho.mjs  -> escena_1.json, prueba_salto.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {saltador, silueta, FLOP, TEC_FLOP, PX} from "./cuerpo.mjs";
import {crearSalto, muestras} from "./salto.mjs";
import {estadio, salto, globo, medalla, GY, TINTA} from "./mundo.mjs";
import {marca} from "./util.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const r2 = (v) => Math.round(v * 100) / 100;

// ---------------------------------------------------------------- el salto en tiempo real (ms): salto.mjs con la tecnica del Flop
export const BX = 2800, H = Math.round(2.24 * PX);          // la barra: donde cruza y a que altura
// la cadera pasa SOBRE la barra con margen (sobra 48 px): la cintura no debe cruzarla (correccion del usuario, 2026-12-16)
const FL = crearSalto({tecnica: TEC_FLOP, bx: BX, h: H, sobra: 48, fin: 6000});
const {pose, TP, APEX, TL} = FL;
export {pose};
const T = (texto, desde, hasta, fy, tamano = 36, color = "#fbf6ea", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(31,35,38,0.9)", resplandor: 10, ...extra});
const sub = (texto, desde, hasta) => ({...T(texto, desde, hasta, 0.74, 36), _sub: true});
const ESTILO = {papel: {intensidad: 0.16, fibras: 0.5, escala: 1}};

// ---------------------------------------------------------------- 1. Gancho
{
    // reloj de la escena -> tiempo real: normal en la carrera, x3 mas lento desde el apoyo, y congelado en la cumbre
    const LENTO = 3, CONGELA = TP + (APEX - TP) * LENTO, MED = 7600, FIN = 11600; // 2026-12-21: 7000/10200 -> la voz de ElevenLabs necesita 1 s mas
    const real = (s) => s < TP ? s : Math.min(APEX, TP + (s - TP) / LENTO);
    const dick = saltador("dk_", (s) => pose(real(s)), muestras(CONGELA));
    const S = salto(BX, H), MX = 9000, MY = 640;
    const arco = {...FLOP.arco, cad: [0, 0]}, sil = silueta("sil_", arco, "#9a6a1c", 1.25, [MX - 20, MY + 30]);
    const cad = (s) => pose(real(s)).cad;
    // camara: sigue la carrera, se abre al despegar, se acerca al arco congelado; corte seco a la medalla
    const cam = {x: [], y: [], zoom: []};
    for (const s of muestras(CONGELA, 200)) { const c = cad(s), u = Math.max(0, Math.min(1, (s - 1600) / 1400)); cam.x.push([s, r2(c[0] + 90 * (1 - u) + (BX + 40 - c[0]) * u * 0.6), "suave"]); cam.y.push([s, r2(760 - 70 * u), "suave"]); cam.zoom.push([s, r2(1.3 - 0.12 * u), "suave"]); }
    cam.x.push([MED - 1, r2(BX + 30), "mantener"], [MED, MX, "suave"], [FIN, MX]); cam.y.push([MED - 1, 600, "mantener"], [MED, MY, "suave"], [FIN, MY]); cam.zoom.push([MED - 1, 1.55, "mantener"], [MED, 1.05, "suave"], [FIN, 1.14]);
    cam.x.splice(cam.x.length - 3, 0, [CONGELA + 300, r2(BX + 30), "suave"]); cam.y.splice(cam.y.length - 3, 0, [CONGELA + 300, 600, "suave"]); cam.zoom.splice(cam.zoom.length - 3, 0, [CONGELA + 300, 1.55, "suave"]);
    const globos = [globo("gl_1", BX - 80, 330, 290, 116, 2300, {cola: 1}), globo("gl_2", BX + 100, 470, 250, 110, 2900, {cola: -1})];
    const dialogos = [T("MÉXICO, 1968", 200, 2350, 0.13, 44, "#fbf6ea"),
        {estilo: "texto", texto: "«El saltador más\nflojo del mundo»", desde: 2450, hasta: 99999, en: [BX - 80, 330], tamano: 26, color: TINTA.negro, alinear: "centro", vertical: "centro", velocidad: 0, fuente: "sans"},
        {estilo: "texto", texto: "«Como un pez\nen un bote»", desde: 3050, hasta: 99999, en: [BX + 100, 470], tamano: 26, color: TINTA.negro, alinear: "centro", vertical: "centro", velocidad: 0, fuente: "sans"},
        sub("Se reían de él\nporque saltaba al revés.", 200, 3400), sub("En 1968, saltando así,\nganó la medalla de oro…", 3500, MED - 100), sub("…y cambió el deporte\npara siempre.", MED + 200, FIN - 300)];
    marca(1, {despega: TP, medalla: MED});
    const escena = {tipo: "escena", nombre: "1. El peor saltador (gancho)", duracion: FIN, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: ESTILO,
        camara: {tamano: [720, 1280], centro: [360, 640], claves: cam},
        objetos: [estadio(-600, 4200), ...S.atras, ...dick, ...S.delante, ...globos, medalla(MX, MY, 250, sil)], efectos: [], dialogos: dialogos.map(({_sub, ...d}) => d)};
    fs.writeFileSync(path.join(DIR, "escena_1.json"), JSON.stringify(escena));
    console.log("escena_1.json", Math.round(JSON.stringify(escena).length / 1024), "KB; cumbre (real)", APEX, "congela en", CONGELA);
}

// ---------------------------------------------------------------- prueba: el salto completo, x2,5 mas lento, camara fija
{
    const LENTO = 2.5, R0 = 1500, FIN = Math.round((TL + 900 - R0) * LENTO);
    const real = (s) => R0 + s / LENTO;
    const dick = saltador("dk_", (s) => pose(real(s)), muestras(FIN));
    const S = salto(BX, H);
    const escena = {tipo: "escena", nombre: "Prueba: el salto completo", duracion: FIN, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: ESTILO,
        camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, BX - 330, "suave"], [Math.round((TP - R0) * LENTO), BX - 120, "suave"], [FIN, BX + 60]], y: [[0, 760]], zoom: [[0, 1.05]]}},
        objetos: [estadio(-600, 4200), ...S.atras, ...dick, ...S.delante], efectos: [], dialogos: [T("PRUEBA · salto completo, 2,5 veces más lento", 0, FIN, 0.08, 26)]};
    fs.writeFileSync(path.join(DIR, "prueba_salto.json"), JSON.stringify(escena));
    console.log("prueba_salto.json", Math.round(JSON.stringify(escena).length / 1024), "KB;", FIN, "ms");
}
