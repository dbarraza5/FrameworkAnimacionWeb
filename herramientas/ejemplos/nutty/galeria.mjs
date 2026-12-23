// "27 horas", fase 3: galeria de lugares y figuras para revisar (papel recortado + acuarela). Escribe galeria.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import * as L from "./lugares.mjs";
import {montar} from "../cueva/montar.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ACUARELA = {acuarela: {desplazar: 3, escala: 18, velocidad: 0.3, lavado: 1.5, borde: 0.5, transparencia: 0.12}, papel: {intensidad: 0.1, fibras: 0.5, escala: 1}};
const planos = [
    {titulo: "El cerro, de noche · entran", dur: 5000, objs: (f) => L.afuera({fin: f, grupo: true}), de: [360, 760, 1.05], a: [360, 800, 1.2]},
    {titulo: "John y Josh", dur: 4500, de: [360, 900, 1.45], a: [360, 880, 1.55], objs: (f) => [...L.afuera({fin: f}),
        {nombre: "john", en: [282, 1150], escala: 1.15, partes: L.espeleo("j", {...L.TRAJES.john, brazos: "abajo"}, {fin: f})},
        {nombre: "josh", en: [446, 1160], escala: 1.1, partes: L.espeleo("h", {...L.TRAJES.josh, brazos: "pecho"}, {fin: f, des: 600})}]},
    {titulo: "Gateando por el pasaje", dur: 5000, objs: (f) => L.pasaje({fin: f, de: 60, a: 420}), de: [250, 690, 1.9], a: [520, 690, 1.9]},
    {titulo: "El pasaje que se cierra · 25 × 45 cm", dur: 5000, objs: (f) => L.angosto({fin: f}), de: [360, 600, 1], a: [400, 800, 1.2]},
    {titulo: "El cerro por dentro", dur: 5000, objs: (f) => L.corte({fin: f, bajan: 10}), de: [360, 640, 1], a: [360, 700, 1.1]},
    {titulo: "Afuera: el rescate", dur: 5000, objs: (f) => L.afuera({fin: f, rescate: true}), de: [360, 860, 1.1], a: [360, 840, 1.2]},
    {titulo: "Las poleas", dur: 5000, objs: (f) => L.poleas({fin: f, tira: [[0, 0], [800, 0], [3200, 1], [3500, 0.9], [3700, 0.15], [f, 0.1]]}), de: [360, 640, 1], a: [360, 620, 1.08]},
    {titulo: "La placa · al atardecer", dur: 4500, objs: (f) => L.afuera({fin: f, tarde: true, sello: true}), de: [360, 760, 1.4], a: [420, 760, 2.2]},
];
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.08]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12});
const {escena, inicios} = montar("0. Galería", planos, {dialogos: (p, t) => [rotulo(p, t)], estilo: ACUARELA});
fs.writeFileSync(path.join(DIR, "galeria.json"), JSON.stringify(escena));
console.log("galeria.json", Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms:", inicios.join(" "));
