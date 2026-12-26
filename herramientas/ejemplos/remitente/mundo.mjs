// «Sin remitente» (fase 3): el mundo en vector con luz, color V3 "noche profunda" (elegido el 2026-12-24).
// Nochebuena de verano: noche casi negra, estrellas, guirnaldas tibias, ventanas encendidas, ropa liviana.
// Cuadro vertical 720 x 1280; pies de las personas en PISO = 1080 (salvo que el lugar diga otra cosa).
// Lugares (devuelven listas de objetos; d = duracion del plano en ms):
//   terraza(d) · living(d) · esquina(d, {luzTacho}) · fondoBalanza(d) · plaza(d) · vereda(d, {puerta: (t) => 0..1})
// Objetos: caja(n, d, pos) · hilo(n, d, a, b, cuelga, aparece, vibra) · balanza(n, d, x, y, inclina) · frasco(n, d, x, y, lleno)
//   tacho(n, x, y) · mesa(n, x, y) · bicicleta(n, x, y, e, giro)
import {R, C, E, P, G, lin, rad2, pista, curva, sv, r1} from "../vuelo143/mundo.mjs";
import {azar, resplandor, vineta, sombraPiso} from "../comun/luz.mjs";

export const PISO = 1080, E_P = 1.45;
export const V = {cielo: [[0, "#03050c"], [0.6, "#0b1530"], [1, "#16244a"]], techos: "#04070f", ventana: "#ffd27a",
    piso: ["#111624", "#05070d"], bombilla: "255,205,130", calido: "255,170,90", hilo: {color: "#ff2a36", grueso: 1.8, brillo: 0.25}};
export const ent = (t, a, b) => sv((t - a) / (b - a));
const tit = (d, i, base = 0.75, a = 0.25, per = 700) => pista(d, (t) => r1((base + a * Math.sin(t / per + i * 1.3)) * 100) / 100, 100);

// ================================================================ piezas del cielo y la noche
export const cielo = (n = "cielo") => R(n, -400, -400, 1120, 1700, V.cielo[1][1], {degradado: lin([0, -100], [0, 900], V.cielo)});
export const estrellas = (d, k = 46, y0 = 60, y1 = 620, sem = 0) => Array.from({length: k}, (_, j) => { const i = j + sem, x = r1(azar(i) * 720), y = r1(y0 + azar(i + 50) * (y1 - y0)), r = r1(0.8 + azar(i + 99) * 1.6);
    return C(`estrella${j}`, x, y, r, "#fff6e0", 8, {mezcla: "suma", claves: {opacidad: pista(d, (t) => r1((0.55 + 0.45 * Math.sin(t / (500 + 400 * azar(i + 7)) + i)) * 100) / 100, 100)}}); });
// guirnalda que cuelga entre dos puntos; bombillas tibias que titilan despacio
export const guirnalda = (n, d, x0, y0, x1, y1, cuelga, k, alto, {cable = "#0a0a12", a = 0.32} = {}) => {
    const y = (u) => y0 + (y1 - y0) * u + cuelga * 4 * u * (1 - u), pts = Array.from({length: 21}, (_, i) => [r1(x0 + (x1 - x0) * i / 20), r1(y(i / 20))]);
    const focos = Array.from({length: k}, (_, i) => { const u = (i + 0.5) / k, fx = r1(x0 + (x1 - x0) * u), fy = r1(y(u) + 7), op = tit(d, i);
        return [resplandor(`${n}_luz${i}`, fx, fy, alto, V.bombilla, a, {claves: {opacidad: op}}), E(`${n}_foco${i}`, fx, fy, 4.5, 6.5, "#ffe3a8", {claves: {opacidad: op}})]; }).flat();
    return [P(n + "_cable", [...pts, ...pts.slice().reverse().map(([px, py]) => [px, py + 2])], cable), ...focos]; };
// techos del barrio a lo lejos (borrosos) con ventanas; las luces van FUERA del grupo borroso (si no, salen como discos)
export function barrio(n, d, casas, {palmera = null, desenfoque = 1.2, abajo = null} = {}) {
    const techos = casas.flatMap(([x, y, w, h], i) => [P(`${n}_techo${i}`, [[x, y], [x + w / 2, y - 46], [x + w, y], [x + w, abajo || y + h + 400], [x, abajo || y + h + 400]], V.techos),
        ...[0, 1].map((k) => R(`${n}_ventana${i}_${k}`, r1(x + w * (0.22 + 0.4 * k)), y + 22, r1(x + w * (0.22 + 0.4 * k) + 22), y + 48, V.ventana, {opacidad: azar(i * 3 + k) > 0.35 ? 0.85 : 0.15}))]);
    const palm = palmera ? [G(`${n}_palmera`, palmera, [P(`${n}_palmera_t`, curva([[-6, 0], [6, 0], [12, -170], [2, -176]], 5), V.techos),
        ...[-70, -30, 10, 50, 95].map((a, k) => P(`${n}_palmera_h${k}`, curva([[0, 0], [60, -14], [120, 8], [62, -4]], 5), V.techos, {en: [6, -172], rotacion: a}))])] : [];
    return [G(n, [0, 0], [...techos, ...palm], {desenfoque}), ...casas.map(([x, y, w], i) => resplandor(`${n}_luz${i}`, x + w / 2, y + 36, 34, V.bombilla, 0.14))];
}
export const piso = (n, y, c = V.piso) => R(n, -400, y, 1120, 1700, c[1], {degradado: lin([0, y], [0, y + 300], [[0, c[0]], [1, c[1]]])});

// ================================================================ el hilo: N tramos rectos sobre una curva que cuelga
// a(t), b(t): extremos (dedo y caja); cuelga(t) px; aparece(t) 0..1 (crece de a hacia b); vibra(t) px de temblor
export function hilo(n, d, a, b, cuelga, aparece = () => 1, vibra = () => 0) {
    const N = 14, {color, grueso} = V.hilo;
    const punto = (t, u) => { const [ax, ay] = a(t), [bx, by] = b(t), s = cuelga(t) + vibra(t) * Math.sin(u * Math.PI * 3);
        return [ax + (bx - ax) * u, ay + (by - ay) * u + s * 4 * u * (1 - u)]; };
    return Array.from({length: N}, (_, i) => {
        const datos = (t) => { const vis = Math.max(0, Math.min(1, aparece(t) * N - i)), [x0, y0] = punto(t, i / N), [x1, y1] = punto(t, (i + 1) / N);
            return {x: x0, y: y0, rot: Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L: Math.max(0.1, Math.hypot(x1 - x0, y1 - y0) * vis / 20), op: vis > 0 ? 1 : 0}; };
        return G(`${n}${i}`, [0, 0], [R(`${n}${i}_r`, 0, -grueso / 2, 20.6, grueso / 2, color)], {pivote: [0, 0], claves: {x: pista(d, (t) => r1(datos(t).x), 40),
            y: pista(d, (t) => r1(datos(t).y), 40), rotacion: pista(d, (t) => r1(datos(t).rot * 10) / 10, 40), escala_x: pista(d, (t) => Math.round(datos(t).L * 1000) / 1000, 40),
            opacidad: pista(d, (t) => datos(t).op, 40)}}); });
}

// ================================================================ objetos
// la caja con lazo dorado; pos(t) -> [x, y] del centro (o fija con [x, y]); brillo: luz propia (escena 5) 0..1
export const caja = (n, d, pos, {e = 1, brillo = null} = {}) => { const p = typeof pos === "function" ? pos : () => pos;
    const luz = brillo ? [resplandor(n + "_luz", 0, 0, 110, V.calido, 0.5, {claves: {opacidad: pista(d, (t) => r1(brillo(t) * 100) / 100, 50)}})] : [];
    return G(n, [0, 0], [...luz,
        R(n + "_f", -40, -30, 40, 34, "#efe6d4", {degradado: lin([-40, 0], [40, 0], [[0, "#b8ab96"], [0.6, "#f4ecdc"], [1, "#fff8ea"]])}),
        R(n + "_cinta_v", -6, -30, 6, 34, "#d8a63a", {degradado: lin([-6, 0], [6, 0], [[0, "#9a6e1e"], [0.5, "#ffd977"], [1, "#b8862a"]])}),
        R(n + "_cinta_h", -40, -2, 40, 8, "#c99a34"),
        P(n + "_lazo_i", curva([[0, -30], [-22, -48], [-26, -36], [-8, -30]], 5), "#e8b84a"), P(n + "_lazo_d", curva([[0, -30], [22, -50], [27, -37], [8, -30]], 5), "#f2c75a"),
        C(n + "_nudo", 0, -31, 5, "#ffd977", 12), E(n + "_brillo", 14, -12, 16, 5, "#ffffff", {mezcla: "suma", opacidad: 0.35, desenfoque: 2})],
        {escala: e, claves: {x: pista(d, (t) => r1(p(t)[0]), 40), y: pista(d, (t) => r1(p(t)[1]), 40)}}); };

// balanza dorada: base, columna, cruz que se inclina (inclina(t) en grados, + baja el plato derecho) y dos platos colgados
export function balanza(n, d, x, y, inclina = () => 0, {izq = [], der = []} = {}) {
    const oro = (a, b) => lin([a, 0], [b, 0], [[0, "#7a5418"], [0.5, "#f4cf72"], [1, "#9a6a20"]]);
    const plato = (lado, s) => { const L = 190, colg = 150;
        // el plato cuelga siempre derecho: su grupo sigue la punta de la cruz sin girar
        const px = (t) => r1(s * L * Math.cos(inclina(t) * Math.PI / 180)), py = (t) => r1(s * L * Math.sin(inclina(t) * Math.PI / 180));
        return G(`${n}_plato_${lado}`, [0, 0], [P(`${n}_cad_${lado}a`, [[0, 0], [-62, colg], [-58, colg], [2, 4]], "#c9a24a"), P(`${n}_cad_${lado}b`, [[0, 0], [62, colg], [58, colg], [-2, 4]], "#c9a24a"),
            G(`${n}_carga_${lado}`, [0, colg - 4], lado === "i" ? izq : der),   // lo que va en el plato (en un grupo: las claves de la caja no pisan el corrimiento)
            E(`${n}_plato_${lado}_f`, 0, colg + 4, 74, 12, "#d8b058", {degradado: oro(-74, 74)})],
            {claves: {x: pista(d, px, 40), y: pista(d, py, 40)}}); };
    return G(n, [x, y], [sombraPiso(n + "_s", 0, 330, 160, {opacidad: 0.5}),
        P(n + "_base", curva([[-110, 330], [110, 330], [70, 300], [-70, 300]], 4), "#b8902e", {degradado: oro(-110, 110)}),
        R(n + "_col", -9, -10, 9, 300, "#c9a24a", {degradado: oro(-9, 9)}),
        G(n + "_cruz", [0, 0], [R(n + "_cruz_b", -196, -6, 196, 6, "#d8b058", {degradado: lin([0, -6], [0, 6], [[0, "#ffe7a0"], [1, "#8a6420"]])})],
            {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(inclina(t) * 10) / 10, 40)}}),
        plato("i", -1), plato("d", 1), C(n + "_eje", 0, 0, 12, "#ffe08a", 18, {degradado: rad2(12, [[0, "#fff4c8"], [1, "#a8781e"]])}),
        resplandor(n + "_luz", 0, 80, 300, V.calido, 0.12)]);
}

// espejo ovalado con marco dorado y un reflejo que pasa (el "aplauso" que esperamos de vuelta)
export const espejo = (n, d, x, y, e = 1) => G(n, [x, y], [E(n + "_marco", 0, 0, 40, 54, "#c9a24a", {degradado: lin([-40, 0], [40, 0], [[0, "#7a5418"], [0.5, "#f4cf72"], [1, "#9a6a20"]])}),
    E(n + "_vidrio", 0, 0, 33, 47, "#8fa6c8", {degradado: lin([0, -47], [0, 47], [[0, "#c8d8f0"], [1, "#4a5a7a"]])}),
    E(n + "_reflejo", -10, 0, 6, 34, "#ffffff", {mezcla: "suma", opacidad: 0.5, desenfoque: 2, claves: {x: pista(d, (t) => r1(-14 + 28 * ((t % 2400) / 2400)))}})], {escala: e});

// frasco de colecta: vidrio, monedas que suben de nivel con lleno(t) 0..1
export function frasco(n, d, x, y, lleno = () => 0.3, e = 1) {
    // apiladas en filas desde el fondo (5 por fila, un poco corridas); el degradado de una elipse va en coordenadas locales
    const monedas = Array.from({length: 40}, (_, i) => { const u = i / 40, fila = Math.floor(i / 5), mx = r1(-44 + (i % 5) * 22 + (fila % 2) * 9 + (azar(i + 3) - 0.5) * 6), my = r1(122 - fila * 9 - azar(i) * 3);
        return E(`${n}_m${i}`, mx, my, 12, 4.5, azar(i) > 0.5 ? "#e0b84a" : "#c0c4cc", {degradado: lin([-12, 0], [12, 0], azar(i) > 0.5 ? [[0, "#9a7420"], [1, "#ffe08a"]] : [[0, "#7a7e88"], [1, "#eef0f4"]]),
            claves: {opacidad: pista(d, (t) => (lleno(t) > u ? 1 : 0), 50)}}); });
    return G(n, [x, y], [sombraPiso(n + "_s", 0, 130, 80, {opacidad: 0.6}), ...monedas,
        P(n + "_vidrio", curva([[-66, -60], [66, -60], [70, 120], [56, 132], [-56, 132], [-70, 120]], 4), "rgba(180,210,240,0.16)"),
        R(n + "_brillo", 38, -40, 48, 110, "#ffffff", {mezcla: "suma", opacidad: 0.25, desenfoque: 3}),
        R(n + "_tapa", -60, -78, 60, -58, "#6a5a4a", {degradado: lin([0, -78], [0, -58], [[0, "#9a8a7a"], [1, "#3a2e26"]])}),
        R(n + "_ranura", -24, -72, 24, -66, "#1a1410"), R(n + "_etiqueta", -50, 6, 50, 58, "#efe2c4", {degradado: lin([-50, 0], [50, 0], [[0, "#d8c8a4"], [0.5, "#f6ecd2"], [1, "#d0c09c"]])}),
        // en la etiqueta, el dibujo de una bicicleta (para que se entienda para que es la colecta)
        ...[-22, 22].flatMap((cx, k) => [C(`${n}_bici_r${k}`, cx, 40, 11, "#2a4a8a", 18), C(`${n}_bici_h${k}`, cx, 40, 8, "#efe2c4", 18)]),
        P(n + "_bici_cuadro", [[-22, 40], [-4, 22], [16, 22], [22, 40], [18, 40], [14, 26], [-3, 26], [-17, 42]], "#c83a3a"),
        R(n + "_bici_asiento", -10, 16, 0, 20, "#2a2a2a"), R(n + "_bici_manubrio", 12, 16, 22, 19, "#2a2a2a"), R(n + "_rotulo", -30, 10, 30, 13, "#8a7a5a")], {escala: e});
}

// fondo del plano del frasco: la plaza de dia, fuera de foco (manchas de verde y sol) y una mesa con mantel cuadrillé
export function fondoFrasco(d, mesaY) {
    const manchas = Array.from({length: 16}, (_, i) => C(`bokeh${i}`, r1(azar(i + 2) * 760 - 20), r1(120 + azar(i + 9) * 700), r1(40 + azar(i + 4) * 70),
        ["#6ab84a", "#2e7a36", "#f0d070", "#9ad0f0", "#e8443a"][i % 5], 24, {opacidad: 0.35 + 0.25 * azar(i), desenfoque: 18}));
    const luces = Array.from({length: 10}, (_, i) => C(`bokeh_l${i}`, r1(azar(i + 21) * 720), r1(160 + azar(i + 27) * 560), r1(14 + azar(i + 5) * 18), "#fff4c8", 20,
        {mezcla: "suma", desenfoque: 4, claves: {opacidad: tit(d, i, 0.35, 0.2, 800)}}));
    const cuadros = [];
    for (let j = 0; j < 7; j++) cuadros.push(R(`mantel_f${j}`, -400, mesaY + 10 + j * 46, 1120, mesaY + 10 + j * 46 + 22, "rgba(200,60,60,0.35)"));
    // rayas hacia el fondo: se juntan hacia el centro (perspectiva), mas anchas adelante
    for (let j = -12; j <= 12; j++) cuadros.push(P(`mantel_c${j + 12}`, [[360 + j * 44, mesaY], [360 + j * 44 + 20, mesaY], [360 + j * 96 + 44, mesaY + 400], [360 + j * 96, mesaY + 400]], "rgba(200,60,60,0.35)"));
    return [R("fondo", -400, -400, 1120, 1700, "#b8d4a0", {degradado: lin([0, 0], [0, 1000], [[0, "#cfe6f0"], [0.45, "#a8cc88"], [1, "#e8d4a8"]])}), ...manchas, ...luces,
        R("mantel", -400, mesaY, 1120, 1700, "#f2ead8", {degradado: lin([0, mesaY], [0, mesaY + 300], [[0, "#fff8e8"], [1, "#d8cdb4"]])}), ...cuadros,
        R("mantel_luz", -400, mesaY, 1120, mesaY + 6, "#ffffff", {opacidad: 0.6})];
}

// mano de cerca que mete una moneda: manga con puño, muñeca, palma, dedos doblados y el pulgar que aprieta la moneda (o un
// billete doblado). El brazo sale hacia arriba; el que llama gira el grupo para que entre en diagonal.
export function manoCerca(n, piel, manga, {reloj = false, billete = false, moneda = "#e0b84a", sombra = "#00000033", tieneMoneda = null} = {}) {
    const osc = "rgba(0,0,0,0.18)";
    return [R(n + "_manga", -19, -420, 19, -44, manga, {degradado: lin([-19, 0], [19, 0], [[0, manga], [0.6, manga], [1, "#00000055"]])}),
        R(n + "_manga_sombra", 6, -420, 19, -44, osc),
        R(n + "_puno", -21, -52, 21, -38, manga, {degradado: lin([0, -52], [0, -38], [[0, manga], [1, "#1a1a1a"]])}),
        R(n + "_muneca", -13, -40, 13, -18, piel),
        ...(reloj ? [R(n + "_reloj_c", -14, -36, 14, -28, "#3a2a1a"), R(n + "_reloj", -7, -38, 7, -26, "#d8c070")] : []),
        E(n + "_palma", 0, -6, 20, 19, piel),
        E(n + "_palma_sombra", 7, -2, 11, 14, "rgba(0,0,0,0.09)"),
        // dedos doblados hacia adentro (se ven los nudillos), y el indice y el pulgar que sostienen la moneda abajo
        ...[[-11, 8], [-1, 11], [9, 9]].map(([fx, fy], k) => E(`${n}_dedo${k}`, fx, fy, 6.5, 8, piel)),
        ...[[-11, 4], [-1, 7], [9, 5]].map(([fx, fy], k) => E(`${n}_nudillo${k}`, fx, fy, 3, 1.6, osc)),
        ...(billete
            ? [G(n + "_billete", [2, 24], [R(n + "_billete_f", -16, -7, 16, 7, "#6a9a6a", {degradado: lin([-16, 0], [16, 0], [[0, "#4a7a4a"], [1, "#a8d4a0"]])}), R(n + "_billete_d", -16, -1, 16, 1, "#3a6a3a")],
                {pivote: [0, 0], rotacion: 70, ...(tieneMoneda ? {claves: {opacidad: tieneMoneda}} : {})})]
            : [C(n + "_moneda", 2, 26, 8, moneda, 14, {degradado: lin([-8, 0], [8, 0], [[0, "#9a7420"], [1, "#ffe08a"]]), ...(tieneMoneda ? {claves: {opacidad: tieneMoneda}} : {})})]),
        E(n + "_indice", 10, 22, 6, 9, piel),
        E(n + "_pulgar", -8, 22, 6, 10, piel), E(n + "_una", -8, 28, 3, 2.4, "#f6e0d0")];
}

// tacho de basura metálico con tapa entreabierta
export const tacho = (n, x, y, e = 1) => G(n, [x, y], [sombraPiso(n + "_s", 0, 0, 70, {opacidad: 0.6}),
    P(n + "_cuerpo", [[-46, -150], [46, -150], [38, 0], [-38, 0]], "#4a5260", {degradado: lin([-46, 0], [46, 0], [[0, "#2a3038"], [0.55, "#6a7484"], [1, "#2e343e"]])}),
    ...[0, 1, 2].map((k) => R(`${n}_aro${k}`, -46 + k * 3, -118 + k * 44, 46 - k * 3, -112 + k * 44, "#2a3038")),
    P(n + "_tapa", [[-54, -152], [52, -170], [54, -162], [-52, -144]], "#5a6474")], {escala: e});

// mesa sencilla con mantel, pan, una fuente y velas
export const mesa = (n, d, x, y, e = 1) => G(n, [x, y], [sombraPiso(n + "_s", 0, 0, 200, {opacidad: 0.5}),
    R(n + "_pata1", -170, -120, -156, 0, "#3a2418"), R(n + "_pata2", 156, -120, 170, 0, "#3a2418"),
    P(n + "_mantel", [[-200, -140], [200, -140], [214, -60], [-214, -60]], "#e8dcc4", {degradado: lin([0, -140], [0, -60], [[0, "#fff4dc"], [1, "#b8a88c"]])}),
    E(n + "_fuente", -60, -150, 70, 16, "#c8b8a0"), E(n + "_comida", -60, -160, 50, 14, "#c8742e", {degradado: lin([0, -174], [0, -146], [[0, "#f0a050"], [1, "#8a4418"]])}),
    E(n + "_pan", 80, -152, 36, 14, "#d89a4a", {degradado: lin([0, -166], [0, -138], [[0, "#f4c27a"], [1, "#9a5a22"]])}),
    ...[-150, 150].flatMap((vx, k) => [R(`${n}_vela${k}`, vx - 5, -200, vx + 5, -140, "#f4ecd8"),
        E(`${n}_llama${k}`, vx, -210, 4, 9, "#ffd27a", {claves: {escala_y: pista(d, (t) => r1((1 + 0.15 * Math.sin(t / 90 + k)) * 100) / 100, 50)}}),
        resplandor(`${n}_llama${k}_luz`, vx, -210, 90, V.calido, 0.35, {claves: {opacidad: tit(d, k, 0.8, 0.2, 120)}})])], {escala: e});

// bicicleta de perfil (mira a la derecha); giro(t) en grados de las ruedas y la biela
export function bicicleta(n, d, x, y, e = 1, giro = () => 0) {
    // la llanta es un aro de 28 tramos: entre los rayos se ve el fondo (regla 59)
    const aro = (k, r, g, color) => Array.from({length: 28}, (_, i) => { const a = i * 360 / 28, L = r1(2 * Math.PI * r / 28 + 1.2);
        return R(`${n}_rueda${k}_a${i}`, -L / 2, -g / 2, L / 2, g / 2, color, {en: [r1(r * Math.cos(a * Math.PI / 180)), r1(r * Math.sin(a * Math.PI / 180))], rotacion: r1(a + 90)}); });
    const rueda = (k, cx) => G(`${n}_rueda${k}`, [cx, -42], [...aro(k, 39.5, 6, "#15171c"), ...aro(k + "l", 35.8, 1.6, "#9a9ea8"),
        ...[0, 45, 90, 135].map((a) => R(`${n}_rueda${k}_r${a}`, -36, -0.7, 36, 0.7, "#8a8e98", {rotacion: a})), C(`${n}_rueda${k}_c`, 0, 0, 4, "#c0c4cc", 10)],
        {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(giro(t) % 360), 40)}});
    const tubo = (a, b, c = "#d8343c") => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
        return R(`${n}_t${a[0]}_${b[0]}`, 0, -3, r1(L), 3, c, {en: a, rotacion: r1(ang)}); };
    return G(n, [x, y], [rueda(0, -62), rueda(1, 62), tubo([-62, -42], [-8, -40]), tubo([-8, -40], [-26, -96]), tubo([-26, -96], [44, -92]), tubo([44, -92], [62, -42]),
        tubo([-62, -42], [-26, -96]), tubo([-8, -40], [44, -92]), R(`${n}_asiento`, -40, -104, -12, -97, "#1a1a1e"), tubo([44, -92], [48, -112], "#2a2a30"),
        R(`${n}_manubrio`, 40, -118, 62, -112, "#2a2a30"),
        G(`${n}_biela`, [-8, -40], [R(`${n}_biela_b`, -16, -2, 16, 2, "#8a8e98"), R(`${n}_pedal_a`, 12, -2, 22, 3, "#2a2a30"), R(`${n}_pedal_b`, -22, -3, -12, 2, "#2a2a30")],
            {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1((giro(t) * 0.6) % 360), 40)}})], {escala: e});
}

// ================================================================ lugares
export function terraza(d) {
    return [cielo(), ...estrellas(d), resplandor("brillo_ciudad", 360, 860, 520, V.bombilla, 0.12),
        ...barrio("barrio", d, [[-40, 760, 170, 120], [120, 790, 150, 90], [260, 740, 140, 140], [390, 780, 160, 100], [540, 750, 210, 130]], {palmera: [610, 800]}),
        ...guirnalda("guir_lejos", d, -30, 520, 760, 470, 60, 14, 26),
        R("baranda", -40, 905, 760, 918, "#2a2030", {degradado: lin([0, 905], [0, 918], [[0, "#5a4250"], [1, "#1c141e"]])}),
        ...Array.from({length: 17}, (_, i) => R(`barrote${i}`, -20 + i * 46, 918, -14 + i * 46, 1000, "#1c141e")),
        piso("piso", 1000), ...guirnalda("guir", d, -40, 250, 760, 300, 120, 11, 46),
        // ambientacion (fase 6): la mesita de la Nochebuena afuera, una silla plegable y una planta
        G("t_mesa", [40, 1000], [R("t_mesa_pata", -4, -70, 4, 0, "#2a1a14"), E("t_mesa_tapa", 0, -72, 46, 8, "#5a3a26"), R("t_sidra", -18, -118, -8, -76, "#2a6a3a"), R("t_sidra_c", -16, -130, -10, -118, "#2a6a3a"),
            ...[6, 22].flatMap((x, k) => [P(`t_copa${k}`, [[x - 5, -96], [x + 5, -96], [x + 1, -84], [x - 1, -84]], "rgba(230,240,255,0.55)"), R(`t_copa${k}_p`, x - 0.8, -84, x + 0.8, -76, "rgba(230,240,255,0.55)")]),
            resplandor("t_mesa_luz", 0, -100, 60, V.calido, 0.15)]),
        G("t_silla", [-40, 1000], [R("t_silla_resp", -4, -120, 4, -40, "#3a2a2a", {rotacion: -8}), R("t_silla_asiento", -6, -48, 44, -40, "#4a3434"), R("t_silla_pata", 30, -40, 36, 0, "#3a2a2a", {rotacion: 10})]),
        G("t_planta", [680, 1000], [P("t_maceta", [[-30, -50], [30, -50], [22, 0], [-22, 0]], "#8a4a32"), ...[[-30, -120, -20], [0, -150, 0], [28, -118, 18], [-14, -100, -40], [16, -96, 40]].map(([x, y, r], k) =>
            G(`t_hoja${k}`, [0, -50], [E(`t_hoja${k}_f`, x * 0.5, (y + 50) * 0.5, 9, Math.abs(y + 50) * 0.5, "#1e4a2a")], {rotacion: r, pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(r + 2 * Math.sin(t / 800 + k)), 80)}}))])];
}

// cortina de tela (regla 64): pliegues verticales en franjas claras y oscuras que se juntan en el lazo, ruedo ondulado
// que se abre abajo, argollas en el barral; la brisa mece solo la parte de abajo del lazo, apenas
function cortinas(d) {
    const N = 5, LAZO = 300, RUEDO = 496;
    const arriba = (u) => 80 * u, lazo = (u) => -2 + 28 * u, abajo = (u) => -16 + 92 * u;
    const claro = ["#e2b486", "#d0a070", "#e8bc8e"], oscuro = ["#9a6e44", "#8a6240"];
    const franja = (pre, u0, u1, i, x0, x1, y0, y1, extra = []) => {
        const c = claro[i % 3], o = oscuro[i % 2];
        return P(pre, [[x0(u0), y0], [x0(u1), y0], ...extra, [x1(u1), y1], [x1(u0), y1]].map(([x, y]) => [r1(x), r1(y)]), c,
            {degradado: lin([x1(u0), 0], [x1(u1), 0], [[0, o], [0.45, c], [0.7, c], [1, o]])});
    };
    return [[14, 1, 0], [356, -1, 1]].map(([ax, sx, k]) => {
        const X = (fn) => (u) => sx * fn(u);
        const arr = [], baja = [];
        for (let i = 0; i < N; i++) {
            const u0 = i / N, u1 = (i + 1) / N;
            arr.push(franja(`cortina${k}_a${i}`, u0, u1, i, X(arriba), X(lazo), 0, LAZO));
            // abajo: el borde del ruedo baja en el medio de cada pliegue (onda)
            const um = (u0 + u1) / 2;
            const p = [[X(lazo)(u0), 0], [X(lazo)(u1), 0], [X(abajo)(u1), RUEDO - LAZO], [X(abajo)(um), RUEDO - LAZO + 12], [X(abajo)(u0), RUEDO - LAZO]].map(([x, y]) => [r1(x), r1(y)]);
            const c = claro[i % 3], o = oscuro[i % 2];
            baja.push(P(`cortina${k}_b${i}`, p, c, {degradado: lin([r1(X(abajo)(u0)), 0], [r1(X(abajo)(u1)), 0], [[0, o], [0.45, c], [0.7, c], [1, o]])}));
        }
        const argollas = Array.from({length: 6}, (_, j) => C(`cortina${k}_arg${j}`, r1(X(arriba)(j / 5)), 0, 5, "#3a2418", 10));
        const lm = X(lazo)(0.5);
        return G(`cortina${k}_o`, [0, 0], [G(`cortina${k}`, [ax, 282], [
            P(`cortina${k}_sombra`, [[X(arriba)(0), 0], [X(arriba)(1) + sx * 10, 0], [X(lazo)(1) + sx * 12, LAZO], [X(abajo)(1) + sx * 14, RUEDO], [X(abajo)(0), RUEDO]].map(([x, y]) => [r1(x), r1(y)]), "#140c10"),
            ...arr,
            G(`cortina${k}_baja`, [0, LAZO], baja, {pivote: [r1(lm), 0], claves: {rotacion: pista(d, (t) => r1(1.4 * Math.sin(t / 1100 + k * 2) * 10) / 10, 60)}}),
            R(`cortina${k}_lazo`, r1(Math.min(X(lazo)(0), X(lazo)(1)) - 4), LAZO - 8, r1(Math.max(X(lazo)(0), X(lazo)(1)) + 4), LAZO + 8, "#8a2a2a",
                {degradado: lin([0, LAZO - 8], [0, LAZO + 8], [[0, "#b84a3a"], [1, "#6a1a1a"]])}),
            C(`cortina${k}_borla`, r1(lm + sx * 2), LAZO + 22, 6, "#c8a040", 10),
            ...argollas])]);
    });
}

// living de noche: la ventana abierta (izquierda) con la noche y la guirnalda de afuera, la cortina que mueve la brisa,
// el arbol encendido (derecha), un sillon y una lampara. Luz tibia de adentro.
export function living(d) {
    const brisa = (k) => pista(d, (t) => r1(3 * Math.sin(t / 900 + k) * 10) / 10, 60);
    const arbol = G("arbol", [590, 1000], [R("arbol_tronco", -10, -40, 10, 0, "#3a2418"), R("arbol_maceta", -40, -40, 40, 10, "#7a3a2a", {degradado: lin([-40, 0], [40, 0], [[0, "#4a2018"], [1, "#a85a3a"]])}),
        ...[0, 1, 2, 3].map((k) => P(`arbol_capa${k}`, [[-150 + k * 28, -60 - k * 110], [0, -230 - k * 110], [150 - k * 28, -60 - k * 110]], "#123a2a",
            {degradado: lin([-150, 0], [150, 0], [[0, "#0a2418"], [0.6, "#1e5a3e"], [1, "#0e3022"]])})),
        P("arbol_estrella", curva([[0, -580], [8, -560], [28, -558], [12, -546], [18, -526], [0, -538], [-18, -526], [-12, -546], [-28, -558], [-8, -560]], 2), "#ffd977")]);
    const lucesArbol = Array.from({length: 22}, (_, i) => { const fila = Math.floor(i / 6), u = (i % 6) / 5, ancho = 130 - fila * 28, ax = r1(590 - ancho + 2 * ancho * u), ay = r1(950 - fila * 110 - 30 * Math.sin(u * Math.PI));
        const col = ["255,120,90", "255,205,130", "120,200,255", "255,160,220"][i % 4];
        return [resplandor(`arbol_luz${i}`, ax, ay, 26, col, 0.45, {claves: {opacidad: tit(d, i, 0.7, 0.3, 500)}}), C(`arbol_foco${i}`, ax, ay, 3.5, `rgb(${col})`, 8)]; }).flat();
    return [R("pared", -400, -400, 1120, 1700, "#2a1c22", {degradado: lin([0, 200], [0, 1100], [[0, "#1a1218"], [1, "#3a2628"]])}),
        // ventana con la noche de afuera
        R("ventana_noche", 40, 300, 330, 760, "#0b1530", {degradado: lin([0, 300], [0, 760], V.cielo)}), ...estrellas(d, 14, 320, 600, 300).map((s) => ({...s, nombre: "v_" + s.nombre})),
        ...barrio("v_barrio", d, [[40, 640, 110, 80], [150, 660, 100, 70], [250, 630, 80, 90]], {abajo: 760}),
        ...guirnalda("v_guir", d, 40, 420, 330, 440, 40, 6, 20),
        ...["v_marco_a", "v_marco_b"].map((m, k) => R(m, k ? 180 : 30, 290, k ? 190 : 340, k ? 770 : 300, "#4a3430")), R("v_marco_c", 30, 760, 340, 776, "#5a4038"), R("v_marco_i", 30, 290, 42, 776, "#4a3430"), R("v_marco_d", 328, 290, 340, 776, "#4a3430"),
        // cortinas a los dos lados de la ventana, con pliegues; la brisa las mece desde la barra (grupo adentro de otro: un
        // objeto suelto ignora el pivote)
        R("barral", 10, 278, 360, 286, "#2a1a14"),
        ...cortinas(d),
        resplandor("lampara_luz", 470, 560, 380, V.calido, 0.28), R("lampara_pie", 466, 580, 474, 1000, "#2a1a14"), P("lampara_pantalla", [[430, 520], [510, 520], [530, 590], [410, 590]], "#f0c88a", {degradado: lin([0, 520], [0, 590], [[0, "#fff0c8"], [1, "#c8904a"]])}),
        piso("piso", 1000, ["#3a2622", "#140c0c"]), P("alfombra", [[60, 1060], [660, 1060], [720, 1180], [0, 1180]], "#5a2a2a", {degradado: lin([0, 1060], [0, 1180], [[0, "#7a3a34"], [1, "#3a1818"]])}),
        // ambientacion (fase 6): sillon, cuadro, ventilador de techo (es verano) y regalos bajo el arbol
        G("l_sillon", [170, 1000], [R("l_sillon_resp", -150, -150, 150, -80, "#4a3a5a", {degradado: lin([0, -150], [0, -80], [[0, "#5a4a6a"], [1, "#3a2a48"]])}),
            R("l_sillon_asiento", -160, -84, 160, -40, "#5a4a6a"), ...[-1, 1].map((s, k) => R(`l_sillon_brazo${k}`, s * 160 - 22, -110, s * 160 + 22, -40, "#4a3a5a")),
            E("l_almohadon", -90, -100, 34, 24, "#c8784a"), ...[-140, 140].map((x, k) => R(`l_sillon_pata${k}`, x - 4, -40, x + 4, 0, "#1a1014"))]),
        R("l_cuadro_marco", 360, 330, 430, 420, "#6a4a2a"), R("l_cuadro_tela", 368, 338, 422, 412, "#3a6a8a", {degradado: lin([0, 338], [0, 412], [[0, "#e8a860"], [0.6, "#3a6a8a"], [1, "#2a4a3a"]])}),
        R("l_vent_barra", 356, -100, 364, 150, "#1a1014"), E("l_vent_motor", 360, 150, 18, 10, "#3a2a28"),
        G("l_vent", [360, 156], [G("l_vent_aspas", [0, 0], [0, 1, 2].map((k) => G(`l_vent_aspa${k}`, [0, 0], [E(`l_vent_aspa${k}_f`, 70, 0, 70, 9, "#5a4038")], {rotacion: k * 120, pivote: [0, 0]})),
            {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(t * 0.4), 40)}})], {claves: {escala_y: pista(d, () => 0.25, 1000)}}),
        resplandor("arbol_halo", 590, 760, 340, V.calido, 0.22), arbol, ...lucesArbol,
        ...[[540, 46, 34, "#c83a3a", "#f0c040"], [600, 38, 44, "#3a7ab8", "#f0f0e0"], [660, 50, 30, "#4aa060", "#e84a4a"]].flatMap(([x, w, h, c, cinta], k) =>
            [R(`l_regalo${k}`, x - w / 2, 1000 - h, x + w / 2, 1000, c), R(`l_regalo${k}_c`, x - 3, 1000 - h, x + 3, 1000, cinta), R(`l_regalo${k}_h`, x - w / 2, 1000 - h * 0.55, x + w / 2, 1000 - h * 0.55 + 5, cinta)]),
        vineta("vin", 0.45)];
}

// esquina de noche: farol con su cono de luz, pared, el tacho debajo; luzTacho(t) 0..1 apaga la luz de la caja (escena 5)
export function esquina(d) {
    return [cielo(), ...estrellas(d, 30), ...barrio("barrio", d, [[-60, 700, 220, 140], [420, 680, 340, 160]]),
        R("pared", 120, 560, 760, 1010, "#1a1820", {degradado: lin([120, 0], [760, 0], [[0, "#262230"], [1, "#0e0c14"]])}),
        ...Array.from({length: 9}, (_, i) => R(`ladrillo${i}`, 120, 600 + i * 46, 760, 602 + i * 46, "#121018")),
        piso("vereda", 1000, ["#24222a", "#08080c"]), R("cordon", -400, 1000, 1120, 1012, "#34323a"),
        R("farol_poste", 96, 380, 106, 1000, "#14141a"), P("farol_cabeza", [[80, 360], [122, 360], [116, 392], [86, 392]], "#20202a"),
        P("farol_cono", [[88, 392], [114, 392], [330, 1010], [-130, 1010]], "rgb(255,205,140)", {mezcla: "suma", opacidad: 0.09, desenfoque: 10}),
        resplandor("farol_luz", 101, 400, 160, V.bombilla, 0.5), resplandor("farol_piso", 101, 1010, 220, V.bombilla, 0.18),
        // ambientacion (fase 6): un negocio con la persiana baja, un afiche gastado, una ventanita encendida arriba y cables
        R("e_persiana", 430, 700, 720, 1000, "#4a4e58", {degradado: lin([0, 700], [0, 1000], [[0, "#5a606a"], [1, "#2a2e36"]])}),
        ...Array.from({length: 12}, (_, i) => R(`e_persiana_l${i}`, 430, 712 + i * 24, 720, 714 + i * 24, "#2a2e36")), R("e_persiana_caja", 420, 680, 730, 702, "#3a3e46"),
        P("e_afiche", [[196, 640], [282, 636], [286, 744], [200, 748]], "#d8c8a0"), R("e_afiche_a", 206, 652, 272, 690, "#c84a3a"), R("e_afiche_b", 206, 700, 272, 706, "#3a3430"), R("e_afiche_c", 206, 714, 250, 718, "#3a3430"),
        P("e_afiche_roto", [[262, 744], [286, 744], [282, 720]], "#1a1820"),
        R("e_ventanita", 560, 590, 640, 650, V.ventana, {degradado: lin([0, 590], [0, 650], [[0, "#ffe2a0"], [1, "#f0a050"]])}), resplandor("e_ventanita_luz", 600, 620, 90, V.calido, 0.25),
        P("e_cable1", [[106, 420], [420, 470], [760, 440], [760, 442], [420, 472], [106, 422]], "#0a0a10"), P("e_cable2", [[106, 440], [400, 500], [760, 480], [760, 482], [400, 502], [106, 442]], "#0a0a10"),
        tacho("tacho", 300, 1004), vineta("vin", 0.55)];
}

// fondo de la balanza: oscuro y sereno, polvo de luz que flota
export function fondoBalanza(d) {
    const polvo = Array.from({length: 30}, (_, i) => C(`polvo${i}`, r1(azar(i + 11) * 720), r1(200 + azar(i + 31) * 900), r1(1 + azar(i) * 2), "#ffe3b0", 8,
        {mezcla: "suma", claves: {y: pista(d, (t) => r1(200 + azar(i + 31) * 900 - t * (0.004 + 0.006 * azar(i)))), opacidad: tit(d, i, 0.5, 0.4, 900)}}));
    return [R("fondo", -400, -400, 1120, 1700, "#06080f", {degradado: {tipo: "radial", centro: [360, 620], radio: 900, colores: [[0, "#1a1e34"], [1, "#03040a"]]}}), ...polvo, vineta("vin", 0.6)];
}

// plaza de barrio: arboles, guirnaldas entre ellos, faroles, un banco y el camino; casas al fondo
export function plaza(d) {
    const arbolP = (n, x, y, s) => G(n, [x, y], [R(n + "_tronco", -9, -170, 9, 0, "#1c140e"), ...[[-60, -210, 90], [50, -230, 100], [0, -290, 110], [-20, -200, 80]].map(([cx, cy, r], k) =>
        C(`${n}_copa${k}`, cx, cy, r, "#0e2a1c", 28, {degradado: rad2(r, [[0, "#1e4a32"], [1, "#081a10"]])}))], {escala: s});
    return [cielo(), ...estrellas(d, 34, 60, 420), ...barrio("barrio", d, [[-40, 600, 200, 120], [160, 620, 160, 100], [330, 590, 180, 140], [520, 610, 220, 120]]),
        piso("cesped", 760, ["#0e2016", "#04080a"]), P("camino", [[300, 760], [420, 760], [760, 1300], [-60, 1300]], "#2a2630", {degradado: lin([0, 760], [0, 1300], [[0, "#2a2832"], [1, "#4a4450"]])}),
        arbolP("arbol1", 90, 830, 1.0), arbolP("arbol2", 640, 820, 1.1), arbolP("arbol3", 230, 770, 0.6), arbolP("arbol4", 500, 765, 0.55),
        ...guirnalda("guir1", d, 90, 640, 640, 610, 90, 12, 30), ...guirnalda("guir2", d, 230, 640, 500, 640, 40, 6, 20, {a: 0.25}),
        R("banco_asiento", 470, 900, 610, 912, "#5a3a26"), R("banco_resp", 470, 860, 610, 872, "#5a3a26"), R("banco_p1", 480, 912, 488, 950, "#1a1410"), R("banco_p2", 592, 912, 600, 950, "#1a1410"),
        ...[[40, 1080], [690, 1060]].flatMap(([fx, fy], k) => [R(`farol${k}_poste`, fx - 4, fy - 330, fx + 4, fy, "#14141a"), C(`farol${k}_globo`, fx, fy - 340, 14, "#ffe3a8", 16),
            resplandor(`farol${k}_luz`, fx, fy - 340, 120, V.bombilla, 0.4)]),
        vineta("vin", 0.5)];
}

// vereda frente a una casa: fachada, ventana encendida, puerta que se abre (puerta(t) 0..1) y su luz que inunda la vereda
export function vereda(d, {puerta = () => 0} = {}) {
    const ab = (t) => r1(puerta(t) * 100) / 100;
    return [cielo(), ...estrellas(d, 34, 60, 380), ...barrio("barrio", d, [[-80, 520, 200, 140], [560, 540, 260, 130]]),
        ...guirnalda("guir_vecino", d, 560, 560, 760, 590, 40, 6, 22), ...guirnalda("guir_vecino2", d, -60, 540, 120, 570, 30, 5, 22),
        P("fachada", [[100, 560], [360, 420], [620, 560], [620, 1000], [100, 1000]], "#2a2026", {degradado: lin([100, 0], [620, 0], [[0, "#3a2a30"], [1, "#1a1418"]])}),
        R("ventana_casa", 150, 640, 270, 760, V.ventana, {degradado: lin([0, 640], [0, 760], [[0, "#ffe2a0"], [1, "#f0a050"]])}), resplandor("ventana_casa_luz", 210, 700, 150, V.calido, 0.3),
        R("ventana_cruz_v", 207, 640, 213, 760, "#3a2a2a"), R("ventana_cruz_h", 150, 697, 270, 703, "#3a2a2a"),
        // el vano de la puerta (luz de adentro) y la hoja que gira hacia adentro (escala_x de 1 a 0,12)
        R("puerta_vano", 380, 720, 500, 1000, "#ffd890", {degradado: lin([0, 720], [0, 1000], [[0, "#ffe8b8"], [1, "#f0a850"]])}),
        G("puerta_hoja", [380, 720], [R("puerta_hoja_r", 0, 0, 120, 280, "#5a2e22", {degradado: lin([0, 0], [120, 0], [[0, "#3a1c14"], [1, "#7a4030"]])}), C("puerta_pomo", 104, 150, 5, "#e0b84a", 10),
            ...[0, 1].map((k) => R(`puerta_panel${k}`, 18, 24 + k * 130, 102, 120 + k * 130, "#4a2418"))], {pivote: [0, 0], claves: {escala_x: pista(d, (t) => r1(Math.max(0.12, 1 - 0.88 * ab(t)) * 100) / 100, 40)}}),
        P("puerta_luz_piso", [[380, 1000], [500, 1000], [640, 1300], [240, 1300]], "rgb(255,200,120)", {mezcla: "suma", desenfoque: 8, claves: {opacidad: pista(d, (t) => r1(0.4 * ab(t) * 100) / 100, 40)}}),
        resplandor("puerta_luz", 440, 900, 260, V.calido, 0.45, {claves: {opacidad: pista(d, (t) => ab(t), 40)}}),
        R("umbral", 360, 1000, 520, 1014, "#4a3a36"), piso("vereda", 1014, ["#22202a", "#08080c"]), R("cordon", -400, 1150, 1120, 1162, "#34323a"),
        vineta("vin", 0.5)];
}

// plaza de barrio DE DÍA (regla 61): verano, sol, pasto, camino, juegos, banderines y un arbolito de Navidad; la gente la pone la escena
export function plazaDia(d) {
    const copa = (n, x, y, s, c = ["#6ab84a", "#2e7a36"]) => G(n, [x, y], [R(n + "_tronco", -10, -170, 10, 0, "#6a4a30"),
        ...[[-62, -210, 92], [52, -232, 100], [0, -296, 112], [-20, -196, 80]].map(([cx, cy, r], k) => C(`${n}_copa${k}`, cx, cy, r, c[0], 28, {degradado: rad2(r, [[0, c[0]], [1, c[1]]])}))], {escala: s});
    const casa = (n, x, w, h, c) => [R(n, x, 640 - h, x + w, 640, c), P(n + "_techo", [[x - 10, 640 - h], [x + w / 2, 640 - h - 50], [x + w + 10, 640 - h]], "#b0503a"),
        ...[0, 1].map((k) => R(`${n}_v${k}`, x + 20 + k * (w - 70), 600 - h + 70, x + 50 + k * (w - 70), 600 - h + 110, "#9ad0f0"))];
    const banderines = (n, x0, y0, x1, y1, k) => Array.from({length: k}, (_, i) => { const u = (i + 0.5) / k, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + 40 * 4 * u * (1 - u);
        return G(`${n}${i}`, [x, y], [P(`${n}${i}_t`, [[-12, 0], [12, 0], [0, 26]], ["#e8443a", "#f0c030", "#3a9ad8", "#4ab85a", "#f07ab0"][i % 5])], {pivote: [0, 0], claves: {rotacion: pista(d, (t) => r1(4 * Math.sin(t / 500 + i)), 80)}}); });
    const arbolito = G("arbolito", [600, 900], [R("arbolito_tronco", -10, -30, 10, 0, "#6a4a30"), P("arbolito_f", [[-70, -30], [70, -30], [0, -230]], "#2e8a4a"),
        P("arbolito_f2", [[-56, -100], [56, -100], [0, -260]], "#3a9a56"), P("arbolito_estrella", curva([[0, -284], [8, -262], [-8, -262]], 2), "#f0c030"),
        ...[[-30, -60, "#e8443a"], [26, -70, "#3a9ad8"], [-10, -130, "#f0c030"], [20, -170, "#f07ab0"], [-14, -200, "#e8443a"]].map(([x, y, c], k) => C(`arbolito_b${k}`, x, y, 7, c, 12))]);
    return [R("cielo_dia", -400, -400, 1120, 1700, "#a8dcf4", {degradado: lin([0, -100], [0, 700], [[0, "#5ab0e8"], [1, "#d8f0fa"]])}),
        C("sol", 600, 180, 60, "#fff4c0", 32), resplandor("sol_luz", 600, 180, 240, "255,240,180", 0.6),
        ...[[120, 230, 1], [420, 150, 0.8]].map(([x, y, s], k) => G(`nube${k}`, [x, y], [E(`nube${k}_a`, 0, 0, 70, 26, "#ffffff"), E(`nube${k}_b`, 40, -16, 46, 30, "#ffffff"), E(`nube${k}_c`, -40, -8, 40, 22, "#f4fbff")],
            {escala: s, claves: {x: pista(d, (t) => r1(x + t * 0.004), 200)}})),
        ...casa("casa_d0", -60, 200, 170, "#f0d8a8"), ...casa("casa_d1", 170, 150, 140, "#e8a890"), ...casa("casa_d2", 350, 180, 180, "#a8d0b8"), ...casa("casa_d3", 560, 220, 150, "#f0e0c0"),
        R("pasto", -400, 640, 1120, 1700, "#7ac05a", {degradado: lin([0, 640], [0, 1300], [[0, "#8acc62"], [1, "#4a9a3a"]])}),
        P("camino_dia", [[300, 640], [420, 640], [800, 1300], [-80, 1300]], "#e8d8b0", {degradado: lin([0, 640], [0, 1300], [[0, "#e0d0a8"], [1, "#f4e8c8"]])}),
        copa("arbol_d1", 70, 820, 1.0), copa("arbol_d2", 660, 800, 1.05), copa("arbol_d3", 240, 680, 0.55, ["#7ac85a", "#3a8a40"]), copa("arbol_d4", 520, 676, 0.5, ["#7ac85a", "#3a8a40"]),
        ...banderines("band1_", 70, 600, 660, 580, 14), ...banderines("band2_", 240, 610, 520, 612, 7),
        // hamacas a lo lejos y un banco
        R("hamaca_p1", 150, 700, 156, 800, "#c84a3a"), R("hamaca_p2", 250, 700, 256, 800, "#c84a3a"), R("hamaca_t", 146, 696, 260, 704, "#c84a3a"),
        R("banco_d_asiento", 470, 900, 610, 912, "#a8683a"), R("banco_d_resp", 470, 862, 610, 874, "#a8683a"), R("banco_d_p1", 480, 912, 488, 950, "#5a3a26"), R("banco_d_p2", 592, 912, 600, 950, "#5a3a26"),
        arbolito];
}

// ================================================================ el almacén del barrio (escena 7, 2026-12-24): adentro y afuera, Nochebuena
// adentro, de costado: la vidriera-puerta a la izquierda (la calle de noche), el mostrador en el medio (x 300-500, tapa en y 850),
// estantes con mercadería detrás del almacenero (derecha), guirnalda arriba. Los pies de la gente en PISO.
export function almacenDentro(d) {
    const colores = ["#c8402e", "#e0b040", "#3a7ab8", "#5aa04a", "#e8e0c8", "#a85a8a", "#d87a2a"];
    const estante = (k, y) => [R(`estante${k}`, 500, y, 760, y + 10, "#5a3a22"), ...Array.from({length: 9}, (_, i) => { const x = 512 + i * 27, alto = 30 + (i * 7 + k * 5) % 22;
        return i % 3 === 2 ? E(`est${k}_f${i}`, x + 9, y - alto / 2, 10, alto / 2, colores[(i + k) % 7], {opacidad: 0.9}) : R(`est${k}_l${i}`, x, y - alto, x + 20, y, colores[(i * 2 + k) % 7]); })];
    return [R("almacen_pared", -400, -400, 1120, 1700, "#5a3a26", {degradado: lin([0, 300], [0, 1080], [[0, "#7a5034"], [1, "#3a2416"]])}),
        R("almacen_zocalo", -400, 960, 1120, 1080, "#3a2418"),
        // vidriera y puerta: la calle de noche detras del vidrio
        R("vidriera_marco", 10, 520, 250, 1080, "#3a2414"), R("vidriera_vidrio", 24, 534, 236, 1060, "#0b1530", {degradado: lin([0, 534], [0, 1060], [[0, "#03050c"], [1, "#16244a"]])}),
        ...[[60, 580], [150, 620], [200, 560], [90, 680]].map(([x, y], k) => C(`vidriera_est${k}`, x, y, 1.4, "#ffffff", 6, {claves: {opacidad: tit(d, k + 40, 0.8, 0.4, 700)}})),
        R("vidriera_casas", 24, 860, 236, 1060, "#04070f"), R("vidriera_vent", 70, 900, 100, 930, V.ventana), R("vidriera_vent2", 170, 890, 196, 920, V.ventana),
        R("vidriera_travesano", 24, 790, 236, 800, "#3a2414"), R("vidriera_reflejo", 40, 540, 70, 1050, "#ffffff", {mezcla: "suma", opacidad: 0.08}),
        // estantes y mercaderia
        ...estante(0, 520), ...estante(1, 640), ...estante(2, 760),
        G("arbolito_estante", [690, 520], [P("arbolito_e_f", [[-26, -8], [26, -8], [0, -84]], "#2e8a4a"), C("arbolito_e_es", 0, -88, 5, "#f0c030", 10)]),
        ...guirnalda("guir_almacen", d, -40, 420, 760, 430, 50, 12, 26),
        resplandor("lampara_almacen", 380, 360, 380, V.calido, 0.22), P("lampara_cable", [[378, -400], [382, -400], [382, 330], [378, 330]], "#1a1008"),
        P("lampara_pantalla", [[340, 360], [420, 360], [400, 330], [360, 330]], "#e8c070"),
        piso("almacen_piso", 1060, ["#4a3424", "#1a100a"]),
        // ambientacion (fase 6): calendario, cajon de frutas junto a la vidriera, bolsas en el piso detras del mostrador
        R("a_calendario", 262, 600, 298, 660, "#f4ecd8"), R("a_calendario_f", 262, 600, 298, 620, "#c83a3a"), ...[0, 1, 2].map((k) => R(`a_cal_l${k}`, 268, 628 + k * 9, 292, 631 + k * 9, "#8a8070")),
        G("a_cajon", [200, 1070], [R("a_cajon_f", -46, -40, 46, 0, "#a8783a"), ...[0, 1].map((k) => R(`a_cajon_l${k}`, -46, -30 + k * 16, 46, -27 + k * 16, "#7a5426")),
            ...[[-30, "#e84a3a"], [-12, "#f0a040"], [6, "#e84a3a"], [24, "#f0c040"], [38, "#4aa040"]].map(([x, c], k) => C(`a_fruta${k}`, x, -44 - (k % 2) * 6, 9, c, 12))]),
        ...[[690, "#d8c8a0"], [735, "#c8b890"]].map(([x, c], k) => P(`a_bolsa${k}`, curva([[x - 24, 1074], [x - 20, 1000], [x - 8, 990], [x + 10, 992], [x + 22, 1004], [x + 24, 1074]], 4), c))];
}
// el mostrador va DELANTE de la gente que esta detras (se dibuja despues): cuerpo de madera, tapa, caja registradora
export const mostrador = () => [R("mostrador_cuerpo", 300, 860, 500, 1072, "#7a4a2a", {degradado: lin([300, 0], [500, 0], [[0, "#5a3218"], [0.5, "#9a6038"], [1, "#6a3c1e"]])}),
    ...[0, 1].map((k) => R(`mostrador_panel${k}`, 316 + k * 94, 890, 390 + k * 94, 1050, "#6a3c1e")),
    R("mostrador_tapa", 290, 846, 510, 862, "#a8703e"), R("registradora", 452, 800, 500, 846, "#5a5e66"), R("registradora_v", 458, 806, 494, 820, "#9ad0a0")];
// la mercaderia de la cena sobre el mostrador (pan dulce aparte: se mueve)
export const compras = () => [E("compra_pollo_plato", 330, 842, 26, 5, "#e8e2d4"), E("compra_pollo", 330, 832, 20, 12, "#b8642a", {degradado: lin([0, 820], [0, 844], [[0, "#e09050"], [1, "#8a4418"]])}),
    R("compra_sidra", 366, 800, 378, 846, "#2a6a3a"), R("compra_sidra_cuello", 369, 786, 375, 800, "#2a6a3a"), R("compra_sidra_tapa", 368, 782, 376, 788, "#e0b040"),
    C("compra_uva1", 392, 838, 5, "#7a3a8a", 10), C("compra_uva2", 400, 840, 5, "#8a4a9a", 10), C("compra_uva3", 396, 832, 5, "#7a3a8a", 10), C("compra_durazno", 414, 838, 8, "#f0a050", 12)];
export const panDulce = (n, d, pos) => { const p = typeof pos === "function" ? pos : () => pos;
    return G(n, [0, 0], [P(n + "_f", curva([[-20, 0], [-20, -16], [-10, -28], [10, -28], [20, -16], [20, 0]], 4), "#c88a3a", {degradado: lin([0, -28], [0, 0], [[0, "#e8b060"], [1, "#9a5a22"]])}),
        R(n + "_papel", -21, -8, 21, 0, "#e8d8b0"), ...[[-8, -18], [6, -22], [0, -12], [10, -14]].map(([x, y], k) => C(`${n}_fruta${k}`, x, y, 2.2, k % 2 ? "#c8402e" : "#4a9a4a", 6))],
        {claves: {x: pista(d, (t) => r1(p(t)[0]), 40), y: pista(d, (t) => r1(p(t)[1]), 40)}}); };

// afuera: la fachada del almacen con la vidriera encendida (adentro, lo que pase la escena), la vereda y un farol
export function almacenFuera(d, dentro = []) {
    return [cielo(), ...estrellas(d, 30, 60, 420), ...barrio("barrio", d, [[-80, 520, 200, 120], [560, 500, 260, 140]]),
        R("fachada_alm", -400, 500, 1120, 1010, "#3a2a26", {degradado: lin([0, 500], [0, 1010], [[0, "#4a3430"], [1, "#2a1c1a"]])}),
        R("cartel_alm", 140, 540, 580, 610, "#c8963a", {degradado: lin([0, 540], [0, 610], [[0, "#e0b050"], [1, "#9a6a22"]])}), R("cartel_alm_borde", 140, 604, 580, 610, "#6a4418"),
        ...[0, 1, 2, 3, 4, 5, 6].map((k) => R(`cartel_letra${k}`, 180 + k * 56, 556, 210 + k * 56, 594, "#3a2414")),   // letras sugeridas (sin texto legible)
        R("vidriera_f_marco", 150, 650, 570, 980, "#2a1a10"), R("vidriera_f_luz", 164, 664, 556, 966, "#ffd890", {degradado: lin([0, 664], [0, 966], [[0, "#ffe2a8"], [1, "#e89a48"]])}),
        R("vidriera_f_estantes", 164, 700, 556, 712, "#9a6a40", {opacidad: 0.6}), R("vidriera_f_estantes2", 164, 780, 556, 792, "#9a6a40", {opacidad: 0.6}),
        ...dentro, R("vidriera_f_zocalo", 150, 966, 570, 1010, "#2a1c1a"),
        R("vidriera_f_reflejo", 180, 670, 220, 960, "#ffffff", {mezcla: "suma", opacidad: 0.12}), R("vidriera_f_trav", 164, 840, 556, 848, "#2a1a10"),
        P("vidriera_f_luz_piso", [[164, 1010], [556, 1010], [700, 1300], [20, 1300]], "rgb(255,200,120)", {mezcla: "suma", opacidad: 0.22, desenfoque: 10}),
        resplandor("vidriera_f_halo", 360, 820, 330, V.calido, 0.3),
        R("puerta_alm", 600, 700, 690, 1000, "#4a2a1a"),
        ...[575, 715].flatMap((x, k) => [P(`f_maceta${k}`, [[x - 16, 970], [x + 16, 970], [x + 12, 1004], [x - 12, 1004]], "#8a4a32"), C(`f_planta${k}`, x, 950, 22, "#1e4a2a", 14), C(`f_flor${k}`, x + 6, 940, 5, "#e84a6a", 8)]), C("puerta_alm_pomo", 610, 860, 4, "#e0b84a", 8),
        ...guirnalda("guir_fachada", d, -40, 630, 760, 640, 30, 12, 24),
        piso("vereda_alm", 1010, ["#24222a", "#08080c"]), R("cordon_alm", -400, 1180, 1120, 1192, "#34323a"),
        R("farol_alm_poste", 690, 640, 698, 1180, "#14141a"), C("farol_alm_globo", 694, 630, 14, "#ffe3a8", 16), resplandor("farol_alm_luz", 694, 630, 140, V.bombilla, 0.4),
        vineta("vin", 0.5)];
}
