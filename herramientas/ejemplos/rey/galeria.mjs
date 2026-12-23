// "El traje nuevo del emperador", fase 3: galeria de lugares y personajes en papel recortado. Escribe escena_galeria.json
// Plan: documento/planeacion_rey_desnudo.md
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {emperador, chambelan, forastero, ministro, funcionario, cortesano, ninoEnHombros} from "./personajes.mjs";
import {salonRopero, salonTrono, tallerNoche, calle, ciudadArriba, frente, conSombra} from "./lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESCALA = 1.45, PISO = 1050;
// pone una figura en el cuadro: x, piso, tamaño (escala * su propia altura), espejo = mira a la izquierda
// las claves x / y de la figura (el rebote del paso) son relativas a su origen: se corren al lugar
const corre = (l, d) => l.map(([t, v, i]) => [t, r1(v + d), ...(i ? [i] : [])]);
const pon = (o, x, {y = PISO, e = ESCALA, espejo = false} = {}) => conSombra({...o, en: [x, y], escala: r1((o.escala || 1) * e * 100) / 100, ...(espejo ? {espejo: true} : {}),
    ...(o.claves ? {claves: {...o.claves, ...(o.claves.x ? {x: corre(o.claves.x, x)} : {}), ...(o.claves.y ? {y: corre(o.claves.y.map(([t, v, i]) => [t, v * e, i]), y)} : {})}} : {})}, 9, 6);
const quieto = {hasta: 0};
// brazos que tejen en el aire: van y vienen
const teje = (dur, a, b, per = 700, fase = 0) => { const l = []; for (let t = 0; t <= dur; t += 50) l.push([t, r1(a + (b - a) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + fase) / per)))]); return l; };

const planos = [
    {titulo: "El salón del ropero · el emperador de gala", dur: 5000, de: [330, 640, 1], a: [380, 660, 1.06],
        objs: (f) => [...salonRopero(), ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 380)]},
    {titulo: "El salón del trono · llegan los forasteros", dur: 5000, de: [360, 640, 1], a: [360, 640, 1.04],
        objs: (f) => [...salonTrono(), ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 250),
            ...pon(forastero("f1", 0, {inclina: 28, brazo_d: -40, brazo_i: 20, sonrisa: true}), 600, {espejo: true}),
            ...pon(forastero("f2", 1, {inclina: 22, brazo_d: -30}), 700, {espejo: true})]},
    {titulo: "El taller de noche · tejen en telares vacíos", dur: 5500, de: [300, 680, 1.05], a: [340, 700, 1.15],
        objs: (f) => [...tallerNoche(), ...pon(forastero("f1", 0, {inclina: 8}, {dur: f, brazos: {d: teje(f, -80, -55), i: teje(f, -60, -40, 700, 350)}}), 40),
            ...pon(forastero("f2", 1, {}, {dur: f, brazos: {d: teje(f, -90, -60, 900), i: teje(f, -70, -50, 900, 450)}}), 360, {espejo: true})]},
    {titulo: "El ministro anciano y el funcionario", dur: 5000, de: [360, 660, 1.05], a: [400, 660, 1.12],
        objs: (f) => [...tallerNoche(), ...pon(ministro("min", {brazo_d: -30, sonrisa: false}), 420, {espejo: true}), ...pon(funcionario("fun", {brazo_d: -70, sonrisa: false}), 590, {espejo: true})]},
    {titulo: "La corte", dur: 4500, de: [360, 660, 1], a: [360, 660, 1.04],
        objs: () => [...salonTrono(), ...[0, 1, 2, 3, 4].map((k) => pon(cortesano(`cor${k}`, k, {brazo_d: k % 2 ? -50 : 0}), 80 + k * 140, {e: 1.3})).flat()]},
    {titulo: "El emperador · de gala y en ropa interior", dur: 4500, de: [360, 640, 1], a: [360, 640, 1],
        objs: (f) => [{nombre: "fondo", en: [0, 0], partes: [{nombre: "fo", rect: [-200, -200, 920, 1500], color: "#e8dcc0", borde: T0}]},
            ...pon(emperador("emp1", {dur: f, ...quieto, gala: true}), 210), ...pon(emperador("emp2", {dur: f, ...quieto}), 500)]},
    {titulo: "El niño en los hombros de su padre", dur: 4500, de: [360, 760, 1.3], a: [360, 740, 1.4],
        objs: (f) => [...calle({dur: f}), ...pon(ninoEnHombros("nino", {dur: f, senala: 1}), 360, {y: 980, e: 1.3}), ...frente()]},
    {titulo: "La ciudad desde arriba · el desfile", dur: 4500, de: [360, 760, 1.6], a: [360, 700, 1.0], objs: () => ciudadArriba()},
];
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.08]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12});
const {escena, inicios} = montar("0. Galería de lugares y personajes", planos, {dialogos: (p, t) => [rotulo(p, t)], estilo: {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}});
fs.writeFileSync(path.join(DIR, "escena_galeria.json"), JSON.stringify(escena));
console.log("escena_galeria.json", Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms; planos:", inicios.join(" "));
