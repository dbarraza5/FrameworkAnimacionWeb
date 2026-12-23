// "Un grano en la primera casilla", fase 3: galería de lugares, personajes y utilería en papel recortado.
// Escribe escena_galeria1.json ("0a. Galería: el palacio y la corte") y escena_galeria2.json ("0b. Galería: el juego, el trigo y la Tierra").
// Plan: documento/planeacion_ajedrez.md
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {montar} from "../cueva/montar.mjs";
import {R, G, muestras} from "../tornillo/base.mjs";
import {oscura} from "../tornillo/base.mjs";
import {rey, sessa, cortesano, contador, sirviente, conObjeto, pon, ESCALA, bandeja, saco, cajaJuego, punado} from "./personajes.mjs";
import {salon, trono, pieza, TIPOS, mesaBaja, tableroArriba, carreta, estrellas, tierra, campos, PISO} from "./lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// sombra de papel para todo menos los fondos grandes y la luz
const FONDOS = /^(pared|piso|piso_[lv]\d+|friso.*|rayo\d|mesa_fondo|tela|.*_cielo|.*_e\d+|campos_f\d)$/;
export const sombras = (objs, dx = 8, dy = 10) => { const tiene = new Set(objs.map((o) => o.nombre));
    return objs.flatMap((o) => (FONDOS.test(o.nombre) || o.nombre.endsWith("_som") || tiene.has(o.nombre + "_som") || o.mezcla === "suma" ? [o] : [{...oscura(o), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o])); };
// camina de x0 a x1 (el paso lo da perfil con camina: true)
const anda = (fig, x0, x1, dur, hasta = dur) => ({...fig, claves: {...(fig.claves || {}), x: muestras(0, dur, (t) => x0 + (x1 - x0) * Math.min(1, t / hasta), 100)}});
// fondo de mesa de madera oscura para los primeros planos del juego
const mesaFondo = () => [R("mesa_fondo", -400, -400, 1120, 1700, "#4a2a16", {degradado: {tipo: "radial", centro: [360, 640], radio: 900, colores: [[0, "#b88a5a"], [1, "#5a3a20"]]}})];

const planos = [
    {titulo: "El salón del trono", dur: 4000, de: [360, 640, 0.95], a: [360, 660, 1.02],
        objs: () => sombras([...salon(), ...trono(360)])},
    {titulo: "El rey se aburre · le ofrecen frutas", dur: 4500, de: [360, 700, 1.0], a: [380, 720, 1.06],
        objs: () => sombras([...salon(), ...trono(200, {sombrilla: false}), ...pon(rey("rey", {brazo_d: 10, inclina: -3}), 260, PISO, {e: ESCALA}),
            ...pon(conObjeto(sirviente("sv0", 0, {brazo_d: -75, brazo_i: -70, inclina: 10}), 1, bandeja("sv0_ba")), 540, PISO, {e: ESCALA, espejo: true})])},
    {titulo: "Sessa llega con su caja · los cortesanos", dur: 5000, de: [360, 700, 1.0], a: [360, 700, 1.0],
        objs: (f) => sombras([...salon(), ...pon(cortesano("co0", 0), 90, PISO, {e: ESCALA}), ...pon(cortesano("co1", 1, {brazo_d: -20}), 220, PISO, {e: ESCALA * 0.96}),
            ...pon(anda(conObjeto(sessa("se", {}, {dur: f, camina: true, hasta: f - 800, per: 1200}), 0, cajaJuego("se_caja")), 640, 470, f, f - 800), 0, PISO, {e: ESCALA, espejo: true})])},
    {titulo: "Las piezas: soldado, caballo, elefante, carro, consejero y rey", dur: 5000, de: [360, 660, 1.0], a: [360, 660, 1.04],
        objs: () => sombras([...mesaFondo(), ...TIPOS.map((t, i) => pieza(`po${i}`, t, "oscura", 75 + i * 114, 620, 1.9)), ...TIPOS.map((t, i) => pieza(`pm${i}`, t, "marfil", 75 + i * 114, 930, 1.9))])},
    {titulo: "El tablero: 1, 2, 4, 8, 16, 32, 64… granos", dur: 5000, de: [360, 640, 1.0], a: [250, 870, 1.7],
        objs: () => sombras([...mesaFondo(), tableroArriba("tab", {x: 360, y: 640, hasta: 9, brillo: 1})])},
    {titulo: "Los contadores · el saco y la carreta de trigo", dur: 5000, de: [360, 720, 1.0], a: [360, 720, 1.0],
        objs: () => sombras([...salon(), ...pon(contador("ct0", 0), 90, PISO, {e: ESCALA}), ...pon(contador("ct1", 1, {inclina: 8}), 220, PISO, {e: ESCALA}),
            G("saco0", [370, PISO], saco("saco0")), G("saco1", [330, PISO + 20], saco("saco1", true)), carreta("carreta", 570, PISO + 10, 1.1)])},
    {titulo: "El juego en la mesa baja · el puñado", dur: 4500, de: [360, 720, 1.0], a: [360, 760, 1.1],
        objs: () => sombras([...salon(), ...mesaBaja(360, [["rey", "marfil", -140], ["elefante", "marfil", -60], ["soldado", "marfil", 0], ["rey", "oscura", 140], ["caballo", "oscura", 80]]),
            ...pon(rey("rey2", {brazo_d: -40, inclina: 6}), 130, PISO, {e: ESCALA}), ...pon(conObjeto(sessa("se2", {brazo_d: -50}), 1, punado("se2_pu")), 600, PISO, {e: ESCALA, espejo: true})])},
    {titulo: "Los campos de trigo", dur: 3500, de: [360, 760, 1.0], a: [360, 700, 1.05],
        objs: () => campos("campos")},
    {titulo: "La Tierra y las estrellas", dur: 4000, de: [360, 640, 1.0], a: [360, 640, 0.9],
        objs: () => [...estrellas("cielo", 110), tierra("tierra", 360, 600, 230)]},
];
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.08]}, tamano: 28, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans",
    sombra: "rgba(2,2,2,0.95)", resplandor: 12, ancho: 640});
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
for (const [n, nombre, ps] of [[1, "0a. Galería: el palacio y la corte", planos.slice(0, 3)], [2, "0b. Galería: el juego, el trigo y la Tierra", planos.slice(3)]]) {
    const {escena, inicios} = montar(nombre, ps, {dialogos: (p, t) => [rotulo(p, t)], estilo: ESTILO});
    fs.writeFileSync(path.join(DIR, `escena_galeria${n}.json`), JSON.stringify(escena));
    console.log(`escena_galeria${n}.json`, Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms; planos:", inicios.join(" "));
}
