// Fase F de planeacion_mejoras_animacion.md: gestos de captura de movimiento real (CMU) contra los mismos gestos hechos
// a mano, lado a lado, en el cuerpo de prueba (herramientas/movimiento/cuerpo.mjs). Tres escenas: saludar (de frente),
// sentarse y saltar (de perfil). Izquierda: a mano (como se hacian hasta ahora). Derecha: captura real.
//   node herramientas/movimiento/catalogo.mjs   (una vez: arma los gestos desde las grabaciones)
//   node herramientas/ejemplos/mejoras_v2/fase_f/generar.mjs   -> saludar.json, sentarse.json, saltar.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, E, lin} from "../../tornillo/base.mjs";
import {cuerpo, medidas, piesCuerpo} from "../../../movimiento/cuerpo.mjs";
import {aplicarGesto, cargarGesto, valorClaves, apoyarPies} from "../../../movimiento/usar.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1040, ALTO = 420, M = medidas(ALTO), XA = 200, XC = 500, T0 = 700;
const ROPA_A = {camisa: "#7a9a5a", camisaOsc: "#56703e"};      // a mano: camisa verde; captura: camisa mostaza
const r1 = (v) => Math.round(v * 10) / 10;

const cuarto = () => [
    R("pared", -60, -60, 780, PISO, "#d9cfc0", {capa: 0, degradado: lin([0, 0], [0, PISO], [[0, "#cbbfae"], [1, "#e6ddd0"]])}),
    R("zocalo", -60, PISO - 26, 780, PISO, "#a8957c", {capa: 1}),
    R("piso", -60, PISO, 780, 1400, "#8a6a4c", {capa: 1, degradado: lin([0, PISO], [0, 1300], [[0, "#9a7854"], [1, "#5e4430"]])}),
    R("division", 357, 160, 363, PISO - 30, "#b8aa96", {capa: 1, opacidad: 0.6}),
];
const sombra = (n, x) => E(n, x, PISO + 4, 70, 10, "rgba(40,24,10,0.25)", {capa: 2});
const rotulos = (fin) => [
    {texto: "a mano", desde: 0, hasta: fin, estilo: "texto", en: [XA, 1150], tamano: 30, color: "#f4ead8", sombra: "#2a1c10", alinear: "centro", velocidad: 999},
    {texto: "captura real (CMU)", desde: 0, hasta: fin, estilo: "texto", en: [XC, 1150], tamano: 30, color: "#f4ead8", sombra: "#2a1c10", alinear: "centro", velocidad: 999},
];
// claves de rotacion "a mano" en partes del cuerpo (por nombre)
// (con apoyos: la altura de la pelvis se corrige para que el pie apoyado toque el piso, como haria quien anima a mano con cuidado)
function aMano(o, pistas, pelvis, apoyos) {
    if (pelvis && pelvis.y && apoyos) pelvis = {...pelvis, y: apoyarPies(pelvis.y, pistas, apoyos, Math.max(...pelvis.y.map((k) => k[0])), piesCuerpo(ALTO), {})};
    const r = JSON.parse(JSON.stringify(o));
    const buscar = (q, n) => (q.nombre === n ? q : (q.partes || []).map((p) => buscar(p, n)).find(Boolean));
    for (const [n, l] of Object.entries(pistas)) { const p = buscar(r, "a_" + n); p.claves = {...(p.claves || {}), rotacion: l}; }
    if (pelvis) { const p = buscar(r, "a_pelvis"); p.claves = pelvis; }
    return r;
}
const sh = (l) => l.map(([t, v, i]) => (i ? [T0 + t, v, i] : [T0 + t, v]));   // desplaza a T0

function escena(nombre, objetos, dur, texto) {
    return {tipo: "escena", nombre, duracion: dur, sonido: "no_lleva", camara: {centro: [360, 640], tamano: [720, 1280]},
        objetos: [...cuarto(), ...objetos],
        dialogos: [{texto, desde: 0, hasta: dur, estilo: "narrador", posicion: "arriba", velocidad: 900}, ...rotulos(dur)]};
}

// ------------------------------------------------------------------ saludar (de frente; con la mano derecha, como la grabacion)
function saludar() {
    const g = cargarGesto("saludar"), dur = T0 + g.duracion + 900;
    const a = aMano(cuerpo("a_mano", {vista: "frente", en: [XA, PISO], alto: ALTO, ropa: ROPA_A, prefijo: "a_"}), {
        hombro_d: sh([[0, 0], [350, 150, "suave"], [1900, 150], [2300, 0, "suave"]]),
        codo_d: sh([[0, 0], [350, 10, "suave"], [600, 40, "suave"], [850, 0, "suave"], [1100, 40, "suave"], [1350, 0, "suave"], [1600, 40, "suave"], [1900, 10, "suave"], [2300, 0, "suave"]]),
    });
    const c = aplicarGesto(cuerpo("captura", {vista: "frente", en: [XC, PISO], alto: ALTO, prefijo: "c_"}), g, {desde: T0, prefijo: "c_",
        // de frente las piernas de la grabacion se cruzan (el actor estaba algo girado): solo del torso para arriba
        partes: {cadera_i: null, cadera_d: null, rodilla_i: null, rodilla_d: null, tobillo_i: null, tobillo_d: null}});
    return escena("Fase F — Saludar: a mano y con captura real", [sombra("sombra_a", XA), sombra("sombra_c", XC), a, c], dur, "saludar · de frente");
}

// ------------------------------------------------------------------ sentarse (de perfil, en un banco, y se para)
function sentarse() {
    const g = cargarGesto("sentarse"), dur = T0 + g.duracion + 900, f = ALTO / g.alto;
    // donde queda la cadera sentada (lo mas bajo de la grabacion): ahi va el asiento
    const tBajo = g.raiz.y.reduce((m, k) => (k[1] > m[1] ? k : m))[0];
    const baja = valorClaves(g.raiz.y, tBajo) * f, atras = valorClaves(g.raiz.x, tBajo) * f;
    const asientoY = PISO - M.cadera + baja + 18, banco = (n, x) => ({nombre: n, en: [x, PISO], capa: 10, partes: [
        R(`${n}_tabla`, -46, asientoY - PISO - 12, 46, asientoY - PISO, "#6a4a30"),
        R(`${n}_pata1`, -40, asientoY - PISO, -32, 0, "#4e3622"), R(`${n}_pata2`, 32, asientoY - PISO, 40, 0, "#4e3622")]});
    // a mano: baja la cadera, dobla rodillas, inclina el torso; sentado; se para
    const bajaA = baja, s0 = 400, s1 = 1300, p0 = 2000, p1 = 2700;
    const a = aMano(cuerpo("a_mano", {vista: "perfil", en: [XA, PISO], alto: ALTO, ropa: ROPA_A, prefijo: "a_"}), {
        torso: sh([[0, 0], [s0, 0], [s0 + 400, 30, "suave"], [s1, 8, "suave"], [p0, 8], [p0 + 300, 32, "suave"], [p1, 0, "suave"]]),
        cadera_i: sh([[0, 0], [s0, 0], [s1, -85, "suave"], [p0, -85], [p1, 0, "suave"]]), cadera_d: sh([[0, 0], [s0, 0], [s1, -85, "suave"], [p0, -85], [p1, 0, "suave"]]),
        rodilla_i: sh([[0, 0], [s0, 0], [s1, 88, "suave"], [p0, 88], [p1, 0, "suave"]]), rodilla_d: sh([[0, 0], [s0, 0], [s1, 88, "suave"], [p0, 88], [p1, 0, "suave"]]),
        hombro_i: sh([[0, 0], [s0, 0], [s1, -20, "suave"], [p0, -20], [p1, 0, "suave"]]), codo_i: sh([[0, 0], [s0, 0], [s1, -40, "suave"], [p0, -40], [p1, 0, "suave"]]),
    }, {y: sh([[0, -M.cadera], [s0, -M.cadera], [s1, r1(-M.cadera + bajaA), "suave"], [p0, r1(-M.cadera + bajaA)], [p1, -M.cadera, "suave"]]),
        x: sh([[0, 0], [s0, 0], [s1, r1(atras), "suave"], [p0, r1(atras)], [p1, 0, "suave"]])}, {i: [[0, dur]], d: [[0, dur]]});
    const c = aplicarGesto(cuerpo("captura", {vista: "perfil", en: [XC, PISO], alto: ALTO, prefijo: "c_"}), g, {desde: T0, alto: ALTO, raizEn: "pelvis", prefijo: "c_", pies: piesCuerpo(ALTO)});
    return escena("Fase F — Sentarse: a mano y con captura real", [banco("banco_a", r1(XA + atras + 24)), banco("banco_c", r1(XC + atras + 24)), sombra("sombra_a", XA), sombra("sombra_c", XC), a, c], dur, "sentarse y pararse · de perfil");
}

// ------------------------------------------------------------------ saltar (de perfil, en el lugar)
function saltar() {
    const g = cargarGesto("saltar"), dur = T0 + g.duracion + 900;
    const k0 = 300, k1 = 900, sale = 1150, pico = 1450, cae = 1800, fin = 2300;
    const piernas = (cad, rod, tob) => ({cadera_i: cad, cadera_d: cad, rodilla_i: rod, rodilla_d: rod, tobillo_i: tob, tobillo_d: tob});
    const a = aMano(cuerpo("a_mano", {vista: "perfil", en: [XA, PISO], alto: ALTO, ropa: ROPA_A, prefijo: "a_"}), {
        ...piernas(sh([[0, 0], [k0, 0], [k1, -55, "suave"], [sale, 0, "salir"], [cae, 0], [cae + 150, -45, "salir"], [fin, 0, "suave"]]),
            sh([[0, 0], [k0, 0], [k1, 100, "suave"], [sale, 0, "salir"], [cae, 0], [cae + 150, 80, "salir"], [fin, 0, "suave"]]),
            sh([[0, 0], [k0, 0], [k1, -45, "suave"], [sale, 20, "salir"], [cae, 0], [cae + 150, -35, "salir"], [fin, 0, "suave"]])),
        torso: sh([[0, 0], [k0, 0], [k1, 35, "suave"], [sale, 0, "salir"], [cae, 0], [cae + 150, 25, "salir"], [fin, 0, "suave"]]),
        hombro_i: sh([[0, 0], [k0, 0], [k1, 50, "suave"], [sale, -150, "salir"], [cae, -40, "suave"], [fin, 0, "suave"]]),
        hombro_d: sh([[0, 0], [k0, 0], [k1, 50, "suave"], [sale, -150, "salir"], [cae, -40, "suave"], [fin, 0, "suave"]]),
    }, {y: sh([[0, -M.cadera], [k0, -M.cadera], [k1, r1(-M.cadera + 75), "suave"], [sale, -M.cadera, "salir"], [pico, -M.cadera - 120, "entrar"], [cae, -M.cadera], [cae + 150, r1(-M.cadera + 60), "salir"], [fin, -M.cadera, "suave"]])}, {i: [[0, T0 + sale], [T0 + cae, dur]], d: [[0, T0 + sale], [T0 + cae, dur]]});
    const c = aplicarGesto(cuerpo("captura", {vista: "perfil", en: [XC, PISO], alto: ALTO, prefijo: "c_"}), g, {desde: T0, alto: ALTO, raizEn: "pelvis", prefijo: "c_", pies: piesCuerpo(ALTO)});
    return escena("Fase F — Saltar: a mano y con captura real", [sombra("sombra_a", XA), sombra("sombra_c", XC), a, c], dur, "saltar · de perfil");
}

for (const [archivo, fn] of [["saludar", saludar], ["sentarse", sentarse], ["saltar", saltar]]) fs.writeFileSync(path.join(DIR, `${archivo}.json`), JSON.stringify(fn(), null, 1));
process.stdout.write("saludar.json + sentarse.json + saltar.json\n");
