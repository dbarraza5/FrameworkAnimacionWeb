// Cámara 4, fase 4: galería. Dos escenas (el estilo no cambia dentro de una escena):
//   "0. Galería: cámaras"  — las 5 cámaras de vigilancia, con sus variantes (gato, figura, silla girada, guardia sentado)
//   "0. Galería: caseta"   — la caseta en primera persona: la silla vacía, el monitor 5 prendido, la puerta y el abrigo
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, K, texto, pistaDe} from "../enfield/base.mjs";
import {manoRelajada} from "../enfield/pantalla.mjs";
import {Df, mover, fondoNegro, pasillo, gimnasio, escalera, aula4, caseta, guardia, sillaGuardia, puertaCaseta, figura, gato, monitor, mon5, ESCA, GIM} from "./escuela.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const escribir = (n, e) => { fs.writeFileSync(path.join(DIR, n + ".json"), JSON.stringify(e)); console.log(n + ".json", e.duracion, "ms", Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); };
const sinFondo = (l) => l.filter((o) => !["fondo_negro", "c_fondo_negro", "c_fondo_atras"].includes(o.nombre));
// la caseta vista desde la camara 5 (esquina de atras a la derecha): sin las paredes pegadas a la camara
const vista5 = (l) => sinFondo(l).filter((o) => !/^c_pared_a\d/.test(o.nombre) && !(/^c_techo\d/.test(o.nombre) && o.z < -250));
// copia con otro nombre (objetos y partes)
const ren = (o, p) => ({...o, nombre: p + o.nombre, ...(o.partes ? {partes: o.partes.map((x) => ren(x, p))} : {})});
const renombrar = (l, p) => l.map((o) => ren(o, p));
const solo = (o, a, b) => ({...o, claves: {...(o.claves || {}), opacidad: a > 0 ? [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]] : [[0, 1, "mantener"], [b, 0, "mantener"]]}});
const OSD = {fuente: "sans", entrada: 0, sombra: "rgba(0,0,0,0.8)", resplandor: 0, color: "#e8ece0"};
export const CCTV = {paleta: ["#070908", "#1a201c", "#2e3630", "#46504a", "#626e66", "#828e84", "#a8b2a6", "#d4dcd0"], tramado: "bayer4", pixel: 2, contraste: 1.15,
    pantalla: {barrido: 0.22, curvatura: 0.12, aberracion: 1.4, ruido: 0.09, vineta: 0.5, parpadeo: 0.04}};

// ================================================================ cámaras
{
    const E = 5000, X = {pasillo: 0, gim: 6000, esc: 12000, aula: 18000, aulaG: 24000, cas: 30000, casS: 36000};
    // estaciones: [rotulo, detalle, camara {x, y, z, gy, gx, fov}, desde, hasta]
    const EST = [
        ["CAM 1 · PASILLO", "escenas 2, 3, 5 y 7", {x: X.pasillo + 110, y: -400, z: -40, gy: -5.5, gx: -30, fov: 74}],
        ["CAM 2 · GIMNASIO", "el gato (falsa alarma)", {x: X.gim + 440, y: -640, z: 60, gy: -20, gx: -26, fov: 74}],
        ["CAM 3 · ESCALERA", "la figura en el descanso", {x: X.esc - 20, y: -420, z: 40, gy: 3, gx: 12, fov: 64}],
        ["CAM 4 · AULA 4", "normal", {x: X.aula + 300, y: -400, z: 30, gy: -16, gx: -24, fov: 74}],
        ["CAM 4 · AULA 4", "ronda 2: la silla girada", {x: X.aulaG + 300, y: -400, z: 30, gy: -16, gx: -24, fov: 74}],
        ["CAM 5 · CASETA", "el guardia de pie… y alguien detrás", {x: X.cas + 250, y: -430, z: -160, gy: -26, gx: -22, fov: 66}],
        ["CAM 5 · CASETA", "el final: el guardia sentado", {x: X.casS + 250, y: -430, z: -160, gy: -26, gx: -22, fov: 66}],
    ];
    const N = EST.length, DUR = E * N, pista = pistaDe(DUR), ts = (i) => i * E;
    const corte = (f) => EST.flatMap(([, , c], i) => [[ts(i), r1(f(c)), "mantener"]]);
    const camara = {centro: [EST[0][2].x, EST[0][2].y], fov: 74, claves: {x: corte((c) => c.x), y: corte((c) => c.y), z: corte((c) => c.z + Df(c.fov)), giro_y: corte((c) => c.gy), giro_x: corte((c) => c.gx), fov: corte((c) => c.fov)}};
    const objetos = [fondoNegro(),
        ...sinFondo(pasillo()),
        ...mover(gimnasio(), X.gim), gato("gato", X.gim - 380, 300, {dur: DUR, tramos: [[ts(1) + 400, ts(1) + 2300, X.gim - 380, X.gim + 110], [ts(1) + 3500, ts(1) + 4900, X.gim + 110, X.gim + 380]], mira: [ts(1) + 2300, ts(1) + 3400]}),
        ...mover(escalera(), X.esc), figura("figura_esc", X.esc + 96, 1030, {y: ESCA.descanso}),
        ...mover(aula4(), X.aula), ...renombrar(mover(aula4({silla: "girada"}), X.aulaG), "g_"),
        ...mover([...vista5(caseta()), ...puertaCaseta(), sillaGuardia("silla_g", -140, 120), ...guardia("guardia", 0, 140, {pose: "pie"}), figura("figura_cas", -175, 30)], X.cas),
        ...renombrar(mover([...vista5(caseta()), ...puertaCaseta(), sillaGuardia("silla_g2", 0, 100), ...guardia("guardia2", 0, 112, {pose: "sentado", cabezaClaves: {y: K([0, 16, "mantener"], [ts(6) + 2000, 16, "suave"], [ts(6) + 4200, 0])}})], X.casS), "s_"),
    ];
    // salto de señal en cada corte
    const est = [[0, 0.08]]; for (let i = 1; i < N; i++) est.push([ts(i) - 1, 0.08, "mantener"], [ts(i), 0.85, "mantener"], [ts(i) + 120, 0.3, "mantener"], [ts(i) + 200, 0.08, "mantener"]);
    const dialogos = EST.flatMap(([r, d], i) => [texto(r, ts(i) + 150, ts(i) + E, 0.045, 26, {...OSD, en: {cuadro: [0.3, 0.045]}}), texto("● REC", ts(i) + 150, ts(i) + E, 0.08, 22, {...OSD, color: "#e83a2a", en: {cuadro: [0.84, 0.08]}}),
        texto(d, ts(i) + 150, ts(i) + E - 100, 0.95, 24, {...OSD, color: "#f0e6a0"})]);
    escribir("galeria_camaras", {tipo: "escena", nombre: "0. Galería: cámaras", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {...CCTV, claves: {estatica: est}}, tres_d: {cerca: 20, luz: {direccion: [0.1, 1, 0.3], intensidad: 0.55, ambiente: 0.55, cartones: true}},
        camara: {tamano: [720, 1280], ...camara}, objetos, efectos: [], dialogos});
}

// ================================================================ caseta en primera persona (el final)
{
    const DUR = 12000, FOV = 62, pista = pistaDe(DUR);
    const por = (P) => (t) => { let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++; const [t0, a] = P[k], [t1, b] = P[k + 1], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), s = u * u * (3 - 2 * u); return a + (b - a) * s; };
    // de pie (ojo mas alto); mira los monitores con la silla vacia delante, gira a la puerta y vuelve al monitor 5
    const gy = por([[0, 4], [3500, 4], [5200, -58], [7400, -58], [9000, 24], [DUR, 26]]);
    const gx = por([[0, -24], [3500, -24], [5200, -4], [7400, -4], [9000, -20], [DUR, -22]]);
    const cz = por([[0, -120], [9000, -120], [DUR, -50]]);
    const objetos = [...caseta().map((o) => (o.nombre === "mon5" ? mon5(5) : o)), ...puertaCaseta(), sillaGuardia("silla_vacia", -45, 100),
        {nombre: "oscuro", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "rgba(2,3,4,1)", borde: T0, claves: {opacidad: [[0, 0.15]]}}];
    escribir("galeria_caseta", {tipo: "escena", nombre: "0. Galería: caseta", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {pantalla: {barrido: 0, curvatura: 0.02, aberracion: 1, ruido: 0.06, vineta: 0.55, parpadeo: 0.02}},
        tres_d: {cerca: 20, luz: {direccion: [0.2, 0.5, 1], intensidad: 0.6, ambiente: 0.55, cartones: true, color: "#bcd8cc"}},
        camara: {tamano: [720, 1280], centro: [0, -330], fov: FOV, claves: {x: [[0, 0]], y: [[0, -330]], z: pista((t) => cz(t) + Df(FOV), 10), giro_y: pista(gy, 100), giro_x: pista(gx, 100)}},
        objetos, efectos: [], dialogos: [texto("de pie: la silla vacía delante", 200, 3400, 0.95, 24, {fuente: "sans", entrada: 0, color: "#f0e6a0"}),
            texto("la puerta y el abrigo", 5300, 7300, 0.95, 24, {fuente: "sans", entrada: 0, color: "#f0e6a0"}), texto("el monitor 5: él, sentado", 9200, DUR, 0.95, 24, {fuente: "sans", entrada: 0, color: "#f0e6a0"})]});
}
