// Fase 3: galeria de lugares y personajes para revisar. Escribe galeria.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2} from "./mundo.mjs";
import {buzoNada, vaiven, luz} from "./figuras.mjs";
import * as Lu from "./lugares.mjs";
import {montar} from "./montar.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// los trece puntos de luz recorren el tunel hasta la repisa
const viaje = (t0, dur) => Array.from({length: 13}, (_, i) => {
    const [x1, y1] = Lu.LUCES13[i], x0 = 60 + 10 * (i % 5), K = {x: [], y: []};
    for (let u = 0; u <= 1.001; u += 0.05) { const x = x0 + (x1 - x0) * u, t = Math.round(t0 + i * 60 + dur * u); K.x.push([t, r2(x), "lineal"]); K.y.push([t, r2(u > 0.97 ? y1 : Lu.tunelY(x) + 3), "lineal"]); }
    return {en: [x0, y1], claves: K};
});
const nada = (carga, f) => {
    const t = Lu.tunel({fin: f, avanza: 800, estrecho: carga === "nino" ? 50 : 0, sem: carga ? 4 : 3});
    return [...t.atras, {nombre: "buzo", en: [330, 660], pivote: [0, 0], escala: 1.15, claves: {y: vaiven(654, 672, 2600, f), rotacion: vaiven(-2, 3, 3300, f)}, partes: buzoNada("z", {fin: f, carga})}, Lu.burbujeo("bu", 480, 640, f, carga ? 3 : 2), ...t.delante];
};
const planos = [
    {titulo: "La entrada · 23 de junio", dur: 5000, objs: (f) => Lu.entrada().flatMap((o) => o.nombre === "matas" ? [...Lu.fila13(0, f), o] : [o]), de: [360, 660, 1], a: [360, 690, 1.12]},
    {titulo: "Las bicicletas", dur: 4500, objs: () => Lu.entrada({noche: [[0, 0, "suave"], [2600, 0.66]], llueve: [[0, 0, "suave"], [1300, 0.7]], arroyo: [[0, 0, "mantener"], [1500, 0, "suave"], [3800, 1]]}), de: [330, 760, 1.15], a: [300, 840, 1.35]},
    {titulo: "La montaña por dentro", dur: 6000, objs: () => Lu.montana({agua: [[0, 990], [800, 990], [4600, 846]], luces: viaje(500, 3600)}), de: [360, 640, 1], a: [400, 760, 1.25]},
    {titulo: "El rescate, afuera", dur: 4500, objs: (f) => Lu.rescate(f), de: [360, 700, 1.1], a: [360, 660, 1]},
    {titulo: "Los arrozales", dur: 4500, objs: (f) => Lu.arrozales({fin: f, agua: [[0, 0], [500, 0], [2200, 1]]}), de: [360, 640, 1], a: [380, 720, 1.1]},
    {titulo: "Los padres", dur: 4000, objs: (f) => Lu.padres({fin: f}), de: [360, 720, 1.1], a: [350, 790, 1.3]},
    {titulo: "Saman Kunan, con los tanques", dur: 4500, objs: (f) => nada("tanques", f), de: [380, 660, 1.1], a: [400, 660, 1.2]},
    {titulo: "La máscara", dur: 4500, objs: (f) => Lu.mascara({fin: f, cierra: 1200, pone: 2400}), de: [360, 640, 1], a: [360, 620, 1.1]},
    {titulo: "Uno por uno", dur: 4500, objs: (f) => nada("nino", f), de: [380, 670, 1.15], a: [400, 670, 1.3]},
    {titulo: "La montaña en calma", dur: 4500, de: [360, 660, 1.1], a: [360, 640, 1], objs: () => [...Lu.montana({calma: true, corte: false}),
        ...Array.from({length: 13}, (_, i) => ({nombre: "lc" + i, en: [176 + i * 31, r2(900 + 12 * Math.sin(i * 1.7))], mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [300 + i * 110, 0, "salir"], [520 + i * 110, 1]]}, partes: luz("lc" + i)})),
        ...[0, 1].map((i) => ({nombre: "ls" + i, en: [320 + i * 80, 880], mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [2000, 0, "suave"], [2500, 1]], y: [[0, 880, "mantener"], [2000, 880, "suave"], [4500, 620 - i * 30]]}, partes: luz("ls" + i, 1.4)}))]},
];
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.1]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans", sombra: "rgba(2,5,12,0.95)", resplandor: 12});
const {escena, inicios} = montar("0. Galería", planos, {dialogos: (p, t) => [rotulo(p, t)]});
fs.writeFileSync(path.join(DIR, "galeria.json"), JSON.stringify(escena));
console.log("galeria.json", Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms:", inicios.join(" "));
