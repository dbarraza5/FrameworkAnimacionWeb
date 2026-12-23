// Cámara 4, fase 3: prueba técnica (guion_camara4.md).
//   A) "Prueba: CAM 1" — la cámara de seguridad del pasillo: toma alta y fija, grano, hora que corre, REC, salto de señal,
//      la figura medio tapada al fondo (segundo vistazo) y el zoom en dos pasos.
//   B) "Prueba: caseta" — primera persona en la caseta: los monitores con las cámaras dibujadas, la nota, el plano, la mano.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, K, texto, pistaDe, tramo, azar} from "../enfield/base.mjs";
import {manoRelajada} from "../enfield/pantalla.mjs";
import {Df, ESC, pasillo, figura, caseta} from "./escuela.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const escribir = (n, e) => { fs.writeFileSync(path.join(DIR, n + ".json"), JSON.stringify(e)); console.log(n + ".json", e.duracion, "ms", Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); };

// ---------------------------------------------------------------- A) CAM 1
{
    const DUR = 14000, FOV = 74, CORTE1 = 6000, CORTE2 = 12400, Z1 = 10000, Z2 = 10700;
    const pista = pistaDe(DUR), D = Df(FOV), z = azar(7);
    // camara de seguridad: arriba de la caseta, en la esquina, mirando el pasillo hacia abajo
    const cam = {x: 110, y: -400, z: -40};
    // el zoom: cierra el campo y ademas acerca (la camara motorizada)
    const camz = (t) => cam.z + 520 * tramo(t, Z1, Z1 + 250) + 380 * tramo(t, Z2, Z2 + 250);
    const gy = (t) => -5.5 + (t > Z1 ? -2.2 * tramo(t, Z1, Z1 + 250) : 0), gx = (t) => -30 + (t > Z1 ? 16 * tramo(t, Z1, Z1 + 250) : 0);
    const fov = (t) => FOV - 18 * tramo(t, Z1, Z1 + 250) - 16 * tramo(t, Z2, Z2 + 250);
    // salto de señal: un temblor vertical y estatica fuerte
    const salto = (t0) => [[t0 - 1, 0.08, "mantener"], [t0, 0.85, "mantener"], [t0 + 90, 0.35, "mantener"], [t0 + 160, 0.9, "mantener"], [t0 + 280, 0.08, "mantener"]];
    const objetos = [...pasillo(),
        // la figura: medio tapada por el canto de la pared del fondo, en la sombra de la escalera; solo entre los dos saltos
        figura("figura", -40, ESC.largo + 60, {claves: {opacidad: K([0, 0, "mantener"], [CORTE1 + 140, 1, "mantener"], [CORTE2 + 140, 0, "mantener"])}}),
        // barras del salto de señal (pantalla)
        {nombre: "barras", pantalla: true, en: [0, 0], partes: [0, 1, 2, 3].map((k) => ({nombre: "ba" + k, rect: [-100, 160 + k * 300, 820, 190 + k * 300 + (k % 2) * 40], color: "#d8d8d0", borde: T0})),
            claves: {opacidad: K([0, 0, "mantener"], [CORTE1, 0.6, "mantener"], [CORTE1 + 90, 0, "mantener"], [CORTE1 + 160, 0.8, "mantener"], [CORTE1 + 260, 0, "mantener"],
                [CORTE2, 0.6, "mantener"], [CORTE2 + 90, 0, "mantener"], [CORTE2 + 160, 0.8, "mantener"], [CORTE2 + 260, 0, "mantener"]), y: K([0, 0, "mantener"], [CORTE1 + 160, 260, "mantener"], [CORTE1 + 260, 0, "mantener"], [CORTE2 + 160, -180, "mantener"], [CORTE2 + 260, 0, "mantener"])}}];
    // rotulos: camara, REC que titila y la hora que corre (un texto por segundo)
    const OSD = {fuente: "sans", entrada: 0, sombra: "rgba(0,0,0,0.8)", resplandor: 0, color: "#e8ece0"};
    const hora = (s) => { const t = 23 * 3600 + 14 + s, h = Math.floor(t / 3600) % 24, m = Math.floor(t / 60) % 60, ss = t % 60; return [h, m, ss].map((v) => String(v).padStart(2, "0")).join(":"); };
    const dialogos = [texto("CAM 1 · PASILLO", 0, DUR, 0.045, 26, {...OSD, en: {cuadro: [0.27, 0.045]}}),
        ...Array.from({length: DUR / 1000}, (_, s) => texto(hora(s), s * 1000, (s + 1) * 1000, 0.045, 26, {...OSD, en: {cuadro: [0.8, 0.045]}})),
        ...Array.from({length: DUR / 1000}, (_, s) => texto("● REC", s * 1000, s * 1000 + 600, 0.08, 22, {...OSD, color: "#e83a2a", en: {cuadro: [0.84, 0.08]}})),
        texto("ZOOM ×2", Z1 + 100, Z2, 0.95, 22, {...OSD, en: {cuadro: [0.5, 0.95]}}), texto("ZOOM ×4", Z2 + 100, CORTE2, 0.95, 22, {...OSD, en: {cuadro: [0.5, 0.95]}})];
    escribir("prueba_cam1", {tipo: "escena", nombre: "Prueba: CAM 1", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {paleta: ["#070908", "#1a201c", "#2e3630", "#46504a", "#626e66", "#828e84", "#a8b2a6", "#d4dcd0"], tramado: "bayer4", pixel: 2, contraste: 1.15,
            pantalla: {barrido: 0.22, curvatura: 0.12, aberracion: 1.4, ruido: 0.09, vineta: 0.5, parpadeo: 0.04},
            claves: {estatica: [[0, 0.08], ...salto(CORTE1), ...salto(CORTE2)]}},
        tres_d: {cerca: 20, luz: {direccion: [0.1, 1, 0.3], intensidad: 0.55, ambiente: 0.55, cartones: true}},
        camara: {tamano: [720, 1280], centro: [cam.x, cam.y], fov: FOV, claves: {x: [[0, cam.x]], y: pista((t) => cam.y + (t > CORTE1 && t < CORTE1 + 280 ? 6 * Math.sin(t / 20) : 0) + (t > CORTE2 && t < CORTE2 + 280 ? 6 * Math.sin(t / 20) : 0), 10),
            z: pista((t) => camz(t) + D, 10), giro_y: pista(gy, 100), giro_x: pista(gx, 100), fov: pista(fov, 10)}},
        objetos, efectos: [], dialogos});
}

{
    const DUR = 12000, FOV = 62, D = Df(FOV), pista = pistaDe(DUR);
    // mirar: [t, gy, gx]
    const por = (P) => (t) => { let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++; const [t0, a] = P[k], [t1, b] = P[k + 1], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), s = u * u * (3 - 2 * u); return a + (b - a) * s; };
    const gy = por([[0, 0], [2800, 0], [4200, -24], [5600, -24], [7000, 20], [8400, 20], [9600, -8], [DUR, -9]]);
    const gx = por([[0, -9], [2800, -9], [4200, -4], [5600, -4], [7000, -14], [8400, -14], [9600, -6], [DUR, -6]]);
    const cz = por([[0, -260], [9200, -260], [11000, -60], [DUR, -50]]);
    const objetos = [...caseta(),
        manoRelajada("mano", {quien: "guardia", en: [520, 1500], claves: {y: K([0, 1500, "mantener"], [400, 1500, "salir"], [1300, 1180, "suave"], [2400, 1180, "entrar"], [3000, 1500])}}),
        {nombre: "oscuro", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "rgba(2,3,4,1)", borde: T0, claves: {opacidad: [[0, 0.12]]}}];
    escribir("prueba_caseta", {tipo: "escena", nombre: "Prueba: caseta", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: {pantalla: {barrido: 0, curvatura: 0.02, aberracion: 1, ruido: 0.06, vineta: 0.55, parpadeo: 0.02}},
        tres_d: {cerca: 20, luz: {direccion: [0.2, 0.5, 1], intensidad: 0.6, ambiente: 0.55, cartones: true, color: "#bcd8cc"}},
        camara: {tamano: [720, 1280], centro: [0, -250], fov: FOV, claves: {x: [[0, 0]], y: [[0, -250]], z: pista((t) => cz(t) + D, 10), giro_y: pista(gy, 100), giro_x: pista(gx, 100)}},
        objetos, efectos: [], dialogos: [texto("22:58", 600, 2600, 0.12, 40, {fuente: "sans", entrada: 300})]});
}
