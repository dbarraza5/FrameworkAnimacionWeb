// Prueba de estilos (2026-12-23): la misma escena de Vuelo 143 (el 767 planea sin motores hacia Gimli) en 15 s y 3 estilos,
// para compararlos con el papel recortado. Formato vertical 720 x 1280. Solo imagen (sin audio).
//   1. Vector con luz       degradados, resplandor, rayos de sol, nubes desenfocadas por profundidad, sin textura de papel
//   2. Siluetas a contraluz todo lo cercano en negro sobre un cielo de atardecer fuerte, bordes encendidos
//   3. Graficos animados    un diagrama que se arma: altura, trayectoria de planeo, alcance, Gimli
// Las tres usan: capas que se mueven a distinta velocidad (profundidad), camara que siempre se acerca un poco,
// temblor en el plano cercano y subtitulos que se escriben.
//   node herramientas/ejemplos/estilos/generar.mjs  ->  escena_luz.json, escena_silueta.json, escena_graficos.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, rad2, pista, perfil, frente, sv, r1} from "../vuelo143/mundo.mjs";
import {azar, capa, nube, resplandor, rayos, rayas, vineta, turb, barrido as barridoNube} from "../comun/luz.mjs";
const barrido = (n, T, d, modo) => barridoNube(n, d, modo, [T.nube[0], T.nube[1]]);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DA = 5500, DB = 4500, DC = 5000, FIN = DA + DB + DC;

// ---------------------------------------------------------------- piezas comunes
// (capa, nube, resplandor, rayos, rayas y vineta estan en comun/luz.mjs)
// el 767 de perfil con luz de borde (rim) y una sombra suave debajo del ala
function avion(n, K, {x, y, e, d, dx = 0, dy = 0, rot = -3, borde = null, brillo = "#ffffff"}) {
    const extra = borde ? [P(n + "_rim", [[-300, -12], [-282, -27], [-232, -33.5], [210, -33.5], [290, -41.5], [318, -39.5], [316, -35], [288, -37], [210, -29.5], [-232, -29.5], [-279, -23], [-297, -9]], borde, {mezcla: "suma", opacidad: 0.9})] : [];
    // el ala flexiona apenas con la turbulencia (gira desde la raiz)
    const base = perfil(n + "_p", K, {x: 0, y: 0, e: 1});
    base.partes = base.partes.map((p) => (p.nombre === n + "_p_ala" ? G(n + "_p_ala_g", [0, 0], [p], {pivote: [-60, 22], claves: {rotacion: pista(d, (t) => r1(1.4 * turb(t + 120, 1) * 10) / 10, 50)}}) : p));
    // reflejo del sol: una mancha clara que recorre el lomo de la cola a la nariz, y otra mas tenue por las ventanas
    const reflejo = [E(n + "_reflejo", 0, -26, 70, 5, brillo, {mezcla: "suma", opacidad: 0.55, desenfoque: 3, claves: {x: pista(d, (t) => r1(220 - 470 * t / d))}}),
        E(n + "_reflejo_v", 0, -9, 40, 4, brillo, {mezcla: "suma", opacidad: 0.3, desenfoque: 2, claves: {x: pista(d, (t) => r1(160 - 380 * t / d))}})];
    return G(n, [x, y], [base, ...extra, ...reflejo],
        {escala: e, pivote: [0, 0], claves: {x: pista(d, (t) => r1(x + dx * t / d + 3 * turb(t, 4))), y: pista(d, (t) => r1(y + dy * t / d + 8 * turb(t))),
            rotacion: pista(d, (t) => r1((rot + 1.1 * turb(t + 200, 2)) * 10) / 10, 50)}});
}

// ---------------------------------------------------------------- textos
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(0,0,0,0.9)", resplandor: 14, entrada: 120, vertical: "abajo", velocidad: 34};
const sub = (s, a, b, extra = {}) => texto(s, a, b, 0.84, 40, {...SUB, ...extra});
const rot = (s, a, b, extra = {}) => texto(s, a, b, 0.11, 30, {fuente: "sans", color: "#ffffff", sombra: "rgba(0,0,0,0.8)", resplandor: 10, entrada: 250, vertical: "centro", ...extra});
const SUBTITULOS = (extra) => [
    sub("Sin combustible,", 300, 2600, extra), sub("el 767 planeaba en silencio.", 2700, DA - 100, extra),
    sub("Los dos motores, apagados.", DA + 200, DA + DB - 100, extra),
    sub("Su única salida:", DA + DB + 200, DA + DB + 2200, extra), sub("una vieja base aérea, Gimli.", DA + DB + 2300, FIN - 100, extra)];

// ---------------------------------------------------------------- planos de los estilos 1 y 2 (mismo guion, otra luz)
// T: colores del estilo (cielo, sol, nubes, avion, suelo) y cuanto desenfoque tiene cada capa
function planoAlto(T, d) {
    const l = [R("cielo", -400, -400, 1120, 1700, T.cielo[1], {degradado: lin([0, -100], [0, 1150], T.cielo)}),
        resplandor("halo", T.sol[0], T.sol[1], T.sol[2] * 6, T.luz, 0.6), C("sol", T.sol[0], T.sol[1], T.sol[2], T.solColor, 48, {degradado: rad2(T.sol[2], [[0, "#ffffff"], [0.6, T.solColor], [1, T.solBorde]])}),
        ...rayos("rayo", T.sol[0], T.sol[1], d, T.luz),
        capa("nubes_lejos", [nube("nl1", 60, 1000, 520, T.nube[2], T.nube[3]), nube("nl2", 560, 1030, 600, T.nube[2], T.nube[3]), nube("nl3", 1000, 1010, 500, T.nube[2], T.nube[3])], d,
            {vx: 18, z: 0.02, extra: {desenfoque: T.blur[0]}}),
        capa("nubes_medio", [nube("nm1", -40, 1160, 700, T.nube[1], T.nube[2]), nube("nm2", 640, 1190, 760, T.nube[1], T.nube[2])], d, {vx: 45, z: 0.05, extra: {desenfoque: T.blur[1]}}),
        avion("av", T.K, {x: 380, y: 600, e: 0.78, d, dx: -40, dy: 60, borde: T.rim}),
        capa("nubes_cerca", [nube("nc1", -200, 1250, 900, T.nube[0], T.nube[1]), nube("nc2", 520, 200, 380, T.nube[0], T.nube[1], {opacidad: 0.55})], d, {vx: 150, z: 0.12, extra: {desenfoque: T.blur[2]}}),
        vineta("vin", T.vineta), barrido("barr_a", T, d, "entra")];
    return l;
}
function planoCerca(T, d) {
    return [R("cielo", -400, -400, 1120, 1700, T.cielo[1], {degradado: lin([0, -100], [0, 1300], T.cielo)}),
        resplandor("halo", 640, 360, 700, T.luz, 0.45),
        capa("nubes_fondo", [nube("nf1", 100, 1050, 700, T.nube[2], T.nube[3]), nube("nf2", 800, 1100, 700, T.nube[2], T.nube[3]), nube("nf3", 1500, 1080, 700, T.nube[2], T.nube[3])], d,
            {vx: 260, z: 0.03, extra: {desenfoque: T.blur[1] + 2}}),
        ...rayas("raya_f", d, T.raya, 10),
        avion("av", T.K, {x: 780, y: 640, e: 2.05, d, dx: -30, dy: 25, rot: -2, borde: T.rim}),
        capa("nubes_cerca", [nube("ncc1", -300, 1260, 900, T.nube[0], T.nube[1]), nube("ncc2", 900, 120, 500, T.nube[0], T.nube[1], {opacidad: 0.5})], d, {vx: 520, z: 0.06, extra: {desenfoque: T.blur[2] + 4}}),
        ...rayas("raya_c", d, T.raya, 6, 100, 1200),
        vineta("vin", T.vineta + 0.05), barrido("barr_b0", T, d, "sale"), barrido("barr_b1", T, d, "entra")];
}
// desde atras y arriba: el avion se aleja y baja hacia la pista; el suelo se acerca (crece alrededor del punto de fuga)
function planoGimli(T, d) {
    const H = 560, VP = [360, H];
    const campo = (i, x0, x1, c) => P(`campo${i}`, [[VP[0] + (x0 - VP[0]) * 0.02, H + 2], [VP[0] + (x1 - VP[0]) * 0.02, H + 2], [x1, 1400], [x0, 1400]], c);
    const suelo = [R("tierra", -400, H, 1120, 1700, T.suelo[0], {degradado: lin([0, H], [0, 1280], [[0, T.suelo[1]], [1, T.suelo[0]]])}),
        ...[[-2600, -1500], [-900, -300], [300, 420], [1200, 2000], [2400, 3600]].map(([a, b], i) => campo(i, a, b, T.campos[i % T.campos.length])),
        P("lago", [[-400, H - 1], [180, H - 1], [120, H + 8], [-400, H + 14]], T.lago),
        P("pista", [[VP[0] - 6, H + 14], [VP[0] + 6, H + 14], [VP[0] + 150, 1400], [VP[0] - 150, 1400]], T.pista[0], {degradado: lin([0, H], [0, 1280], [[0, T.pista[1]], [1, T.pista[0]]])}),
        ...Array.from({length: 9}, (_, i) => { const u0 = (i / 9) ** 2, u1 = ((i + 0.45) / 9) ** 2, y0 = H + 14 + (1400 - H - 14) * u0, y1 = H + 14 + (1400 - H - 14) * u1, w0 = 1 + 4 * u0, w1 = 1 + 4 * u1;
            return P(`valla${i}`, [[VP[0] - w0 / 2, y0], [VP[0] + w0 / 2, y0], [VP[0] + w1 / 2, y1], [VP[0] - w1 / 2, y1]], T.valla); }),
        ...Array.from({length: 22}, (_, i) => { const x = -380 + i * 70 + azar(i + 5) * 30, r = 6 + azar(i + 9) * 6; return C(`arbol${i}`, x, H - r * 0.4, r, T.arbol, 14); })];
    // surcos: lineas del campo que nacen en el horizonte y bajan cada vez mas rapido (el suelo pasa por debajo)
    const surcos = Array.from({length: 7}, (_, i) => { const yy = (t) => { const u = ((i / 7) + t / 2600) % 1; return H + 16 + (1400 - H) * u ** 2.6; };
        return R(`surco${i}`, -400, -1.5, 1120, 1.5, T.arbol, {opacidad: 0.22, en: [0, H + 16], claves: {y: pista(d, (t) => r1(yy(t)), 40)}}); });
    suelo.splice(suelo.findIndex((o) => o.nombre === "pista"), 0, ...surcos);   // debajo de la pista: los surcos son del campo
    // el tren baja por su propio peso (cae desplegandose desde la panza)
    const TREN = 1300, tren = G("av_tren", [0, 26], [...[-1, 1].flatMap((sg) => [R(`tr_p${sg}`, sg * 90 - 4, 0, sg * 90 + 4, 70, T.K.alaSombra),
        R(`tr_r${sg}a`, sg * 90 - 18, 62, sg * 90 - 5, 86, T.K.ventana), R(`tr_r${sg}b`, sg * 90 + 5, 62, sg * 90 + 18, 86, T.K.ventana)]),
        R("tr_n", -3, 30, 3, 70, T.K.alaSombra), R("tr_nr", -9, 64, 9, 80, T.K.ventana)],
        {pivote: [0, 0], claves: {escala_y: pista(d, (t) => r1(Math.max(0.1, sv((t - TREN) / 900)) * 100) / 100), opacidad: [[0, 0, "mantener"], [TREN, 1]]}});
    const u = (t) => sv(t / d);
    const avionAtras = G("av_atras", [360, 330], [frente("av_f", {...T.K, ventana: T.K.alaSombra, aspa: T.K.alaSombra}, {x: 0, y: 0, e: 1, aspasI: [[0, 0]], aspasD: [[0, 0]]}), tren],
        {pivote: [0, 0], claves: {x: pista(d, (t) => r1(360 + 26 * Math.sin(t / 1500) * (1 - u(t)) + 3 * turb(t, 5))), y: pista(d, (t) => r1(330 + 230 * u(t) + 5 * turb(t, 6))),
            escala_x: pista(d, (t) => r1((0.62 - 0.42 * u(t)) * 1000) / 1000), escala_y: pista(d, (t) => r1((0.62 - 0.42 * u(t)) * 1000) / 1000),
            // alabea para alinearse con la pista: cada vez menos, hasta quedar derecho
            rotacion: pista(d, (t) => r1((-7 * Math.cos(t / 1500) * (1 - u(t)) + 1.2 * turb(t, 7)) * 10) / 10, 50)}});
    return [R("cielo", -400, -400, 1120, 1700, T.cielo[1], {degradado: lin([0, -300], [0, H], T.cielo)}),
        resplandor("halo", T.solBajo[0], T.solBajo[1], T.solBajo[2] * 6, T.luz, 0.6), C("sol", T.solBajo[0], T.solBajo[1], T.solBajo[2], T.solColor, 48, {degradado: rad2(T.solBajo[2], [[0, "#ffffff"], [0.6, T.solColor], [1, T.solBorde]])}),
        capa("nubes_alto", [nube("na1", 120, 160, 420, T.nube[2], T.nube[3], {opacidad: 0.8}), nube("na2", 640, 260, 360, T.nube[2], T.nube[3], {opacidad: 0.7})], d, {vx: 12, z: 0.04, extra: {desenfoque: T.blur[0]}}),
        // el suelo crece alrededor del punto de fuga: la camara baja
        G("suelo", VP, [G("suelo_i", [-VP[0], -VP[1]], suelo)], {pivote: [0, 0], claves: {escala_x: pista(d, (t) => r1((1 + 0.5 * sv(t / d)) * 1000) / 1000), escala_y: pista(d, (t) => r1((1 + 0.5 * sv(t / d)) * 1000) / 1000)}}),
        resplandor("bruma", 360, H, 900, T.luz, 0.25),
        avionAtras, vineta("vin", T.vineta), barrido("barr_c0", T, d, "sale")];
}
function escenaCine(nombre, T) {
    const planos = [
        {dur: DA, objs: (d) => planoAlto(T, d), de: [360, 640, 1.0], a: [370, 630, 1.08]},
        {dur: DB, objs: (d) => planoCerca(T, d), de: [360, 640, 1.0], a: [350, 650, 1.05]},
        {dur: DC, objs: (d) => planoGimli(T, d), de: [360, 600, 1.0], a: [360, 640, 1.1]}];
    const textos = [...SUBTITULOS(T.sub || {}),
        rot("Gimli", DA + DB + 2300, FIN, {tamano: 44, color: T.marca, sombra: "rgba(0,0,0,0.95)", resplandor: 16, en: {cuadro: [0.5, 0.55]}})];
    const {escena, inicios} = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: T.estilo});
    escena.camara.temblor = [{desde: 0, hasta: inicios[1] - 40, amplitud: 1.5, entrada: 300, decae: false}, {desde: inicios[1], hasta: inicios[2] - 40, amplitud: 4, entrada: 200, decae: false},
        {desde: inicios[2], hasta: FIN, amplitud: 1.5, entrada: 300, decae: false}];
    return escena;
}

// ---------------------------------------------------------------- estilo 1: vector con luz (atardecer, colores limpios)
const LUZ = {
    cielo: [[0, "#26306e"], [0.45, "#8a5a9a"], [0.75, "#f08a6a"], [1, "#ffd9a0"]],
    sol: [560, 960, 62], solBajo: [560, 520, 46], solColor: "#ffe7b0", solBorde: "#ffb070", luz: "255,190,130",
    nube: ["#fff1e4", "#f6c6b2", "#d99aa6", "#9a6a8e"], blur: [6, 2, 9], raya: "rgba(255,240,225,0.8)",
    K: {fuselaje: "#dcd4d2", fusLuz: "#fff4e6", panza: "#8a7484", ventana: "#2a2836", rojo: "#d23a34", ala: "#c4b6b8", alaSombra: "#7e6a7c", motor: "#d0c4c2", aspa: "#6a6070"},
    rim: "#ffcf9a", suelo: ["#3e5a34", "#a6a26a"], campos: ["#8aa050", "#b8ae64", "#6e8a44"], lago: "#8aa6c8", pista: ["#4a4a52", "#9a8e8a"], valla: "#f2e6d0", arbol: "#3c5030",
    marca: "#ffe2b0", vineta: 0.45, estilo: {contraste: 1.05, brillo: 0.02}};

// ---------------------------------------------------------------- estilo 2: siluetas a contraluz
const NEGRO = "#0d0a14";
const SILUETA = {
    cielo: [[0, "#160c2e"], [0.4, "#5a1e5a"], [0.7, "#d2405a"], [0.88, "#ff8a3a"], [1, "#ffd27a"]],
    sol: [400, 700, 170], solBajo: [380, 545, 120], solColor: "#ffe6a0", solBorde: "#ff9a3a", luz: "255,150,80",
    nube: ["#1e0f26", "#2c1434", "#4a1c44", "#7a2c54"], blur: [3, 1, 6], raya: "rgba(255,200,150,0.55)",
    K: {fuselaje: NEGRO, fusLuz: NEGRO, panza: NEGRO, ventana: NEGRO, rojo: NEGRO, ala: NEGRO, alaSombra: NEGRO, motor: NEGRO, aspa: NEGRO},
    rim: "#ff9a4a", suelo: ["#06040a", "#1a0e1e"], campos: ["#120a18", "#1c1020", "#0e0812"], lago: "#e0784a", pista: ["#120c18", "#5a2c3a"], valla: "#ff9a5a", arbol: NEGRO,
    marca: "#ffd08a", vineta: 0.6, estilo: {contraste: 1.12}};

// ---------------------------------------------------------------- estilo 3: graficos animados (un diagrama que se arma)
const MG = {fondo: "#0e1a2e", rejilla: "rgba(120,170,230,0.10)", linea: "#5ec8ff", acento: "#ffb347", rojo: "#ff5a5a", verde: "#5ee08a", blanco: "#f2f6fa", tenue: "#6a7c96"};
const KMG = {fuselaje: "#f2f6fa", fusLuz: "#ffffff", panza: "#b8c8da", ventana: "#0e1a2e", rojo: MG.acento, ala: "#c8d6e6", alaSombra: "#8aa0ba", motor: "#dfe8f2", aspa: "#6a7c96"};
const rejilla = (n) => [R(n + "_f", -400, -400, 1120, 1700, MG.fondo, {degradado: {tipo: "radial", centro: [360, 560], radio: 1000, colores: [[0, "#16284a"], [1, "#070d18"]]}}),
    ...Array.from({length: 15}, (_, i) => R(`${n}_v${i}`, -40 + i * 60 - 1, -400, -40 + i * 60 + 1, 1700, MG.rejilla)),
    ...Array.from({length: 26}, (_, i) => R(`${n}_h${i}`, -400, -100 + i * 60 - 1, 1120, -100 + i * 60 + 1, MG.rejilla))];
// linea que se dibuja de a poco entre a y b (ms): un rectangulo largo que crece en x
const linea = (n, [x0, y0], [x1, y1], a, b, d, color, g = 4, extra = {}) => { const L = Math.hypot(x1 - x0, y1 - y0), ang = r1(Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI);
    return G(n, [x0, y0], [R(n + "_r", 0, -g / 2, L, g / 2, color, extra)], {rotacion: ang, pivote: [0, 0], claves: {escala_x: pista(d, (t) => r1(Math.max(0.1, sv((t - a) / (b - a))) * 1000) / 1000)}, ...(a > 0 ? {} : {})}); };
const discontinua = (n, p0, p1, a, b, d, color, k = 18) => Array.from({length: k}, (_, i) => { const u0 = i / k, u1 = (i + 0.55) / k, ta = a + (b - a) * u0;
    const q = (u) => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u];
    return G(`${n}${i}`, [0, 0], [linea(`${n}${i}l`, q(u0), q(u1), ta, ta + 80, d, color, 4)], {claves: {opacidad: [[0, 0, "mantener"], [Math.round(ta), 1, "mantener"], [d, 1]]}}); });
const aparece = (d, a, dur = 300) => pista(d, (t) => r1(sv((t - a) / dur) * 100) / 100);
const pop = (n, x, y, partes, a, d) => G(n, [x, y], partes, {pivote: [0, 0], claves: {opacidad: aparece(d, a, 200),
    escala_x: pista(d, (t) => { const u = Math.max(0, Math.min(1, (t - a) / 350)); return r1(Math.max(0.1, 1 + 0.25 * Math.sin(u * Math.PI) - 0.25 * (1 - u) * (u < 0.3 ? 1 : 0)) * 100) / 100; }),
    escala_y: pista(d, (t) => { const u = Math.max(0, Math.min(1, (t - a) / 350)); return r1(Math.max(0.1, 1 + 0.25 * Math.sin(u * Math.PI) - 0.25 * (1 - u) * (u < 0.3 ? 1 : 0)) * 100) / 100; })}});
const marca = (n, x, y, ok, a, d) => pop(n, x, y, [C(n + "_c", 0, 0, 30, ok ? MG.verde : MG.rojo, 32, {mezcla: "suma", degradado: rad2(60, [[0, ok ? "rgba(94,224,138,0.5)" : "rgba(255,90,90,0.5)"], [1, "rgba(0,0,0,0)"]])}),
    C(n + "_d", 0, 0, 16, ok ? MG.verde : MG.rojo, 24)], a, d);
const MGT = {fuente: "sans", color: MG.blanco, sombra: "rgba(0,0,0,0.6)", resplandor: 0, entrada: 150, vertical: "centro", velocidad: 0};
const tx = (s, a, b, x, y, tam, extra = {}) => texto(s, a, b, r1(y / 1280 * 1000) / 1000, tam, {...MGT, ...extra, en: {cuadro: [r1(x / 720 * 1000) / 1000, r1(y / 1280 * 1000) / 1000]}});
// contador de altura (un texto por paso)
const altura = (v0, v1, a, b, x, y, curva = (u) => u) => { const l = [], n = 30;
    for (let i = 0; i < n; i++) { const t0 = Math.round(a + i * (b - a) / n), t1 = Math.round(a + (i + 1) * (b - a) / n) - 1, v = Math.round((v0 + (v1 - v0) * curva(i / (n - 1))) / 100) * 100;
        l.push(tx(`${v.toLocaleString("es-CL")} pies`, t0, i === n - 1 ? b : t1, x, y, 54, {entrada: 0, salida: 0, color: MG.linea, fuente: "mono"})); }
    return l; };

// A: el perfil de vuelo: altura (eje) y la trayectoria de planeo que se dibuja; el avion la sigue
function mgPerfil(d) {
    const P0 = [130, 420], P1 = [660, 800];
    const pos = (t) => { const u = sv(t / d) * 0.55; return [P0[0] + (P1[0] - P0[0]) * u, P0[1] + (P1[1] - P0[1]) * u]; };
    return [...rejilla("rj"),
        linea("eje_y", [80, 1040], [80, 300], 100, 700, d, MG.tenue, 3), linea("eje_x", [80, 1040], [680, 1040], 300, 900, d, MG.tenue, 3),
        ...[0, 1, 2, 3].map((i) => linea(`tick${i}`, [70, 1040 - i * 220], [90, 1040 - i * 220], 500 + i * 100, 700 + i * 100, d, MG.tenue, 3)),
        ...discontinua("planeo", P0, P1, 900, 3600, d, MG.linea),
        G("av_mg", [0, 0], [perfil("av_mg_p", KMG, {x: 0, y: 0, e: 1})], {escala: [-0.3, 0.3], pivote: [0, 0], rotacion: 18,
            claves: {x: pista(d, (t) => r1(pos(t)[0])), y: pista(d, (t) => r1(pos(t)[1] - 14)), opacidad: aparece(d, 600, 300)}}),
        resplandor("brillo_av", 130, 420, 140, "94,200,255", 0.35)];
}
// B: el alcance: un arco de lo que llega planeando; Winnipeg queda afuera, Gimli adentro
function mgAlcance(d) {
    const O = [360, 520], Rr = 300;
    const arco = Array.from({length: 40}, (_, i) => { const a = (i / 40) * Math.PI * 2, b = ((i + 0.6) / 40) * Math.PI * 2, ta = 200 + i * 30;
        return G(`arco${i}`, [0, 0], [linea(`arco${i}l`, [O[0] + Rr * Math.cos(a), O[1] + Rr * Math.sin(a)], [O[0] + Rr * Math.cos(b), O[1] + Rr * Math.sin(b)], ta, ta + 60, d, MG.linea, 4)]); });
    return [...rejilla("rj2"),
        C("zona", O[0], O[1], Rr, "rgba(94,200,255,0.08)", 64, {mezcla: "suma", claves: {opacidad: aparece(d, 1400, 600)}}),
        ...arco,
        pop("avion_punto", O[0], O[1], [C("ap_halo", 0, 0, 40, "rgba(94,200,255,0.3)", 32, {mezcla: "suma"}), C("ap", 0, 0, 12, MG.blanco, 24)], 0, d),
        marca("winnipeg", 560, 900, false, 1900, d), linea("w_x1", [545, 885], [575, 915], 2300, 2450, d, MG.blanco, 5), linea("w_x2", [575, 885], [545, 915], 2400, 2550, d, MG.blanco, 5),
        marca("gimli", 250, 700, true, 2900, d),
        ...discontinua("ruta", O, [250, 700], 3200, 4000, d, MG.acento, 8)];
}
// C: la pista desde arriba: una valla al medio, autos y carpas; el avion entra por el aire
function mgPista(d) {
    const autos = [[300, 420, MG.rojo], [420, 470, MG.acento], [300, 530, MG.verde], [420, 580, MG.linea]];
    return [...rejilla("rj3"),
        pop("pista_mg", 360, 640, [R("pm_r", -110, -560, 110, 560, "#2a3648"), R("pm_b1", -110, -560, -104, 560, MG.blanco), R("pm_b2", 104, -560, 110, 560, MG.blanco)], 0, d),
        ...Array.from({length: 12}, (_, i) => pop(`cent${i}`, 360, 120 + i * 90, [R(`cent${i}r`, -3, -22, 3, 22, MG.blanco)], 150 + i * 40, d)),
        linea("valla_mg", [250, 680], [470, 680], 900, 1300, d, MG.rojo, 8),
        ...autos.map(([x, y, c], i) => pop(`auto${i}`, x, y, [R(`auto${i}r`, -16, -26, 16, 26, c), R(`auto${i}v`, -12, -12, 12, 2, MG.fondo)], 1500 + i * 120, d)),
        ...[[200, 470], [520, 540]].map(([x, y], i) => pop(`carpa${i}`, x, y, [P(`carpa${i}p`, [[-30, -30], [30, -30], [30, 30], [-30, 30]], MG.blanco), P(`carpa${i}q`, [[-30, -30], [30, 30], [30, -30]], MG.tenue)], 2000 + i * 150, d)),
        G("av_entra", [360, 1500], [perfil("av_ep", KMG, {x: 0, y: 0, e: 1})], {escala: 0.28, rotacion: 90, pivote: [0, 0],
            claves: {y: pista(d, (t) => r1(1500 - 620 * sv((t - 2400) / 2300)))}})];
}
function escenaGraficos() {
    const planos = [
        {dur: DA, objs: (d) => mgPerfil(d), de: [360, 640, 1.0], a: [380, 660, 1.06]},
        {dur: DB, objs: (d) => mgAlcance(d), de: [360, 640, 1.0], a: [360, 640, 1.05]},
        {dur: DC, objs: (d) => mgPista(d), de: [360, 640, 1.0], a: [360, 640, 1.08]}];
    const A = DA, B = DA + DB;
    const textos = [
        tx("SIN COMBUSTIBLE", 200, A - 100, 360, 160, 50, {color: MG.acento}),
        ...altura(41000, 20000, 900, A - 100, 470, 300, (u) => u),
        tx("altura", 900, A - 100, 470, 352, 26, {color: MG.tenue}),
        tx("0 MOTORES", A + 100, B - 100, 360, 150, 50, {color: MG.rojo}),
        tx("lo que alcanza planeando", A + 1500, B - 100, 360, 222, 28, {color: MG.linea}),
        tx("Winnipeg", A + 2000, B - 100, 560, 955, 30), tx("Gimli", A + 3000, B - 100, 250, 760, 34, {color: MG.verde}),
        tx("GIMLI", B + 100, FIN - 100, 360, 150, 56, {color: MG.verde}),
        tx("antigua base aérea", B + 500, FIN - 100, 360, 215, 28, {color: MG.blanco}),
        tx("hoy: pista de carreras", B + 1300, FIN - 100, 360, 262, 30, {color: MG.rojo, alinear: "centro"}),
        ...SUBTITULOS({resplandor: 0, sombra: "rgba(0,0,0,0.7)"})];
    const {escena, inicios} = montar("Estilos · 3. Gráficos animados", planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: {contraste: 1.0}});
    escena.camara.temblor = [{desde: inicios[1] + 1900, hasta: inicios[1] + 2300, amplitud: 6}];
    return escena;
}

const salida = {
    "escena_luz.json": escenaCine("Estilos · 1. Vector con luz", LUZ),
    "escena_silueta.json": escenaCine("Estilos · 2. Siluetas a contraluz", SILUETA),
    "escena_graficos.json": escenaGraficos()};
for (const [f, e] of Object.entries(salida)) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms,", e.objetos.length, "objetos"); }
