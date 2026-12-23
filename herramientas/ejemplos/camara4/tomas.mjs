// Cámara 4: tomas reutilizables para las escenas.
//   vigilancia(): una ronda de camaras de seguridad (cada estacion es una copia del lugar, lejos de las demas, con su rotulo y su hora)
//   pov():        los ojos del guardia en la caseta (sin filtro de vigilancia)
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto, pistaDe} from "../enfield/base.mjs";
import {manoRelajada} from "../enfield/pantalla.mjs";
import {Df, mover, fondoNegro, pasillo, gimnasio, aula4, caseta, puertaCaseta} from "./escuela.mjs";
import {escalera2} from "./escalera2.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
export const escribir = (n, e) => { fs.writeFileSync(path.join(DIR, n + ".json"), JSON.stringify(e)); console.log(n + ".json", e.duracion, "ms", Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); };
const sinFondo = (l) => l.filter((o) => !["fondo_negro", "c_fondo_negro", "c_fondo_atras"].includes(o.nombre));
export const vista5 = (l) => sinFondo(l).filter((o) => !/^c_pared_a\d/.test(o.nombre) && !(/^c_techo\d/.test(o.nombre) && o.z < -250));
const ren = (o, p) => ({...o, nombre: p + o.nombre, ...(o.partes ? {partes: o.partes.map((x) => ren(x, p))} : {})});
export const renombrar = (l, p) => l.map((o) => ren(o, p));
export const CCTV = {paleta: ["#070908", "#1a201c", "#2e3630", "#46504a", "#626e66", "#828e84", "#a8b2a6", "#d4dcd0"], tramado: "bayer4", pixel: 2, contraste: 1.15,
    pantalla: {barrido: 0.22, curvatura: 0.12, aberracion: 1.4, ruido: 0.09, vineta: 0.5, parpadeo: 0.04}};
export const OSD = {fuente: "sans", entrada: 0, sombra: "rgba(0,0,0,0.85)", resplandor: 0, color: "#e8ece0"};
// las 5 camaras: lugar (por defecto), camara {x, y, z del ojo, giro y, giro x, fov} y rotulo
export const CAMS = {
    pasillo: {lugar: () => sinFondo(pasillo()), cam: {x: 110, y: -400, z: -40, gy: -5.5, gx: -30, fov: 74}, rotulo: "CAM 1 · PASILLO"},
    gim: {lugar: () => gimnasio(), cam: {x: 440, y: -640, z: 60, gy: -20, gx: -26, fov: 74}, rotulo: "CAM 2 · GIMNASIO"},
    // (la galeria ponia z + Df(fov de la estacion); el motor usa el fov FIJO de la camara: se corrige para que el encuadre quede igual)
    // escalera nueva (prueba P1 elegida por el usuario): ventana de escuela, camara desde abajo
    esc: {lugar: () => escalera2({luz: "ventana"}), cam: {x: 115, y: -600, z: r1(40 + Df(70) - Df(74)), gy: -12, gx: -10, fov: 70}, rotulo: "CAM 3 · ESCALERA"},
    aula: {lugar: () => aula4(), cam: {x: 300, y: -400, z: 30, gy: -16, gx: -24, fov: 74}, rotulo: "CAM 4 · AULA 4"},
    caseta: {lugar: () => [...vista5(caseta()), ...puertaCaseta()], cam: {x: 250, y: -430, z: r1(-160 + Df(66) - Df(74)), gy: -26, gx: -22, fov: 66}, rotulo: "CAM 5 · CASETA"},
};
export const hhmmss = (s) => [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((v) => String(v).padStart(2, "0")).join(":");
export const hora = (h, m, s = 0) => h * 3600 + m * 60 + s;
// estaciones: [{cam, dur, hora (s), lugar?: () => objetos, objetos?: (t0) => objetos en coordenadas del lugar, mov?: (tl) => {dx, dy, dz, gy, gx, fov}, saltos?: [tl], rotulo?}]
// opciones: entrada (salto de señal al empezar), extra (t => objetos de pantalla), dialogos extra
export function vigilancia(nombre, est, {entrada = true, pantallas = [], dialogos = []} = {}) {
    const ini = []; let t = 0; for (const s of est) { ini.push(t); t += s.dur; } const DUR = t, pista = pistaDe(DUR);
    const X = (i) => i * 8000, cual = (t) => { let i = 0; while (i < est.length - 1 && t >= ini[i + 1]) i++; return i; };
    const cam = (t) => { const i = cual(t), s = est[i], C = {...CAMS[s.cam].cam, ...(s.camara || {})}, m = s.mov ? s.mov(t - ini[i]) : {};
        return {x: X(i) + C.x + (m.dx || 0), y: C.y + (m.dy || 0), z: C.z + (m.dz || 0), gy: C.gy + (m.gy || 0), gx: C.gx + (m.gx || 0), fov: m.fov || C.fov}; };
    const objetos = [fondoNegro(), ...est.flatMap((s, i) => renombrar(mover([...(s.lugar || CAMS[s.cam].lugar)(), ...(s.objetos ? s.objetos(ini[i]) : [])], X(i)), `e${i}_`)), ...pantallas];
    // estatica: base baja, un salto en cada corte (y al entrar) y en los saltos de cada estacion
    const est_k = [[0, entrada ? 0.9 : 0.08, "mantener"]]; if (entrada) est_k.push([160, 0.35, "mantener"], [260, 0.08, "mantener"]);
    const salto = (t0) => est_k.push([t0 - 1, 0.08, "mantener"], [t0, 0.85, "mantener"], [t0 + 100, 0.35, "mantener"], [t0 + 170, 0.9, "mantener"], [t0 + 280, 0.08, "mantener"]);
    est.forEach((s, i) => { if (i) salto(ini[i]); (s.saltos || []).forEach((tl) => salto(ini[i] + tl)); });
    est_k.sort((a, b) => a[0] - b[0]);
    const D = [];
    est.forEach((s, i) => { const t0 = ini[i], t1 = t0 + s.dur;
        D.push(texto(s.rotulo || CAMS[s.cam].rotulo, t0 + 120, t1, 0.062, 26, {...OSD, alinear: "izquierda", en: {cuadro: [0.1, 0.062]}}));
        for (let k = 0; k * 1000 < s.dur; k++) {
            D.push(texto(hhmmss(s.hora + k), t0 + k * 1000 + (k ? 0 : 120), Math.min(t1, t0 + (k + 1) * 1000), 0.062, 26, {...OSD, alinear: "derecha", en: {cuadro: [0.9, 0.062]}}));
            D.push(texto("● REC", t0 + k * 1000 + (k ? 0 : 120), Math.min(t1, t0 + k * 1000 + 600), 0.1, 22, {...OSD, color: "#e83a2a", alinear: "derecha", en: {cuadro: [0.9, 0.1]}}));
        } });
    return {tipo: "escena", nombre, duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {...CCTV, claves: {estatica: est_k}}, tres_d: {cerca: 20, luz: {direccion: [0.1, 1, 0.3], intensidad: 0.55, ambiente: 0.55, cartones: true}},
        camara: {tamano: [720, 1280], centro: [cam(0).x, cam(0).y], fov: 74, claves: {x: pista((t) => cam(t).x, 10, 40), y: pista((t) => cam(t).y, 10, 40),
            z: pista((t) => cam(t).z + Df(74), 10, 40), giro_y: pista((t) => cam(t).gy, 100, 40), giro_x: pista((t) => cam(t).gx, 100, 40), fov: pista((t) => cam(t).fov, 100, 40)}},
        objetos, efectos: [], dialogos: [...D, ...dialogos], _ini: ini};
}
// curva por puntos [t, v] con suavizado entre ellos
export const por = (P) => (t) => { let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++; const [t0, a] = P[k], [t1, b] = P[k + 1], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), s = u * u * (3 - 2 * u); return a + (b - a) * s; };
// POV en la caseta. Funciones del tiempo: gy, gx, cx (x del ojo), cy (alto del ojo), cz (z del ojo). Sentado, el ojo va a ~80 cm del borde
// del escritorio (z -20; la mesa empieza en z 150) y con FOV 74: mas lejos, la mano no llega a la mesa y queda gigante.
// lo plano que esta fijo en el cuarto (paredes, monitores, plano, reloj, telefono, tapas) lleva un giro minimo: sin giro 3D el motor
// lo dibuja como carton, siempre de frente a la camara, y al girar la mirada parece que los monitores se dan vuelta hacia el guardia
const FIJO = /^(c_pared|mon[1-4]$|plano$|reloj$|telefono$|tapa[1-4]$)/;
const fijo = (o) => (FIJO.test(o.nombre) && !o.pantalla && !o.solido && !o.rot_y && !o.rot_x ? {...o, rot_y: 0.01} : o);
export function pov(nombre, DUR, {gy, gx, cx = () => 0, cy = () => -250, cz = () => -20, fov: FOV = 74, objetos, dialogos = [], oscuro = 0.12, quitar = () => false}) {
    const pista = pistaDe(DUR);
    return {tipo: "escena", nombre, duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {pantalla: {barrido: 0, curvatura: 0.02, aberracion: 1, ruido: 0.06, vineta: 0.55, parpadeo: 0.02}},
        tres_d: {cerca: 20, luz: {direccion: [0.2, 0.5, 1], intensidad: 0.6, ambiente: 0.55, cartones: true, color: "#bcd8cc"}},
        camara: {tamano: [720, 1280], centro: [cx(0), cy(0)], fov: FOV, claves: {x: pista(cx, 10), y: pista(cy, 10), z: pista((t) => cz(t) + Df(FOV), 10), giro_y: pista(gy, 100), giro_x: pista(gx, 100)}},
        objetos: [...[...caseta().filter((o) => !quitar(o)), ...puertaCaseta(), ...objetos].map(fijo),
            ...(oscuro ? [{nombre: "oscuro", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "rgba(2,3,4,1)", borde: T0, claves: {opacidad: typeof oscuro === "number" ? [[0, oscuro]] : oscuro}}] : [])],
        efectos: [], dialogos};
}

// proyeccion aproximada del POV (para poner la mano, que es de pantalla, sobre un objeto del mundo)
export function proyectar([x, y, z], {ex = 0, ey = -250, ez = -20, gy = 0, gx = 0, fov = 74}) {
    const D = 360 / Math.tan(fov / 2 * Math.PI / 180), a = gy * Math.PI / 180, b = -gx * Math.PI / 180;
    const dx = x - ex, dy = y - ey, dz = z - ez;
    const xr = dx * Math.cos(a) - dz * Math.sin(a), zr = dx * Math.sin(a) + dz * Math.cos(a);
    const y2 = dy * Math.cos(b) - zr * Math.sin(b), z2 = dy * Math.sin(b) + zr * Math.cos(b);
    return [r1(360 + D * xr / z2), r1(640 + D * y2 / z2)];
}
// mano de pantalla: puntos [t, x, y, escala = 1, rotacion = -8]. En la mesa va mas chica (esta a ~80 cm del ojo)
export const mano = (n, P, paso = "suave") => { const m = manoRelajada(n, {quien: "guardia", en: [P[0][1], P[0][2]], giro: P[0][4] ?? -8});
    m.claves = {x: P.map(([t, x]) => [t, x, paso]), y: P.map(([t, , y]) => [t, y, paso]), escala_x: P.map(([t, , , e = 1]) => [t, e, paso]), escala_y: P.map(([t, , , e = 1]) => [t, e, paso]),
        rotacion: P.map(([t, , , , r = -8]) => [t, r, paso])};
    return m; };
// la mano sigue un punto del mundo: los dedos (a ~150 px * escala del puno, en la direccion de la rotacion) quedan sobre el punto
export const sigue = (pt, cam, t, e, rot) => { const [x, y] = proyectar(pt, cam), a = rot * Math.PI / 180, L = 150 * e; return [t, r1(x - Math.sin(a) * L), r1(y + Math.cos(a) * L), e, rot]; };

