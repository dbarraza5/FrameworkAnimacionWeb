// "El tornillo", fase 3: galeria de lugares y personajes en papel recortado. Escribe escena_galeria.json
// Plan: documento/planeacion_tornillo.md
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {montar} from "../cueva/montar.mjs";
import {PI, R, G, muestras, sombras} from "./base.mjs";
import {nave, maquina, MESAS, mesa, PISO} from "./maquina.mjs";
import {experto, expertoJoven, dueno, mecanico, obrero, conObjeto, pon, quieto, llave, martillo, manual, reloj, aceitera} from "./personajes.mjs";
import {oficina, escritorio, porton, recuerdo, veloSepia, calendario, PISO_C, ESCALA_C} from "./lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const va = (dur, per, a, b, fase = 0) => muestras(0, dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * PI * (t + fase) / per)), 50);
// camina de x0 a x1 (el paso lo da perfil con camina: true); devuelve la figura con claves x
const anda = (fig, x0, x1, dur, hasta = dur) => ({...fig, claves: {...(fig.claves || {}), x: muestras(0, dur, (t) => x0 + (x1 - x0) * Math.min(1, t / hasta), 100)}});
const obreros = (dur, idle = false) => [...MESAS.flatMap((x, i) => pon(obrero(`ob${i}`, i, idle ? {brazo_d: -10, brazo_i: 10} : {}, idle ? {} : {dur, brazos: {d: va(dur, 900 + i * 80, -60, -90, i * 200), i: va(dur, 1100, -40, -70, 300)}}), x, PISO, {espejo: i % 2 === 1})),
    ...MESAS.map((x, i) => mesa(`mesa${i}`, x))];

const planos = [
    {titulo: "La máquina en marcha", dur: 5500, de: [360, 1200, 0.62], a: [360, -200, 0.62],
        objs: (f) => sombras([...nave(), ...maquina(), ...obreros(f)])},
    {titulo: "La máquina parada · todo quieto", dur: 4500, de: [360, 1250, 0.8], a: [360, 1220, 0.84],
        objs: () => sombras([...nave(), ...maquina({marcha: false}), ...obreros(0, true), calendario("cal", 860, 1060)])},
    {titulo: "Los mecánicos · martillo, llave, manual", dur: 5500, de: [520, 1330, 0.9], a: [560, 1330, 0.95],
        objs: (f) => sombras([...nave(), ...maquina({marcha: false}), calendario("cal", 860, 1060, {caen: [600, 1500, 2400, 3300, 4200]}),
            ...pon(conObjeto(mecanico("mc0", 0, {}, {dur: f, brazos: {d: va(f, 700, -40, -140)}}), 1, martillo("mc0_ma")), 200, PISO),
            ...pon(conObjeto(mecanico("mc1", 1, {brazo_d: -60}), 1, llave("mc1_ll")), 470, PISO, {espejo: true}),
            ...pon(conObjeto(mecanico("mc2", 2, {brazo_d: -70, brazo_i: -60, inclina: 8}), 1, manual("mc2_man")), 760, PISO),
            ...pon(conObjeto(mecanico("mc3", 3, {}, {dur: f, brazos: {d: va(f, 1200, -90, -120)}}), 1, aceitera("mc3_ac")), 80, 640)])},
    {titulo: "El portón · llega el experto con su caja chica", dur: 5000, de: [360, 700, 1.0], a: [380, 760, 1.08],
        objs: (f) => sombras([...porton({abre: [200, 1400]}), ...pon(anda(experto("ex", {}, {dur: f, camina: true, hasta: f - 600, per: 1100}), 300, 520, f, f - 600), 0, PISO_C, {e: ESCALA_C})])},
    {titulo: "El experto y el dueño (que mira el reloj)", dur: 5000, de: [560, 1320, 0.95], a: [560, 1320, 0.98],
        objs: () => sombras([...nave(), ...maquina({marcha: false}),
            ...pon(experto("ex2"), 360, PISO), ...pon(conObjeto(dueno("du", {brazo_d: -80}), 1, reloj("du_re")), 760, PISO, {espejo: true})])},
    {titulo: "La oficina del dueño", dur: 4500, de: [360, 660, 1.0], a: [360, 680, 1.06],
        objs: () => [...sombras([...oficina(), ...pon(dueno("du2", {brazo_d: -40}), 330, PISO_C, {e: ESCALA_C, sombra: false})]), ...sombras(escritorio(360))]},
    {titulo: "El recuerdo · el aprendiz, de noche", dur: 4500, de: [360, 700, 1.0], a: [380, 720, 1.08],
        objs: (f) => [...sombras([...recuerdo(), ...pon(expertoJoven("jo", {inclina: 10}, {dur: f, brazos: {d: va(f, 900, -60, -85), i: va(f, 1300, -50, -70, 400)}}), 200, PISO_C, {e: ESCALA_C, sombra: false})]),
            veloSepia()]},
    {titulo: "El experto · de joven y de viejo", dur: 4000, de: [360, 680, 1.0], a: [360, 680, 1.0],
        objs: () => sombras([G("fondo", [0, 0], [R("fo", -400, -400, 1120, 1600, "#e8dcc0")]), ...pon(expertoJoven("jo2"), 220, PISO_C, {e: ESCALA_C, sombra: false}),
            ...pon(experto("ex3"), 500, PISO_C, {e: ESCALA_C, sombra: false})])},
];
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.08]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12});
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
for (const [n, nombre, ps] of [[1, "0a. Galería: la fábrica y el portón", planos.slice(0, 4)], [2, "0b. Galería: el dueño, la oficina y el experto", planos.slice(4)]]) {
    const {escena, inicios} = montar(nombre, ps, {dialogos: (p, t) => [rotulo(p, t)], estilo: ESTILO});
    fs.writeFileSync(path.join(DIR, `escena_galeria${n}.json`), JSON.stringify(escena));
    console.log(`escena_galeria${n}.json`, Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms; planos:", inicios.join(" "));
}
