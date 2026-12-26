// «Sin remitente», fase 2 (prueba de estilo): el gancho (escena 1, 10 s) en vector con luz y tres variantes de la noche y
// del hilo. Nochebuena de verano en una terraza: estrellas, guirnaldas, techos con ventanas encendidas. Dos personas de perfil:
// quien regala (izquierda) le da una caja con lazo dorado a la otra; en la segunda frase aparece un hilo rojo que va de la caja
// al dedo de quien la dio, cuelga y se tensa cuando la otra persona la acerca a su pecho.
//   node herramientas/ejemplos/remitente/gancho.mjs [V1 V2 V3]  ->  escena_V1.json ...
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, rad2, pista, curva, sv, r1, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {azar, resplandor, vineta, sombraPiso} from "../comun/luz.mjs";
import {personaLuz} from "../comun/persona_luz.mjs";
import {manoLuz} from "../vuelo143/lugares.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- variantes: color de la noche y forma del hilo
const VAR = {
    V1: {nombre: "Sin remitente · V1. Noche azul", cielo: [[0, "#081226"], [0.55, "#14284e"], [1, "#2c4372"]], techos: "#0a1224", ventana: "#ffc46a",
        piso: ["#1a2236", "#0c1120"], bombilla: "255,190,110", hilo: {color: "#d8232f", grueso: 2.4, brillo: 0.45}},
    V2: {nombre: "Sin remitente · V2. Índigo tibio", cielo: [[0, "#120c2a"], [0.55, "#2a1f50"], [1, "#5b3a63"]], techos: "#140d24", ventana: "#ffb35c",
        piso: ["#241c34", "#110c1c"], bombilla: "255,175,95", hilo: {color: "#e0303a", grueso: 3.2, brillo: 0.75}},
    V3: {nombre: "Sin remitente · V3. Noche profunda", cielo: [[0, "#03050c"], [0.6, "#0b1530"], [1, "#16244a"]], techos: "#04070f", ventana: "#ffd27a",
        piso: ["#111624", "#05070d"], bombilla: "255,205,130", hilo: {color: "#ff2a36", grueso: 1.8, brillo: 0.25}}};

const DUR = 10000, PISO = 1080, E_P = 1.45;
// la voz (estimada hasta tener la toma): frase 1 de 0,3 a 3,4 s; frase 2 de 4,2 a 9,2 s ("hilo" ~6,6 s, "mano" ~8,6 s)
const T_HILO = 4600, T_TENSO = 7400, T_DA = 2400, T_TOMA = 3400;
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
const ent = (t, a, b) => sv((t - a) / (b - a));          // 0 -> 1 suave entre a y b

// ---------------------------------------------------------------- ropa de verano
const QUIEN = {piel: "#e2a882", pielSombra: "#a86e58", labios: "#b0605a", iris: "#2a1a14", pelo: "#2a1d18", peloLuz: "#6a4a34", peloTipo: "corto",
    ropa: "#5f86b8", ropaSombra: "#2e4468", pantalon: "#3a3f4e", pantalonSombra: "#1c1f2a", zapatos: "#2a2224"};
const OTRA = {piel: "#c98e6a", pielSombra: "#8a5a48", labios: "#a04a4a", iris: "#2a1a14", pelo: "#1a1210", peloLuz: "#5a3a2a", peloTipo: "largo",
    ropa: "#e0876a", ropaSombra: "#8a4038", pantalon: "#4a3a48", pantalonSombra: "#241a24", zapatos: "#3a2a2a"};

// ---------------------------------------------------------------- el fondo: cielo, estrellas, techos, guirnaldas, baranda
function fondo(V, d) {
    const estrellas = Array.from({length: 46}, (_, i) => { const x = r1(azar(i) * 720), y = r1(60 + azar(i + 50) * 560), r = r1(0.8 + azar(i + 99) * 1.6);
        return C(`estrella${i}`, x, y, r, "#fff6e0", 8, {mezcla: "suma", claves: {opacidad: pista(d, (t) => r1((0.55 + 0.45 * Math.sin(t / (500 + 400 * azar(i + 7)) + i)) * 100) / 100, 100)}}); });
    // techos del barrio con ventanas encendidas (lejos, un poco borrosos)
    const casas = [[-40, 760, 170, 120], [120, 790, 150, 90], [260, 740, 140, 140], [390, 780, 160, 100], [540, 750, 210, 130]];
    const techos = casas.flatMap(([x, y, w, h], i) => [P(`techo${i}`, [[x, y], [x + w / 2, y - 46], [x + w, y], [x + w, y + h + 200], [x, y + h + 200]], V.techos),
        ...[0, 1].map((k) => R(`ventana${i}_${k}`, r1(x + w * (0.22 + 0.4 * k)), y + 22, r1(x + w * (0.22 + 0.4 * k) + 22), y + 48, V.ventana, {opacidad: azar(i * 3 + k) > 0.35 ? 0.85 : 0.15})),
    ]);
    const luces = casas.map(([x, y, w], i) => resplandor(`ventana${i}_luz`, x + w / 2, y + 36, 34, V.bombilla, 0.14));
    const palmera = G("palmera", [610, 800], [P("palmera_t", curva([[-6, 0], [6, 0], [12, -170], [2, -176]], 5), V.techos),
        ...[-70, -30, 10, 50, 95].map((a, k) => P(`palmera_h${k}`, curva([[0, 0], [60, -14], [120, 8], [62, -4]], 5), V.techos, {en: [6, -172], rotacion: a}))]);
    // guirnalda: una curva que cuelga entre dos postes, con bombillas tibias que titilan despacio
    const guirnalda = (n, x0, y0, x1, y1, cuelga, k, alto) => { const pts = Array.from({length: 21}, (_, i) => { const u = i / 20; return [r1(x0 + (x1 - x0) * u), r1(y0 + (y1 - y0) * u + cuelga * 4 * u * (1 - u))]; });
        const cable = P(n + "_cable", [...pts, ...pts.slice().reverse().map(([x, y]) => [x, y + 2])], "#0a0a12");
        const focos = Array.from({length: k}, (_, i) => { const u = (i + 0.5) / k, x = r1(x0 + (x1 - x0) * u), y = r1(y0 + (y1 - y0) * u + cuelga * 4 * u * (1 - u) + 7);
            const op = pista(d, (t) => r1((0.75 + 0.25 * Math.sin(t / 700 + i * 1.3)) * 100) / 100, 100);
            return [resplandor(`${n}_luz${i}`, x, y, alto, V.bombilla, 0.32, {claves: {opacidad: op}}), E(`${n}_foco${i}`, x, y, 4.5, 6.5, "#ffe3a8", {claves: {opacidad: op}})]; }).flat();
        return [cable, ...focos]; };
    const baranda = [R("baranda", -40, 905, 760, 918, "#2a2030", {degradado: lin([0, 905], [0, 918], [[0, "#5a4250"], [1, "#1c141e"]])}),
        ...Array.from({length: 17}, (_, i) => R(`barrote${i}`, -20 + i * 46, 918, -14 + i * 46, 1000, "#1c141e"))];
    const piso = R("piso", -40, 1000, 760, 1400, V.piso[1], {degradado: lin([0, 1000], [0, 1300], [[0, V.piso[0]], [1, V.piso[1]]])});
    return [R("cielo", -400, -400, 1120, 1700, V.cielo[1][1], {degradado: lin([0, -100], [0, 900], V.cielo)}), ...estrellas,
        resplandor("brillo_ciudad", 360, 860, 520, V.bombilla, 0.12), G("barrio", [0, 0], [...techos, palmera], {desenfoque: 1.2}), ...luces,
        ...guirnalda("guir_lejos", -30, 520, 760, 470, 60, 14, 26), ...baranda, piso, ...guirnalda("guir", -40, 250, 760, 300, 120, 11, 46)];
}

// ---------------------------------------------------------------- el hilo: N tramos rectos que siguen una curva que cuelga
// de a (el dedo de quien regala) a b (la caja). cuelga(t) en px; aparece (t) de 0 a 1 crece desde el dedo hacia la caja.
function hilo(V, d, a, b, cuelga, aparece, vibra) {
    const N = 14, {color, grueso, brillo} = V.hilo;
    const punto = (t, u) => { const [ax, ay] = a(t), [bx, by] = b(t), s = cuelga(t) + vibra(t) * Math.sin(u * Math.PI * 3);
        return [ax + (bx - ax) * u, ay + (by - ay) * u + s * 4 * u * (1 - u)]; };
    const tramos = Array.from({length: N}, (_, i) => {
        const datos = (t) => { const v = aparece(t), u0 = i / N, u1 = (i + 1) / N, vis = Math.max(0, Math.min(1, v * N - i));
            const [x0, y0] = punto(t, u0), [x1, y1] = punto(t, u1), L = Math.hypot(x1 - x0, y1 - y0) * vis;
            return {x: x0, y: y0, rot: Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L: Math.max(0.1, L / 20), op: vis > 0 ? 1 : 0}; };
        const cl = {x: pista(d, (t) => r1(datos(t).x), 40), y: pista(d, (t) => r1(datos(t).y), 40), rotacion: pista(d, (t) => r1(datos(t).rot * 10) / 10, 40),
            escala_x: pista(d, (t) => Math.round(datos(t).L * 1000) / 1000, 40), opacidad: pista(d, (t) => datos(t).op, 40)};
        return G(`hilo${i}`, [0, 0], [R(`hilo${i}_r`, 0, -grueso / 2, 20.6, grueso / 2, color)], {pivote: [0, 0], claves: cl}); });
    const halo = G("hilo_halo", [0, 0], tramos.map((t) => ({...t, nombre: t.nombre + "_h", partes: [R(t.nombre + "_hr", 0, -grueso * 2, 20.6, grueso * 2, color)]})),
        {mezcla: "suma", desenfoque: 4, opacidad: brillo});
    return [halo, ...tramos];
}

// ---------------------------------------------------------------- la caja con lazo dorado
const caja = (n, d, pos) => G(n, [0, 0], [sombraPiso(n + "_s", 0, 40, 60, {opacidad: 0}),
    R(n + "_f", -40, -30, 40, 34, "#efe6d4", {degradado: lin([-40, 0], [40, 0], [[0, "#b8ab96"], [0.6, "#f4ecdc"], [1, "#fff8ea"]])}),
    R(n + "_cinta_v", -6, -30, 6, 34, "#d8a63a", {degradado: lin([-6, 0], [6, 0], [[0, "#9a6e1e"], [0.5, "#ffd977"], [1, "#b8862a"]])}),
    R(n + "_cinta_h", -40, -2, 40, 8, "#c99a34"),
    P(n + "_lazo_i", curva([[0, -30], [-22, -48], [-26, -36], [-8, -30]], 5), "#e8b84a"), P(n + "_lazo_d", curva([[0, -30], [22, -50], [27, -37], [8, -30]], 5), "#f2c75a"),
    C(n + "_nudo", 0, -31, 5, "#ffd977", 12), E(n + "_brillo", 14, -12, 16, 5, "#ffffff", {mezcla: "suma", opacidad: 0.35, desenfoque: 2})],
    {claves: {x: pista(d, (t) => r1(pos(t)[0]), 40), y: pista(d, (t) => r1(pos(t)[1]), 40)}});

function escena1(clave) {
    const V = VAR[clave];
    const XQ = 165, XO = 560;
    // brazo de quien regala: extendido con la caja; al soltarla baja un poco (pero el dedo sigue adelante, con el hilo)
    const rotQ = (t) => -76 + 40 * ent(t, T_TOMA, T_TOMA + 1400);
    // brazo de la otra persona: se estira para recibir y despues acerca la caja a su pecho
    const rotO = (t) => -22 - 54 * ent(t, 600, T_DA) + 48 * ent(t, T_TOMA + 300, T_TOMA + 2600);
    const paso = (t) => r1(60 * ent(t, T_TOMA + 200, T_TOMA + 2400));   // la otra persona da un paso atras con la caja
    const manoQ = (t) => manoLuz(XQ, PISO, E_P, rotQ(t));
    const manoO = (t) => { const [hx, hy] = manoLuz(XO, PISO, E_P, rotO(t)); return [XO - (hx - XO) + paso(t), hy]; };   // espejo
    const pos = (t) => { const [qx, qy] = manoQ(t), [ox, oy] = manoO(t), u = ent(t, T_DA, T_TOMA);
        return [qx + 38 + (ox - 38 - qx - 38) * u, qy + 6 + (oy - qy) * u]; };
    const planos = [{dur: DUR, objs: (d) => {
        const quien = personaLuz("quien", QUIEN, {d, x: XQ, y: PISO, e: E_P, brazos: {del: {rot: rotQ, puno: true}}, parpadeos: [1800, 6200], borde: "#ffd8a0"});
        const otra = [G("otra_paso", [0, 0], personaLuz("otra", OTRA, {d, x: XO, y: PISO, e: E_P, espejo: true, brazos: {del: {rot: rotO, puno: true}}, parpadeos: [2600, 7400], borde: "#ffd8a0", fase: 900}), {claves: {x: pista(d, paso, 50)}})];
        const dedo = (t) => { const [x, y] = manoQ(t); return [x + 9, y - 4]; };
        const borde = (t) => { const [x, y] = pos(t); return [x - 40, y - 2]; };
        const hilos = hilo(V, d, dedo, borde, (t) => r1(70 * (1 - ent(t, T_HILO + 1200, T_TENSO)) + 4),
            (t) => ent(t, T_HILO, T_HILO + 900), (t) => (t > T_TENSO && t < T_TENSO + 700 ? 3 * Math.sin((t - T_TENSO) / 35) * (1 - (t - T_TENSO) / 700) : 0));
        const nudo = C("nudo_dedo", 0, 0, 3.4, V.hilo.color, 10, {claves: {x: pista(d, (t) => r1(dedo(t)[0]), 40), y: pista(d, (t) => r1(dedo(t)[1]), 40), opacidad: pista(d, (t) => (t > T_HILO ? 1 : 0), 50)}});
        return [...fondo(V, d), caja("caja", d, pos), ...otra, ...quien, ...hilos, nudo, vineta("vin", 0.5, [360, 760])];
    }, claves_cam: {x: [[0, 360], [3800, 360], [9600, 380]], y: [[0, 700], [3800, 720], [9600, 790]], zoom: [[0, 1], [3800, 1.06], [9600, 1.38]]}}];
    const textos = [sub("¿En qué momento un regalo\ndeja de ser un regalo?", 300, 3600), sub("Justo cuando, sin darnos cuenta,", 4200, 6400), sub("le dejamos un hilo\natado a nuestra mano.", 6500, 9600)];
    const {escena} = montar(V.nombre, planos, {dialogos: () => textos, estilo: ESTILO_ESCENA});
    return escena;
}

const pedidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VAR);
for (const k of pedidas) { const e = escena1(k); fs.writeFileSync(path.join(DIR, `escena_${k}.json`), JSON.stringify(e)); console.log(`escena_${k}.json`, e.duracion, "ms,", e.objetos.length, "objetos"); }
