// "El tornillo": personajes en papel recortado (de perfil, miran a la derecha). Usan perfil() del emperador (rey/personajes.mjs),
// que ya cumple las reglas de inclinarse (43) y caminar. Escala en la fabrica: ESCALA (la maquina mide unas 9 personas).
//   experto (viejo), expertoJoven (el aprendiz de los recuerdos), dueno, mecanico(k), obrero(k)
//   utileria: caja (la caja de herramientas chica), destornillador, llave inglesa, martillo, manual, aceitera, reloj de bolsillo
import {r1} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {perfil, vaiven} from "../rey/personajes.mjs";
import {R, C, E, P, G, lin, mezcla, oscura, LATON, LATON_O, ACERO} from "./base.mjs";
export const ESCALA = 1.2;
export const quieto = {hasta: 0};

// agrega piezas dentro de una parte (la busca en todo el arbol): por ejemplo algo en la mano ("<n>_brazo1") o en la cara ("<n>_sup")
export function agrega(fig, parte, piezas) {
    const va = (p) => (p.nombre === parte ? {...p, partes: [...(p.partes || []), ...piezas]} : p.partes ? {...p, partes: p.partes.map(va)} : p);
    return va(fig);
}
// en la mano: el centro de la mano de perfil esta en [4, -100] dentro del brazo
const enMano = (fig, n, k, piezas) => agrega(fig, `${n}_brazo${k}`, [G(`${n}_mano${k}_obj`, [4, -100], piezas)]);

// ---------------------------------------------------------------- utileria (tamaño de la mano de perfil: ~14 px)
// la caja de herramientas chica de madera, con manija de laton (cuelga de la mano)
export const caja = (n) => [R(n + "_m", -3, -2, 3, 10, LATON_O), R(n + "_a", -24, 10, 24, 14, LATON_O), R(n + "_c", -28, 12, 28, 46, "#8a5a2e", {degradado: lin([0, 12], [0, 46], [[0, "#a87040"], [1, "#6a4020"]])}),
    R(n + "_t", -30, 10, 30, 16, "#6a4020"), ...[-20, 20].map((x, i) => R(`${n}_es${i}`, x - 3, 14, x + 3, 46, LATON)), C(n + "_ce", 0, 22, 3, LATON, 8)];
// destornillador en la mano (hacia adelante)
export const destornillador = (n) => [R(n + "_ma", -6, -8, 22, 8, "#a83424"), R(n + "_va", 22, -2.5, 64, 2.5, ACERO), P(n + "_pu", [[64, -3], [72, -4], [72, 4], [64, 3]], "#9aa4a8")];
// llave inglesa
export const llave = (n) => [R(n + "_c", -4, -40, 4, 30, ACERO, {degradado: lin([-4, 0], [4, 0], [[0, "#5e686c"], [0.5, "#d4dcde"], [1, "#4e585c"]])}),
    P(n + "_b", [[-14, -40], [14, -40], [14, -58], [6, -58], [6, -48], [-6, -48], [-6, -58], [-14, -58]], "#8e9a9e")];
// martillo
export const martillo = (n) => [R(n + "_m", -3, -40, 3, 30, "#8a5a2e"), R(n + "_c", -18, -54, 16, -38, "#4a5458"), R(n + "_u", 16, -52, 24, -40, "#4a5458")];
// manual gordo abierto (en las dos manos)
export const manual = (n) => [P(n + "_ta", [[-34, -4], [34, -4], [36, 30], [-36, 30]], "#5a2a1e"), P(n + "_hi", [[-30, -6], [-2, 0], [-2, 26], [-32, 24]], "#f0e6cc"),
    P(n + "_hd", [[2, 0], [30, -6], [32, 24], [2, 26]], "#e8dcc0"), ...[4, 10, 16].flatMap((y, i) => [R(`${n}_l${i}`, -26, y, -6, y + 1.5, "#9a8a6a"), R(`${n}_r${i}`, 6, y, 26, y + 1.5, "#9a8a6a")])];
// aceitera de pico largo
export const aceitera = (n) => [P(n + "_c", curva([[-14, 30], [-14, 10], [0, 2], [14, 10], [14, 30]], 3), LATON), P(n + "_p", [[4, 4], [40, -30], [42, -27], [8, 8]], LATON_O)];
// reloj de bolsillo abierto
export const reloj = (n) => [C(n + "_a", 0, 0, 11, LATON, 16), C(n + "_f", 0, 0, 8.5, "#f4ecd8", 16), R(n + "_h", -0.8, -7, 0.8, 0, "#2a2420"), R(n + "_mi", 0, -0.8, 5, 0.8, "#2a2420"),
    tinta(n + "_ca", [[0, -11], [-6, -22], [-14, -28]], 2, LATON)];

// ---------------------------------------------------------------- personajes
// EL EXPERTO: viejo, flaco, un poco encorvado; pelo blanco corto, bigote fino, lentes, gorra gris, guardapolvo largo marron.
// caja: lleva la caja chica en la mano de atras
export function experto(n, extra = {}, anim = {}) {
    const {caja: conCaja = true, ...o} = extra;
    let f = perfil(n, {alto: 1.64, piel: "#e0b08e", pelo: "#ecebe6", pelo_f: "corto", bigote: "fino", ojo: "lentes", nariz: "larga", sombrero: "gorra",
        saco: "#7a6248", pantalon: "#3a3630", falda: 1.05, inclina: 5, sonrisa: false, ...o}, anim);
    if (conCaja) f = enMano(f, n, 0, caja(n + "_caja"));
    return f;
}
// EL EXPERTO DE JOVEN (los recuerdos): mas alto y derecho, pelo castaño, overol azul con manchas de grasa, gorra
export function expertoJoven(n, extra = {}, anim = {}) {
    let f = perfil(n, {alto: 1.74, piel: "#e8b48e", pelo: "#4a3020", pelo_f: "corto", nariz: "larga", sombrero: "gorra", saco: "#3a5a8a", pantalon: "#34507c", falda: 0.15, sonrisa: true, ...extra}, anim);
    return agrega(f, `${n}_sup`, [C(`${n}_gr1`, 6, -228, 3.5, "rgba(30,24,20,0.55)", 8), C(`${n}_gr2`, -6, -170, 6, "rgba(20,20,24,0.45)", 10), C(`${n}_gr3`, 10, -140, 4, "rgba(20,20,24,0.45)", 8)]);
}
// EL DUEÑO: panzon, calvo con canas a los costados, bigote grande, traje negro, chaleco marron con la cadena del reloj
export function dueno(n, extra = {}, anim = {}) {
    let f = perfil(n, {alto: 1.68, piel: "#eab08a", pelo: "#d8d4cc", pelo_f: "calvo", bigote: "grande", nariz: "redonda", saco: "#24242c", pantalon: "#24242c", falda: 0.75, panza: 22,
        sonrisa: false, ...extra}, anim);
    // chaleco y cadena de reloj sobre la panza
    return agrega(f, `${n}_sup`, [P(`${n}_ch`, curva([[2, -196], [18, -186], [44, -150], [40, -120], [10, -118]], 3), "#5a4030"), tinta(`${n}_cad`, [[16, -160], [28, -150], [38, -156]], 2.4, LATON)]);
}
// MECANICOS de la fabrica: overoles de colores, gorra; k cambia color, bigote y altura
export function mecanico(n, k, extra = {}, anim = {}) {
    const ov = ["#4a5a3a", "#5a4a3a", "#3a4a5a", "#6a5a3a"][k % 4];
    return perfil(n, {alto: [1.72, 1.66, 1.78, 1.62][k % 4], piel: ["#e2a882", "#c88a62", "#e8b48e", "#d49a6c"][k % 4], pelo: ["#3a2a1e", "#1e1a18", "#8a5a2a", "#4a4440"][k % 4],
        bigote: [null, "grande", null, "fino"][k % 4], sombrero: k % 3 === 2 ? null : "gorra", saco: ov, pantalon: mezcla(ov, "#000000", 0.15), falda: 0.15, panza: k % 4 === 1 ? 10 : 0, sonrisa: false, ...extra}, anim);
}
// OBREROS: camisa y delantal; k cambia color y pelo
export function obrero(n, k, extra = {}, anim = {}) {
    return perfil(n, {alto: [1.68, 1.6, 1.74, 1.64, 1.7][k % 5], piel: ["#e8b896", "#d49a6c", "#e2a882", "#c88a62", "#f0c4a0"][k % 5], pelo: ["#4a3424", "#1e1a18", "#8a5a2a", "#3a2a1e", "#6a4a2a"][k % 5],
        pelo_f: k % 5 === 3 ? "calvo" : "corto", sombrero: k % 2 ? "gorra" : null, saco: ["#8a6a4a", "#5a6a7a", "#7a4a3a", "#6a7a5a", "#5a5a6a"][k % 5], pantalon: "#3a3430", falda: 0.55, sonrisa: k % 2 === 0, ...extra}, anim);
}
// pone algo en la mano de una figura (k: 0 la mano de atras, 1 la de adelante)
export const conObjeto = (fig, k, piezas) => enMano(fig, fig.nombre, k, piezas);
// pone una figura en el mundo: x, y del piso, escala; espejo = mira a la izquierda. Con sombra de papel.
const corre = (l, d) => l.map(([t, v, i]) => [t, r1(v + d), ...(i ? [i] : [])]);
export const pon = (o, x, y, {e = ESCALA, espejo = false, sombra = true} = {}) => {
    const f = {...o, en: [x, y], escala: r1((o.escala || 1) * e * 100) / 100, ...(espejo ? {espejo: true} : {}),
        ...(o.claves ? {claves: {...o.claves, ...(o.claves.x ? {x: corre(o.claves.x, x)} : {}), ...(o.claves.y ? {y: corre(o.claves.y.map(([t, v, i]) => [t, v * e, i]), y)} : {})}} : {})};
    if (!sombra) return [f];
    const s = oscura(f), dx = 8, dy = 6;
    return [{...s, en: [x + dx, y + dy], ...(f.claves ? {claves: {...f.claves, ...(f.claves.x ? {x: corre(f.claves.x, dx)} : {}), ...(f.claves.y ? {y: corre(f.claves.y, dy)} : {})}} : {})}, f];
};
export {vaiven};
