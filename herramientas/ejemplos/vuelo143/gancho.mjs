// "Sin una gota" (Vuelo 143, 1983), fase 2: PRUEBA DE ESTILO con el gancho (escena 1 del guion v2, ~12 s) en tres acabados.
// Plan: documento/planeacion_vuelo143.md · guion: documento/guion_vuelo143.md
//   E1: como Alcatraz (luz de dia, viñeta) · E2: luz dorada baja y resplandor · E3: textura de papel y luz plana
//
// ESCALA: 20 u = 1 m. El 767-200: 48,5 m de largo (970 u), 47,6 m de envergadura (952 u), fuselaje de 5 m (radio 52).
// El avion vuela hacia -x (la nariz a la izquierda): su ala IZQUIERDA queda del lado de la camara (z negativa).
// El avion esta quieto en el origen; el mar de nubes se mueve hacia +x (el avion avanza respecto de las nubes).
//   node herramientas/ejemplos/vuelo143/gancho.mjs [E1 E2 E3]  ->  escena_e1.json, escena_e2.json, escena_e3.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {r1, T0, rect, circ, tr, lerp, pista, ventana, camaraRuta} from "../comollegue/mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// ================================================================ momentos (ms)
const FIN = 12000;
const IZQ0 = 1800, IZQ1 = 3900;           // el motor izquierdo: bocanada de humo y las aspas se frenan
const DER0 = 6100, DER1 = 8100;           // el derecho
const PLANEA = 8600, INDICA = 8700;       // baja la nariz y planea · el indicador de combustible en blanco
const CORTE1 = 5500, CORTE2 = 8500;       // cortes de camara

// ================================================================ el avion (solidos, un solo objeto: sus caras se ordenan juntas)
const sol = (n, x, y, z, solido, color, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), solido, color, ...extra});
const cil = (n, x0, y, z, radio, largo, color, lados = 20) => sol(n, x0, y, z, {tipo: "cilindro", radio, alto: largo, lados}, color, {rotacion: 90});   // eje a lo largo de +x desde x0
const placa = (n, y, forma, grosor, color) => sol(n, 0, y, 0, {tipo: "extruir", forma, fondo: grosor}, color, {rot_x: 90});                     // horizontal (planta en x, z)

// velocidad de las aspas (vueltas por segundo) y su angulo acumulado: giran a 9 v/s y se frenan entre a y b
const VUELTAS = 9;
const angAspas = (a, b) => (T) => {
    const v0 = VUELTAS * 360 / 1000;                                 // grados por ms
    if (T <= a) return (v0 * T) % 360;
    const d = Math.min(T, b) - a, L = b - a;                         // la velocidad baja lineal a 0: integral v0*(d - d^2/2L)
    return (v0 * a + v0 * (d - d * d / (2 * L))) % 360;
};
// el ventilador del motor: un disco oscuro con 10 aspas, mirando hacia adelante (-x): un plano girado 90 grados
const ventilador = (n, x, y, z, a, b, C, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), rot_y: 90, ...extra, partes: [
    circ(n + "_f", 0, 0, 27, "#20242a"),
    {nombre: n + "_g", en: [0, 0], pivote: [0, 0], claves: {rotacion: pista(angAspas(a, b), 10, 40)}, partes:
        Array.from({length: 10}, (_, i) => ({nombre: `${n}_a${i}`, en: [0, 0], rotacion: i * 36, partes: [
            {nombre: `${n}_a${i}p`, poligono: [[-3, -4], [3, -4], [6, -25], [-2, -25]], color: C.aspa, borde: T0}]}))},
    circ(n + "_c", 0, 0, 7, C.cono)]});

function avion(C) {
    const partes = [
        // fuselaje: cuerpo, nariz redondeada y cola que se afina y sube
        cil("fus", -400, 0, 0, 52, 730, C.fuselaje, 24),
        sol("nariz1", -400, 52, 0, {tipo: "esfera", radio: 52, divisiones: 14}, C.fuselaje),
        sol("nariz2", -436, 42, 0, {tipo: "esfera", radio: 40, divisiones: 12}, C.fuselaje),
        cil("cola1", 330, -4, 0, 46, 70, C.fuselaje, 20), cil("cola2", 400, -12, 0, 36, 50, C.fuselaje, 18), cil("cola3", 450, -20, 0, 24, 35, C.fuselaje, 16),
        // panza un poco mas oscura (donde va el ala)
        sol("panza", -40, 54, 0, {tipo: "caja", ancho: 260, alto: 14, fondo: 92}, C.panza),
        // franja de ventanillas y franja roja debajo, a los dos lados; parabrisas
        ...[-1, 1].flatMap((s) => [
            sol("vent" + s, -20, -10, s * 51, {tipo: "caja", ancho: 640, alto: 5, fondo: 3}, C.ventanas),
            sol("franja" + s, -20, 2, s * 50.5, {tipo: "caja", ancho: 760, alto: 6, fondo: 3}, C.rojo),
            sol("parab" + s, -432, -16, s * 30, {tipo: "caja", ancho: 22, alto: 9, fondo: 14}, C.ventanas)]),
        // alas en flecha (planta simetrica), estabilizador horizontal y deriva roja
        placa("alas", 30, [[-130, 0], [150, -476], [196, -476], [70, -40], [70, 40], [196, 476], [150, 476]], 14, C.ala),
        placa("estab", -14, [[370, 0], [452, -175], [480, -175], [470, -20], [470, 20], [480, 175], [452, 175]], 6, C.ala),
        sol("deriva", 0, 0, -3, {tipo: "extruir", forma: [[345, -40], [470, -40], [496, -262], [452, -262]], fondo: 6}, C.cola),
        // motores bajo las alas (izquierdo del lado de la camara) con su pilono
        ...[["izq", -1], ["der", 1]].flatMap(([k, s]) => [
            cil("motor_" + k, -205, 66, s * 160, 31, 112, C.motor, 20),
            sol("pilono_" + k, -130, 40, s * 160, {tipo: "caja", ancho: 90, alto: 12, fondo: 8}, C.motor),
            cil("tobera_" + k, -93, 66, s * 160, 20, 22, C.tobera, 14)]),
        ventilador("vent_izq", -207, 66, -160, IZQ0, IZQ1, C),
        ventilador("vent_der", -207, 66, 160, DER0, DER1, C, {claves: {opacidad: pista((T) => (T < CORTE1 ? 0 : 1), 1, 100)}})];
    // el avion: se mece apenas y, al planear, baja la nariz (rotacion negativa: la punta izquierda baja)
    return {nombre: "avion", en: [0, 0], z: 0, partes, claves: {
        y: pista((T) => 6 * Math.sin(T / 900) + 40 * tr(T, PLANEA, FIN)),
        rotacion: pista((T) => -4 * tr(T, PLANEA, PLANEA + 1800), 100)}};
}

// ================================================================ el mar de nubes (terreno) y el cielo
const NUBES_Y = 2600, NANCHO = 60000, NFONDO = 50000, NN = 64;
const tabla = (f) => Array.from({length: NN + 1}, (_, j) => Array.from({length: NN + 1}, (_, i) => r1(f(-NANCHO / 2 + NANCHO * i / NN, NFONDO * j / NN))));
// lomas de nube: una suma de senos (siempre igual) recortada abajo, asi quedan cumulos sobre una capa lisa
const cup = (v, p) => Math.pow(Math.max(0, v), p);
// la capa de abajo, casi lisa (ondas suaves); los cumulos van encima como cartones redondos
const lomas = (x, z) => 90 * cup(Math.sin(x / 2300) * Math.sin(z / 1900 + 1), 0.8) + 40 * Math.sin(x / 900 + z / 1300);
function nubes(C) {
    return {nombre: "nubes", en: [0, NUBES_Y], z: -9000, solido: {tipo: "terreno", ancho: NANCHO, fondo: NFONDO, cuadros: NN, alturas: tabla(lomas),
        bandas: [[-60, C.nubeMedia], [40, C.nube], [100, C.nubeAlta]]}, color: C.nube,
        // el avion avanza hacia -x: las nubes corren hacia +x (~230 m/s; a esta distancia alcanza con menos para que se lea)
        claves: {x: pista((T) => 0.45 * T, 1, 100)}};
}
// cumulos: grupos de 4 a 6 bolas con degradado (arriba claro, abajo la sombra), apoyados en la capa; corren con ella.
// Posiciones fijas (pseudoazar con semilla), mas grandes cuanto mas lejos, para que el mar se lea hasta el horizonte.
const azar = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
function cumulos(C) {
    const l = [];
    for (let i = 0; i < 70; i++) {
        const z = -3000 + 36000 * Math.pow(azar(i, 1), 1.4), e = 0.8 + z / 9000, x = -9000 - 0.45 * FIN + (14000 + 0.45 * FIN + z * 0.5) * azar(i, 2) - z * 0.2;
        const n = 4 + Math.floor(azar(i, 3) * 3);
        const bolas = Array.from({length: n}, (_, k) => { const r = 120 + 160 * azar(i, 10 + k), bx = (k - (n - 1) / 2) * 170 + 60 * (azar(i, 20 + k) - 0.5), by = -r * (0.55 + 0.5 * azar(i, 30 + k));
            return {nombre: `cu${i}_${k}`, en: [r1(bx), r1(by)], circulo: {r: r1(r), lados: 20}, borde: T0,
                degradado: {tipo: "lineal", de: [0, -r], a: [0, r], colores: [[0, C.nubeAlta], [0.6, C.nubeAlta], [1, C.nube]]}}; });
        l.push({nombre: "cumulo" + i, en: [r1(x), NUBES_Y + 30], z: r1(z), escala: r1(e * 100) / 100, partes: bolas, claves: {x: pista((T) => x + 0.45 * T, 1, 100)}});
    }
    return l;
}
const cielo = (C) => ({nombre: "cielo", en: [0, -2000], z: 160000, rect: [-260000, -260000, 260000, 60000],
    degradado: {tipo: "lineal", de: [0, -90000], a: [0, 8000], colores: [[0, C.cieloAlto], [0.6, C.cieloMedio], [1, C.horizonte]]}});

// humo: una bocanada gris oscura por la tobera cuando el motor se apaga, que el viento se lleva hacia atras (+x)
const humo = (n, z, t0) => ({tipo: "particulas", nombre: n, en: [-80, 66], z, inicio: t0, fin: t0 + 900, tasa: 60, vida: 2400, velocidad: 420, angulo: 0, dispersion: 18,
    gravedad: 4, tam_ini: 22, tam_fin: 150, color_ini: "#4a4a4c", color_fin: "#b8b8b8", suave: "si", opacidad: 0.7, sonido: "no_lleva"});

// ================================================================ camara: tres planos con cortes
// 1) de 3/4 por delante, cerca del motor izquierdo · 2) de frente, se ven los dos motores · 3) de lejos: planea sobre las nubes
const camara = () => camaraRuta([
    {t: 0, E: [-1000, -300, -820], M: [-150, 60, -100]},
    {t: CORTE1 - 100, desde: 0, E: [-930, -330, -740], M: [-150, 60, -100]},
    {t: CORTE1, E: [-1450, -110, -260], M: [-150, 30, 0]},
    {t: CORTE2 - 100, desde: CORTE1, E: [-1350, -120, -200], M: [-150, 30, 0]},
    {t: CORTE2, E: [-1500, -420, -2100], M: [100, 160, 0]},
    {t: FIN, desde: CORTE2, E: [-1300, -470, -2300], M: [100, 220, 0]}]);

// ================================================================ en pantalla: el indicador de combustible en blanco
function indicador() {
    const op = (T) => tr(T, INDICA, INDICA + 250);
    return {nombre: "indicador", pantalla: true, en: [360, 330], claves: {opacidad: pista(op, 100)}, partes: [
        rect("ind_marco", -170, -70, 170, 70, "#1a1c20", {borde: "#5a5e66"}),
        rect("ind_vidrio", -150, -30, 150, 54, "#0a0c0e", {borde: "#2a2e34"})]};
}
const SUB = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 160, vertical: "abajo", color: "#ffffff"};
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.85)", resplandor: 8, entrada: 200, vertical: "centro", color: "#ffffff"};
function textos() {
    const l = [
        // rotulos (para quien mira sin sonido)
        texto("VUELO 143 · 23 DE JULIO DE 1983", 300, 4200, 0.1, 34, ROT),
        texto("~12.500 m · 69 PERSONAS", 4300, CORTE2, 0.1, 40, {...ROT, color: "#ffd166"}),
        texto("COMBUSTIBLE", INDICA + 100, FIN, 0.235, 24, {...ROT, color: "#c8ccd2", entrada: 0}),
        texto("SIN COMBUSTIBLE", INDICA + 600, FIN, 0.1, 46, {...ROT, color: "#ff4a3a"}),
        // subtitulos de la voz (tiempos estimados hasta tener la voz)
        texto("A doce mil metros, se apagaron\nlos dos motores", 200, 4300, 0.87, 40, SUB),
        texto("de un Boeing 767\ncon sesenta y nueve personas.", 4400, 7900, 0.87, 40, SUB),
        texto("No quedaba ni una gota\nde combustible.", 8000, 10300, 0.87, 40, SUB),
        texto("Y nadie a bordo lo sabía.", 10400, FIN, 0.87, 40, SUB)];
    // las rayas del indicador en blanco, en rojo, parpadeando
    for (let t = INDICA + 200; t < FIN; t += 700) l.push(texto("— — —", t, Math.min(FIN, t + 450), 0.27, 54, {...ROT, color: "#ff3a2a", entrada: 60, resplandor: 14}));
    return l;
}

// ================================================================ acabados
const BASE = {fuselaje: "#c9ced4", panza: "#a9aeb4", ventanas: "#2a3038", rojo: "#c8282a", cola: "#c8282a", ala: "#9aa0a8", motor: "#bfc4ca", tobera: "#5a5e64", aspa: "#8a9098", cono: "#d8dce0"};
const ACABADOS = {
    E1: {nombre: "Vuelo 143 · E1. Como Alcatraz", C: {...BASE, cieloAlto: "#2f62a8", cieloMedio: "#78a8d8", horizonte: "#dce8f2", nube: "#eef2f6", nubeBaja: "#aebccc", nubeMedia: "#d0d9e4", nubeAlta: "#fafcfe"},
        tres_d: {cerca: 20, lejos: 220000, luz: {direccion: [0.35, 1, 0.45], intensidad: 0.6, ambiente: 0.55, cartones: false, color: "#fff4e0"}},
        estilo: {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.45, parpadeo: 0}}},
    E2: {nombre: "Vuelo 143 · E2. Luz dorada", C: {...BASE, fuselaje: "#d8d6d4", panza: "#a8a4a2", ala: "#a8a6a6", motor: "#ccc8c6",
            cieloAlto: "#4a5a92", cieloMedio: "#e8a880", horizonte: "#ffe0b0", nube: "#ffe4cc", nubeBaja: "#c8a8b0", nubeMedia: "#f0c8b4", nubeAlta: "#fff4e4"},
        tres_d: {cerca: 20, lejos: 220000, luz: {direccion: [0.7, 0.8, 0.3], intensidad: 0.45, ambiente: 0.72, cartones: false, color: "#ffdcb4"}},
        estilo: {resplandor: {umbral: 0.86, radio: 16, intensidad: 0.35}, pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.015, vineta: 0.4, parpadeo: 0}}},
    E3: {nombre: "Vuelo 143 · E3. Papel", C: {...BASE, fuselaje: "#d6d8d4", panza: "#b8bab4", cieloAlto: "#5a8ac0", cieloMedio: "#9cc0e0", horizonte: "#e8eee8", nube: "#f6f4ec", nubeBaja: "#c4c8cc", nubeMedia: "#e2e2da", nubeAlta: "#fffdf6"},
        tres_d: {cerca: 20, lejos: 220000, luz: {direccion: [0.35, 1, 0.45], intensidad: 0.32, ambiente: 0.8, cartones: false}},
        estilo: {papel: {intensidad: 0.1, fibras: 0.5, escala: 1}, pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0, vineta: 0.3, parpadeo: 0}}}};

function escena(clave) {
    const A = ACABADOS[clave];
    ventana(0, FIN);
    return {tipo: "escena", nombre: A.nombre, duracion: FIN, precision: "decimal", profundidad: false, sonido: "no_lleva",
        objetos: [cielo(A.C), nubes(A.C), ...cumulos(A.C), avion(A.C), indicador()], efectos: [humo("humo_izq", -160, IZQ0), humo("humo_der", 160, DER0)],
        tres_d: A.tres_d, estilo: A.estilo, camara: camara(), dialogos: textos()};
}

const solo = process.argv.slice(2);
for (const clave of Object.keys(ACABADOS)) {
    if (solo.length && !solo.includes(clave)) continue;
    const e = escena(clave), f = `escena_${clave.toLowerCase()}.json`;
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB");
}
