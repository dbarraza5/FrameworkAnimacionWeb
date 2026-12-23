// "La fuga de Alcatraz" (1962), fase 2: el gancho (9 s, 9:16) dibujado una vez y vestido con 3 estilos.
// Escribe escena_g_<clave>.json. Plan: documento/planeacion_alcatraz.md; guion v2: documento/guion_alcatraz.md
// Toma unica desde el pasillo, a traves de los barrotes: el brazo del guardia toca la cabeza en la almohada,
// la cabeza cae, rebota y rueda; se ve el hueco del cuello (blanco por dentro): es un muñeco, no una cabeza real.
// La camara baja hasta la cabeza en el piso y aparece "ERA DE MENTIRA".
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2, S, C, T0, curva, cinta, tinta, pieza, cel, azarDe, radial, vertical, mezcla} from "../cueva/mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 9000, TOCA = 1300, CAE = 2400, PISO = 3050, QUIETA = 4300, TEXTO = 4700;
const z = azarDe(1962);
const G = (nombre, partes, extra = {}) => ({nombre, en: [0, 0], partes, ...extra});
const rectP = (n, x0, y0, x1, y1, color, extra) => pieza(n, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], color, extra);

// ================================================================ la celda (fondo)
const PARED = "#9fae9a", PARED_S = "#6e7c6c", PISO_C = "#7a7a72";
const pared = G("pared", [
    rectP("pa", -300, -300, 1020, 880, PARED, {degradado: vertical(0, 880, [[0, "#7f8e7c"], [0.55, PARED], [1, "#b2bea8"]])}),
    // zocalo oscuro y la union con el piso
    rectP("zo", -300, 836, 1020, 884, mezcla(PARED_S, "#000000", 0.2)),
    // grietas y manchas de humedad en el concreto
    ...Array.from({length: 7}, (_, i) => { const x = 40 + z() * 640, y = 80 + z() * 600; return tinta("gr" + i, [[x, y], [x + 10 + z() * 20, y + 18 + z() * 30], [x + 4, y + 40 + z() * 40]], 1.6, "rgba(40,48,40,0.45)"); }),
    ...Array.from({length: 4}, (_, i) => { const x = 60 + i * 170 + z() * 60, y = 120 + z() * 400, w = 40 + z() * 60; return pieza("hu" + i, curva([[x, y], [x + w, y - 10], [x + w * 1.1, y + w * 0.7], [x + w * 0.2, y + w * 0.9]], 4), "rgba(70,84,66,0.16)"); })]);
// el lavabo con la rejilla de ventilacion debajo (la que van a agrandar)
const lavabo = G("lavabo", [
    pieza("lv_s", curva([[96, 560], [214, 560], [208, 600], [102, 600]], 3), "rgba(20,26,20,0.35)"),
    pieza("lv", curva([[90, 546], [220, 546], [214, 586], [196, 598], [114, 598], [96, 586]], 3), "#e8e6dc", {degradado: cel([90, 560], [220, 590], 0.5, "#b8b6aa", "#eeece2")}),
    pieza("lvg", curva([[148, 528], [162, 528], [162, 548], [148, 548]], 2), "#8a8c88"),
    pieza("lvt", cinta([[155, 598], [155, 640]], () => 7), "#6a6c68"),
    rectP("rj_m", 118, 690, 192, 760, "#4a5248"),
    ...Array.from({length: 6}, (_, i) => rectP("rj" + i, 124, 696 + i * 11, 186, 701 + i * 11, "#1a1e1a"))]);
// estante con una taza y un libro
const estante = G("estante", [rectP("es", 470, 380, 650, 392, "#6a5a44"), rectP("es_s", 470, 392, 650, 400, "rgba(20,26,20,0.35)"),
    rectP("li", 600, 340, 624, 380, "#7a3a2e"), rectP("li2", 580, 350, 600, 380, "#3a4a6a"),
    pieza("ta", curva([[500, 352], [526, 352], [524, 380], [502, 380]], 2), "#d8d4c8")]);
const piso = G("piso", [rectP("pi", -300, 880, 1020, 1600, PISO_C, {degradado: vertical(880, 1300, [[0, "#5e5e58"], [1, "#8a8a82"]])}),
    ...Array.from({length: 5}, (_, i) => tinta("pj" + i, [[-300, 960 + i * 90], [1020, 950 + i * 92]], 1.4, "rgba(30,30,26,0.25)"))]);
// sombras de los barrotes sobre la pared y el piso (la luz viene del pasillo, arriba a la izquierda)
const sombras = G("sombras_barrotes", Array.from({length: 8}, (_, i) => { const x = -100 + i * 130;
    return pieza("sb" + i, [[x, -300], [x + 22, -300], [x + 22 + 340, 1600], [x + 340, 1600]], "rgba(20,28,22,0.22)"); }));

// ================================================================ la cama y el bulto bajo la manta
const cama = G("cama", [
    ...[150, 610].map((x, i) => rectP("pt" + i, x - 6, 820, x + 6, 900, "#3a3c40")),
    rectP("ca_m", 120, 800, 650, 826, "#4a4c52"),
    pieza("col", curva([[124, 756], [646, 756], [652, 806], [118, 806]], 3), "#cfc8b4", {degradado: vertical(756, 806, [[0, "#ddd6c2"], [1, "#a8a290"]])}),
    // la almohada
    pieza("al", curva([[500, 714], [596, 708], [636, 722], [640, 754], [600, 764], [506, 762], [488, 742]], 4), "#eeeae0", {degradado: cel([490, 760], [640, 712], 0.45, "#c8c4b8", "#f4f0e6")})]);
// la manta: un bulto con forma de cuerpo (toallas y ropa debajo), cubre el cuello de la cabeza
const manta = G("manta", [
    pieza("ma_s", curva([[116, 808], [130, 742], [220, 708], [360, 700], [470, 712], [540, 734], [560, 770], [552, 812]], 4), "rgba(10,12,16,0.35)"),
    pieza("ma", curva([[112, 800], [126, 736], [216, 702], [356, 694], [466, 706], [536, 728], [556, 764], [548, 806]], 4), "#4a5468", {degradado: cel([120, 800], [520, 700], 0.42, "#2e3646", "#56607a", "#6a7490", 0.85)}),
    tinta("mp1", [[220, 712], [250, 760], [244, 800]], 2.4, "#2e3646"), tinta("mp2", [[400, 700], [420, 750], [408, 804]], 2.4, "#2e3646"),
    // borde doblado de la manta (sabana clara) junto al cuello
    pieza("sab", cinta(curva([[536, 726], [548, 750], [552, 790]], 3, false), () => 9), "#e4e0d4")]);

// ================================================================ la cabeza falsa (origen: centro de la cabeza)
// yeso pintado con color piel, ojos cerrados pintados, pelo de peluqueria en mechones; el cuello es un corte
// recto y hueco: borde blanco y adentro oscuro (se ve al caer). La pintura esta cuarteada.
const PIEL = "#d8a47c", PIEL_S = "#b07c58", PELO = "#2a1e16";
const cabezaFalsa = () => [
    // el hueco del cuello (abajo, hacia la manta): yeso blanco y el interior oscuro
    pieza("hc_b", curva([[-34, 24], [34, 24], [40, 50], [0, 60], [-40, 50]], 4), PIEL_S),
    pieza("hc_i", curva([[-25, 33], [25, 33], [30, 50], [0, 58], [-30, 50]], 4), "#2a2420"),
    tinta("hc_y", [[-27, 34], [0, 31], [27, 34]], 2, "#efe9dc"),   // el filo del yeso
    tinta("hc_p", [[-18, 42], [-4, 48], [12, 43]], 1.4, "#8a8478"),   // papel higienico adentro
    pieza("hcara", curva([[0, -50], [32, -40], [44, -6], [38, 24], [18, 38], [-18, 38], [-38, 24], [-44, -6], [-32, -40]], 4), PIEL, {degradado: cel([-40, 20], [40, -30], 0.34, PIEL_S, PIEL)}),
    pieza("hor", curva([[42, -10], [50, -6], [48, 10], [40, 10]], 3), PIEL_S),
    // pelo: mechones sueltos pegados (de la peluqueria)
    pieza("hpe", curva([[-40, -22], [-38, -44], [-18, -60], [10, -60], [34, -48], [44, -24], [30, -34], [12, -40], [-10, -38], [-28, -30]], 4), PELO),
    ...Array.from({length: 7}, (_, i) => tinta("hm" + i, [[-34 + i * 11, -42 - (i % 2) * 6], [-38 + i * 11, -30], [-36 + i * 11, -24 + (i % 3) * 3]], 2.2, "#3a2a1e")),
    // ojos cerrados y cejas pintados (trazo de pincel, un poco torcido)
    tinta("hoj1", [[-24, -6], [-15, -2], [-7, -5]], 2.6, "#4a2e22"), tinta("hoj2", [[8, -6], [16, -1], [25, -5]], 2.6, "#4a2e22"),
    tinta("hce1", [[-26, -18], [-16, -22], [-6, -19]], 3, "#3a2618"), tinta("hce2", [[7, -19], [17, -23], [27, -18]], 3, "#3a2618"),
    tinta("hna", [[0, -4], [4, 10], [-2, 12]], 2, PIEL_S), tinta("hbo", [[-9, 22], [0, 24], [9, 21]], 2.4, "#8a4a3a"),
    // pintura cuarteada (dice "yeso" de cerca)
    tinta("hq1", [[-30, 4], [-22, 10], [-26, 18]], 1.2, "rgba(90,60,40,0.55)"), tinta("hq2", [[20, 6], [28, 14], [24, 22]], 1.2, "rgba(90,60,40,0.55)"),
    tinta("hq3", [[-6, 28], [4, 32], [12, 28]], 1.2, "rgba(90,60,40,0.55)"),
    // un pedazo roto en la mejilla: yeso blanco y papel a la vista (se ve en el piso)
    pieza("hro", [[22, 2], [34, -4], [40, 8], [36, 20], [26, 26], [20, 16], [26, 12]], "#efe9dc"),
    tinta("hro_b", [[22, 2], [34, -4], [40, 8], [36, 20], [26, 26], [20, 16], [26, 12], [22, 2]], 1.6, "#8a5a3c"),
    tinta("hro_p", [[27, 8], [32, 14], [30, 20]], 1.2, "#b8b0a0")];
// recorrido: en la almohada (cara a la camara, el cuello hacia la manta, girada 90), se ladea al toque, cae, rebota y rueda
const HX = 566, HY = 716;
const cabeza = {nombre: "cabeza", en: [HX, HY], pivote: [0, 0], partes: cabezaFalsa(), claves: {
    x: [[0, HX], [TOCA + 400, HX], [CAE, HX + 4, "suave"], [CAE + 300, HX + 40], [PISO, 610, "lineal"], [PISO + 260, 560, "suave"], [QUIETA, 452]],
    y: [[0, HY], [CAE, HY - 2, "suave"], [CAE + 300, HY + 18, "suave"], [PISO, 1110, "lineal"], [PISO + 130, 1076, "suave"], [PISO + 260, 1110, "suave"], [QUIETA, 1110]],
    rotacion: [[0, 90], [TOCA + 300, 90, "suave"], [TOCA + 700, 84, "suave"], [CAE, 82, "suave"], [CAE + 300, 60, "lineal"], [PISO, -20, "lineal"], [PISO + 260, -60, "suave"], [QUIETA, -210]]}};

// ================================================================ el brazo del guardia (entra por la derecha, entre dos barrotes)
const MANGA = "#2c3444", MANGA_L = "#3e4860", MANO = "#c8926a", MANO_S = "#9c6a48";
const brazo = {nombre: "brazo", en: [0, 0], pivote: [900, 640], claves: {
    x: [[0, 20, "suave"], [TOCA, 0, "suave"], [CAE, -6, "suave"], [CAE + 400, 30, "suave"], [QUIETA, 150]],
    rotacion: [[0, 0], [TOCA, 0, "suave"], [TOCA + 500, -3, "suave"], [CAE, -4, "suave"], [CAE + 300, 1], [QUIETA, 0]]},
    partes: [pieza("bm_o", cinta(curva([[960, 600], [800, 626], [660, 666], [612, 682]], 4, false), (u) => 30 - 6 * u), "#151a24"),
        pieza("bm", cinta(curva([[960, 600], [800, 626], [660, 666], [612, 682]], 4, false), (u) => 26 - 6 * u), MANGA, {degradado: vertical(600, 700, [[0, MANGA_L], [1, MANGA]])}),
        pieza("bpu", cinta([[632, 662], [624, 692]], () => 8), "#1a2030"),   // puño de la manga
        // la mano: palma hacia la cabeza, dedos juntos (regla 17) apoyados en la mejilla
        pieza("bmn", curva([[620, 664], [598, 662], [580, 668], [570, 680], [572, 694], [586, 700], [606, 698], [622, 690]], 4), MANO, {degradado: cel([570, 690], [620, 664], 0.4, MANO_S, MANO)}),
        tinta("bd1", [[584, 672], [574, 682]], 1.4, MANO_S), tinta("bd2", [[590, 690], [578, 692]], 1.4, MANO_S),
        pieza("bpl", curva([[606, 664], [600, 654], [592, 652], [590, 660], [598, 668]], 3), MANO)]};

// ================================================================ los barrotes (adelante de todo)
const ACERO = "#2a2e34", ACERO_L = "#6a7280";
const barrotes = G("barrotes", [
    ...Array.from({length: 8}, (_, i) => { const x = -20 + i * 130; return [rectP("bt" + i, x, -300, x + 16, 1600, ACERO, {degradado: {tipo: "lineal", de: [x, 0], a: [x + 16, 0], colores: [[0, ACERO_L], [0.35, "#4a5058"], [1, "#16181c"]]}})]; }).flat(),
    ...[150, 1236].map((y, i) => rectP("tr" + i, -300, y, 1020, y + 34, ACERO, {degradado: vertical(y, y + 34, [[0, ACERO_L], [0.4, "#3a4048"], [1, "#121418"]])}))]);
// luz fria de la mañana y una viñeta suave
const luz = G("luz", [{nombre: "lz", en: [200, 200], mezcla: "suma", circulo: {r: 700, lados: 30}, color: "#ffffff", borde: T0, degradado: radial([0, 0], 700, [[0, "rgba(210,224,255,0.18)"], [1, "rgba(210,224,255,0)"]])}]);
const vineta = {nombre: "vineta", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "rgba(0,0,0,0)", borde: T0, degradado: radial([360, 640], 820, [[0, "rgba(4,6,10,0)"], [0.6, "rgba(4,6,10,0.1)"], [1, "rgba(4,6,10,0.6)"]])};

// ================================================================ textos (zona segura 9:16)
const T = (texto, desde, hasta, fy, tamano = 38, color = "#ffffff", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12, ...extra});
const ABAJO = {vertical: "abajo"};
const dialogos = [
    T("Un guardia toca\na un preso dormido…", 0, 2350, 0.8, 42, undefined, ABAJO),
    T("y su cabeza cae al suelo.", 2450, 4500, 0.8, 42, undefined, ABAJO),
    T("ERA DE\nMENTIRA.", TEXTO, DUR, 0.3, 96, "#ffe2a0", {entrada: 300, resplandor: 26, sombra: "rgba(0,0,0,0.95)"}),
    T("ALCATRAZ · 12 DE JUNIO DE 1962", TEXTO + 900, DUR, 0.8, 28, "#e8e2d4", ABAJO)];

// ================================================================ camara: abre en la cama y la mano; sigue la caida y se acerca a la cabeza en el piso
const camara = {tamano: [720, 1280], centro: [360, 640], claves: {
    x: [[0, 430, "suave"], [CAE, 470, "suave"], [QUIETA, 440, "suave"], [DUR, 452]],
    y: [[0, 720, "suave"], [CAE, 730, "suave"], [PISO + 200, 920, "suave"], [QUIETA, 1040, "suave"], [DUR, 1060]],
    zoom: [[0, 1.45, "suave"], [CAE, 1.55, "suave"], [PISO + 200, 1.6, "suave"], [QUIETA, 2.4, "suave"], [DUR, 2.6]]}};

const OBJ = [pared, lavabo, estante, piso, sombras, cama, cabeza, manta, brazo, barrotes, luz, vineta];
// el cuello queda bajo la manta mientras la cabeza esta en la almohada: la manta va despues de la cabeza.
// Al caer, la cabeza sale de debajo de la manta (cae a la derecha y abajo, fuera del bulto).

export const ESTILOS = [
    ["papel", "E1. Papel recortado", {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}],
    ["documental", "E2. Documental 1962 (película vieja)", {paleta: ["#0e0c0a", "#2e2a26", "#57514a", "#8a8278", "#bdb4a6", "#ebe3d4"], tramado: "ninguno", pixel: 1, contraste: 1.15, brillo: 0.04,
        papel: {intensidad: 0.1, fibras: 0.4, escala: 1}, pantalla: {barrido: 0, curvatura: 0.03, aberracion: 0.8, ruido: 0.08, vineta: 0.55, parpadeo: 0.04}}],
    ["comic", "E3. Cómic noir (semitono y tinta)", {tramado: "semitono", semitono: {celda: 5, angulo: 20, tinta: "#10141c", claro: 0.78, color: 0.9}, contorno: {grosor: 1.6, color: "#0c1018", umbral: 55}}]];
for (const [k, nombre, estilo] of ESTILOS) {
    const e = {tipo: "escena", nombre, duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva", estilo, camara, objetos: OBJ, efectos: [], dialogos};
    fs.writeFileSync(path.join(DIR, `escena_g_${k}.json`), JSON.stringify(e));
    console.log(`escena_g_${k}.json`, Math.round(JSON.stringify(e).length / 1024), "KB");
}
