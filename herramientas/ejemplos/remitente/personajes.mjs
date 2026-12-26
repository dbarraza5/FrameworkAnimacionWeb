// «Sin remitente», fase 3: personajes en vector con luz (comun/persona_luz.mjs), con ropa de verano.
// Personas genericas (sin parecido con nadie); a quien regala casi siempre de espaldas, de perfil o solo sus manos.
//   persona(clave, d, x, y, {espejo, e, brazos, bolsillos, fase})  -> lista de objetos (sombra + figura)
//   ciclista(n, d, x(t), y, e)  -> el nino pedaleando en su primera bicicleta (piernas que siguen a los pedales)
import {R, C, E, P, G, lin, pista, curva, r1} from "../vuelo143/mundo.mjs";
import {cinta} from "../anime/dibujo.mjs";
import {sombraPiso} from "../comun/luz.mjs";
import {personaLuz} from "../comun/persona_luz.mjs";
import {E_P, bicicleta} from "./mundo.mjs";

const piel = (p, s) => ({piel: p, pielSombra: s, labios: "#a85a54", iris: "#2a1a14"});
export const PERSONAS = {
    quien: {...piel("#e2a882", "#a86e58"), pelo: "#2a1d18", peloLuz: "#6a4a34", peloTipo: "corto", ropa: "#5f86b8", ropaSombra: "#2e4468", pantalon: "#3a3f4e", pantalonSombra: "#1c1f2a", zapatos: "#2a2224"},
    otra: {...piel("#c98e6a", "#8a5a48"), pelo: "#1a1210", peloLuz: "#5a3a2a", peloTipo: "largo", ropa: "#e0876a", ropaSombra: "#8a4038", pantalon: "#4a3a48", pantalonSombra: "#241a24", zapatos: "#3a2a2a"},
    tercera: {...piel("#8a5a40", "#5a3626"), pelo: "#120c0a", peloLuz: "#4a3020", peloTipo: "corto", ropa: "#6aa07a", ropaSombra: "#2e5a3e", pantalon: "#e0d8c8", pantalonSombra: "#9a9080", zapatos: "#5a4030"},
    compra: {...piel("#e8b898", "#b07a62"), pelo: "#8a8a8e", peloLuz: "#d0d0d4", peloTipo: "corto", ropa: "#c8b48a", ropaSombra: "#7a6a4a", pantalon: "#4a4a54", pantalonSombra: "#24242a", zapatos: "#2a2224"},
    mira: {...piel("#b8805e", "#7a4e3a"), pelo: "#2a2420", peloLuz: "#6a5a4a", peloTipo: "corto", ropa: "#e8e2d4", ropaSombra: "#9a9282", pantalon: "#4a5464", pantalonSombra: "#242a34", zapatos: "#3a3030"},
    madre: {...piel("#d8a07a", "#9a6a50"), pelo: "#4a2e1e", peloLuz: "#9a6a44", peloTipo: "largo", ropa: "#f0c860", ropaSombra: "#9a7a2a", pantalon: "#5a3a5a", pantalonSombra: "#2a1a2a", zapatos: "#3a2a2a"},
    nena: {...piel("#d8a07a", "#9a6a50"), pelo: "#3a2418", peloLuz: "#8a5a3a", peloTipo: "largo", ropa: "#e86a8a", ropaSombra: "#8a3048", pantalon: "#e86a8a", pantalonSombra: "#8a3048", zapatos: "#f4f0e8"},
    nino: {...piel("#e0a47e", "#a26c54"), pelo: "#3a2418", peloLuz: "#8a5a3a", ropa: "#f0b030", ropaSombra: "#9a6a18", pantalon: "#3a5a8a", pantalonSombra: "#1e304a", zapatos: "#e8e4dc"}};

export const persona = (clave, d, x, y, {espejo = false, e = E_P, brazos = null, bolsillos = false, fase = 0, parpadeos = [1700, 5300], habla = [], andar = null, nombre = clave} = {}) =>
    personaLuz(nombre, PERSONAS[clave], {d, x, y, e, espejo, fase, parpadeos, habla, andar, borde: "#ffd8a0",
        brazos: brazos || (bolsillos ? {del: {rot: 6, bolsillo: true}, tras: {rot: -4, bolsillo: true}} : {})});

// ---------------------------------------------------------------- el nino en bicicleta
const tubo = (n, pts, g0, g1, color, extra = {}) => P(n, cinta(curva(pts, 6, false), (u) => (g0 + (g1 - g0) * u) / 2), color, extra);
// pierna de dos tramos (muslo y canilla) por cinematica inversa: la cadera fija, el pie sobre el pedal que gira
export function pierna(n, d, cadera, pedal, color, zapato, giro, fase) {
    const L1 = 44, L2 = 46, eje = [-8, -40], R0 = 16;
    const calc = (t) => { const a = (giro(t) * 0.6 + fase) * Math.PI / 180, f = [eje[0] + R0 * Math.cos(a), eje[1] + R0 * Math.sin(a)];
        const dx = f[0] - cadera[0], dy = f[1] - cadera[1], D = Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)), phi = Math.atan2(dy, dx);
        const b = Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)), a1 = phi - b;          // rodilla hacia adelante y arriba
        const k = [cadera[0] + L1 * Math.cos(a1), cadera[1] + L1 * Math.sin(a1)], a2 = Math.atan2(f[1] - k[1], f[0] - k[0]);
        return {a1: a1 * 180 / Math.PI, a2: (a2 - a1) * 180 / Math.PI}; };
    return G(n, cadera, [G(n + "_muslo", [0, 0], [tubo(n + "_muslo_t", [[0, 0], [L1 / 2, 0], [L1, 0]], 15, 12, color),
        G(n + "_canilla", [L1, 0], [tubo(n + "_canilla_t", [[0, 0], [L2 / 2, 0], [L2, 0]], 12, 9, color), P(n + "_zapato", curva([[L2 - 4, -6], [L2 + 12, -5], [L2 + 14, 4], [L2 - 6, 5]], 3), zapato)],
            {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(calc(t).a2 * 10) / 10, 40)}})],
        {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(calc(t).a1 * 10) / 10, 40)}})]);
}
export function ciclista(n, d, x, y, e = 1.2, vel = 0.55) {   // vel: grados de rueda por ms (que coincida con lo que avanza)
    const r = PERSONAS.nino, giro = (t) => t * vel, px = typeof x === "function" ? x : () => x;
    const cad = [-24, -108];
    const cuerpo = [sombraPiso(n + "_sombra", 0, 0, 110, {opacidad: 0.4}), pierna(n + "_pierna_tras", d, cad, null, r.pantalonSombra, "#a8a49c", giro, 180),
        bicicleta(n + "_bici", d, 0, 0, 1, giro),
        tubo(n + "_brazo_tras", [[-4, -158], [22, -138], [48, -118]], 11, 9, r.pielSombra),
        P(n + "_torso", curva([[-34, -112], [-14, -114], [6, -150], [-2, -168], [-22, -164], [-36, -132]], 4), r.ropa, {degradado: lin([-36, 0], [6, 0], [[0, r.ropaSombra], [0.6, r.ropa], [1, r.ropa]])}),
        pierna(n + "_pierna", d, cad, null, r.pantalon, r.zapatos, giro, 0),
        // cabeza: cara de perfil riendo (ojo cerrado de alegria y boca abierta), pelo y oreja
        G(n + "_cabeza", [4, -186], [E(n + "_cara", 0, 0, 17, 19, r.piel, {degradado: lin([-17, 0], [17, 0], [[0, r.pielSombra], [0.5, r.piel], [1, r.piel]])}),
            P(n + "_pelo", curva([[-19, 2], [-18, -14], [-4, -22], [12, -20], [19, -10], [8, -12], [-6, -6], [-10, 4]], 4), r.pelo),
            E(n + "_oreja", -6, 2, 4, 5, r.pielSombra), P(n + "_ojo", curva([[5, -4], [9, -7], [13, -4], [9, -5.5]], 3), "#2a1a14"),
            P(n + "_boca", curva([[8, 6], [17, 5], [14, 11], [9, 10]], 3), "#7a2a2a"), E(n + "_mejilla", 6, 3, 4, 3, "#e8807a", {opacidad: 0.4})],
            {pivote: [0, 12], claves: {rotacion: pista(d, (t) => r1(3 * Math.sin(t / 260) * 10) / 10, 50)}}),
        tubo(n + "_brazo", [[0, -160], [26, -136], [50, -118]], 12, 10, r.piel), C(n + "_mano", 50, -116, 6, r.piel, 10)];
    return [G(n, [0, y], cuerpo, {escala: e, claves: {x: pista(d, (t) => r1(px(t)), 40), y: pista(d, (t) => r1(y - 3 * Math.abs(Math.sin(t / 300))), 40)}})];
}
