// Fase F de mejoras v2: un cuerpo de persona con el esqueleto que usan los gestos del catalogo (vector con luz).
//   cuerpo("teo", {vista: "perfil" | "frente", en: [x, y], alto: 420, ropa: {...}, prefijo?: "teo_"})
// (prefijo: si hay dos cuerpos dibujados en la escena; aplicarGesto recibe el mismo prefijo)
// Cadena (nombres de MAPA_CMU, convertir.mjs): pelvis > torso > cabeza / hombro > codo > mano, y
// pelvis > cadera > rodilla > tobillo > pie. Cada articulacion es una parte sin dibujo con pivote [0, 0]; los brazos
// y las piernas son cintas entre articulaciones. En reposo los brazos y las piernas cuelgan (90 grados), el torso y la
// cabeza van hacia arriba y el pie apunta adelante (de perfil mira a la derecha).
// "_i" es el lado izquierdo de la persona: de frente queda a la derecha de la pantalla; de perfil, mirando a la
// derecha, es el lado que da a la camara (va adelante).
// La cadera (raizEn: "pelvis" en aplicarGesto) se mueve sola: las piernas cuelgan de ella.
import {R, C, E, P, lin, rad2} from "../ejemplos/tornillo/base.mjs";

const ROPA = {piel: "#e8b48c", pielOsc: "#c98d6a", pelo: "#3a2a20", camisa: "#e0a03a", camisaOsc: "#b07624", pantalon: "#2f3d60", zapato: "#3a2418"};
const oculto = (n, en, extra = {}) => ({nombre: n, en, circulo: {r: 0.5, lados: 6}, color: "rgba(0,0,0,0)", borde: "rgba(0,0,0,0)", pivote: [0, 0], ...extra});
const r1 = (v) => Math.round(v * 10) / 10;

export function medidas(alto = 420) {
    const k = alto / 420;
    return {k, tobillo: 16 * k, pierna: 101 * k, cadera: 218 * k, torso: 126 * k, hombro: 112 * k, brazo: 72 * k, antebrazo: 66 * k, cabeza: 38 * k};
}

// largos de la pierna para aplicarGesto(..., {pies: piesCuerpo(alto)}): los pies quedan en el piso
export const piesCuerpo = (alto = 420) => { const m = medidas(alto); return {muslo: m.pierna, pierna: m.pierna, tobillo: m.tobillo}; };

export function cuerpo(n, op = {}) {
    const vista = op.vista || "perfil", alto = op.alto || 420, m = medidas(alto), k = m.k, c = {...ROPA, ...(op.ropa || {})};
    const frente = vista === "frente";
    // de frente: la izquierda de la persona a la derecha de la pantalla; de perfil, todo en la misma linea
    const sx = (lado) => (frente ? (lado === "i" ? 46 : -46) * k : (lado === "i" ? 4 : -4) * k);
    const hx = (lado) => (frente ? (lado === "i" ? 22 : -22) * k : (lado === "i" ? 3 : -3) * k);
    // de perfil el lado derecho (d) queda atras: se dibuja antes que el cuerpo
    const lejos = frente ? null : "d";
    const pie = (lado) => frente
        ? E(`pie_${lado}`, (lado === "i" ? 6 : -6) * k, 8 * k, 17 * k, 9 * k, c.zapato, {capa: 1})
        : P(`pie_${lado}`, [[-10 * k, -8 * k], [8 * k, -10 * k], [30 * k, 2 * k], [34 * k, 12 * k], [-12 * k, 14 * k]].map(([x, y]) => [r1(x), r1(y)]), c.zapato, {capa: 1, suave: true});
    const pierna = (lado) => oculto(`cadera_${lado}`, [r1(hx(lado)), 0], {partes: [
        oculto(`rodilla_${lado}`, [0, r1(m.pierna)], {partes: [
            oculto(`tobillo_${lado}`, [0, r1(m.pierna)], {partes: [pie(lado)]})]})]});
    const brazo = (lado, capa) => oculto(`hombro_${lado}`, [r1(sx(lado)), r1(-m.hombro)], {capa, partes: [
        oculto(`codo_${lado}`, [0, r1(m.brazo)], {partes: [
            oculto(`mano_${lado}`, [0, r1(m.antebrazo)], {partes: [C(`palma_${lado}`, 0, 4 * k, 11 * k, c.piel, 20, {degradado: rad2(12 * k, [[0, c.piel], [1, c.pielOsc]])})]})]})]});
    const cinta = (nombre, puntos, grosor, color, capa, degr) => ({nombre, capa, cinta: {puntos, grosor: grosor.map((g) => r1(g * k))}, color, ...(degr ? {degradado: degr} : {})});
    const torsoForma = frente
        ? [[-34, 12], [34, 12], [38, -50], [46, -104], [30, -128], [-30, -128], [-46, -104], [-38, -50]]
        : [[-22, 12], [20, 12], [26, -50], [28, -100], [14, -128], [-14, -128], [-26, -104], [-28, -52]];
    const cabeza = oculto("cabeza", [0, r1(-m.torso)], {capa: 6, partes: [
        R("cuello", -7 * k, -14 * k, 7 * k, 4 * k, c.pielOsc, {capa: 0}),
        C("craneo", 0, -40 * k, m.cabeza, c.piel, 36, {capa: 1, degradado: {tipo: "radial", centro: [-10 * k, -14 * k], radio: 46 * k, colores: [[0, "#f6cfb0"], [0.7, c.piel], [1, c.pielOsc]]}}),
        ...(frente ? [
            P("pelo", [[-40, -44], [-36, -70], [-14, -82], [14, -82], [36, -70], [40, -44], [28, -60], [0, -66], [-28, -60]].map(([x, y]) => [r1(x * k), r1(y * k)]), c.pelo, {capa: 2, suave: true}),
            C("ojo_i", 14 * k, -40 * k, 4 * k, "#22170f", 14, {capa: 2}), C("ojo_d", -14 * k, -40 * k, 4 * k, "#22170f", 14, {capa: 2}),
            P("boca", [[-8, -22], [0, -19], [8, -22], [0, -20.5]].map(([x, y]) => [r1(x * k), r1(y * k)]), "#7a3a2a", {capa: 2, suave: true}),
        ] : [
            P("pelo", [[-40, -36], [-38, -66], [-14, -82], [16, -80], [34, -66], [38, -54], [10, -62], [-6, -56], [-20, -40]].map(([x, y]) => [r1(x * k), r1(y * k)]), c.pelo, {capa: 2, suave: true}),
            P("nariz", [[34, -46], [44, -34], [34, -30]].map(([x, y]) => [r1(x * k), r1(y * k)]), c.piel, {capa: 0, suave: true}),
            C("oreja", -4 * k, -38 * k, 7 * k, c.pielOsc, 14, {capa: 2}),
            C("ojo", 22 * k, -44 * k, 4 * k, "#22170f", 14, {capa: 2}),
            P("boca", [[22, -22], [32, -21], [30, -19]].map(([x, y]) => [r1(x * k), r1(y * k)]), "#7a3a2a", {capa: 2}),
        ]),
    ]});
    const pelvis = oculto("pelvis", [0, r1(-m.cadera)], {capa: 5, partes: [
        pierna("i"), pierna("d"),
        E("cadera_forma", 0, -2 * k, (frente ? 38 : 26) * k, 22 * k, c.pantalon, {capa: 3}),
        oculto("torso", [0, 0], {capa: 4, partes: [
            P("torso_forma", torsoForma.map(([x, y]) => [r1(x * k), r1(y * k)]), c.camisa, {capa: 3, suave: true,
                degradado: lin([-40 * k, 0], [40 * k, 0], [[0, c.camisaOsc], [0.6, c.camisa], [1, "#f0bc60"]])}),
            ...(lejos ? [brazo("d", 1), brazo("i", 8)] : [brazo("i", 8), brazo("d", 8)]),
            cabeza,
        ]}),
    ]});
    const manga = (lado) => cinta(`brazo_${lado}`, [`hombro_${lado}`, `codo_${lado}`, `mano_${lado}`], [24, 20, 16], c.camisa, lado === lejos ? 2 : 9,
        lin([-30 * k, 0], [30 * k, 0], [[0, c.camisaOsc], [1, c.camisa]]));
    const piernaCinta = (lado) => cinta(`pierna_${lado}`, [`cadera_${lado}`, `rodilla_${lado}`, `tobillo_${lado}`], [32, 26, 20], c.pantalon, lado === lejos ? 1 : (frente ? 3 : 7));
    const o = {nombre: n, en: op.en || [360, 1000], pivote: [0, 0], capa: op.capa ?? 20,
        partes: [piernaCinta("i"), piernaCinta("d"), pelvis, manga("i"), manga("d")]};
    return op.prefijo ? conPrefijo(o, op.prefijo) : o;
}

// dos cuerpos dibujados en la misma escena necesitan nombres de partes distintos: prefijo en todas (y en las cintas)
function conPrefijo(o, pre) {
    const r = {...o};
    if (r.cinta) r.cinta = {...r.cinta, puntos: r.cinta.puntos.map((p) => pre + p)};
    if (r.partes) r.partes = r.partes.map((p) => ({...conPrefijo(p, pre), nombre: pre + p.nombre}));
    return r;
}
