// "Sin una gota" (Vuelo 143), fase 3: galeria del mundo en papel recortado (colores P2). Un plano por lugar, con su nombre arriba.
//   node herramientas/ejemplos/vuelo143/galeria.mjs  ->  galeria_lugares.json, galeria_personajes.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, G, lin, oscura, K} from "./mundo.mjs";
import {montreal, cabina, mapa, MAPA, gimliCostado, gimliLlegada, finalNariz, tecnico, familia, sombrasLugar, chicoBici, autoCarrera, carpa, casaRodante, ROPA} from "./lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const sombras = sombrasLugar;
const T = {fuente: "sans", color: "#ffffff", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 150, vertical: "centro"};
const ET = {...T, color: "#2a2016", sombra: "rgba(255,250,235,0.8)", resplandor: 6, entrada: 0};
const DUR = 2600;

const lugares = [
    {titulo: "Montreal: el 767 en la plataforma", objs: () => sombras(montreal("lejos")), de: [360, 640, 1.0], a: [360, 650, 1.03]},
    {titulo: "Montreal: la medición bajo el ala", objs: () => sombras(montreal("cerca")), de: [360, 640, 1.0], a: [360, 650, 1.03]},
    {titulo: "La cabina, con las pantallas encendidas", objs: () => cabina("encendida"), de: [360, 640, 1.0], a: [360, 640, 1.02]},
    {titulo: "La cabina sin pantallas: quedan 3 relojes", objs: () => cabina("apagada"), de: [360, 640, 1.0], a: [360, 640, 1.02]},
    {titulo: "El mapa: el círculo de planeo", objs: () => sombras(mapa()), de: [360, 640, 1.0], a: [360, 660, 1.04],
        textos: [["Lago Winnipeg", 410, 300], ["Gimli ✓", MAPA.gimli[0] - 90, MAPA.gimli[1]], ["Winnipeg ✕", MAPA.winnipeg[0] - 120, MAPA.winnipeg[1] + 4], ["MANITOBA", 160, 1100], ["ONTARIO →", 600, 200]]},
    {titulo: "Gimli: la pista de carreras", objs: () => sombras(gimliCostado()), de: [360, 640, 1.0], a: [360, 700, 1.04]},
    {titulo: "Gimli desde el avión que llega", objs: () => sombras(gimliLlegada()), de: [360, 640, 1.0], a: [360, 660, 1.06]},
    {titulo: "El final: sobre la nariz", objs: () => sombras(finalNariz()), de: [360, 640, 1.0], a: [360, 660, 1.03]}];

// personajes y cosas sobre papel liso; los chicos pedalean (una vuelta de pedal cada 700 ms)
const fondoPapel = () => [R("papel", -100, -100, 820, 1380, "#efe4cc", {degradado: lin([0, 0], [0, 1280], [[0, "#f4ead4"], [1, "#d8c8a8"]])}),
    R("linea_piso1", -100, 520, 820, 523, "rgba(90,60,40,0.3)"), R("linea_piso2", -100, 880, 820, 883, "rgba(90,60,40,0.3)"), R("linea_piso3", -100, 1180, 820, 1183, "rgba(90,60,40,0.3)")];
const pedal = (t) => (t * 360 / 700) % 360;
const personajes = [
    {titulo: "El técnico y la gente", de: [360, 640, 1.0], a: [360, 640, 1.0], objs: (dur) => sombras([...fondoPapel(),
        ...tecnico("tec", 110, 520, 230), R("varilla_g", 148, 150, 152, 340, "#9aa0a8"),
        ...[0, 1, 2, 3, 4, 5].flatMap((k) => familia(`f${k}`, k, 260 + k * 78, 520, 150)),
        chicoBici("bc1", {x: 160, y: 880, e: 2.0, ropa: "#e8c040", fase: pedal, dur}), chicoBici("bc2", {x: 480, y: 880, e: 2.0, ropa: "#3a7ac8", bici: "#2a8a4a", pelo: "#1e1a18", fase: (t) => pedal(t + 200), dur}),
        autoCarrera("ac1", 150, 1180, {e: 0.9}), autoCarrera("ac2", 360, 1180, {e: 0.9, color: "#2a5aa8", franja: "#f4d03f", num: 23}), autoCarrera("ac3", 570, 1180, {e: 0.9, color: "#2a8a4a", num: 14})])},
    {titulo: "Carpas y casas rodantes", de: [360, 640, 1.0], a: [360, 640, 1.0], objs: () => sombras([...fondoPapel(),
        carpa("cp1", 200, 520, {e: 1.4}), carpa("cp2", 520, 520, {e: 1.4, c1: "#2a6aa8"}), casaRodante("cr1", 360, 880, {e: 1.9}), casaRodante("cr2", 360, 1180, {e: 1.6, color: "#e8dcc4", franja: "#3a6a8a", espejo: true})])}];

function galeria(nombre, planos) {
    const P = planos.map((p) => ({dur: DUR, objs: p.objs, de: p.de, a: p.a}));
    const {escena: e} = montar(nombre, P, {estilo: {papel: {intensidad: 0.08, fibras: 0.45, escala: 1}},
        dialogos: (p, t, k) => [texto(planos[k].titulo, t + 100, t + DUR - 80, 0.05, 30, T),
            ...(planos[k].textos || []).map(([s, x, y]) => texto(s, t + 300, t + DUR - 80, 0, 26, {...ET, en: {cuadro: [Math.round(x / 720 * 1000) / 1000, Math.round(y / 1280 * 1000) / 1000]}}))]});
    return e;
}
for (const [f, n, l] of [["galeria_lugares.json", "0. Galería de lugares", lugares], ["galeria_personajes.json", "0. Galería de personajes", personajes]]) {
    const e = galeria(n, l);
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos");
}
