// Enfield, fase 3: galeria de lugares, figuras y objetos en pantalla. 9 estaciones de 4 s; la camara corta entre lugares.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, pistaDe, camZ, OJO, FOV, texto, PELICULA, tramo, azar} from "./base.mjs";
import {pasillo, cuartoChico, sala, cuartoNinas, calle, fondoNegro, escoba, nube, PASILLO} from "./casa.mjs";
import {linterna, manoLinterna, manoAbierta, visor, grabadora, flash} from "./pantalla.mjs";
import {madre, ninaEspaldas} from "./figuras.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const E = 4000, N = 9, DUR = E * N, pista = pistaDe(DUR);
const X = {calle: -9000, pasillo: 0, sala: 5000, ninas: 9000};

// ---------------------------------------------------------------- estaciones: [titulo, detalle, camara {x, z0, z1, gy0, gy1, gx}]
const EST = [
    ["La calle", "escena 2 · casas iguales, faroles, una ventana con luz", {x: X.calle - 10, z0: 600, z1: 820, gy0: 14, gy1: 20, gx: 4}],
    ["El pasillo", "escenas 3 y 9", {x: X.pasillo, z0: -250, z1: -80, gy0: 0, gy1: 4, gx: -2}],
    ["La sala", "escenas 1 y 4 · la silla, la madre a contraluz", {x: X.sala, z0: -170, z1: -60, gy0: -6, gy1: 2, gx: -6}],
    ["El cuarto de las niñas", "escenas 5, 7 y 8", {x: X.ninas, z0: -150, z1: -60, gy0: 0, gy1: 3, gx: -6}],
    ["Juguetes en el aire", "escena 5 · piezas y canicas", {x: X.ninas - 20, z0: 20, z1: 70, gy0: 4, gy1: 8, gx: -16}],
    ["Manos con linterna", "vecino (lana) y policía (uniforme)", {x: X.pasillo, z0: 60, z1: 160, gy0: 0, gy1: 2, gx: -2}],
    ["Visor de la cámara de fotos", "escenas 5 y 8 · con flash", {x: X.ninas, z0: -60, z1: -20, gy0: 2, gy1: 0, gx: -6}],
    ["La grabadora", "escenas 6 y 7 · la niña de espaldas", {x: X.ninas + 40, z0: 40, z1: 80, gy0: 10, gy1: 12, gx: -6}],
    ["La escoba", "escena 8", {x: X.ninas - 60, z0: -40, z1: 0, gy0: -26, gy1: -30, gx: -4}],
];
const ts = (i) => i * E;
const corte = (f) => { const k = []; EST.forEach(([, , c], i) => { const [a, b] = f(c); k.push([ts(i), r1(a), "lineal"], [ts(i) + E - 1, r1(b), "mantener"]); }); return k; };
const camara = {centro: [0, OJO], fov: FOV, claves: {
    x: corte((c) => [c.x, c.x]), y: corte(() => [OJO, OJO]), z: corte((c) => [camZ(c.z0), camZ(c.z1)]),
    giro_y: corte((c) => [c.gy0, c.gy1]), giro_x: corte((c) => [c.gx, c.gx])}};
// visible solo en la estacion i (o de a hasta b)
const solo = (o, a, b) => ({...o, claves: {...(o.claves || {}), opacidad: [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]]}});
const en = (o, i, desde = 0, hasta = E) => solo(o, ts(i) + desde, ts(i) + hasta);

// ---------------------------------------------------------------- lugares
const objetos = [fondoNegro("negro", 4000),
    ...calle({ox: X.calle}),
    ...pasillo({ox: X.pasillo}), ...cuartoChico({ox: X.pasillo}),
    ...sala({ox: X.sala, sillaEn: [-40, 300]}),
    ...cuartoNinas({ox: X.ninas}).map((o) => ({...o, nombre: o.nombre})),
];
// puertas del pasillo (cerradas)
import {puerta} from "./casa.mjs";
objetos.push(puerta("puerta_d", PASILLO.ancho, PASILLO.PD.z, {rot_y: [[0, 90]]}), puerta("puerta_i", -PASILLO.ancho, PASILLO.PI.z, {rot_y: [[0, 90]]}));
// la madre a contraluz en la puerta del fondo de la sala; la nina sentada de espaldas en la cama de la derecha
objetos.push(madre("madre", X.sala - 180, 512));
objetos.push(ninaEspaldas("nina", X.ninas + 190, -50, 300));
// juguetes flotando (estacion 5): piezas y canicas que suben y giran despacio
const z5 = azar(11);
for (let i = 0; i < 9; i++) { const x = X.ninas + (z5() - 0.5) * 260, z = 170 + z5() * 160, y = -120 - z5() * 220, c = ["#b8322a", "#2a5aa8", "#e0b828", "#2e8a44"][i % 4], dy = 14 + z5() * 20, per = 1400 + z5() * 1000;
    const bob = Array.from({length: Math.floor(DUR / per) + 1}, (_, k) => [Math.round(k * per), r1(y + (k % 2 ? -dy : dy)), "suave"]);
    objetos.push(en(i < 6 ? {nombre: "vuela" + i, en: [r1(x), r1(y)], z: r1(z), rot_y: Math.round(z5() * 90), claves: {y: bob, rotacion: [[0, 0, "lineal"], [DUR, Math.round((z5() - 0.5) * 400)]]},
        partes: [{nombre: `vu${i}_b`, solido: {tipo: "caja", ancho: 16, alto: 10, fondo: 8}, color: c}, {nombre: `vu${i}_s1`, en: [-4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}, {nombre: `vu${i}_s2`, en: [4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}]}
        : {nombre: "vuela" + i, en: [r1(x), r1(y)], z: r1(z), solido: {tipo: "esfera", radio: 4, divisiones: 6}, color: ["#5a9ab8", "#c84a3a", "#4aa86a"][i % 3], claves: {y: bob}}, 4));
}
objetos.push(escoba("escoba", X.ninas - 236, 230, {rot: 8}));
objetos.push(nube("polvo_p", X.pasillo - 110, X.pasillo + 110, 150, 600, 40, {pista}));

// ---------------------------------------------------------------- pantalla
// estacion 6: linterna con la mano del vecino (primera mitad) y del policia (segunda), y la mano abierta del policia
const i6 = 5, L6 = (t) => ({x: 360 + 60 * Math.sin(t / 900), y: 620 + 20 * Math.sin(t / 700), i: 1});
const lin = linterna({luz: L6, pista});
const P = [];
P.push(...lin.debajo.map((o) => en(o, i6)));
P.push(en(manoLinterna("mano_v", {quien: "vecino", claves: {rotacion: pista((t) => -10 + 6 * Math.sin(t / 900), 10)}}), i6, 0, 2000));
P.push(en(manoLinterna("mano_p", {quien: "policia", claves: {rotacion: pista((t) => -10 + 6 * Math.sin(t / 900), 10)}}), i6, 2000, E));
P.push(en(manoAbierta("mano_a", {quien: "policia", en: [190, 1250], claves: {y: [[ts(i6) + 2000, 1420, "salir"], [ts(i6) + 2700, 1250]]}}), i6, 2000, E));
// estacion 7: visor + flash
const i7 = 6;
P.push(...visor("visor", {aguja: [[ts(i7), 40, "suave"], [ts(i7) + 1500, -30, "suave"], [ts(i7) + 3000, 10]]}).map((o) => en(o, i7)));
P.push(flash("flash", [ts(i7) + 2200]));
// estacion 8: grabadora con el vumetro moviendose
const i8 = 7;
const z8 = azar(3);
P.push(...grabadora("graba", {dur: DUR, vu: Array.from({length: 40}, (_, k) => [ts(i8) + k * 100, Math.round(-34 + z8() * 50 * (k % 7 < 3 ? 1 : 0.3)), "suave"])}).map((o) => en(o, i8)));

// ---------------------------------------------------------------- escena
const dialogos = EST.flatMap(([t, d], i) => [texto(`${i + 1} · ${t}`, ts(i) + 100, ts(i) + E - 100, 0.05, 34, {fuente: "sans", entrada: 0}), texto(d, ts(i) + 100, ts(i) + E - 100, 0.085, 22, {fuente: "sans", color: "#b8b0a0", entrada: 0})]);
const escena = {
    tipo: "escena", nombre: "0. Galería", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva",
    estilo: {pantalla: PELICULA},
    tres_d: {cerca: 20, luz: {direccion: [0.25, 0.7, 1], intensidad: 0.62, ambiente: 0.48, cartones: true}},
    camara: {tamano: [720, 1280], ...camara},
    objetos: [...objetos, ...P], efectos: [], dialogos,
};
fs.writeFileSync(path.join(DIR, "galeria.json"), JSON.stringify(escena));
console.log("galeria.json", DUR, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB,", escena.objetos.length, "objetos");
