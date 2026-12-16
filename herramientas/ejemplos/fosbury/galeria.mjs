// Fase 3: galeria de lugares, personajes y objetos de "El peor saltador". Un plano por cosa, uno detras de otro.
//   node herramientas/ejemplos/fosbury/galeria.mjs  -> galeria.json ("0. Galería")
// Cada plano se arma en su propio lugar del mundo (x cerca de 0) y con tiempo desde 0; montar() lo corre a x = k * LUGAR y
// a su momento, y le pone prefijo a los nombres (salto() y estadio() se repiten en varios planos).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {saltador, persona, TEC_TIJERA, TEC_VENTRAL, DICK, GRIS, COLEGIO, ENT1, ENT2, OBRERO, DE_PIE, ANOTA, PX} from "./cuerpo.mjs";
import {crearSalto, muestras} from "./salto.mjs";
import {estadio, salto, colegio, foso, polvo, contador, recorte, pezBote, calendario, pizarra, globo, ojos, pz, rect, disco, G_, GY, TINTA} from "./mundo.mjs";
import {curva} from "../anime/dibujo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const r2 = (v) => Math.round(v * 100) / 100, LUGAR = 6000;

// ---------------------------------------------------------------- montaje (como cueva/montar.mjs, pero en coordenadas del mundo)
const corre = (o, t0) => ({...o,
    ...(o.claves && t0 ? {claves: Object.fromEntries(Object.entries(o.claves).map(([p, l]) => [p, [[0, l[0][1], "mantener"], ...l.map(([t, v, i]) => [Math.round(t + t0), v, i || "lineal"])]]))} : {}),
    ...(o.partes ? {partes: o.partes.map((p) => corre(p, t0))} : {})});
const limpia = (o) => ({...o,
    ...(o.claves ? {claves: Object.fromEntries(Object.entries(o.claves).map(([p, l]) => [p, l.filter((c, i) => !i || c[0] > l[i - 1][0])]))} : {}),
    ...(o.partes ? {partes: o.partes.map(limpia)} : {})});
function mudar(objs, k) {
    const pre = `L${k}_`, dx = k * LUGAR, pon = (p) => ({...p, nombre: pre + p.nombre, ...(p.partes ? {partes: p.partes.map(pon)} : {})});
    return objs.map((o) => { const n = pon(o), [x, y] = o.en || [0, 0]; n.en = [x + dx, y];
        if (o.claves && o.claves.x) n.claves = {...o.claves, x: o.claves.x.map(([t, v, i]) => [t, r2(v + dx), i || "lineal"])}; return n; });
}
// textos: el rotulo del plano arriba y etiquetas en el mundo (en: [x, y] local)
const T = (texto, desde, hasta, extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, 0.07]}, tamano: 30, color: "#fbf6ea", alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(31,35,38,0.9)", resplandor: 10, ...extra});
const etiqueta = (texto, x, y, tamano = 22, color = TINTA.negro, vertical) => ({texto, x, y, tamano, color, vertical});

// ---------------------------------------------------------------- personas quietas (con gorra y libreta como piezas sueltas)
const PIE = DE_PIE;
function quieto(pre, x, pose, P, {gorra = null, libreta = false, plano = 0, mira = 1} = {}) {
    return persona(pre, x, () => pose, [0], {...P, gorra, libreta}, {plano, mira});
}

// ---------------------------------------------------------------- un salto completo en lento (para los planos de tecnicas)
function planoSalto(pre, tec, P, {caida, madera = false, h = Math.round(1.5 * PX), lento = 1.6, fondo, extra = () => []}) {
    const BX = 1600, suelo = caida === "colchon" ? GY - 110 : GY + 6;
    const S = crearSalto({tecnica: tec, bx: BX, h, sobra: tec === TEC_TIJERA ? 26 : 30, suelo, VX: tec === TEC_TIJERA ? 0.45 : 0.4});
    const R0 = 1500, dur = Math.round((S.TL + 1100 - R0) * lento), real = (s) => R0 + s / lento, B = salto(BX, h, {caida, madera});
    const tl = Math.round((S.TL - R0) * lento), cx = (s) => S.pose(real(s)).cad[0];
    const cam = {x: [[0, r2(cx(0) + 120), "suave"], [tl, BX + 60, "suave"], [dur - 1, BX + 80]], y: [[0, 780]], zoom: [[0, 1.12]]};
    return {dur, cam, objs: () => [fondo(), ...B.atras, ...extra(dur), ...saltador(pre, (s) => S.pose(real(s)), muestras(dur), {P}), ...B.delante,
        ...(caida === "colchon" ? [] : [polvo(pre + "polvo", S.pose(S.TL).cad[0], GY - 2, tl, caida === "arena" ? "#e9d29a" : "#c99a62")])]};
}

// ---------------------------------------------------------------- los planos
const planos = [];
// 1. El colegio (Oregon, 1963): Dick de 16 anos, con los colores del colegio, salta de tijera sobre postes de madera y virutas;
//    el entrenador mira con su libreta y dos companeros esperan
planos.push({titulo: "1 · El colegio (Oregón, 1963)", ...planoSalto("dk16_", TEC_TIJERA, COLEGIO, {caida: "virutas", madera: true, fondo: () => colegio(-1200, 2700),
    extra: () => [...quieto("ent1_", 1180, ANOTA, ENT1, {gorra: "#c8402a", libreta: true, plano: -2}), ...quieto("cp1_", 980, PIE, GRIS, {plano: -3}), ...quieto("cp2_", 1060, PIE, GRIS, {plano: -3, mira: -1})]})});
// 2 y 3. Las tecnicas de antes, sobre arena: la tijera y el rodillo ventral (saltador gris)
planos.push({titulo: "2 · La tijera", ...planoSalto("tj_", TEC_TIJERA, GRIS, {caida: "arena", fondo: () => estadio(-1200, 2700)})});
planos.push({titulo: "3 · El rodillo ventral", ...planoSalto("rv_", TEC_VENTRAL, GRIS, {caida: "arena", fondo: () => estadio(-1200, 2700)})});
// 4. De virutas a espuma: la camara pasa del foso viejo a la colchoneta nueva
planos.push({titulo: "4 · Virutas → espuma", dur: 4200, etiquetas: [etiqueta("antes: virutas", 400, GY + 90, 26, "#fbf6ea"), etiqueta("después: espuma", 1700, GY + 90, 26, "#fbf6ea")],
    cam: {x: [[0, 420, "suave"], [900, 420, "suave"], [3000, 1720, "suave"], [4199, 1720]], y: [[0, 860]], zoom: [[0, 1]]},
    objs: () => [estadio(-400, 2600), G_("viejo", foso(160, 680, "virutas"), {plano: -1}), ...(({atras, delante}) => [...atras, ...delante])(salto(1460, Math.round(1.5 * PX)))]});
// 5. Personajes: Dick a dos edades, los dos entrenadores, un saltador de la epoca y el obrero
{
    const X = [-250, -150, -50, 50, 150, 250].map((x) => x + 1000), n = ["Dick, 16", "Dick, 21", "entrenador\ncolegio", "entrenador\nuniversidad", "saltador\nde la época", "obrero"];
    planos.push({titulo: "5 · Personajes", dur: 4000, etiquetas: n.map((t, i) => etiqueta(t, X[i], GY + 44 + (i % 2) * 64, 20, "#fbf6ea")),
        cam: {x: [[0, 1000]], y: [[0, 900, "suave"], [3999, 890]], zoom: [[0, 1.18, "suave"], [3999, 1.24]]},
        objs: () => [estadio(-400, 2400), ...quieto("p_dk16_", X[0], PIE, COLEGIO), ...quieto("p_dk21_", X[1], PIE, DICK), ...quieto("p_e1_", X[2], ANOTA, ENT1, {gorra: "#c8402a", libreta: true}),
            ...quieto("p_e2_", X[3], PIE, ENT2, {mira: -1}), ...quieto("p_gr_", X[4], PIE, GRIS, {mira: -1}), ...quieto("p_ob_", X[5], PIE, OBRERO, {gorra: "#e0b23c", mira: -1})]});
}
// 6. Objetos: el contador de altura, el recorte de diario (pez en un bote), el calendario, la pizarra del entrenador y un globo de burla
{
    const cx = 1000, cy = 640, e = 0.8, hh = 400 * e;
    planos.push({titulo: "6 · Objetos", dur: 4500, cam: {x: [[0, cx]], y: [[0, cy]], zoom: [[0, 1]]},
        etiquetas: [etiqueta("¡FLOP!", cx - 150, cy - 230 - hh / 2 + 52, 40), etiqueta("2,24 m", cx + 180, cy - 110, 52, "#fbf6ea"), etiqueta("1968", cx + 190, cy - 330, 56), etiqueta("«¡Así no\nse salta!»", cx + 170, cy + 370, 24, TINTA.negro, "centro")],
        objs: () => [rect("papel", cx - 600, cy - 900, cx + 600, cy + 900, "#e8dcc0"),
            {...recorte("rec", cx - 150, cy - 230, {rot: 0, e, foto: pezBote("pez", 0, 22, 0.9)})}, calendario("cal", cx + 190, cy - 400 + 40 + 30, 0.8),
            contador("cont", cx + 180, cy - 110, "", {e: 0.9, t0: 300}), {...pizarra("piz", cx - 100, cy + 300, 0.75)}, globo("gl", cx + 170, cy + 370, 240, 110, 600, {cola: -1, fin: 4500})]});
}
// 7. El estadio de 1968: los finalistas de gris esperan; Dick, el unico en color
{
    const X = [600, 690, 780, 870];
    planos.push({titulo: "7 · México 1968: la final", dur: 4500, cam: {x: [[0, 950, "suave"], [4499, 1050]], y: [[0, 820]], zoom: [[0, 0.95, "suave"], [4499, 1.05]]},
        objs: () => [estadio(-400, 2800), ...salto(1600, Math.round(2.24 * PX)).atras, ...X.flatMap((x, i) => quieto(`f${i}_`, x, PIE, GRIS, {plano: -2, mira: i % 2 ? -1 : 1})), ...quieto("p_dick_", 1010, PIE, DICK)]});
}
// 8. Desde los ojos de Dick: el suelo corre, la barra crece y, al girar, solo cielo
planos.push({titulo: "8 · Los ojos de Dick", dur: 4200, cam: {x: [[0, 360]], y: [[0, 640]], zoom: [[0, 1]]}, objs: () => ojos("ojo", {t0: 200, gira: 2600, fin: 4200})});

// ---------------------------------------------------------------- montar
const objetos = [], dialogos = [], K = {x: [], y: [], zoom: []};
let t = 0;
planos.forEach((p, k) => {
    objetos.push(...mudar(p.objs(), k).map((o) => corre(o, t)));
    dialogos.push(T(p.titulo, t, t + p.dur - 1));
    for (const g of p.etiquetas || []) dialogos.push({estilo: "texto", texto: g.texto, desde: t, hasta: t + p.dur - 1, en: [g.x + k * LUGAR, g.y], tamano: g.tamano, color: g.color, alinear: "centro", ...(g.vertical ? {vertical: g.vertical} : {}), velocidad: 0, fuente: "sans",
        ...(g.color === "#fbf6ea" ? {sombra: "rgba(31,35,38,0.9)", resplandor: 8} : {})});
    const ult = k === planos.length - 1;
    ["x", "y", "zoom"].forEach((q) => p.cam[q].forEach(([u, v, i], n) => K[q].push([Math.round(t + Math.min(u, p.dur - 1)), r2(v + (q === "x" ? k * LUGAR : 0)), n === p.cam[q].length - 1 && !ult ? "mantener" : i || "suave"])));
    t += p.dur;
});
const escena = {tipo: "escena", nombre: "0. Galería", duracion: t, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo: {papel: {intensidad: 0.16, fibras: 0.5, escala: 1}},
    camara: {tamano: [720, 1280], centro: [360, 640], claves: K}, objetos: objetos.map(limpia), efectos: [], dialogos};
fs.writeFileSync(path.join(DIR, "galeria.json"), JSON.stringify(escena));
let ini = 0; console.log("galeria.json", t, "ms;", planos.map((p) => { const s = `${p.titulo.split(" ·")[0]}@${ini}`; ini += p.dur; return s; }).join(" "));
