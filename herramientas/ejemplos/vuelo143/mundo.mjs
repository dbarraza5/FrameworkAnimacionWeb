// "Sin una gota" (Vuelo 143, 1983): piezas comunes en PAPEL RECORTADO 2D (estilo elegido 2026-12-23, colores P2: atardecer).
// El 767 de perfil y de frente, humo, cielo y nubes de papel, sombras, y las paletas. Coordenadas del cuadro vertical 720 x 1280.
import {r1, T0, sv} from "../enfield/base.mjs";
import {curva} from "../anime/dibujo.mjs";
import {R, C, E, P, G, lin, rad2, muestras, oscura} from "../tornillo/base.mjs";
export {R, C, E, P, G, lin, rad2, muestras, oscura, curva, r1, T0, sv};
// ESTILO (2026-12-24): por defecto "vector con luz" (comun/luz.mjs); con VUELO_PAPEL=1 vuelve el papel recortado de las fases 2-7.
export const LUZ = !(typeof process !== "undefined" && process.env && process.env.VUELO_PAPEL);
// filtro de imagen de toda la escena: textura de papel, o un toque de contraste en luz
export const ESTILO_ESCENA = LUZ ? {contraste: 1.05, brillo: 0.02} : {papel: {intensidad: 0.08, fibras: 0.45, escala: 1}};
// luz de borde (contraluz): copia de la pieza en un color claro, corrida hacia la luz y detras (como bordeLuz de comun/luz.mjs)
const recolor = (o, color) => ({...o, nombre: o.nombre + "_rim", ...(o.color !== undefined ? {color, degradado: undefined} : {}), ...(o.partes ? {partes: o.partes.map((p) => recolor(p, color))} : {})});
export const conBorde = (partes, color = "#ffd6a8", [dx, dy] = [0, -2.6], blur = 1.4) => (LUZ ? [G("borde_luz", [dx, dy], partes.map((p) => recolor(p, color)), {mezcla: "suma", desenfoque: blur, opacidad: 0.85}), ...partes] : partes);

export const pista = (dur, f, paso = 50) => muestras(0, dur, f, paso);
export const sombras = (objs, dx = 7, dy = 9) => LUZ ? objs : objs.flatMap((o) => (/^(cielo|sol|velo)/.test(o.nombre) ? [o] : [{...oscura(o, 0.28), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o]));
// aspas: giran a 7 vueltas/s y se frenan entre a y b (angulo acumulado)
export const giro = (a, b, v = 7) => (t) => { const w = v * 360 / 1000; if (t <= a) return (w * t) % 360; const d = Math.min(t, b) - a, L = b - a; return (w * a + w * (d - d * d / (2 * L))) % 360; };

// ================================================================ el 767 de perfil (mira a la izquierda; largo ~620 px con e = 1)
export function perfil(n, K, opciones) {
    const g = perfilBase(n, K, opciones), h = (opciones.humo || []).length;
    if (!LUZ) return g;
    const cuerpo = g.partes.slice(0, g.partes.length - h), humo = g.partes.slice(g.partes.length - h);
    return {...g, partes: [G(n + "_borde", [0, -2.6], cuerpo.map((p) => recolorN(p, K.borde || "#ffd6a8")), {mezcla: "suma", desenfoque: 1.4, opacidad: 0.85}), ...cuerpo, ...humo]};
}
const recolorN = (o, color) => ({...o, nombre: o.nombre + "_rim", ...(o.color !== undefined ? {color, degradado: undefined} : {}), ...(o.partes ? {partes: o.partes.map((p) => recolorN(p, color))} : {})});
function perfilBase(n, K, {x, y, e = 1, claves = {}, humo = null, motorDy = 0}) {
    // motorDy: sube (negativo) o baja los motores y sus pilonos; 0 deja el dibujo igual que siempre
    const mg = (nom, partes) => (motorDy ? [G(nom, [0, motorDy], partes)] : partes);
    const ventanas = Array.from({length: 30}, (_, i) => E(`${n}_v${i}`, -214 + i * 14, -9, 2.6, 3.6, K.ventana));
    return G(n, [x, y], [
        // ala del otro lado (asoma detras) y su motor
        P(n + "_ala2", [[-40, 6], [60, 6], [170, -16], [150, -20]], K.alaSombra),
        ...mg(n + "_motor2", [P(n + "_mot2", curva([[-80, 30], [-10, 28], [0, 38], [-10, 50], [-80, 50], [-86, 40]], 3), K.alaSombra)]),
        // estabilizador del otro lado y deriva
        P(n + "_est2", [[262, -36], [318, -56], [326, -50], [270, -30]], K.alaSombra),
        P(n + "_deriva", curva([[198, -30], [262, -32], [312, -162], [284, -164]], 2), K.rojo),
        // fuselaje: nariz redonda a la izquierda, la cola se afina y sube
        P(n + "_fus", curva([[-307, 6], [-304, -6], [-296, -17], [-282, -25], [-262, -30.5], [-232, -32], [-200, -32], [-120, -32], [210, -32], [290, -40], [318, -38], [318, -28], [260, -6], [200, 22], [-230, 31], [-280, 25], [-300, 16]], 4), K.fuselaje,
            {degradado: lin([0, -32], [0, 31], [[0, K.fusLuz], [0.55, K.fuselaje], [1, K.panza]])}),
        P(n + "_franja", [[-282, 0], [236, 0], [228, 6], [-286, 6]], K.rojo),
        ...ventanas,
        P(n + "_parab", [[-284, -12], [-268, -23], [-250, -22], [-258, -11]], K.ventana),
        P(n + "_puerta", [[-226, -20], [-214, -20], [-214, 14], [-226, 14]], K.panza),
        // estabilizador de este lado
        P(n + "_est", [[250, -30], [312, -44], [330, -36], [262, -22]], K.ala),
        // ala de este lado (en flecha hacia atras y hacia nosotros) y el motor izquierdo con su pilono
        P(n + "_ala", [[-90, 16], [30, 16], [190, 58], [160, 64], [-60, 30]], K.ala, {degradado: lin([0, 16], [0, 64], [[0, K.ala], [1, K.alaSombra]])}),
        P(n + "_pil", [[-60, 30], [0, 30], [-10, 46], [-50, 46]], K.alaSombra),
        ...mg(n + "_motor", [
        P(n + "_mot", curva([[-118, 46], [-30, 44], [-14, 58], [-30, 76], [-118, 76], [-124, 60]], 3), K.motor, {degradado: lin([0, 44], [0, 76], [[0, K.fusLuz], [1, K.alaSombra]])}),
        E(n + "_boca", -121, 60, 6, 14, K.ventana),
        P(n + "_tob", [[-26, 50], [-8, 54], [-8, 66], [-26, 70]], K.ventana)]),
        ...(humo || [])], {escala: e, pivote: [0, 0], claves});
}
// el 767 de frente (viene hacia la camara): su motor izquierdo queda a la DERECHA de la pantalla
export function frente(n, K, opciones) {
    const g = frenteBase(n, K, opciones);
    if (!LUZ) return g;
    return {...g, partes: [G(n + "_borde", [0, -2.6], g.partes.map((p) => recolorN(p, K.borde || "#ffd6a8")), {mezcla: "suma", desenfoque: 1.4, opacidad: 0.85}), ...g.partes]};
}
function frenteBase(n, K, {x, y, e = 1, aspasI, aspasD, humo = []}) {
    const aspas = (k, f) => G(`${n}_asp${k}`, [0, 0], Array.from({length: 10}, (_, i) => G(`${n}_asp${k}${i}`, [0, 0], [P(`${n}_asp${k}${i}p`, [[-3, -3], [3, -3], [6, -27], [-2, -27]], K.aspa)], {rotacion: i * 36})),
        {claves: {rotacion: f}});
    const motor = (k, mx, f) => G(`${n}_m${k}`, [mx, 48], [C(`${n}_m${k}a`, 0, 0, 40, K.motor, 28, {degradado: rad2(40, [[0, K.fusLuz], [1, K.alaSombra]])}),
        C(`${n}_m${k}b`, 0, 0, 31, K.ventana, 24), aspas(k, f), C(`${n}_m${k}c`, 0, 0, 8, K.fusLuz, 14)]);
    const ala = (s) => P(`${n}_ala${s}`, [[s * 50, 14], [s * 460, -12], [s * 462, -2], [s * 50, 34]], K.ala);
    return G(n, [x, y], [
        P(n + "_est", [[-150, -44], [150, -44], [150, -36], [-150, -36]], K.alaSombra),
        P(n + "_deriva", [[-5, -60], [5, -60], [3, -188], [-3, -188]], K.rojo),
        ala(-1), ala(1),
        R(n + "_pilI", -158, 20, -142, 36, K.alaSombra), R(n + "_pilD", 142, 20, 158, 36, K.alaSombra),
        C(n + "_fus", 0, 0, 62, K.fuselaje, 32, {degradado: rad2(64, [[0, K.fusLuz], [0.7, K.fuselaje], [1, K.panza]])}),
        ...[[-38, -14, -22, -24], [-20, -25, -2, -28], [2, -28, 20, -25], [22, -24, 38, -14]].map(([a, b, c, d], i) => P(`${n}_pb${i}`, [[a, b], [c, d], [c, d + 9], [a, b + 9]], K.ventana)),
        ...humo, motor("D", -150, aspasD), motor("I", 150, aspasI)], {escala: e});
}
// bocanadas de humo de papel: aparecen en (x0, y0) desde t0 y se van hacia (dx, dy), creciendo y apagandose
export const bocanadas = (n, t0, x0, y0, dx, dy, dur, k = 7, color = "#5a5a5e") => Array.from({length: k}, (_, i) => {
    const a = t0 + i * 120, u = (t) => sv((t - a) / 1300);
    return C(`${n}${i}`, x0, y0, 12 + (i % 3) * 3, color, 16, {claves: {x: pista(dur, (t) => x0 + dx * u(t) + (i % 2 ? 6 : -6)), y: pista(dur, (t) => y0 + dy * u(t) - (i % 3) * 5),
        escala_x: pista(dur, (t) => 0.6 + 2.2 * u(t)), escala_y: pista(dur, (t) => 0.6 + 2.2 * u(t)), opacidad: pista(dur, (t) => (t < a ? 0 : 0.85 * (1 - u(t))))}});
});

// ================================================================ cielo y nubes de papel (capas que corren hacia la derecha)
export const cielo = (K) => R("cielo", -400, -400, 1120, 1700, K.cielo, {degradado: lin([0, -200], [0, 1300], K.cieloMedio && LUZ
    ? [[0, K.cieloAlto], [0.4, K.cieloMedio], [0.72, K.cielo], [1, K.horizonte]] : [[0, K.cieloAlto], [0.55, K.cielo], [1, K.horizonte]])});
// una capa de nubes: bolas en fila sobre una banda; corre `v` px/s a la derecha
// antes: bolas de mas a la izquierda (planos largos, para que la capa no se acabe); 0 deja el dibujo de siempre
export function capa(n, K, y, alto, r, color, v, dur, sem, antes = 0) {
    const bolas = [];
    const luz = LUZ ? (K.luzNube || "#fff6ee") : null, prof = {nub1: 4, nub2: 2, nub3: 0}[n] ?? 1;
    for (let i = -antes; i < 26; i++) { const rr = r * (0.7 + 0.6 * ((Math.sin(i * 12.9 + sem) + 1) / 2));
        bolas.push(C(`${n}_b${i}`, -900 + i * r * 1.25, -rr * 0.35, rr, color, 24, luz ? {degradado: rad2(rr, [[0, mezclaC(color, luz, 0.45)], [0.7, color], [1, color]])} : {})); }
    // con `antes` la capa mide miles de px hacia la izquierda y se metia en el lugar del plano anterior (regla 23):
    // queda invisible hasta que empieza su plano (montar corre la clave al inicio del plano)
    return G(n, [0, y], [...bolas, R(n + "_f", -1000 - antes * r * 1.25, 0, 2600, alto, color)], {claves: {x: pista(dur, (t) => v * t / 1000),
        ...(antes ? {opacidad: [[0, 0, "mantener"], [1, 1, "mantener"]]} : {})}, ...(LUZ && prof ? {desenfoque: prof} : {})});
}
export const nubes = (K, dur, y0 = 880, f = 1, antes = 0) => [
    capa("nub1", K, y0 - 60, 600, 70 * f, K.nube3, 50 * f, dur, 1, antes), capa("nub2", K, y0 + 60, 600, 90 * f, K.nube2, 110 * f, dur, 2, antes), capa("nub3", K, y0 + 190, 600, 120 * f, K.nube1, 220 * f, dur, 3, antes)];
export const nubesSueltas = (K, dur) => [[120, 300, 0.9, 30], [540, 520, 0.7, 50], [-60, 640, 0.6, 70]].map(([x, y, e, v], i) =>
    G(`suelta${i}`, [x, y], [C(`suelta${i}a`, -50, 0, 38, K.nube1, 20), C(`suelta${i}b`, 0, -18, 48, K.nube1, 20), C(`suelta${i}c`, 52, 0, 34, K.nube1, 20), R(`suelta${i}d`, -82, 0, 82, 26, K.nube1)],
        {escala: e, claves: {x: pista(dur, (t) => x + v * t / 1000)}, ...(LUZ ? {desenfoque: 4, opacidad: 0.55, escala: e * 1.6} : {})}));
const mezclaC = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// velo bajo los subtitulos (en luz, morado calido: el gris enturbiaba las nubes rosadas)
export const franja = (x0 = -200, x1 = 920) => R("velo_sub", x0, 960, x1, 1500, "rgba(0,0,0,0)", {degradado: lin([0, 960], [0, 1180], LUZ ? [[0, "rgba(40,16,48,0)"], [1, "rgba(40,16,48,0.5)"]] : [[0, "rgba(10,16,28,0)"], [1, "rgba(10,16,28,0.55)"]])});
// ================================================================ paletas
export const BASE = {fuselaje: "#c9ced4", fusLuz: "#eef0f2", panza: "#9ea4ac", ventana: "#232a33", rojo: "#c8282a", ala: "#a9afb7", alaSombra: "#7e848c", motor: "#bcc2c8", aspa: "#6a7078"};
export const VARIANTES = {
    P1: {nombre: "Vuelo 143 · P1. Papel recortado de día", K: {...BASE, cieloAlto: "#3a72b8", cielo: "#7eb0de", horizonte: "#d8e8f2", nube1: "#fbfcfd", nube2: "#e6edf4", nube3: "#cfdbe8"}},
    P2: {nombre: "Vuelo 143 · P2. Papel recortado al atardecer", K: {...BASE, fuselaje: "#d6d0cc", fusLuz: "#fff4e8", panza: "#a8989a", ala: "#b8aeac", alaSombra: "#8a7c80", motor: "#cac0bc",
        cieloAlto: "#4a5290", cielo: "#e89a7a", horizonte: "#ffd8a0", nube1: "#fff0e0", nube2: "#f4c8b0", nube3: "#d8a0a0"}}};

// L: "vector con luz" (2026-12-24): colores limpios de atardecer, como la prueba ejemplos/estilos (escena 1)
VARIANTES.L = {nombre: "Vuelo 143 · Vector con luz", K: {...BASE, fuselaje: "#dcd4d2", fusLuz: "#fff4e6", panza: "#8a7484", ventana: "#2a2836", rojo: "#d23a34", ala: "#c4b6b8", alaSombra: "#7e6a7c", motor: "#d0c4c2", aspa: "#6a6070",
    cieloAlto: "#26306e", cieloMedio: "#8a5a9a", cielo: "#f08a6a", horizonte: "#ffd9a0", nube1: "#fff1e4", nube2: "#f6c6b2", nube3: "#d99aa6", luzNube: "#fff8f0", borde: "#ffcf9a"}};
export const K = LUZ ? VARIANTES.L.K : VARIANTES.P2.K;
// subtitulos sin encimar: los de abajo (vertical abajo, y 0.87; no los letreros) terminan 100 ms antes de que empiece el siguiente
export const sinEncimar = (textos) => { const abajo = textos.filter((d) => d.vertical === "abajo" && d.en && d.en.cuadro && d.en.cuadro[1] === 0.87).sort((a, b) => a.desde - b.desde);
    abajo.forEach((d, i) => { const sig = abajo[i + 1]; if (sig && sig.desde < d.hasta) d.hasta = Math.max(d.desde + 300, sig.desde - 100); });
    return textos; };
