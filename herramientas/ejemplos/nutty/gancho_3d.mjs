// "27 horas" (Nutty Putty, 2009), fase 2: el gancho en 3D y en primera persona (12 s, 9:16). Escribe escena_g3d.json
// Gatea por un pasaje estrecho con la linterna del casco; el piso se abre en una grieta, entra de cabeza, cae y queda
// atascado. No se ve su cuerpo: solo lo que ve. Plan: documento/planeacion_nutty.md
import path from "path"; import {fileURLToPath} from "url";
import {r1, texto, tramo, azar, K} from "../enfield/base.mjs";
import {escenaPOV, sub, ruido} from "../enfield/pov.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 12000;

// ---------------------------------------------------------------- la roca: un tubo de anillos; cada anillo son trozos de roca
// extruidos (forma irregular por dentro), asi el pasaje queda abollado como una cueva y la linterna lo sombrea
const z = azar(41);
const ROCA = ["#7e6a54", "#725f4c", "#8a7458", "#68574a", "#917b60", "#7a6450"];
const N = 9, M = 3;   // trozos por anillo y puntos por trozo
function anillo(n, {x = 0, y, z: zz, rx, ry, d}) {
    const ang = Array.from({length: N * M}, (_, k) => k / (N * M) * Math.PI * 2), rad = ang.map(() => 0.82 + 0.36 * z());
    const p = (k, extra = 0) => { const a = ang[k % (N * M)], r = rad[k % (N * M)]; return [r1(Math.cos(a) * (rx * r + extra)), r1(Math.sin(a) * (ry * r + extra))]; };
    const partes = Array.from({length: N}, (_, i) => { const k0 = i * M, dentro = Array.from({length: M + 1}, (_, j) => p(k0 + j)), afuera = [p(k0 + M, 90), p(k0, 90)];
        return {nombre: `${n}_${i}`, solido: {tipo: "extruir", forma: [...dentro, ...afuera], fondo: d}, color: ROCA[Math.floor(z() * ROCA.length)]}; });
    return {nombre: n, en: [r1(x), r1(y)], z: r1(zz), partes};
}
// A: el pasaje para gatear (z -100 a 700), bajo y cada vez mas angosto. B: de z 700 baja en pendiente fuerte (~60°) y se cierra.
export const EJE = (zz) => (zz <= 700 ? -50 : -50 + (zz - 700) * 1.75);
function pasaje() {
    const l = [];
    for (let zz = -100; zz < 700; zz += 50) { const u = (zz + 100) / 800; l.push(anillo(`a${zz + 100}`, {y: -50, z: zz + 25, rx: 105 - 35 * u, ry: 58 - 8 * u, d: 52})); }
    for (let k = 0; k < 16; k++) { const zz = 700 + k * 20, u = k / 15; l.push(anillo(`b${k}`, {x: 4 * Math.sin(k), y: EJE(zz + 10), z: zz + 10, rx: 72 - 34 * u, ry: 52 - 20 * u, d: 24})); }
    // tapa del fondo del pasaje (sigue de largo, oscuro) y el final de la grieta
    l.push({nombre: "a_fondo", en: [0, -50], z: 1000, solido: {tipo: "caja", ancho: 400, alto: 300, fondo: 20}, color: "#2a231e"});
    l.push({nombre: "b_fin", en: [0, EJE(1040)], z: 1040, solido: {tipo: "caja", ancho: 200, alto: 200, fondo: 20}, color: "#4a3c30"});
    return l;
}

// ---------------------------------------------------------------- la camara (el ojo de John)
const tiembla = ruido(7, DUR);
const GATEA = [400, 5000], ASOMA = [5000, 6400], CAE = [6400, 8200], TOPE = 8200;
const camZ = (t) => t < GATEA[1] ? -60 + 700 * (t < GATEA[0] ? 0 : (t - GATEA[0]) / (GATEA[1] - GATEA[0])) : t < ASOMA[1] ? 640 + 70 * tramo(t, ASOMA[0], ASOMA[1]) : 710 + 190 * (() => { const u = Math.max(0, Math.min(1, (t - CAE[0]) / (CAE[1] - CAE[0]))); return u * u; })();
const camY = (t) => EJE(camZ(t)) + (t < ASOMA[0] ? 4 * Math.abs(Math.sin((t - GATEA[0]) / 700 * Math.PI)) * (t > GATEA[0] ? 1 : 0) : 0) + (t > TOPE ? 4 * Math.exp(-(t - TOPE) / 160) * Math.sin((t - TOPE) / 40) : 0);
const camGx = (t) => -4 - 58 * tramo(t, ASOMA[0], ASOMA[1]) + 1.5 * tiembla(t);
const camGz = (t) => 2.5 * Math.sin((t - GATEA[0]) / 1400 * 6.28) * (t < GATEA[1] ? 1 : 0) + 14 * tramo(t, CAE[0], TOPE + 600) + (t > TOPE ? 2 * tiembla(t + 400) : 0);
const camGy = (t) => 3 * Math.sin(t / 2300) * (t < ASOMA[0] ? 1 : 0.3) + 1.2 * tiembla(t + 900);
// un anillo que la camara ya paso se oculta (si no, sus caras de atras se proyectan enormes)
const ocultarDetras = (o) => { let t0 = null; for (let t = 0; t <= DUR; t += 20) if (camZ(t) > o.z - 8) { t0 = t; break; }
    return t0 === null ? o : t0 === 0 ? null : {...o, claves: {opacidad: K([0, 1, "mantener"], [t0, 0, "mantener"])}}; };
const enciende = (t0) => (t) => (t < t0 ? 0 : [[0, 0.6], [70, 0], [160, 1], [240, 0.3], [300, 1]].reduce((v, [d, b]) => (t >= t0 + d ? b : v), 0));
// la linterna parpadea al golpear y queda mas debil
const luzI = (t) => enciende(250)(t) * (t > TOPE && t < TOPE + 260 ? 0.25 : 1) * (t > TOPE ? 0.78 : 1) * (0.96 + 0.04 * Math.sin(t / 37));

escenaPOV({n: "g3d", nombre: "G1. Gancho 3D (primera persona)", dur: DUR, quien: null, dir: DIR, cerca: 12, radioLuz: 520,
    cam: {x: (t) => 3 * tiembla(t + 2000), y: camY, z: camZ, gy: camGy, gx: camGx, gz: camGz},
    luz: (t) => ({x: 360 + 14 * tiembla(t), y: 640 + 10 * tiembla(t + 3700), i: luzI(t)}),
    temblor: [{desde: TOPE, hasta: TOPE + 380, amplitud: 9}],
    oscuridad: {desde: 160, rango: 600, max: 0.9},
    lugares: () => [{nombre: "fondo_negro", en: [0, 3000], z: 6000, partes: [{nombre: "fn", rect: [-90000, -14000, 90000, 60000], color: "#030303", borde: "rgba(0,0,0,0)"}]}, ...pasaje().map(ocultarDetras).filter(Boolean)],
    estilo: {pantalla: {barrido: 0, curvatura: 0.02, aberracion: 0.8, ruido: 0.06, vineta: 0.55, parpadeo: 0.02}},
    dialogos: [
        texto("UTAH · NOVIEMBRE DE 2009\nHISTORIA REAL", 300, 4600, 0.14, 27, {fuente: "sans", color: "#e8dcc8"}),
        sub("Pasó veintisiete horas\ncabeza abajo,", 300, 3300), sub("a cuarenta y cinco metros\nbajo tierra.", 3400, 6400),
        sub("Más de cien personas\nintentaron sacarlo.", 6700, 9300),
        texto("27 HORAS", 9500, DUR, 0.45, 120, {fuente: "sans", color: "#ffd27a", entrada: 400, resplandor: 26, sombra: "rgba(255,150,60,0.5)"})]});
