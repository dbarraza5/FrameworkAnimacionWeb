// "Sin una gota" (Vuelo 143): lugares, cosas y personas en PAPEL RECORTADO 2D (colores P2). Coordenadas del cuadro 720 x 1280.
//   montreal(plano)   Montreal de dia: "lejos" (el 767 entero en tierra, camion, terminal) o "cerca" (bajo el ala, el tecnico lee la varilla)
//   cabina(estado)    la cabina vista desde atras de los pilotos (sin caras): "encendida" | "apagada" (solo quedan 3 relojes)
//   mapa()            mapa de papel de Manitoba: el lago Winnipeg, Gimli, Winnipeg, el circulo de planeo
//   gimliCostado()    la pista de Gimli de costado (1 m = 40 px): la valla, autos de carrera, carpas, casas rodantes, familias, chicos en bici
//   gimliLlegada()    la pista vista desde el avion que llega (perspectiva), con la valla al medio
//   finalNariz()      el 767 apoyado sobre la nariz, los toboganes traseros empinados y la gente en el pasto
// Personas: perfil() de rey/personajes.mjs (mira a la derecha; ~260 px de alto a escala 1) puesto con pon() de tornillo/personajes.mjs.
import {perfil} from "../rey/personajes.mjs";
import {pon} from "../tornillo/personajes.mjs";
import {tinta, cinta} from "../anime/dibujo.mjs";
import {ik2} from "../comollegue/mundo.mjs";
import {R, C, E, P, G, lin, rad2, curva, r1, T0, muestras, oscura, perfil as avionPerfil, sombras, K, LUZ} from "./mundo.mjs";
import {sol, rayos, resplandor, nube, vineta, bordeLuz, sombraPiso} from "../comun/luz.mjs";
import {personaLuz} from "../comun/persona_luz.mjs";

const mezcla = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
// una persona de perfil en el piso (x, y) con altura en px; espejo = mira a la izquierda
const persona = (n, o, x, y, altoPx, extra = {}) => pon(perfil(n, o), x, y, {e: r1(altoPx / (260 * (o.alto || 1.7) / 1.7) * 100) / 100, ...extra});

// sombra de papel para todo menos los fondos grandes y lo que va pegado al piso
const FONDO = /^(cielo|campo|pista|lago|papel|cuad|techo|tablero|visera|linea|valla|borde|marca|surco|capa_nubes|marco|perilla|terminal|planeo|ruta|limite|rio|vp|velo|.*_som$)/;
export const sombrasLugar = (objs, dx = 7, dy = 9) => { if (LUZ) return objs; const tiene = new Set(objs.map((o) => o.nombre)); return objs.flatMap((o) => (FONDO.test(o.nombre) || tiene.has(o.nombre + "_som") ? [o] : [{...oscura(o, 0.28), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}, o])); };

// ================================================================ paleta de la tarde (Montreal: dia claro, calido) y del atardecer (P2)
export const TARDE = {...K, cieloAlto: "#5a7ab8", cielo: "#a8c4e0", horizonte: "#f4e4c8"};
const cieloDe = (Q, y0 = -200, y1 = 1000) => R("cielo", -400, -400, 1120, 1700, Q.cielo, {degradado: lin([0, y0], [0, y1], [[0, Q.cieloAlto], [0.55, Q.cielo], [1, Q.horizonte]])});

// ================================================================ PERSONAS
export const ROPA = {
    tecnico: {alto: 1.76, piel: "#e2a882", pelo: "#4a3424", saco: "#d8742a", pantalon: "#2e3a52", sombrero: "gorra", falda: 0.15, sonrisa: false},
    cargador: {alto: 1.7, piel: "#c88a62", pelo: "#1e1a18", saco: "#3a5a8a", pantalon: "#2e3a52", sombrero: "gorra", falda: 0.15, sonrisa: false},
    familia: [
        {alto: 1.78, piel: "#e8b48e", pelo: "#6a4a2a", saco: "#c8a050", pantalon: "#4a5a7a", falda: 0.1},
        {alto: 1.64, piel: "#f0c4a0", pelo: "#8a5a2a", pelo_f: "largo", saco: "#c84a5a", pantalon: "#e8dcc0", falda: 0.1},
        {alto: 1.3, piel: "#e8b48e", pelo: "#c8a050", saco: "#4a8a5a", pantalon: "#3a4a6a", falda: 0.05},
        {alto: 1.72, piel: "#c88a62", pelo: "#1e1a18", saco: "#e8e4dc", pantalon: "#5a4a3a", falda: 0.1, sombrero: "gorra"},
        {alto: 1.6, piel: "#d49a6c", pelo: "#2a1e1a", pelo_f: "rodete", saco: "#6a8ac8", pantalon: "#3a3440", falda: 0.1},
        {alto: 1.15, piel: "#f0c4a0", pelo: "#4a3424", saco: "#e8c040", pantalon: "#c84a3a", falda: 0.05}]};
export const tecnico = (n, x, y, altoPx = 140) => persona(n, {...ROPA.tecnico, brazo_d: -160, brazo_i: -140}, x, y, altoPx);
// PERSONAS EN LUZ (comun/persona_luz.mjs; mide 372 px a escala 1). El tecnico con mameluco naranja y gorra; el cargador de azul.
export const ROPA_LUZ = {
    tecnico: {piel: "#e2a882", pielSombra: "#a8706a", labios: "#a85a50", iris: "#3a2a1e", pelo: "#4a3424", peloLuz: "#8a6a4a", peloTipo: "corto",
        ropa: "#ec7a2a", ropaSombra: "#9a4a3a", pantalon: "#d8682a", pantalonSombra: "#8a3e34", zapatos: "#2a2226", gorra: "#2e3a52", gorraSombra: "#1e2438"},
    cargador: {piel: "#c88a62", pielSombra: "#8a5658", labios: "#8a4a44", iris: "#2a1a14", pelo: "#1e1a18", peloLuz: "#4a3a34", peloTipo: "corto",
        ropa: "#3a6a9a", ropaSombra: "#24385a", pantalon: "#2e3a52", pantalonSombra: "#1e2438", zapatos: "#2a2226", gorra: "#e8a030", gorraSombra: "#9a5a2a"}};
// donde queda la mano (puno) del brazo de adelante con el giro `rot` sumado al reposo (-3): hombro (-3,-266), mano (1,-141)
export const manoLuz = (x, y, e, rot) => { const a = (rot - 3) * Math.PI / 180, dx = 4, dy = 125;
    return [r1(x + e * (-3 + dx * Math.cos(a) - dy * Math.sin(a))), r1(y + e * (-266 + dx * Math.sin(a) + dy * Math.cos(a)))]; };
// el tecnico levanta la varilla a la altura de los ojos y la lee; devuelve [sombra, figura] y la mano
const LEE = -104;
export const tecnicoLuz = (n, x, y, alto, d) => { const e = r1(alto / 372 * 1000) / 1000;
    return {mano: manoLuz(x, y, e, LEE), objs: personaLuz(n, ROPA_LUZ.tecnico, {d, x, y, e, brazos: {del: {rot: LEE, puno: true}}, parpadeos: [900, 3100], borde: "#fff0d8"})}; };
const familia0 = (n, k, x, y, altoPx, extra = {}) => persona(n, {...ROPA.familia[k % ROPA.familia.length], ...(extra.o || {})}, x, y, altoPx * (ROPA.familia[k % 6].alto / 1.7), extra.pon || {});
// la misma familia en luz: los colores de ROPA.familia con su sombra (mezclada con morado oscuro, la luz del atardecer)
const SOMBRA_LUZ = "#2a1a3a";
const ropaLuzDe = (o) => ({piel: o.piel, pielSombra: mezcla(o.piel, SOMBRA_LUZ, 0.35), labios: mezcla(o.piel, "#8a2a3a", 0.4), iris: "#2a1a14",
    pelo: o.pelo, peloLuz: mezcla(o.pelo, "#ffd0a0", 0.35), peloTipo: o.pelo_f ? "largo" : "corto",
    ropa: o.saco, ropaSombra: mezcla(o.saco, SOMBRA_LUZ, 0.45), pantalon: o.pantalon, pantalonSombra: mezcla(o.pantalon, SOMBRA_LUZ, 0.45), zapatos: "#2a2226",
    ...(o.sombrero === "gorra" ? {gorra: "#c83a2a", gorraSombra: "#7a2a2a"} : {})});
// extra.d: duracion del plano (respiran y parpadean); extra.pon.espejo: mira a la izquierda
export const familia = (n, k, x, y, altoPx, extra = {}) => { if (!LUZ) return familia0(n, k, x, y, altoPx, extra);
    const o = {...ROPA.familia[k % ROPA.familia.length], ...(extra.o || {})}, alto = altoPx * (o.alto / 1.7);
    return personaLuz(n, ropaLuzDe(o), {d: extra.d || 6000, x, y, e: r1(alto / 372 * 1000) / 1000, espejo: !!(extra.pon || {}).espejo, fase: k * 530 + x, parpadeos: [700 + (x % 9) * 300, 3900 + (x % 7) * 200]}); };

// el chico en bicicleta (mira a la derecha; piso en y = 0; ~70 px de alto a escala 1). fase(t) en grados del pedal; claves si anim.
export function chicoBici(n, {x, y, e = 1, ropa = "#3a7ac8", pelo = "#6a4a2a", bici = "#c83a2a", fase = null, dur = 3000, avanza = 0, espejo = false}) {
    const ruedas = [[-30, -20], [32, -20]], PED = [0, -18], cuadro = [[-30, -20], [-4, -20], [0, -18], [-8, -44], [26, -44], [32, -20]];
    const L1 = 24, L2 = 24, CAD = [-8, -48], RP = 9;
    const ang = (t) => (fase ? fase(t) : 30) * Math.PI / 180;
    const pedal = (t, s) => [PED[0] + RP * Math.cos(ang(t) + (s ? Math.PI : 0)), PED[1] + RP * Math.sin(ang(t) + (s ? Math.PI : 0))];
    // pierna: muslo desde la cadera y canilla anidada (ik2 da los angulos para que el pie llegue al pedal)
    const pierna = (s, color) => {
        const k = (t) => ik2(CAD, pedal(t, s), L1, L2, -1);
        const rot = (f) => (fase ? {claves: {rotacion: muestras(0, dur, f, 40)}} : {rotacion: f(0)});
        return G(`${n}_pi${s}`, CAD, [P(`${n}_mu${s}`, [[-5, -2], [5, -2], [4, L1], [-4, L1]], color),
            G(`${n}_ca${s}`, [0, L1], [P(`${n}_cn${s}`, [[-4, -2], [4, -2], [3.5, L2], [-3.5, L2]], color), P(`${n}_zp${s}`, [[-4, L2 - 3], [8, L2 - 3], [8, L2 + 2], [-4, L2 + 2]], "#2a2228")],
                {pivote: [0, 0], ...rot((t) => k(t).a2)})], {pivote: [0, 0], ...rot((t) => k(t).a1)});
    };
    const rueda = ([cx, cy], i) => G(`${n}_ru${i}`, [cx, cy], [C(`${n}_ru${i}a`, 0, 0, 20, "#1e1e22", 20), C(`${n}_ru${i}b`, 0, 0, 16, "rgba(0,0,0,0)", 20, {borde: "#9aa0a8"}),
        R(`${n}_ru${i}r`, -16, -0.8, 16, 0.8, "#9aa0a8", fase ? {claves: {rotacion: muestras(0, dur, (t) => (fase(t) * 1.6) % 360, 40)}} : {}), C(`${n}_ru${i}c`, 0, 0, 3, "#9aa0a8", 8)]);
    const partes = [
        pierna(1, mezcla("#3a4a6a", "#000000", 0.25)),
        ...ruedas.map(rueda),
        tinta(`${n}_cu`, cuadro, 3.2, bici), tinta(`${n}_ma`, [[26, -44], [24, -54], [30, -56]], 2.6, "#4a4a50"), R(`${n}_as`, -14, -50, -2, -47, "#2a2228"),
        C(`${n}_pd`, PED[0], PED[1], 4, "#4a4a50", 8),
        // torso inclinado, cabeza, brazo a la manija
        P(`${n}_to`, curva([[-12, -46], [-2, -48], [12, -84], [2, -88], [-6, -78]], 3), ropa),
        P(`${n}_br`, [[6, -82], [10, -84], [30, -58], [26, -56]], ropa), C(`${n}_mn`, 29, -56, 3.5, "#e8b48e", 8),
        C(`${n}_cb`, 10, -96, 10, "#e8b48e", 14), P(`${n}_pe`, curva([[0, -100], [2, -108], [12, -110], [20, -104], [12, -102], [4, -96]], 3), pelo), C(`${n}_oj`, 15, -97, 1.4, "#1c1a1e", 6),
        pierna(0, "#3a4a6a")];
    return G(n, [x, y], partes, {escala: e, ...(espejo ? {espejo: true} : {}), ...(avanza ? {claves: {x: muestras(0, dur, (t) => x + avanza * t / dur, 50)}} : {})});
}

// ================================================================ COSAS
// auto de carrera de los 80, de costado (mira a la derecha; largo ~176 px a escala 1; piso en y = 0)
export function autoCarrera(n, x, y, {e = 1, color = "#c83a2a", franja = "#f4f0e4", num = 7, espejo = false} = {}) {
    return G(n, [x, y], [
        P(n + "_c", curva([[-88, -12], [-84, -26], [-34, -30], [-12, -46], [28, -48], [52, -32], [86, -28], [90, -12], [80, -6], [-80, -6]], 3), color, {degradado: lin([0, -48], [0, -6], [[0, mezcla(color, "#ffffff", 0.25)], [1, mezcla(color, "#000000", 0.25)]])}),
        P(n + "_v", curva([[-6, -42], [26, -44], [44, -32], [-14, -32]], 2), "#2a3038"),
        R(n + "_fr", -84, -24, 88, -18, franja),
        C(n + "_nb", -48, -18, 11, "#f4f0e4", 16), ...String(num).split("").map((d, i) => R(`${n}_n${i}`, -51 + i * 6 - (String(num).length - 1) * 3, -24, -47 + i * 6 - (String(num).length - 1) * 3, -12, "#1a1a1a")),
        P(n + "_al", [[-92, -30], [-74, -30], [-72, -26], [-90, -26]], "#2a2a2e"),
        ...[-56, 56].map((wx, i) => G(`${n}_r${i}`, [wx, -13], [C(`${n}_r${i}a`, 0, 0, 14, "#18181c", 18), C(`${n}_r${i}b`, 0, 0, 7, "#a8acb2", 12)]))],
        {escala: e, ...(espejo ? {espejo: true} : {})});
}
// carpa de feria: techo a rayas con borde festoneado y cuatro palos (ancho ~170 px a escala 1)
export function carpa(n, x, y, {e = 1, c1 = "#c83a2a", c2 = "#f4ece0"} = {}) {
    const rayas = Array.from({length: 8}, (_, i) => P(`${n}_t${i}`, [[-90 + i * 22.5, -120], [-90 + (i + 1) * 22.5, -120], [-80 + (i + 1) * 20, -150], [-80 + i * 20, -150]], i % 2 ? c2 : c1));
    const fest = Array.from({length: 8}, (_, i) => P(`${n}_f${i}`, curva([[-90 + i * 22.5, -120], [-90 + (i + 1) * 22.5, -120], [-90 + (i + 0.5) * 22.5, -106]], 2), i % 2 ? c2 : c1));
    return G(n, [x, y], [R(n + "_p1", -86, -120, -82, 0, "#8a8e94"), R(n + "_p2", 82, -120, 86, 0, "#8a8e94"), P(n + "_sombra", [[-84, -110], [84, -110], [84, -96], [-84, -102]], "rgba(40,20,20,0.10)"), R(n + "_mesa", -50, -36, 50, -30, "#8a6a4a"), R(n + "_mp1", -44, -30, -40, 0, "#6a4a30"), R(n + "_mp2", 40, -30, 44, 0, "#6a4a30"), ...rayas, ...fest], {escala: e});
}
// casa rodante de los 70-80 (mira a la derecha; ~250 px de largo)
export function casaRodante(n, x, y, {e = 1, color = "#f0e8d8", franja = "#8a5a3a", espejo = false} = {}) {
    return G(n, [x, y], [
        P(n + "_c", curva([[-124, -12], [-124, -104], [-110, -112], [96, -112], [120, -96], [126, -40], [126, -12]], 3), color),
        R(n + "_f1", -124, -70, 126, -62, franja), R(n + "_f2", -124, -58, 126, -54, mezcla(franja, "#e0a040", 0.5)),
        ...[[-104, -60], [-40, 4], [60, 100]].map(([a, b], i) => R(`${n}_v${i}`, a, -100, b, -76, "#3a4a5a")),
        R(n + "_pu", 10, -100, 40, -14, mezcla(color, "#000000", 0.15)),
        ...[-70, 80].map((wx, i) => G(`${n}_r${i}`, [wx, -14], [C(`${n}_r${i}a`, 0, 0, 16, "#18181c", 18), C(`${n}_r${i}b`, 0, 0, 7, "#a8acb2", 12)]))],
        {escala: e, ...(espejo ? {espejo: true} : {})});
}
// camion cisterna de combustible (mira a la izquierda; ~620 px de largo a escala 1)
function cisterna(n, x, y, e = 1) {
    return G(n, [x, y], [
        P(n + "_cab", curva([[-310, -20], [-310, -130], [-290, -170], [-210, -172], [-200, -20]], 2), "#e8e0d0"),
        P(n + "_vid", [[-300, -128], [-284, -162], [-232, -162], [-232, -128]], "#3a4a5a"),
        R(n + "_chasis", -312, -40, 300, -20, "#3a3a40"),
        P(n + "_tan", curva([[-196, -40], [-196, -170], [-170, -190], [280, -190], [304, -170], [304, -40]], 3), "#f2f0ea", {degradado: lin([0, -190], [0, -40], [[0, "#ffffff"], [1, "#c8c4bc"]])}),
        R(n + "_fr", -196, -120, 304, -104, "#c8282a"),
        ...[-250, 120, 200].map((wx, i) => G(`${n}_r${i}`, [wx, -22], [C(`${n}_r${i}a`, 0, 0, 24, "#18181c", 18), C(`${n}_r${i}b`, 0, 0, 10, "#a8acb2", 12)])),
        R(n + "_car", -20, -60, 60, -40, "#5a5a60"), C(n + "_car2", 20, -50, 14, "#2a2a30", 16)], {escala: e});
}

// ================================================================ UTILERIA DE AMBIENTE (fase 6). Las de piso llevan nombre de FONDO (sin sombra) o su "_som".
// cono de plataforma (base en (x, y), h de alto en px): naranja con banda blanca y base cuadrada
const cono = (n, x, y, h) => G(n, [r1(x), r1(y)], [P(n + "_c", [[-0.26 * h, -0.08 * h], [0.26 * h, -0.08 * h], [0.06 * h, -h], [-0.06 * h, -h]].map(([a, b]) => [r1(a), r1(b)]), "#e0662a"),
    P(n + "_b", [[-0.18 * h, -0.45 * h], [0.18 * h, -0.45 * h], [0.14 * h, -0.62 * h], [-0.14 * h, -0.62 * h]].map(([a, b]) => [r1(a), r1(b)]), "#f4f0e4"),
    R(n + "_p", r1(-0.36 * h), r1(-0.08 * h), r1(0.36 * h), 0, "#b8541e")]);
// calzo de rueda (cuna de goma, de costado), apoyado en el piso; h de alto; mira = 1 si la cara inclinada va hacia +x
const calzo = (n, x, y, h, mira = 1) => P(n, [[-0.8 * h, 0], [0.8 * h, 0], [0.8 * h * (mira > 0 ? 0.1 : 1), -h], [-0.8 * h * (mira > 0 ? 1 : 0.1), -h]].map(([a, b]) => [r1(x + a), r1(y + b)]), "#2a2a2e", {borde: "#d8a020"});
// juntas de las losas de hormigon: rayas que se abren hacia la camara desde y0 hasta y1
const juntas = (n, y0, y1, {k = 7, abre = 1.5, horiz = []} = {}) => [
    ...Array.from({length: k}, (_, i) => { const x0 = -60 + i * 840 / (k - 1), x1 = 360 + (x0 - 360) * abre;
        return P(`${n}${i}`, [[r1(x0 - 0.6), y0], [r1(x0 + 0.6), y0], [r1(x1 + 1.2), y1], [r1(x1 - 1.2), y1]], "rgba(60,54,48,0.16)"); }),
    ...horiz.map((y, i) => R(`${n}h${i}`, -400, y, 1120, y + 1.5, "rgba(60,54,48,0.14)"))];
// tren de carritos de equipaje: el tractor y dos carros con valijas (mira a la derecha; m = px por metro; piso en y)
function carritos(n, x, y, m) {
    const s = (v) => r1(v * m), rueda = (k, cx) => C(`${n}_r${k}`, s(cx), -s(0.2), s(0.2), "#1a1a1e", 12);
    const carro = (k, x0) => [R(`${n}_cb${k}`, s(x0), -s(0.55), s(x0 + 2.8), -s(0.4), "#5a6068"), R(`${n}_cp${k}a`, s(x0), -s(1.5), s(x0 + 0.08), -s(0.55), "#5a6068"), R(`${n}_cp${k}b`, s(x0 + 2.72), -s(1.5), s(x0 + 2.8), -s(0.55), "#5a6068"),
        R(`${n}_ct${k}`, s(x0 - 0.05), -s(1.58), s(x0 + 2.85), -s(1.5), "#4a5058"),
        ...[[0.15, 0.85, 0.55, "#6a4a3a"], [0.9, 1.6, 0.42, "#3a4a6a"], [1.7, 2.6, 0.6, "#7a6a4a"], [0.3, 1.1, 0.35, "#4a5a4a"], [1.3, 2.2, 0.32, "#8a3a3a"]].map(([a, b, h], j) =>
            R(`${n}_v${k}${j}`, s(x0 + a), -s(0.55 + (j > 2 ? 0.6 : 0) + h), s(x0 + b), -s(0.55 + (j > 2 ? 0.6 : 0)), mezcla(["#6a4a3a", "#3a4a6a", "#7a6a4a", "#4a5a4a", "#8a3a3a"][j], "#a8a098", 0.2))),
        R(`${n}_ba${k}`, s(x0 - 0.5), -s(0.45), s(x0), -s(0.4), "#3a3a40"), rueda(`${k}a`, x0 + 0.4), rueda(`${k}b`, x0 + 2.4)];
    return [E(n + "_som", r1(x + s(3.6)), r1(y), s(4.6), s(0.18), "rgba(30,24,20,0.2)"),
        G(n, [r1(x), r1(y)], [...carro(0, 0), ...carro(1, 3.3),
            // el tractor adelante (a la derecha): chasis bajo, capot y cabina abierta con techo
            P(`${n}_tr`, [[s(6.6), -s(0.3)], [s(9.2), -s(0.3)], [s(9.2), -s(0.95)], [s(8.2), -s(1.05)], [s(6.6), -s(1.05)]], "#d8a030"),
            R(`${n}_tt`, s(6.6), -s(2.0), s(7.8), -s(1.92), "#3a3a40"), R(`${n}_tc`, s(6.66), -s(1.95), s(6.74), -s(1.05), "#3a3a40"), R(`${n}_tc2`, s(7.68), -s(1.95), s(7.76), -s(1.05), "#3a3a40"),
            R(`${n}_ts`, s(6.85), -s(1.35), s(7.45), -s(1.05), "#2a2a2e"), R(`${n}_tg`, s(6.2), -s(0.5), s(6.6), -s(0.42), "#3a3a40"),
            C(`${n}_ra`, s(7.1), -s(0.3), s(0.3), "#1a1a1e", 12), C(`${n}_rb`, s(8.7), -s(0.3), s(0.3), "#1a1a1e", 12)])];
}
// silla plegable de playa (aluminio y cinta), de costado, mira a la derecha; m = px por metro
const sillaPlegable = (n, x, y, m, cinta = "#3a7a5a") => { const s = (v) => r1(v * m);
    return G(n, [r1(x), r1(y)], [P(n + "_re", [[-s(0.22), -s(0.42)], [-s(0.16), -s(0.44)], [-s(0.3), -s(0.9)], [-s(0.36), -s(0.88)]], cinta), P(n + "_as", [[-s(0.22), -s(0.44)], [s(0.22), -s(0.44)], [s(0.22), -s(0.38)], [-s(0.22), -s(0.38)]], cinta),
        tinta(n + "_p1", [[-s(0.24), 0], [s(0.2), -s(0.42)]], 1.4, "#9aa0a8"), tinta(n + "_p2", [[s(0.24), 0], [-s(0.2), -s(0.42)]], 1.4, "#9aa0a8"), tinta(n + "_br", [[-s(0.24), -s(0.62)], [s(0.22), -s(0.58)]], 1.3, "#9aa0a8")]); };
// hielera de picnic (roja con tapa blanca)
const hielera = (n, x, y, m) => { const s = (v) => r1(v * m);
    return G(n, [r1(x), r1(y)], [R(n + "_c", -s(0.3), -s(0.36), s(0.3), 0, "#b83a32"), R(n + "_t", -s(0.32), -s(0.44), s(0.32), -s(0.36), "#f0ece2"), R(n + "_a", -s(0.08), -s(0.5), s(0.08), -s(0.44), "#d8d4cc")]); };
// matafuego portatil (rojo, con manija y manguera negras), de pie en el piso
const matafuego = (n, x, y, m) => { const s = (v) => r1(v * m);
    return G(n, [r1(x), r1(y)], [P(n + "_c", curva([[-s(0.09), 0], [-s(0.09), -s(0.42)], [-s(0.06), -s(0.5)], [s(0.06), -s(0.5)], [s(0.09), -s(0.42)], [s(0.09), 0]], 2), "#c8282a"),
        R(n + "_v", -s(0.03), -s(0.6), s(0.03), -s(0.5), "#2a2a2e"), R(n + "_m", -s(0.02), -s(0.62), s(0.12), -s(0.58), "#2a2a2e"),
        tinta(n + "_h", [[s(0.03), -s(0.56)], [s(0.13), -s(0.4)], [s(0.12), -s(0.2)]], 1.6, "#1a1a1e"), R(n + "_e", -s(0.09), -s(0.32), s(0.09), -s(0.2), "#f0ece2")]); };
// hangar de la antigua base (lejano): nave baja con techo a dos aguas apenas inclinado y portones
const hangar = (n, x, y, w, h, c = "#8e928a") => G(n, [r1(x), r1(y)], [P(n + "_t", [[-w / 2 - 2, -h], [0, -h - h * 0.28], [w / 2 + 2, -h]], mezcla(c, "#000000", 0.22)),
    R(n + "_c", -w / 2, -h, w / 2, 0, c), R(n + "_pu", -w * 0.36, -h * 0.82, w * 0.36, 0, mezcla(c, "#000000", 0.12)),
    ...[-0.12, 0.12].map((u, i) => R(`${n}_pj${i}`, r1(w * u - 0.6), r1(-h * 0.82), r1(w * u + 0.6), 0, mezcla(c, "#000000", 0.25)))]);
// la vieja torre de control de la base (lejana): fuste y cabina vidriada
const torreBase = (n, x, y, h, c = "#8e928a") => G(n, [r1(x), r1(y)], [R(n + "_f", -h * 0.09, -h * 0.8, h * 0.09, 0, c), R(n + "_c", -h * 0.16, -h, h * 0.16, -h * 0.8, "#4a5a6a"), R(n + "_t", -h * 0.19, -h * 1.05, h * 0.19, -h, mezcla(c, "#000000", 0.25))]);

// ================================================================ LUGARES
// EL 767 EN TIERRA: el perfil de mundo.mjs (mira a la izquierda) con el tren de nariz y el principal; el piso queda en y_local = 94.
// Devuelve las piezas y S(lx, ly), que pasa un punto del avion al cuadro.
export function avionTierra(n, Q, {x, y, e}) {
    const S = ([lx, ly]) => [r1(x + e * lx), r1(y + e * ly)];
    const rueda = (k, cx, cy, r) => G(`${n}_ru${k}`, [cx, cy], [C(`${n}_ru${k}a`, 0, 0, r, "#1a1a1e", 18), C(`${n}_ru${k}b`, 0, 0, r * 0.45, "#9aa0a8", 12)]);
    return {S, objs: [
        E(n + "_som", 0, 0, 300 * e, 7 * e, "rgba(30,24,20,0.22)", {en: S([-20, 94])}),
        avionPerfil(n, Q, {x, y, e}),
        G(n + "_tren", [x, y], [
            R(`${n}_tn`, -252, 24, -247, 88, "#6a7078"), rueda("n", -249.5, 88, 6),
            R(`${n}_tp`, 11, 38, 18, 84, "#6a7078"), R(`${n}_tb`, 2, 82, 28, 86, "#4a4e54"), rueda("p1", 6, 86.5, 7.5), rueda("p2", 23, 86.5, 7.5)], {escala: e})]};
}
// MONTREAL, de dia. "lejos": el 767 entero en la plataforma, el camion cisterna conectado al ala, el tecnico bajo el ala, la terminal y la torre.
// "cerca": el mismo perfil a 1 m = 52 px: arriba el fuselaje con sus ventanas, el ala que baja, el motor y el tren; bajo el ala, el tecnico lee la varilla.
export function montreal(plano = "lejos", d = 5000) {
    const Q = TARDE, lejos = plano === "lejos";
    const e = lejos ? 1.06 : 4.5, PISO = lejos ? 840 : 1060;
    const x = lejos ? 356 : 360 - 55 * e, y = PISO - 94 * e;
    const {S, objs: avion0} = avionTierra("avion", Q, {x, y, e});
    const m = e * 12.9;                                   // px por metro
    // el tecnico parado bajo el ala, cerca de la punta; la varilla baja del borde de abajo del ala hasta sus manos
    const TL = lejos ? 118 : 90, tx = S([TL, 0])[0], bordeAla = S([TL, 30 + (TL + 60) / 220 * 34])[1];
    const alto = 1.76 * m;
    // en luz: el tecnico de persona_luz con la varilla en el puno (la varilla va ANTES que el, regla 46); la sombra del avion, borrosa
    const tl = LUZ ? tecnicoLuz("tecnico", tx, PISO, alto, d) : null;
    const mano = LUZ ? tl.mano : [tx + 0.17 * alto, PISO - 1.06 * alto];
    const tecnicoObjs = () => (LUZ ? tl.objs : tecnico("tecnico", tx, PISO, alto));
    const avion = LUZ ? avion0.map((o) => (o.nombre === "avion_som" ? {...o, desenfoque: lejos ? 4 : 14, color: "rgba(40,24,40,0.3)"} : o)) : avion0;
    // el sol de la manana arriba a la izquierda (de ahi viene el filo de luz del avion)
    const luzDia = LUZ ? [...sol("sol", 120, lejos ? 150 : 110, 40, {luz: "255,236,200", color: "#fff6dc", borde: "#ffe0a0", halo: 7, a: 0.55}),
        G("rayos_dia", [0, 0], rayos("rayo", 120, lejos ? 150 : 110, d, "255,236,200", {k: 3, desde: 25, paso: 24}), {opacidad: 0.35})] : [];
    const fondo = [
        cieloDe(Q, -100, PISO), ...luzDia,
        R("pista", -400, PISO - (lejos ? 90 : 160), 1120, 1700, "#8e8a86", {degradado: lin([0, PISO - 160], [0, 1280], [[0, "#b4aea6"], [1, "#6e6a66"]])}),
        R("linea", -400, PISO + (lejos ? 150 : 120), 1120, PISO + (lejos ? 156 : 130), "#e8c040")];
    if (lejos) {
        const H = PISO - 90;                                // el borde de la plataforma, al fondo
        const [nx] = S([-249.5, 0]), [mx0] = S([6, 0]), [mx1] = S([23, 0]), rp = 7.5 * e;
        return [...fondo,
            // ambiente (fase 6): juntas de las losas de la plataforma
            ...juntas("pista_j", H + 2, 1280, {k: 8, abre: 1.6, horiz: [PISO + 50, PISO + 104]}),
            G("terminal", [0, H], [R("term_c", -80, -50, 760, 0, "#9aa4b4"), R("term_v", -80, -36, 760, -24, "#4a5a70"), R("term_t", -80, -54, 760, -50, "#7a8496")]),
            G("torre", [90, H], [R("torre_p", -10, -170, 10, 0, "#8a94a4"), P("torre_c", [[-26, -206], [26, -206], [18, -170], [-18, -170]], "#4a5a70"), R("torre_t", -28, -214, 28, -206, "#7a8496")]),
            ...avion,
            // calzos en las ruedas y conos junto al motor y la punta del ala (lo de siempre en una plataforma)
            calzo("pista_calzo1", nx - 6 * e - 3, PISO, 4, 1), calzo("pista_calzo2", mx0 - rp - 3, PISO, 5, 1), calzo("pista_calzo3", mx1 + rp + 3, PISO, 5, -1),
            cono("pista_cono1", S([-140, 0])[0], PISO + 6, 11), cono("pista_cono2", S([200, 0])[0], PISO + 4, 11), cono("pista_cono3", 24, PISO + 12, 11),
            ...carritos("carros", 70, PISO + 112, 15),
            ...(LUZ ? [R("varilla", r1(mano[0]) - 1, r1(bordeAla), r1(mano[0]) + 1, r1(mano[1]) + 6, "#c8ccd2"), ...tecnicoObjs()]
                : [...tecnicoObjs(), R("varilla", r1(mano[0]) - 1, r1(bordeAla), r1(mano[0]) + 1, r1(mano[1]) + 6, "#c8ccd2")]),
            tinta("manguera", [S([140, 60]), [S([140, 60])[0] + 20, PISO - 6], [560, PISO + 14]], 2.5, "#1e1e22"),
            ...(LUZ ? [sombraPiso("cisterna_sombra", 620, PISO + 30, 170, {opacidad: 0.4, desenfoque: 4})] : []),
            cisterna("cisterna", 612, PISO + 30, 0.24),
            ...(LUZ ? personaLuz("cargador", ROPA_LUZ.cargador, {d, x: 500, y: PISO + 30, e: r1(1.7 * m / 372 * 1000) / 1000, espejo: true, fase: 700, borde: "#fff0d8", brazos: {del: {rot: -40}}})
                : persona("cargador", {...ROPA.cargador, brazo_d: -60}, 500, PISO + 30, 1.7 * m, {espejo: true})),
            ...(LUZ ? [vineta("vin", 0.3)] : [])];
    }
    const [mx0] = S([6, 0]), [mx1] = S([23, 0]), rp = 7.5 * e;
    return [...fondo, ...juntas("pista_j", PISO - 160, 1280, {k: 5, abre: 1.4, horiz: [PISO + 60]}), ...avion,
        // calzos delante y detras de las ruedas del tren principal, y un cono al fondo
        calzo("pista_calzo1", mx0 - rp - 14, PISO, 20, 1), calzo("pista_calzo2", mx1 + rp + 14, PISO, 20, -1),
        cono("pista_cono1", 668, PISO - 30, 40),
        ...(LUZ ? [] : tecnicoObjs()),
        R("varilla", r1(mano[0]) - 3, r1(bordeAla) - 4, r1(mano[0]) + 3, r1(mano[1]) + 30, "#c8ccd2", LUZ ? {degradado: lin([r1(mano[0]) - 3, 0], [r1(mano[0]) + 3, 0], [[0, "#8a9098"], [0.5, "#f4f6f8"], [1, "#9aa0a8"]])} : {}),
        R("varilla_m", r1(mano[0]) - 4, r1(bordeAla) - 6, r1(mano[0]) + 4, r1(bordeAla) + 2, "#6a7078"),
        // en luz las marcas de la varilla (se lee como regla graduada) y el tecnico DESPUES, asi su puno queda encima
        ...(LUZ ? [...Array.from({length: 7}, (_, i) => R(`varilla_mk${i}`, r1(mano[0]) - 3, r1(mano[1] - 8 - i * 9), r1(mano[0]), r1(mano[1] - 7 - i * 9), "#3a3e44")), ...tecnicoObjs(), vineta("vin", 0.32)] : [])];
}

// CABINA: desde atras de los pilotos. Las pantallas encendidas (cielo y tierra, rumbo, barras de motor) o apagadas; los tres relojes de respaldo siempre.
// gestos (luz): {capitan: claves, copiloto: claves} de la cabeza de cada piloto (pivote en la nuca: rotacion, x)
export function cabina(estado = "encendida", Q = K, {gestos = {}} = {}) {
    const on = estado === "encendida";
    // en luz cada pantalla encendida tira su luz de color sobre el tablero (se apaga con ella: lleva el mismo prefijo)
    const COLOR_P = {pfd: "90,160,255", nd: "80,230,140", eicas: "120,240,150"};
    const brillo = (n, x, y, tipo) => (LUZ ? [resplandor(n + "_luz", x, y, 110, COLOR_P[tipo], 0.32)] : []);
    const pantalla = (n, x, y, tipo) => [...pantalla0(n, x, y, tipo), ...(on ? brillo(n, x, y, tipo) : [])];
    const pantalla0 = (n, x, y, tipo) => {
        const base = [R(n + "_m", x - 52, y - 52, x + 52, y + 52, "#2a2e34"), R(n + "_v", x - 46, y - 46, x + 46, y + 46, "#07090b")];
        if (!on) return [...base, P(n + "_r", [[x - 40, y - 46], [x - 20, y - 46], [x - 44, y + 10], [x - 46, y - 10]], LUZ ? "rgba(255,200,170,0.1)" : "rgba(255,255,255,0.06)")];
        if (tipo === "pfd") return [...base, R(n + "_ci", x - 46, y - 46, x + 46, y, "#2a72c8"), R(n + "_ti", x - 46, y, x + 46, y + 46, "#8a5a2a"), R(n + "_ho", x - 46, y - 1, x + 46, y + 1, "#ffffff"),
            P(n + "_av", [[x - 22, y + 2], [x - 6, y + 2], [x, y + 8], [x + 6, y + 2], [x + 22, y + 2], [x + 22, y + 5], [x - 22, y + 5]], "#f4d03f")];
        if (tipo === "nd") return [...base, ...[18, 32].map((r, i) => P(`${n}_arc${i}`, cinta(Array.from({length: 13}, (_, k) => { const a = Math.PI * (1.15 + 0.7 * k / 12); return [x + r * 1.2 * Math.cos(a), y + 30 + r * 1.2 * Math.sin(a)]; }), () => 1), "#3ad06a")),
            P(n + "_ap", [[x - 4, y + 34], [x + 4, y + 34], [x, y + 22]], "#ffffff"), R(n + "_rt", x - 4, y - 40, x + 4, y - 34, "#3ad06a")];
        return [...base, ...[0, 1, 2, 3].map((k) => R(`${n}_b${k}`, x - 36 + k * 20, y + 30 - [50, 46, 30, 26][k], x - 26 + k * 20, y + 30, k < 2 ? "#3ad06a" : "#e8b030")),
            ...[0, 1, 2].map((k) => R(`${n}_t${k}`, x - 38, y - 40 + k * 10, x + 10 - k * 12, y - 36 + k * 10, "#3ad06a"))];
    };
    const reloj = (n, x, y) => [C(n + "_a", x, y, 26, "#3a3e44", 24), C(n + "_f", x, y, 21, "#0c0e10", 24), ...Array.from({length: 8}, (_, k) => R(`${n}_t${k}`, -1, -20, 1, -15, "#e8e8e8", {en: [x, y], rotacion: k * 45})),
        G(n + "_ag", [x, y], [P(n + "_agp", [[-1.5, 2], [0, -18], [1.5, 2]], "#f4f4f4")], {rotacion: 40}), C(n + "_c", x, y, 3, "#e8e8e8", 8)];
    // un piloto de espaldas: hombros de camisa blanca con charreteras, nuca, pelo y auriculares
    const piloto0 = (n, x, pelo, canas) => [
        P(n + "_hom", curva([[x - 92, 960], [x - 80, 880], [x - 30, 862], [x + 30, 862], [x + 80, 880], [x + 92, 960]], 3), "#f2f0ea"),
        R(n + "_ch1", x - 84, 872, x - 50, 884, "#1a1e28", {rotacion: 8}), R(n + "_ch2", x + 50, 872, x + 84, 884, "#1a1e28", {rotacion: -8}),
        ...[0, 1].flatMap((k) => [R(`${n}_ga${k}`, x - 82, 875 + k * 4, x - 52, 876.5 + k * 4, "#d8b040", {rotacion: 8}), R(`${n}_gb${k}`, x + 52, 875 + k * 4, x + 82, 876.5 + k * 4, "#d8b040", {rotacion: -8})]),
        R(n + "_cu", x - 20, 830, x + 20, 870, "#d8a07a"),
        E(n + "_ca", x, 790, 42, 52, canas || pelo),
        P(n + "_au", cinta(Array.from({length: 11}, (_, k) => { const a = Math.PI * (1 + k / 10); return [x + 46 * Math.cos(a), 786 + 50 * Math.sin(a)]; }), () => 3), "#2a2a2e"),
        E(n + "_o1", x - 44, 796, 10, 16, "#2a2a2e"), E(n + "_o2", x + 44, 796, 10, 16, "#2a2a2e")];
    // en luz: a contraluz del parabrisas. La camisa clara arriba y en sombra abajo, el pelo con la luz arriba, la cabeza en
    // su grupo (gira desde la nuca para los gestos) y un filo calido sobre la silueta
    const piloto = (n, x, pelo, canas) => {
        if (!LUZ) return piloto0(n, x, pelo, canas);
        const p = canas || pelo, mz = (a, b, u) => mezcla(a, b, u);
        const hom = P(n + "_hom", curva([[x - 92, 960], [x - 80, 880], [x - 30, 862], [x + 30, 862], [x + 80, 880], [x + 92, 960]], 3), "#f2f0ea",
            {degradado: lin([0, 862], [0, 960], [[0, "#fff6ea"], [0.45, "#d8d0d0"], [1, "#8a8090"]])});
        const ch = piloto0(n, x, pelo, canas).filter((o) => /_(ch\d|ga\d|gb\d)$/.test(o.nombre));
        const cuello = R(n + "_cu", x - 20, 830, x + 20, 870, "#b07a68", {degradado: lin([0, 830], [0, 870], [[0, "#8a5a54"], [1, "#c08a70"]])});
        const cab = G(n + "_cabeza", [0, 0], [
            E(n + "_ca", x, 790, 42, 52, p, {degradado: lin([0, -52], [0, 52], [[0, mz(p, "#ffd8b0", 0.45)], [0.35, p], [1, mz(p, "#000000", 0.35)]])}),
            P(n + "_au", cinta(Array.from({length: 11}, (_, k) => { const a = Math.PI * (1 + k / 10); return [x + 46 * Math.cos(a), 786 + 50 * Math.sin(a)]; }), () => 3), "#2a2a2e"),
            E(n + "_o1", x - 44, 796, 10, 16, "#2a2a2e", {degradado: lin([0, -16], [0, 16], [[0, "#5a5a62"], [1, "#1e1e22"]])}),
            E(n + "_o2", x + 44, 796, 10, 16, "#2a2a2e", {degradado: lin([0, -16], [0, 16], [[0, "#5a5a62"], [1, "#1e1e22"]])})],
            {pivote: [x, 846], ...(gestos[n] ? {claves: gestos[n]} : {})});
        // la cabeza va dentro de un grupo: en un objeto de primer nivel el pivote no queda en la nuca y la cabeza se iba lejos al girar
        return [bordeLuz(G(n + "_sil", [0, 0], [hom, cab]), "#ffc890", [0, -3], {desenfoque: 2.2, opacidad: 0.8}), hom, ...ch, cuello, G(n + "_cabeza_o", [0, 0], [cab])];
    };
    // el parabrisas en luz: cielo de 4 tonos, el sol bajo en el pano izquierdo y nubes suaves (no bolitas: regla de la escena 1)
    const parabrisas = () => {
        if (!LUZ) return [cieloDe(Q, 120, 520),
            ...[0, 1, 2].map((i) => G(`nube_cab${i}`, [120 + i * 230, 420 + (i % 2) * 20], [C(`ncb${i}a`, -40, 0, 30, Q.nube1, 16), C(`ncb${i}b`, 0, -14, 38, Q.nube1, 16), C(`ncb${i}c`, 42, 0, 28, Q.nube1, 16), R(`ncb${i}d`, -70, 0, 70, 22, Q.nube1)])),
            R("capa_nubes", -100, 470, 820, 560, Q.nube2)];
        return [R("cielo", -400, -400, 1120, 1700, Q.cielo, {degradado: lin([0, 120], [0, 540], [[0, Q.cieloAlto], [0.4, Q.cieloMedio], [0.78, Q.cielo], [1, Q.horizonte]])}),
            ...sol("sol_cab", 262, 452, 24, {luz: "255,190,130", halo: 7, a: 0.7}),
            ...[[110, 410, 260, 0.75], [470, 395, 300, 0.7], [690, 430, 220, 0.8]].map(([nx, ny, w, op], i) => nube(`nube_cab${i}`, nx, ny, w, Q.luzNube, Q.nube3, {desenfoque: 3, opacidad: op})),
            R("capa_nubes", -100, 466, 820, 560, Q.nube2, {degradado: lin([0, 466], [0, 540], [[0, Q.nube1], [1, Q.nube3]])})];
    };
    const asiento = (n, x) => [P(n, curva([[x - 110, 1300], [x - 104, 950], [x - 80, 912], [x + 80, 912], [x + 104, 950], [x + 110, 1300]], 3), "#3a3430", {degradado: lin([0, 912], [0, 1280], [[0, "#5a524c"], [1, "#2a2420"]])}),
        R(n + "_cos", x - 4, 930, x + 4, 1280, "#2a2420")];
    return [
        // el parabrisas: cielo y nubes del atardecer
        ...parabrisas(),
        // marcos del parabrisas (cuatro paños) y techo con el panel de arriba
        P("techo", curva([[-100, -100], [820, -100], [820, 160], [600, 210], [360, 220], [120, 210], [-100, 160]], 3), "#3e4248"),
        ...[[-100, 140, -20, 520], [160, 200, 176, 520], [352, 214, 368, 520], [544, 200, 560, 520], [740, 140, 820, 520]].map(([a, b, c, d], i) => R(`marco${i}`, a, b, c, d, "#2e3238")),
        // la brujula de respaldo, colgada arriba del poste del medio del parabrisas
        R("marco_bru_s", 356, 214, 364, 226, "#2e3238"), R("marco_bru", 344, 224, 376, 248, "#1e2024"), R("marco_bru_v", 348, 228, 372, 244, "#d8ccb0"), R("marco_bru_l", 359.5, 228, 360.5, 244, "#c83a2a"),
        ...Array.from({length: 18}, (_, i) => R(`perilla${i}`, 140 + (i % 9) * 50, 40 + Math.floor(i / 9) * 50, 160 + (i % 9) * 50, 56 + Math.floor(i / 9) * 50, i % 4 ? "#5a5e66" : "#c8c8c0")),
        // el tablero: visera, panel con las seis pantallas y los tres relojes del centro
        P("visera", curva([[-100, 520], [820, 520], [820, 560], [360, 580], [-100, 560]], 3), "#1e2024"),
        R("tablero", -100, 560, 820, 820, "#3a3e44", LUZ ? {degradado: lin([0, 560], [0, 820], [[0, "#4a4650"], [1, "#2a2a32"]])} : {}),
        // la luz del atardecer que entra por el parabrisas y baña el techo y el tablero
        ...(LUZ ? [resplandor("luz_parabrisas", 300, 470, 520, "255,170,120", 0.22), R("techo_luz", -100, 140, 820, 230, "rgba(0,0,0,0)", {mezcla: "suma",
            degradado: lin([0, 230], [0, 140], [[0, "rgba(255,160,110,0.22)"], [1, "rgba(255,160,110,0)"]])})] : []),
        ...pantalla("p1", 80, 660, "pfd"), ...pantalla("p2", 200, 660, "nd"), ...pantalla("p3", 360, 650, "eicas"), ...pantalla("p4", 520, 660, "nd"), ...pantalla("p5", 640, 660, "pfd"),
        ...reloj("r1", 300, 770), ...reloj("r2", 360, 770), ...reloj("r3", 420, 770),
        R("piso_cab", -100, 820, 820, 1380, "#24262a"),
        // pedestal del centro con las palancas de potencia
        P("pedestal", [[290, 820], [430, 820], [460, 1300], [260, 1300]], "#2e3238"),
        ...[0, 1].map((k) => G(`palanca${k}`, [340 + k * 40, 900], [R(`pal${k}a`, -5, -60, 5, 0, "#8a8e94"), R(`pal${k}b`, -14, -74, 14, -60, "#1e1e22")])),
        // los pilotos (capitan a la izquierda) y sus asientos
        ...piloto("capitan", 160, "#5a4a3a", "#9a9088"), ...piloto("copiloto", 560, "#2a1e16"),
        ...asiento("asiento1", 160), ...asiento("asiento2", 560),
        ...(LUZ ? [vineta("vin_cab", on ? 0.4 : 0.55)] : [])];
}

// MAPA de papel (esquematico): el sur del lago Winnipeg, Gimli en la costa oeste, Winnipeg al sur, el avion que viene del este y su circulo de planeo
export const MAPA = {gimli: [338, 610], winnipeg: [372, 985], avion: [520, 700], radio: 215};
export function mapa() {
    const M = MAPA;
    const lago = P("lago", curva([[300, -80], [420, -60], [470, 120], [440, 300], [410, 420], [450, 520], [460, 640], [400, 760], [350, 760], [330, 680], [350, 540], [330, 420], [290, 300], [270, 120]], 4), "#7aa6c8");
    const lagoM = P("lago_m", curva([[60, 380], [140, 360], [170, 520], [150, 700], [90, 760], [50, 600]], 4), "#7aa6c8");
    const rio = tinta("rio", [[380, 760], [376, 840], [370, 930], [380, 1040], [370, 1200]], 4, "#7aa6c8");
    const circulo = Array.from({length: 40}, (_, i) => { const a = i * 2 * Math.PI / 40; return R(`planeo${i}`, -6, -1.5, 6, 1.5, "#c83a2a", {en: [r1(M.avion[0] + M.radio * Math.cos(a)), r1(M.avion[1] + M.radio * Math.sin(a))], rotacion: r1(a * 180 / Math.PI + 90)}); });
    const ruta = Array.from({length: 8}, (_, i) => R(`ruta${i}`, -8, -2, 8, 2, "#2a2a2e", {en: [M.avion[0] + 40 + i * 28, M.avion[1] - 26 - i * 12], rotacion: -23}));
    const cruz = (n, [x, y], c) => [R(n + "a", -22, -5, 22, 5, c, {en: [x, y], rotacion: 45}), R(n + "b", -22, -5, 22, 5, c, {en: [x, y], rotacion: -45})];
    return [
        R("papel_mapa", -100, -100, 820, 1380, "#eadcbc", {degradado: lin([0, 0], [720, 1280], [[0, "#f2e6c8"], [1, "#d8c8a4"]])}),
        ...Array.from({length: 7}, (_, i) => R(`cuad_v${i}`, 60 + i * 100, -100, 61.5 + i * 100, 1380, "rgba(120,90,50,0.18)")),
        ...Array.from({length: 13}, (_, i) => R(`cuad_h${i}`, -100, 40 + i * 100, 820, 41.5 + i * 100, "rgba(120,90,50,0.18)")),
        lagoM, lago, rio,
        tinta("limite", [[660, -100], [650, 400], [668, 900], [660, 1380]], 2.5, "rgba(90,60,40,0.5)"),
        ...circulo, ...ruta,
        G("avion_mapa", M.avion, [P("am_c", [[-24, -3], [22, -3], [26, 0], [22, 3], [-24, 3]], "#1e1e22"), P("am_a", [[2, -2], [-8, -26], [-2, -26], [10, -2], [10, 2], [-2, 26], [-8, 26], [2, 2]], "#1e1e22"),
            P("am_e", [[-20, -1], [-26, -10], [-22, -10], [-16, -1], [-16, 1], [-22, 10], [-26, 10], [-20, 1]], "#1e1e22")], {rotacion: 180 + 23}),
        C("gimli_p", M.gimli[0], M.gimli[1], 10, "#2a8a4a", 16), C("winnipeg_p", M.winnipeg[0], M.winnipeg[1], 14, "#1e1e22", 16),
        ...cruz("winnipeg_x", [M.winnipeg[0] + 36, M.winnipeg[1] - 2], "#c83a2a")];
}

// GIMLI DE COSTADO (1 m = 40 px): de atras para adelante: campo y arboles, la pista (con el avion que pasaria por aca), la valla al medio,
// la pista de dragsters con autos, carpas, casas rodantes, familias y dos chicos en bici. y = 1000 es el borde cercano de la pista.
export function gimliCostado(Q = K, {chicos = true, dur = 0, apartan = 0} = {}) {
    // dur > 0: los chicos pedalean (una vuelta cada 700 ms) y avanzan `apartan` px hacia la derecha y terminan en su lugar de siempre
    const ped = dur ? {fase: (t) => (t * 360 / 700) % 360, dur, avanza: apartan} : {};
    const arboles = Array.from({length: 14}, (_, i) => G(`arbol${i}`, [-60 + i * 62, 760], [C(`arb${i}a`, 0, -26, 30 + (i % 3) * 6, "#5a6a3a", 14), C(`arb${i}b`, 18, -18, 22, "#4a5a30", 12)], {escala: 0.8 + (i % 4) * 0.12}));
    // luz: el sol bajo a la derecha (atardecer), sombras largas hacia la izquierda y el filo de luz en los chicos
    const sp = (n, x, y, ancho) => sombraPiso(n, x, y, ancho, {dx: -0.22 * ancho, opacidad: 0.4, desenfoque: 4});
    const conFilo = (o) => (LUZ ? [bordeLuz(o, "#ffd0a0", [1.5, -1], {desenfoque: 1, opacidad: 0.7}), o] : [o]);
    const dd = dur || 6000;
    return [
        cieloDe(Q, -100, 760), ...(LUZ ? [...sol("sol", 610, 730, 34, {luz: "255,190,130", halo: 7}), G("rayos", [0, 0], rayos("rayo", 610, 730, dd, "255,190,130", {desde: -165, paso: 26}), {opacidad: 0.4})] : []),
        P("lago_lejos", [[-200, 740], [920, 728], [920, 756], [-200, 760]], "#9ab0c8"),
        R("campo", -200, 756, 920, 1700, "#8a9a4a", {degradado: lin([0, 756], [0, 1280], [[0, "#a8a85a"], [1, "#6a7a3a"]])}),
        ...arboles,
        // la antigua base: un hangar y la vieja torre, entre los arboles y la pista de alla
        hangar("campo_hangar", 540, 812, 170, 50), torreBase("campo_torre", 668, 812, 84),
        // la pista del lado de alla (la que sigue activa para aterrizar) y la valla al medio
        R("pista_lejos", -200, 830, 920, 880, "#6a6662"), R("pista_lejos_b", -200, 878, 920, 882, "#e8e4dc"),
        R("valla", -200, 878, 920, 902, "#d8d4cc"), ...Array.from({length: 24}, (_, i) => R(`valla_p${i}`, -190 + i * 48, 874, -184 + i * 48, 904, "#c83a2a")),
        // la pista de este lado: la de las carreras
        R("pista_drag", -200, 902, 920, 1000, "#5e5a56", {degradado: lin([0, 902], [0, 1000], [[0, "#6a6662"], [1, "#545050"]])}),
        ...Array.from({length: 9}, (_, i) => R(`marca${i}`, -160 + i * 120, 948, -100 + i * 120, 954, "#e8e4dc")),
        R("borde_pista", -200, 998, 920, 1004, "#e8e4dc"),
        // luz: la bruma del horizonte a contraluz y las sombras de autos, casas rodantes y carpas
        ...(LUZ ? [resplandor("bruma", 560, 780, 520, "255,200,150", 0.3),
            sp("auto1_piso", 170, 944, 170), sp("auto2_piso", 520, 988, 180), sp("casa1_piso", 96, 1120, 300), sp("casa2_piso", 664, 1100, 280),
            sp("carpa1_piso", 318, 1110, 140), sp("carpa2_piso", 452, 1130, 140), sp("auto3_piso", 250, 1200, 180)] : []),
        // en la pista: dos autos de carrera; del lado de aca, carpas, casas rodantes, mas autos y la gente mirando
        autoCarrera("auto1", 170, 944, {e: 0.92, color: "#c83a2a", num: 7}), autoCarrera("auto2", 520, 988, {e: 1.0, color: "#2a5aa8", franja: "#f4d03f", num: 23}),
        casaRodante("casa1", 96, 1120, {e: 1.15}), casaRodante("casa2", 664, 1100, {e: 1.05, color: "#e8dcc4", franja: "#3a6a8a", espejo: true}),
        carpa("carpa1", 318, 1110, {e: 0.75}), carpa("carpa2", 452, 1130, {e: 0.75, c1: "#2a6aa8"}),
        // lo de una jornada al aire libre: una silla plegable y una hielera junto a la carpa, y el matafuego del box
        sillaPlegable("campo_silla1", 532, 1162, 44), hielera("campo_hielera", 502, 1166, 44), sillaPlegable("campo_silla2", 196, 1128, 44, "#b8783a"),
        matafuego("campo_matafuego", 352, 1200, 44),
        autoCarrera("auto3", 250, 1200, {e: 1.0, color: "#2a8a4a", num: 14, espejo: true}),
        ...[[40, 1170, 0], [80, 1176, 1], [118, 1182, 2], [560, 1190, 3], [600, 1196, 4], [640, 1200, 5], [420, 1210, 0]].flatMap(([x, y, k], i) => familia(`fam${i}`, k, x, y, 76, {d: dd, pon: {espejo: i > 2 && i < 6}})),
        ...(chicos ? [...conFilo(chicoBici("bici1", {x: 300 - apartan, y: 980, e: 0.62, ropa: "#e8c040", ...ped})), ...conFilo(chicoBici("bici2", {x: 360 - apartan, y: 986, e: 0.62, ropa: "#3a7ac8", bici: "#2a8a4a", ...ped, ...(dur ? {fase: (t) => ((t + 200) * 360 / 700) % 360} : {})}))] : []),
        ...(LUZ ? [vineta("vin", 0.35)] : [])];
}

// GIMLI DESDE EL AVION QUE LLEGA: la pista en perspectiva hacia el horizonte, con la valla al medio y la feria del lado izquierdo
export function gimliLlegada(Q = K) {
    const HY = 520;
    const lado = (u, s) => [360 + s * (30 + 330 * u), HY + 760 * u];   // borde de la pista a la altura u (0 horizonte, 1 abajo)
    // luz: el sol bajo sobre el horizonte, a la derecha, con su bruma; la pista brilla un poco hacia el fondo; vineta
    const luz = LUZ ? {fin: [resplandor("bruma", 560, HY, 560, "255,200,150", 0.35), vineta("vin", 0.4)]} : {fin: []};
    return [
        cieloDe(Q, -100, HY), ...(LUZ ? sol("sol", 600, HY - 40, 30, {luz: "255,190,130", halo: 8}) : []),
        R("campo", -200, HY, 920, 1700, "#8a9a4a", {degradado: lin([0, HY], [0, 1280], [[0, "#b0a860"], [1, "#5a6a30"]])}),
        ...Array.from({length: 6}, (_, i) => P(`surco${i}`, [[-200, HY + 40 + i * i * 22], [920, HY + 40 + i * i * 22], [920, HY + 48 + i * i * 26], [-200, HY + 48 + i * i * 26]], "rgba(60,70,30,0.18)")),
        P("lago", [[-200, HY - 6], [300, HY - 4], [320, HY], [-200, HY + 6]], "#9ab0c8"),
        // ambiente (fase 6): la otra pista paralela (la activa), los edificios de la vieja base y una cortina de arboles a la derecha
        P("pista_2", [[r1(360 + 5 * 30), HY], [r1(360 + 7 * 30), HY], [r1(360 + 7 * (30 + 330 * 0.14)), r1(HY + 760 * 0.14)], [r1(360 + 5 * (30 + 330 * 0.14)), r1(HY + 760 * 0.14)]], "#7a7672"),
        ...Array.from({length: 9}, (_, i) => C(`campo_arb${i}`, 596 + i * 16 + (i % 2) * 4, HY - 2, 6 + (i % 3) * 2, "#5a6a3a", 10)),
        hangar("campo_hangar1", 452, HY + 2, 40, 12), hangar("campo_hangar2", 500, HY + 2, 34, 11, "#9a968c"), torreBase("campo_torre", 540, HY + 2, 26),
        ...[0.06, 0.1, 0.15].map((u, i) => { const [x, y] = lado(u, -1), w = 16 + 50 * u, h = 7 + 18 * u, x0 = x - 44 - 120 * u;
            return G(`campo_cr${i}`, [r1(x0), r1(y + 3)], [R(`campo_cr${i}c`, r1(-w), r1(-h), 0, 0, i % 2 ? "#e8dcc4" : "#f0e8d8"), R(`campo_cr${i}f`, r1(-w), r1(-h * 0.5), 0, r1(-h * 0.36), "#8a5a3a")]); }),
        P("pista", [lado(0, -1), lado(0, 1), lado(1, 1), lado(1, -1)], "#6a6662"),
        // la valla al medio (blanca con postes rojos) y la mitad izquierda: la pista de carreras con autos y carpas chiquitos
        P("valla", [[358, HY], [362, HY], [372, 1280], [348, 1280]], "#e8e4dc"),
        ...Array.from({length: 10}, (_, i) => { const u = Math.pow((i + 1) / 11, 1.6), y = HY + 760 * u; return R(`vp${i}`, 358 - 3 * u * 4, y - 14 * u - 2, 362 + 3 * u * 4, y, "#c83a2a"); }),
        ...Array.from({length: 7}, (_, i) => { const u = Math.pow((i + 1) / 8, 1.5), [x, y] = lado(u, 1); return R(`marca${i}`, 360 + (x - 360) * 0.5 - 3 * u * 3, y - 24 * u, 360 + (x - 360) * 0.5 + 3 * u * 3, y, "#e8e4dc"); }),
        ...[[0.08, "#c83a2a"], [0.12, "#2a5aa8"], [0.18, "#2a8a4a"]].map(([u, c], i) => { const [x, y] = lado(u, -1); return R(`autito${i}`, x + 40 * u + 10, y - 8, x + 40 * u + 10 + 40 * u + 4, y, c); }),
        ...[0.05, 0.09, 0.14].map((u, i) => { const [x, y] = lado(u, -1); return P(`carpita${i}`, [[x - 30 - 60 * u, y], [x - 6 - 60 * u, y], [x - 18 - 60 * u, y - 12 - 30 * u]], i % 2 ? "#f4ece0" : "#c83a2a"); }),
        ...[0.22, 0.26].map((u, i) => { const [x, y] = lado(u, -1); return C(`chico${i}`, x + 70 * u + 30, y - 4, 3 + 6 * u, "#e8c040", 8); }), ...luz.fin];
}

// EL 767 EN GIMLI: motores 25 u mas arriba que en el dibujo de vuelo, para que con la nariz en el piso (-9,9 grados) los motores
// queden apenas sobre la pista, como en las fotos. Piso en y_local = 76; el giro es sobre el contacto del tren principal (14, 76).
export const GIMLI = {piso: 76, motorDy: -25, pivote: [14, 76], cabeceo: -9.9};
// (px, py): donde toca el tren principal en el cuadro. claves: x, y, rotacion del avion entero (x, y = ese punto); nariz: claves de
// rotacion del tren de nariz (0 bajado, -80 plegado hacia atras) o un numero fijo.
export function avionGimli(n, Q, {px, py, e = 1, claves = {}, rotacion = 0, nariz = 0, humo = null}) {
    const [qx, qy] = GIMLI.pivote;
    const rueda = (k, cx, cy, r) => G(`${n}_ru${k}`, [cx, cy], [C(`${n}_ru${k}a`, 0, 0, r, "#1a1a1e", 18), C(`${n}_ru${k}b`, 0, 0, r * 0.45, "#9aa0a8", 12)]);
    const mueve = (l, d) => l.map(([t, v, i]) => [t, r1(v - d), ...(i ? [i] : [])]);
    // dentro del grupo el giro y la escala son sobre el pivote (el tren principal): el origen va en (px - qx, py - qy)
    const cl = {...(claves.x ? {x: mueve(claves.x, qx)} : {}), ...(claves.y ? {y: mueve(claves.y, qy)} : {}), ...(claves.rotacion ? {rotacion: claves.rotacion} : {})};
    // el tren de nariz va DETRAS del fuselaje: plegado, se esconde en la panza y solo asoma la rueda (no se dibuja encima del avion)
    // dentro de un grupo: un objeto de primer nivel ignora `pivote` y giraba sobre su origen (el tren se corria ~9 px al cabecear)
    return G(n + "_o", [0, 0], [G(n, [px - qx, py - qy], [
        G(n + "_tn", [-249.5, 26], [R(`${n}_tn1`, -2.5, -2, 2.5, 44, "#6a7078"), rueda("n", 0, 44, 6)], {pivote: [0, 0], ...(Array.isArray(nariz) ? {claves: {rotacion: nariz}} : {rotacion: nariz})}),
        avionPerfil(n + "_p", Q, {x: 0, y: 0, e: 1, motorDy: GIMLI.motorDy, humo}),
        G(n + "_tp", [0, 0], [R(`${n}_tp1`, 11, 36, 17, 66, "#6a7078"), R(`${n}_tp2`, 2, 64, 28, 68, "#4a4e54"), rueda("p1", 6, 68.5, 7.5), rueda("p2", 23, 68.5, 7.5)])],
        {escala: e, pivote: [qx, qy], ...(rotacion ? {rotacion} : {}), ...(Object.keys(cl).length ? {claves: cl} : {})})]);
}
// un punto del avion (coordenadas del perfil) en el cuadro, con el avion girado `grados` sobre el tren principal puesto en (px, py)
export const puntoGimli = ([lx, ly], {px, py, e = 1, grados = 0}) => {
    const th = grados * Math.PI / 180, dx = lx - GIMLI.pivote[0], dy = ly - GIMLI.pivote[1];
    return [r1(px + e * (dx * Math.cos(th) - dy * Math.sin(th))), r1(py + e * (dx * Math.sin(th) + dy * Math.cos(th)))];
};

// EL FINAL: el 767 apoyado sobre la nariz (tren principal abajo, el de nariz plegado), toboganes traseros empinados y la gente en el pasto.
// (x, y): donde toca el tren principal.
export function finalNariz(Q = K, {x = 390, y = 900, e = 1.0, gente = true, d = 7000} = {}) {
    const G0 = {px: x, py: y, e, grados: GIMLI.cabeceo};
    const tobogan = (n, p) => { const [a, b] = puntoGimli(p, G0); return P(n, [[a - 6, b], [a + 6, b], [a + 66, y], [a + 46, y]], "#f4c030", {degradado: lin([a, b], [a + 56, y], [[0, "#f8d040"], [1, "#d8a020"]])}); };
    // luz: el sol que se pone a la izquierda, detras del avion; su sombra larga y borrosa sobre la pista
    const luz = LUZ ? [...sol("sol", 90, y - 70, 40, {luz: "255,190,130", halo: 7}), G("rayos", [0, 0], rayos("rayo", 90, y - 70, d, "255,190,130", {desde: -100, paso: 24}), {opacidad: 0.4})] : [];
    return [
        cieloDe(Q, -100, 860), ...luz,
        R("campo", -200, y - 50, 920, 1700, "#8a9a4a", {degradado: lin([0, y - 50], [0, 1280], [[0, "#a8a85a"], [1, "#6a7a3a"]])}),
        R("pista", -200, y - 24, 920, y + 34, "#6a6662"),
        // la valla de la pista de carreras, a lo largo del medio: el tren principal quedo montado sobre ella (detras del avion)
        R("valla", -200, y - 12, 920, y - 2, "#d8d4cc"), ...Array.from({length: 24}, (_, i) => R(`valla_p${i}`, -190 + i * 48, y - 14, -186 + i * 48, y, "#c83a2a")),
        ...(LUZ ? [sombraPiso("av_final_sombra", x - 40 * e, y + 26, 640 * e, {opacidad: 0.25, desenfoque: 10, dx: 60})] : []),
        avionGimli("av_final", Q, {px: x, py: y, e, rotacion: GIMLI.cabeceo, nariz: -80}),
        tobogan("tobogan1", [176, 4]), tobogan("tobogan2", [232, 2]),
        ...(gente ? [[110, 0], [150, 1], [470, 3], [520, 4], [560, 0], [600, 2], [650, 5]].flatMap(([px, k], i) => familia(`pas${i}`, k, px, y + 130 + (i % 3) * 18, 70, {d, pon: {espejo: i < 2}})) : []),
        ...(LUZ ? [vineta("vin", 0.38)] : [])];
}
