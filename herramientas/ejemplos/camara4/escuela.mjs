// Cámara 4: la escuela (lugares en 3D), la figura y la caseta. Lo usan prueba.mjs, galeria.mjs y las escenas.
import {r1, T0, K} from "../enfield/base.mjs";
import {MANGAS} from "../enfield/pantalla.mjs";
export const Df = (fov) => 360 / Math.tan(fov / 2 * Math.PI / 180);
export const caja = (nombre, x, y, z, ancho, alto, fondo, color, extra = {}) => ({nombre, en: [r1(x), r1(y)], z: r1(z), solido: {tipo: "caja", ancho, alto, fondo}, color, ...extra});

// ---------------------------------------------------------------- la escuela: pasillo de 300 de ancho, de z 0 a 1400, techo a 440
export const ESC = {an: 150, alto: 440, largo: 1400};
export const PARED = {baja: "#5f6e64", alta: "#b4b2a2", zocalo: "#3a3a36", linea: "#4a5650"};
// pared lateral en tramos de 100 anclados en su centro (lección de Enfield)
export function paredLado(n, x, z0, z1, huecos = []) { const l = [];
    for (let z = z0; z < z1; z += 100) { const f = Math.min(100, z1 - z), c = z + f / 2;
        if (huecos.some(([a, b]) => c > a && c < b)) continue;
        l.push({nombre: `${n}${l.length}`, en: [x, 0], z: c, rot_y: 90, partes: [
            {nombre: `${n}${l.length}_a`, rect: [-f / 2, -ESC.alto, f / 2, -150], color: PARED.alta, borde: T0},
            {nombre: `${n}${l.length}_b`, rect: [-f / 2, -150, f / 2, -14], color: PARED.baja, borde: T0},
            {nombre: `${n}${l.length}_l`, rect: [-f / 2, -152, f / 2, -148], color: PARED.linea, borde: T0},
            {nombre: `${n}${l.length}_z`, rect: [-f / 2, -14, f / 2, 0], color: PARED.zocalo, borde: T0}]}); }
    return l; }
// puerta de aula: hoja con ventanita y numero (rot 90 = cerrada contra la pared derecha)
export function puertaAula(n, x, z, {rot = 90, num = ""} = {}) {
    return {nombre: n, en: [r1(x), 0], z: r1(z), rot_y: rot, partes: [
        {nombre: n + "_h", rect: [0, -300, 120, 0], color: "#7a6648", borde: "#3a2e20"},
        {nombre: n + "_v", rect: [30, -270, 90, -190], color: "#1a1e22", borde: "#2a241a"},
        {nombre: n + "_p", en: [104, -140], circulo: {r: 6, lados: 12}, color: "#b8b0a0", borde: T0},
        {nombre: n + "_c", rect: [36, -176, 84, -156], color: "#d8d4c4", borde: "#2a241a"},
        ...(num ? [{nombre: n + "_n", rect: [55, -172, 65, -160], color: "#2a2a2a", borde: T0}] : [])]};
}
// marco de puerta sobre la pared derecha (z0 = borde cercano)
export const marcoAula = (n, x, z0) => ({nombre: n, en: [x - 1, 0], z: z0 + 60, rot_y: 90, partes: [
    {nombre: n + "_i", rect: [-66, -306, -60, 0], color: "#4a3e2c", borde: T0}, {nombre: n + "_d", rect: [60, -306, 66, 0], color: "#4a3e2c", borde: T0},
    {nombre: n + "_s", rect: [-66, -312, 66, -300], color: "#4a3e2c", borde: T0}, {nombre: n + "_o", rect: [-60, -300, 60, 0], color: "#0c0d0e", borde: T0}]});
// casilleros contra la pared izquierda
function casilleros(n, x, z0, z1) { const l = [];
    for (let z = z0; z < z1; z += 50) l.push({nombre: `${n}${l.length}`, en: [x + 1, 0], z: z + 25, rot_y: 90, partes: [
        {nombre: `${n}${l.length}_c`, rect: [-24, -230, 24, -16], color: "#56606a", borde: "#2e343a"},
        ...[0, 1, 2].map((k) => ({nombre: `${n}${l.length}_r${k}`, rect: [-12, -210 + k * 8, 12, -207 + k * 8], color: "#2e343a", borde: T0})),
        {nombre: `${n}${l.length}_m`, rect: [14, -130, 18, -112], color: "#9aa0a6", borde: T0}]});
    return l; }
// tubo fluorescente del techo (con su brillo); `parpadeo` = claves de opacidad del brillo
export const tubo = (n, z, parpadeo) => [caja(n, 0, -ESC.alto + 6, z, 30, 8, 120, "#d8dccc"),
    {nombre: n + "_g", en: [0, -ESC.alto + 30], z, partes: [{nombre: n + "_gg", circulo: {r: 150, lados: 24}, color: "#e8f0e0", borde: T0, mezcla: "suma",
        degradado: {tipo: "radial", centro: [0, 0], radio: 150, colores: [[0, "rgba(220,235,210,0.22)"], [1, "rgba(220,235,210,0)"]]}}], ...(parpadeo ? {claves: {opacidad: parpadeo}} : {})}];

// figura: alta, delgada, sin rasgos, un poco encorvada. Carton de frente; pies en (0, 0); ~400 de alto
export const figura = (n, x, z, {claves, color = "#08090a", y = 0} = {}) => ({nombre: n, en: [r1(x), y], z, ...(claves ? {claves} : {}), partes: [
    {nombre: n + "_c", poligono: [[-16, 0], [-20, -120], [-30, -230], [-46, -300], [-40, -330], [-14, -342], [-18, -372], [-8, -392], [10, -394], [22, -380], [20, -352], [34, -338], [48, -306], [40, -230], [30, -120], [18, 0], [6, 0], [2, -150], [-4, -150], [-6, 0]], color, borde: T0},
    {nombre: n + "_bi", poligono: [[-42, -320], [-56, -250], [-60, -160], [-54, -150], [-48, -240], [-34, -300]], color, borde: T0},
    {nombre: n + "_bd", poligono: [[44, -320], [58, -250], [60, -170], [54, -160], [48, -240], [36, -300]], color, borde: T0}]});

export function pasillo() {
    const {an: A, alto: H, largo: L} = ESC;
    return [
        {nombre: "fondo_negro", en: [0, 3000], z: 3000, partes: [{nombre: "fn", rect: [-9000, -12000, 9000, 6000], color: "#050606", borde: T0}]},
        {nombre: "piso", en: [0, 0], z: -300, solido: {tipo: "suelo", ancho: A * 2, fondo: L + 300, cuadros: 28, colores: ["#8a8a80", "#6e6e66"]}, color: "#7c7c74"},
        ...Array.from({length: 14}, (_, i) => caja("techo" + i, 0, -H, i * 100 + 50, A * 2 + 20, 10, 100, "#9a9888")),
        ...paredLado("pi", -A, -300, L, [[1250, 1400]]), ...casilleros("cas", -A, 120, 1100),
        ...paredLado("pd", A, -300, L, [[60, 180], [520, 640], [920, 1040]]),
        marcoAula("m4", A, 60), marcoAula("m3", A, 520), marcoAula("m2", A, 920),
        puertaAula("p4", A, 60, {num: "4"}), puertaAula("p3", A, 520), puertaAula("p2", A, 920),
        // fondo: pared con la boca de la escalera a la izquierda (oscura) y un cartel
        {nombre: "fondo", en: [0, 0], z: L, partes: [
            {nombre: "fo_a", rect: [-30, -H, A, -150], color: PARED.alta, borde: T0}, {nombre: "fo_b", rect: [-30, -150, A, 0], color: PARED.baja, borde: T0},
            {nombre: "fo_dintel", rect: [-A, -H, -30, -330], color: PARED.alta, borde: T0},
            {nombre: "fo_cartel", rect: [20, -300, 120, -240], color: "#2a5a3a", borde: "#1a2a1e"}, {nombre: "fo_cartel_t", rect: [34, -278, 106, -262], color: "#c8d8c0", borde: T0}]},
        // la caja de la escalera: pared del descanso apenas iluminada por una ventana (para que una silueta se recorte)
        {nombre: "boca", en: [-90, 0], z: L + 160, partes: [{nombre: "boca_f", rect: [-80, -H, 80, 0], color: "#2e3430", borde: T0},
            {nombre: "boca_v", rect: [-40, -380, 40, -250], color: "#7c8a8e", borde: "#1a1e1c"}, {nombre: "boca_l", rect: [-80, -250, 80, 0], color: "#232825", borde: T0,
                degradado: {tipo: "lineal", de: [0, -250], a: [0, 0], colores: [[0, "#3a423e"], [1, "#151816"]]}}]},
        ...[0, 1, 2].map((k) => caja("escalon" + k, -90, -20 - k * 40, L + 40 + k * 40, 120, 40, 40, "#4a4a44")),
        ...tubo("tubo1", 300), ...tubo("tubo2", 750), ...tubo("tubo3", 1200, K([0, 1, "mantener"], [1300, 0.2, "mantener"], [1380, 1, "mantener"], [4100, 0.1, "mantener"], [4160, 0.8, "mantener"], [4300, 1, "mantener"], [8800, 0.15, "mantener"], [8900, 1, "mantener"])),
        // sombra del fondo (el ultimo tramo queda mas oscuro)
        {nombre: "sombra_fondo", en: [0, 0], z: L - 5, partes: [{nombre: "sf", rect: [-A, -H, A, 0], color: "rgba(5,6,6,0.35)", borde: T0}]},
    ];
}

MANGAS.guardia = {base: "#3a4250", sombra: "#2a303c", linea: "#181c24", tipo: "uniforme"};   // camisa gris azulada de guardia
export const V = {osc: "#121815", med: "#3e4a42", cla: "#8c9a8e", luz: "#c8d4c6"};       // tonos de las imagenes de vigilancia
// imagenes chicas de cada camara (dibujo plano dentro de una pantalla de 150 x 108, centro en 0)
export const MINI = {
    1: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.osc], [[-30, -18], [30, -18], [30, 22], [-30, 22], V.med], [[-75, 54], [-30, 22], [30, 22], [75, 54], V.cla], [[-75, -54], [-30, -18], [-30, 22], [-75, 54], V.med],
        [[30, -18], [75, -54], [75, 54], [30, 22], "#56625a"], [[-22, -14], [-6, -14], [-6, 22], [-22, 22], "#0a0d0b"], [[-4, -36], [4, -36], [4, -32], [-4, -32], V.luz]],
    2: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.osc], [[-75, 6], [75, 6], [75, 54], [-75, 54], "#6a7268"], [[-75, -54], [75, -54], [75, -30], [-75, -30], "#1a201c"],
        [[-60, -46], [-40, -46], [-40, -34], [-60, -34], V.cla], [[40, -46], [60, -46], [60, -34], [40, -34], V.cla], [[-6, -16], [6, -16], [6, 2], [-6, 2], V.luz], [[-75, 20], [-40, 20], [-40, 54], [-75, 54], "#3a423c"]],
    // 3: la escalera de frente desde abajo a la derecha: pared derecha cerca, escalones con franja clara que suben al
    // descanso, pared del fondo con la ventana de escuela (franja oscura)
    3: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.osc], [[-75, -54], [-26, -24], [-26, -6], [-75, 54], "#2c3430"],
        [[-26, -40], [16, -40], [16, -6], [-26, -6], V.med], [[-12, -34], [12, -34], [12, -27], [-12, -27], "#1c2420"], [[-26, -12], [16, -12], [16, -6], [-26, -6], "#323c36"],
        [[-26, -6], [16, -6], [16, -2], [-26, -2], V.cla],
        ...Array.from({length: 7}, (_, k) => { const y0 = -2 + k * 8, y1 = y0 + 8, a = (y) => -26 - (y + 2) * 0.62;
            return [[a(y0), y0], [16, y0], [16, y1], [a(y1), y1], k % 2 ? "#5e6a62" : V.med]; }),
        ...Array.from({length: 7}, (_, k) => { const y = 4 + k * 8, a = -26 - (y + 2) * 0.62; return [[a, y], [16, y], [16, y + 2], [a, y + 2], V.cla]; }),
        [[16, -54], [75, -54], [75, 54], [16, 54], "#3e4842"], [[14, -6], [16, -6], [16, 54], [14, 54], "#0c100e"]],
    4: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.osc], [[-50, -46], [50, -46], [50, -24], [-50, -24], "#26302a"],
        ...[0, 1, 2].flatMap((f) => [-1, 0, 1].map((c) => [[c * 40 - 14 - f * 3, -6 + f * 18], [c * 40 + 14 + f * 3, -6 + f * 18], [c * 40 + 16 + f * 3, 2 + f * 18], [c * 40 - 16 - f * 3, 2 + f * 18], V.med]))],
    // 5: la caseta desde arriba y atras, con el guardia SENTADO de espaldas (el final)
    5: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.med], [[-60, -10], [60, -10], [70, 6], [-70, 6], "#46504a"], ...[[-34, -40], [-4, -40], [-34, -24], [-4, -24]].map(([x, y]) => [[x, y], [x + 26, y], [x + 26, y + 13], [x, y + 13], V.luz]),
        [[-16, 54], [-16, 14], [16, 14], [16, 54], "#0c100e"], [[-6, 14], [6, 14], [7, 2], [-7, 2], "#0c100e"], [[-18, 54], [18, 54], [18, 30], [-18, 30], "#1e2622"]],
    6: [[[-75, -54], [75, -54], [75, 54], [-75, 54], V.med], [[-60, -10], [60, -10], [70, 6], [-70, 6], "#46504a"], ...[[-34, -40], [-4, -40], [-34, -24], [-4, -24]].map(([x, y]) => [[x, y], [x + 26, y], [x + 26, y + 13], [x, y + 13], V.luz]),
        [[-12, 54], [-12, -4], [12, -4], [12, 54], "#0c100e"], [[-5, -4], [5, -4], [5, -16], [-5, -16], "#0c100e"],
        [[-75, 54], [-75, -40], [-56, -40], [-54, 54], "#040605"], [[-72, -40], [-72, -54], [-62, -54], [-60, -40], "#040605"]],
};
export const monitor = (n, x, y, z, cam, {rot = 0, w = 160, h = 118} = {}) => ({nombre: n, en: [x, y], z, ...(rot ? {rot_y: rot} : {}), partes: [
    {nombre: n + "_c", rect: [-w / 2 - 10, -h / 2 - 10, w / 2 + 10, h / 2 + 14], color: "#2a2a28", borde: "#141412"},
    ...(cam ? MINI[cam].map((p, i) => ({nombre: `${n}_m${i}`, poligono: p.slice(0, 4).map(([px, py]) => [r1(px * w / 150), r1(py * h / 108)]), color: p[4], borde: T0}))
        : [{nombre: n + "_s", rect: [-w / 2, -h / 2, w / 2, h / 2], color: "#0a1214", borde: T0}, {nombre: n + "_st", rect: [-w * 0.3, -6, w * 0.3, 6], color: "#3a5a60", borde: T0}]),
    {nombre: n + "_brillo", rect: [-w / 2, -h / 2, w / 2, h / 2], color: "#9ac0b0", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: w * 0.8, colores: [[0, "rgba(150,200,180,0.10)"], [1, "rgba(150,200,180,0)"]]}},
    {nombre: n + "_led", en: [w / 2 - 4, h / 2 + 7], circulo: {r: 2.5, lados: 8}, color: cam ? "#4ae070" : "#e04a3a", borde: T0}]});
// monitor 5 (abajo a la derecha, girado hacia la silla) con la nota amarilla pegada en la esquina del marco
export const mon5 = (cam, n = "mon5", z = 190) => { const m = monitor(n, 200, -150 - 96, z, cam, {rot: -50, w: 140, h: 100});
    // nota plana (sin sub-partes), girada -6 grados, en la esquina de abajo a la izquierda, tapando el marco y un poco de pantalla
    const c = Math.cos(-6 * Math.PI / 180), sn = Math.sin(-6 * Math.PI / 180), cx = -52, cy = 40;
    const R = (pts) => pts.map(([x, y]) => [Math.round((cx + x * c - y * sn) * 10) / 10, Math.round((cy + x * sn + y * c) * 10) / 10]);
    m.partes.push({nombre: n + "_nota_p", poligono: R([[-30, -22], [30, -22], [30, 22], [-30, 22]]), color: "#d8cc7a", borde: "#8a7e3a"},
        ...[0, 1, 2].map((k) => ({nombre: n + "_nota_l" + k, poligono: R([[-22, -12 + k * 10], [16 - k * 7, -12 + k * 10], [16 - k * 7, -10 + k * 10], [-22, -10 + k * 10]]), color: "#2a2a40", borde: T0})));
    return m; };
export function caseta() {
    const E = 150;   // alto del escritorio
    return [
        {nombre: "c_fondo_negro", en: [0, 3000], z: 3000, partes: [{nombre: "cfn", rect: [-9000, -12000, 9000, 6000], color: "#050606", borde: T0}]},
        {nombre: "c_fondo_atras", en: [0, 3000], z: -3000, partes: [{nombre: "cfa", rect: [-9000, -12000, 9000, 6000], color: "#050606", borde: T0}]},
        ...Array.from({length: 7}, (_, i) => caja("c_techo" + i, 0, -480, -270 + i * 100, 720, 10, 100, "#1e1f1c")),
        {nombre: "c_piso", en: [0, 0], z: -200, solido: {tipo: "suelo", ancho: 700, fondo: 600}, color: "#2a2824"},
        ...Array.from({length: 7}, (_, i) => ({nombre: "c_pared" + i, en: [-300 + i * 100, -240], z: 380, partes: [{nombre: "cp" + i, rect: [-50, -240, 50, 240], color: "#3a3c36", borde: T0}]})),
        ...Array.from({length: 7}, (_, i) => ({nombre: "c_pared_a" + i, en: [-300 + i * 100, -240], z: -320, partes: [{nombre: "cpa" + i, rect: [-50, -240, 50, 240], color: "#33352f", borde: T0}]})),
        ...Array.from({length: 6}, (_, i) => ({nombre: "c_pared_d" + i, en: [350, -240], z: -150 + i * 100, rot_y: 90, partes: [{nombre: "cpd" + i, rect: [-50, -240, 50, 240], color: "#33352f", borde: T0}]})),
        // pared izquierda: el tramo detras de la puerta va anclado en la z de la puerta (40) y el del abrigo en la del abrigo (190);
        // asi el pintor (que ordena por la profundidad del ancla segun hacia donde mira) siempre los dibuja antes (regla 19)
        ...[[-122.5, -77.5, 77.5], [40, -85, 85], [190, -65, 110], [350, -50, 50]].map(([z, a, b], i) => ({nombre: "c_pared_i" + i, en: [-350, -240], z, rot_y: 90, partes: [{nombre: "cpi" + i, rect: [a, -240, b, 240], color: "#33352f", borde: T0}]})),
        // escritorio
        // en tramos de 80: una pieza grande anclada en su centro tapa lo que tiene encima al girar la camara
        ...Array.from({length: 8}, (_, i) => caja("esc_t" + i, -280 + i * 80, -E, 240, 80, 10, 180, "#4a3c2c")),
        ...Array.from({length: 8}, (_, i) => caja("esc_f" + i, -280 + i * 80, -E / 2, 325, 80, E, 10, "#3a2e22")),
        // monitores 2 x 2 sobre un estante, y el 5 chico abajo a la derecha (apagado)
        ...Array.from({length: 5}, (_, i) => caja("estante" + i, -160 + i * 80, -E - 10, 300, 80, 12, 90, "#2a2a28")),
        monitor("mon1", -88, -E - 196, 300, 1), monitor("mon2", 88, -E - 196, 300, 2), monitor("mon3", -88, -E - 66, 300, 3), monitor("mon4", 88, -E - 66, 300, 4),
        mon5(0), caja("mon5_pie", 200, -E - 10, 196, 30, 24, 24, "#1e1e1c"),
        // plano de la escuela en la pared, a la izquierda
        {nombre: "plano", en: [-250, -330], z: 360, partes: [{nombre: "pl_p", rect: [-70, -90, 70, 90], color: "#d0ccc0", borde: "#6a665a"},
            ...[[-50, -70, 50, -30], [-20, -24, 20, 10], [-12, 10, 12, 60], [14, 30, 50, 60], [-50, 62, 50, 80]].map(([a, b, c, d], i) => ({nombre: "pl_r" + i, rect: [a, b, c, d], color: T0, borde: "#2a2a2a"})),
            {nombre: "pl_x", en: [0, 72], circulo: {r: 5, lados: 10}, color: "#c83a2a", borde: T0}]},
        // telefono interno con pantallita, radio, linterna y termo
        {nombre: "telefono", en: [-210, -E - 10], z: 220, partes: [caja("te_b", 0, 0, 0, 80, 28, 60, "#1e1e1c"), caja("te_t", 0, -24, 0, 78, 16, 22, "#2a2a28"),
            {nombre: "te_pa", en: [0, -18], z: -31, partes: [{nombre: "te_pan", rect: [-22, -6, 22, 6], color: "#5a7a4a", borde: T0}]}]},
        caja("radio", -290, -E - 10, 175, 34, 80, 20, "#1a1a1a"), caja("radio_a", -282, -E - 90, 175, 4, 60, 4, "#111"),
        {nombre: "radio_sombra", en: [-290, -E - 10.5], z: 175, rot_x: 90, partes: [{nombre: "rso", elipse: [26, 16], color: "rgba(0,0,0,0.55)", borde: T0}]},
        {nombre: "termo", en: [-120, -E - 10], z: 190, solido: {tipo: "cilindro", radio: 14, alto: 90, lados: 12}, color: "#6a2a24"},
        // botonera: elige la camara que va a pantalla completa y el zoom (botones 1 a 5 y dos de zoom)
        caja("botonera", 14, -E - 10, 176, 76, 10, 40, "#24241f"),
        ...[0, 1, 2, 3, 4].map((k) => caja("bot_" + (k + 1), -16 + k * 12, -E - 20, 172, 8, 4, 8, "#4a4a42")),
        ...[0, 1].map((k) => caja("bot_z" + k, 42, -E - 20, 166 + k * 12, 8, 4, 8, "#5a4a32")),
        {nombre: "linterna", en: [110, -E - 18], z: 150, rot_x: 90, solido: {tipo: "cilindro", radio: 8, alto: 70, lados: 10}, color: "#2a2a2a"},
        // reloj de pared
        {nombre: "reloj", en: [120, -420], z: 360, partes: [{nombre: "rl_c", circulo: {r: 26, lados: 24}, color: "#d8d4c8", borde: "#2a2a2a"}, {nombre: "rl_h", rect: [-1.5, -16, 1.5, 0], color: "#1a1a1a", borde: T0}, {nombre: "rl_m", rect: [0, -1.5, 20, 1.5], color: "#1a1a1a", borde: T0}]},
    ];
}

// ---------------------------------------------------------------- fase 4: los demas lugares
// corre objetos del mundo en x (para poner varios lugares lejos entre si en una misma escena)
export const mover = (l, dx) => l.map((o) => (o.pantalla ? o : {...o, en: [r1(o.en[0] + dx), o.en[1]], ...(o.claves && o.claves.x ? {claves: {...o.claves, x: o.claves.x.map(([t, v, i]) => (i ? [t, r1(v + dx), i] : [t, r1(v + dx)]))}} : {})}));
export const fondoNegro = (n = "fondo_negro") => ({nombre: n, en: [0, 3000], z: 6000, partes: [{nombre: n + "_f", rect: [-90000, -14000, 90000, 6000], color: "#050606", borde: T0}]});
// Las paredes altas se anclan a media altura: el motor ordena por la profundidad del ancla a lo largo de la mirada, y con
// la camara mirando hacia arriba (o abajo) una pared anclada en el piso pasa delante de lo que esta parado frente a ella.
const subir = (p, dy) => ({...p, en: p.en ? [p.en[0], p.en[1] + dy] : [0, dy]});
const tramosZ = (n, x, z0, z1, alto, color, paso = 100) => Array.from({length: Math.ceil((z1 - z0) / paso)}, (_, i) => { const f = Math.min(paso, z1 - z0 - i * paso);
    return {nombre: n + i, en: [x, -alto / 2], z: z0 + i * paso + f / 2, rot_y: 90, partes: [{nombre: `${n}${i}_p`, rect: [-f / 2, -alto / 2, f / 2, alto / 2], color, borde: T0}]}; });
const tramosX = (n, z, x0, x1, alto, color, paso = 100, extra = () => []) => Array.from({length: Math.ceil((x1 - x0) / paso)}, (_, i) => { const f = Math.min(paso, x1 - x0 - i * paso), c = x0 + i * paso + f / 2;
    return {nombre: n + i, en: [c, -alto / 2], z, partes: [{nombre: `${n}${i}_p`, rect: [-f / 2, -alto / 2, f / 2, alto / 2], color, borde: T0}, ...extra(c, f, `${n}${i}`).map((p) => subir(p, alto / 2))]}; });
const luna = (n, x, y, z, w, h, {rot = 0} = {}) => ({nombre: n, en: [x, y], z, ...(rot ? {rot_y: rot} : {}), partes: [
    {nombre: n + "_v", rect: [-w / 2, -h / 2, w / 2, h / 2], color: "#8a9aa6", borde: "#1a1e20"}, {nombre: n + "_x", rect: [-2, -h / 2, 2, h / 2], color: "#1a1e20", borde: T0},
    {nombre: n + "_h", circulo: {r: w * 1.3, lados: 24}, color: "#aabccc", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: w * 1.3, colores: [[0, "rgba(170,190,210,0.18)"], [1, "rgba(170,190,210,0)"]]}}]});

// GIMNASIO (cam 2): piso de madera x -500..500, z 0..1400; gradas a la izquierda, aro al fondo, ventanas altas
export const GIM = {an: 500, largo: 1400, alto: 700};
export function gimnasio() {
    const {an: A, largo: L, alto: H} = GIM, l = [];
    l.push({nombre: "g_piso", en: [0, 0], z: 0, solido: {tipo: "suelo", ancho: A * 2, fondo: L, cuadros: 20, colores: ["#9a8a6a", "#8e7e60"]}, color: "#968666"});
    // lineas de la cancha (cajas finitas)
    l.push(caja("g_lc", 0, -1, L / 2, A * 2 - 40, 1, 6, "#d8d4c4"), caja("g_lf", 0, -1, L - 40, A * 2 - 40, 1, 6, "#d8d4c4"),
        ...Array.from({length: 9}, (_, i) => { const a = (i / 8 - 0.5) * Math.PI * 0.9; return caja("g_l3_" + i, r1(Math.sin(a) * 360), -1, r1(L - 40 - Math.cos(a) * 300), 90, 1, 6, "#d8d4c4", {rot_y: r1(a * 180 / Math.PI)}); }));
    l.push(...tramosX("g_fondo", L, -A, A, H, "#6a6c64", 100, (c, f, n) => (Math.abs(c) < 420 ? [{nombre: n + "_v", rect: [-f / 2 + 12, -H + 60, f / 2 - 12, -H + 180], color: "#7a8a96", borde: "#2a2c28"}] : [])));
    l.push(...tramosZ("g_izq", -A, 0, L, H, "#5e605a"), ...tramosZ("g_der", A, 0, L, H, "#5e605a"));
    l.push(...Array.from({length: Math.ceil(L / 100)}, (_, i) => caja("g_techo" + i, 0, -H, i * 100 + 50, A * 2 + 20, 10, 100, "#2a2c28")));
    // gradas: 5 escalones a lo largo de la pared izquierda
    for (let k = 0; k < 5; k++) l.push(caja("g_grada" + k, -A + 40 + k * 44, -18 - k * 36, 700, 44, 36 + k * 36, 1000, k % 2 ? "#6a5a44" : "#5e5040"));
    // aro: tablero, cuadro, aro y soporte
    l.push({nombre: "g_tablero", en: [0, -420], z: L - 60, partes: [{nombre: "g_tb", rect: [-90, -60, 90, 50], color: "#c8c8c0", borde: "#2a2a2a"}, {nombre: "g_tc", rect: [-28, 0, 28, 40], color: T0, borde: "#2a2a2a"}]},
        caja("g_soporte", 0, -470, L - 30, 10, 10, 60, "#2a2a2a"), caja("g_aro_a", 0, -380, L - 100, 46, 3, 4, "#b8582a"), caja("g_aro_b", 0, -380, L - 140, 46, 3, 4, "#b8582a"),
        caja("g_aro_i", -22, -380, L - 120, 3, 3, 40, "#b8582a"), caja("g_aro_d", 22, -380, L - 120, 3, 3, 40, "#b8582a"));
    l.push({nombre: "g_pelota", en: [70, -12], z: L - 360, solido: {tipo: "esfera", radio: 12, divisiones: 8}, color: "#b8682a"});
    // luz de luna en el piso
    l.push(...[-300, -100, 100, 300].map((x, i) => ({nombre: "g_haz" + i, en: [x, -1], z: L - 260, rot_x: 90, partes: [{nombre: `g_haz${i}_p`, poligono: [[-70, -200], [70, -200], [110, 200], [-110, 200]], color: "#b8c8d8", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, -200], a: [0, 200], colores: [[0, "rgba(170,190,210,0.16)"], [1, "rgba(170,190,210,0)"]]}}]})));
    return l;
}
// gato: silueta de costado (camina hacia +x). Opcional: tramos [[t0, t1, x0, x1]] en los que camina (entre tramos queda quieto)
// y mira [ta, tb]: se para y mira a la camara (los ojos brillan con la luz infrarroja)
export const gato = (n, x, z, {claves, tramos, mira, dur = 0} = {}) => {
    const anda = (t) => (tramos || []).some(([a, b]) => t >= a && t <= b);
    const xDe = (t) => { let v = x; for (const [a, b, x0, x1] of tramos || []) { if (t >= b) v = x1; else if (t >= a) v = x0 + (x1 - x0) * (t - a) / (b - a); } return v; };
    const PASO = 80, N = Math.ceil(dur / PASO);
    const muestra = (f) => Array.from({length: N + 1}, (_, i) => { const t = Math.min(dur, i * PASO); return [t, r1(f(t)), "lineal"]; });
    const fase = (t) => t / 420 * Math.PI * 2;   // un ciclo de paso cada 420 ms
    const pata = (k, px, desf) => ({nombre: n + "_p" + k, en: [px, -13], pivote: [0, 0], rect: [-2.6, 0, 2.6, 14], color: "#0e0e0e", borde: T0,
        ...(tramos ? {claves: {rotacion: muestra((t) => anda(t) ? 26 * Math.sin(fase(t) + desf) : 0)}} : {})});
    const ojos = mira ? {opacidad: [[0, 0.55, "mantener"], [mira[0], 0.55, "suave"], [mira[0] + 400, 1, "mantener"], [mira[1], 1, "suave"], [mira[1] + 300, 0.55]]} : null;
    return {nombre: n, en: [r1(tramos ? xDe(0) : x), 0], z,
        ...(tramos ? {claves: {x: muestra(xDe), y: muestra((t) => anda(t) ? -1.6 * Math.abs(Math.sin(fase(t))) : 0)}} : claves ? {claves} : {}),
        partes: [
            pata(0, -18, 0), pata(1, -13, Math.PI), pata(2, 20, Math.PI), pata(3, 25, 0),
            {nombre: n + "_c", poligono: [[-30, -6], [-28, -26], [-10, -32], [16, -30], [26, -34], [30, -46], [34, -40], [38, -46], [40, -34], [42, -26], [34, -20], [30, -8], [24, -12], [-20, -12], [-26, -8]], color: "#0e0e0e", borde: T0},
            {nombre: n + "_cola", en: [-28, -26], pivote: [0, 0], poligono: [[0, 2], [-16, -8], [-24, -24], [-20, -26], [-12, -12], [0, -2]], color: "#0e0e0e", borde: T0,
                ...(dur ? {claves: {rotacion: muestra((t) => (mira && t > mira[0] && t < mira[1] ? 14 : 8) * Math.sin(t / 700 * Math.PI * 2))}} : {})},
            ...[[35, -36], [39, -36]].map(([ox, oy], i) => ({nombre: n + "_o" + (i + 1), en: [ox, oy], circulo: {r: mira ? 2.8 : 2.2, lados: 8}, color: "#e8f0c0", borde: T0, ...(ojos ? {claves: ojos} : {})})),
            ...(mira ? [{nombre: n + "_brillo", en: [37, -36], circulo: {r: 9, lados: 12}, color: "#e8f0c0", borde: T0, mezcla: "suma",
                degradado: {tipo: "radial", centro: [0, 0], radio: 9, colores: [[0, "rgba(232,240,192,0.5)"], [1, "rgba(232,240,192,0)"]]},
                claves: {opacidad: [[0, 0, "mantener"], [mira[0], 0, "suave"], [mira[0] + 400, 1, "mantener"], [mira[1], 1, "suave"], [mira[1] + 300, 0]]}}] : [])]};
};

// ESCALERA (cam 3): tramo de 12 escalones de z 200 a 800 que sube hasta y -360; descanso de z 800 a 1100 con baranda y ventana
export const ESCA = {an: 140, descanso: -360};
export function escalera() {
    const A = ESCA.an, Y = ESCA.descanso, l = [];
    l.push({nombre: "e_piso", en: [0, 0], z: -100, solido: {tipo: "suelo", ancho: A * 2, fondo: 300}, color: "#6a6a62"});
    for (let k = 0; k < 12; k++) l.push(caja("e_esc" + k, 0, -(k + 1) * 30 / 2 - 0, 200 + k * 50 + 25, A * 2, (k + 1) * 30, 50, k % 2 ? "#7a7a70" : "#6e6e66"));
    l.push({nombre: "e_descanso", en: [0, Y], z: 800, solido: {tipo: "suelo", ancho: A * 2, fondo: 300}, color: "#6a6a62"});
    // pared izquierda con la abertura del descanso: por ahi la escalera dobla y sigue subiendo
    const BOCA = -680;
    l.push(...tramosZ("e_izq", -A, -100, 800, 900, "#64645a"));
    l.push(...Array.from({length: 3}, (_, i) => ({nombre: "e_izq_alto" + i, en: [-A, (BOCA - 900) / 2], z: 850 + i * 100, rot_y: 90, partes: [{nombre: "e_ia" + i, rect: [-50, -(900 + BOCA) / 2 + 0, 50, (900 + BOCA) / 2], color: "#64645a", borde: T0}]})));
    // segundo tramo: sube hacia la izquierda, detras de la abertura
    for (let k = 0; k < 8; k++) l.push(caja("e_sub" + k, -A - 25 - k * 50, Y - (k + 1) * 15, 950, 50, (k + 1) * 30, 280, k % 2 ? "#9a9a90" : "#8c8c82"));
    l.push({nombre: "e_sub_fondo", en: [-A - 200, -700], z: 1100, rot_y: 0.01, partes: [{nombre: "e_sf", rect: [-200, -200, 200, 340], color: "#6a6a62", borde: T0}]});
    // luz tenue que baja del piso de arriba por el segundo tramo
    l.push({nombre: "e_sub_luz", en: [-A - 60, Y - 160], z: 830, rot_y: 0.01, partes: [{nombre: "e_sl", rect: [-90, -200, 90, 160], color: "#c8d0c0", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, -200], a: [0, 160], colores: [[0, "rgba(200,208,192,0.28)"], [1, "rgba(200,208,192,0)"]]}}]});
    l.push({nombre: "e_sub_techo", en: [-A - 200, BOCA - 1], z: 950, rot_x: 90, partes: [{nombre: "e_st", rect: [-200, -150, 200, 150], color: "#3e3e38", borde: T0}]});
    l.push(...tramosZ("e_der", A, -100, 1100, 900, "#8a8a7c"));
    l.push(...tramosX("e_fondo", 1100, -A, A, 900, "#7c7e72", 70));
    // ventana del descanso con la luna; la luz de la luna cae en el piso del descanso y en la pared
    l.push({nombre: "e_ventana", en: [-30, Y - 250], z: 1095, rot_y: 0.01, partes: [
        {nombre: "e_v_vidrio", rect: [-55, -75, 55, 75], color: "#b8c8d6", borde: "#1a1e20", degradado: {tipo: "lineal", de: [0, -75], a: [0, 75], colores: [[0, "#cfdce6"], [1, "#8aa0b2"]]}},
        {nombre: "e_v_luna", en: [22, -42], circulo: {r: 15, lados: 20}, color: "#fbfaf0", borde: T0},
        {nombre: "e_v_marco_v", rect: [-3, -75, 3, 75], color: "#1a1e20", borde: T0}, {nombre: "e_v_marco_h", rect: [-55, -3, 55, 3], color: "#1a1e20", borde: T0},
        {nombre: "e_v_alfeizar", rect: [-64, 75, 64, 84], color: "#55564e", borde: T0},
        {nombre: "e_v_halo", circulo: {r: 170, lados: 28}, color: "#c8d8e8", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 170, colores: [[0, "rgba(190,210,230,0.35)"], [1, "rgba(190,210,230,0)"]]}}]});
    l.push({nombre: "e_luz_piso", en: [-40, Y - 0.5], z: 990, rot_x: 90, partes: [{nombre: "e_lp", poligono: [[-55, 100], [55, 100], [95, -90], [-80, -90]], color: "#c8d8e8", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, 100], a: [0, -90], colores: [[0, "rgba(200,216,232,0.45)"], [1, "rgba(200,216,232,0.05)"]]}}]});
    // sombra en el lado derecho del descanso (ahi se para la figura)
    l.push({nombre: "e_sombra", en: [70, Y], z: 1090, partes: [{nombre: "e_so", rect: [-70, -400, 70, 0], color: "rgba(6,7,7,0.75)", borde: T0, degradado: {tipo: "lineal", de: [-70, 0], a: [40, 0], colores: [[0, "rgba(6,7,7,0)"], [1, "rgba(6,7,7,0.8)"]]}}]});
    // baranda del descanso (frente, z 810) y pasamanos a la derecha del tramo
    l.push(caja("e_bar_t", 0, Y - 100, 810, A * 2, 10, 10, "#1e1e1a"), ...[-120, -80, -40, 0, 40, 80, 120].map((x, i) => caja("e_bar_p" + i, x, Y - 50, 810, 7, 100, 7, "#1e1e1a")));
    for (const [lado, sx] of [["d", A - 10], ["i", -A + 10]]) l.push(...Array.from({length: 6}, (_, k) => caja(`e_pas${lado === "d" ? "" : "i"}${k}`, sx, -100 - k * 60 - 60, 250 + k * 100, 8, 10, 100, "#1e1e1a", {rot_x: -31})));
    l.push(...Array.from({length: 12}, (_, k) => caja("e_techo" + k, 0, -900, -50 + k * 100, A * 2 + 20, 10, 100, "#5a5a52")));
    return l;
}

// AULA 4 (cam 4): x -350..350, z 0..800; pizarron al fondo (z 800), ventanas a la izquierda, puerta al pasillo a la derecha
export const AULA = {an: 350, largo: 800, alto: 440, filas: [300, 450, 600], cols: [-200, 0, 200]};
export function sillaAula(n, x, z, {rot = 0, claves} = {}) {
    const P = "#3a3a3a", A = "#7a5a3a";
    return {nombre: n, en: [r1(x), 0], z: r1(z), ...(rot ? {rot_y: rot} : {}), ...(claves ? {claves} : {}), partes: [
        ...[[-18, -18], [18, -18], [-18, 18], [18, 18]].map(([dx, dz], i) => ({nombre: `${n}_p${i}`, en: [dx, -30], z: dz, solido: {tipo: "caja", ancho: 4, alto: 60, fondo: 4}, color: P})),
        {nombre: n + "_a", en: [0, -62], solido: {tipo: "caja", ancho: 44, alto: 5, fondo: 44}, color: A},
        {nombre: n + "_e", en: [0, -100], z: -20, solido: {tipo: "caja", ancho: 42, alto: 30, fondo: 4}, color: A},
        ...[-18, 18].map((dx, i) => ({nombre: `${n}_r${i}`, en: [dx, -80], z: -20, solido: {tipo: "caja", ancho: 4, alto: 40, fondo: 4}, color: P}))]};
}
const pupitre = (n, x, z) => ({nombre: n, en: [r1(x), 0], z: r1(z), partes: [
    {nombre: n + "_t", en: [0, -100], solido: {tipo: "caja", ancho: 90, alto: 5, fondo: 56}, color: "#8a6a46"},
    ...[[-40, -24], [40, -24], [-40, 24], [40, 24]].map(([dx, dz], i) => ({nombre: `${n}_p${i}`, en: [dx, -50], z: dz, solido: {tipo: "caja", ancho: 4, alto: 100, fondo: 4}, color: "#3a3a3a"}))]});
// silla: "normal" | "girada" (mira a la camara) | "corrida" (vacia y empujada hacia atras, torcida)
export function aula4({silla = "normal", puerta = 90} = {}) {
    const {an: A, largo: L, alto: H, filas, cols} = AULA, l = [];
    l.push({nombre: "a_piso", en: [0, 0], z: 0, solido: {tipo: "suelo", ancho: A * 2, fondo: L, cuadros: 14, colores: ["#7a7a72", "#6c6c64"]}, color: "#74746c"});
    // pared del fondo: un solo plano de verdad (rot_y 0.01); en tramos sin giro eran cartones de frente a la camara y quedaba
    // escalonada, con rendijas en las esquinas (regla 20). El pizarron va aparte, apenas delante.
    l.push({nombre: "a_fondo", en: [0, -H / 2], z: L, rot_y: 0.01, partes: [{nombre: "a_fo", rect: [-A, -H / 2, A, H / 2], color: "#9a9a8a", borde: T0},
        {nombre: "a_fo_z", rect: [-A, H / 2 - 28, A, H / 2], color: "#4e5650", borde: T0}]});
    // zocalo oscuro en las paredes de los costados: marca donde se juntan con el piso y las esquinas del fondo
    l.push(caja("a_zoc_i", -A + 2, -14, L / 2, 4, 28, L, "#4e5650"), caja("a_zoc_d0", A - 2, -14, 292, 4, 28, 584, "#4e5650"), caja("a_zoc_d1", A - 2, -14, 758, 4, 28, 84, "#4e5650"));
    l.push({nombre: "a_pizarron", en: [0, -235], z: L - 2, rot_y: 0.01, partes: [{nombre: "a_pz_m", rect: [-266, -91, 266, 91], color: "#4a4030", borde: T0},
        {nombre: "a_pz", rect: [-260, -85, 260, 85], color: "#1e2a22", borde: T0}]});
    l.push(caja("a_tiza", 0, -146, L - 8, 520, 4, 10, "#5a5040"));
    l.push(...tramosZ("a_izq", -A, 0, L, H, "#a4a292"), luna("a_v1", -A + 2, -280, 300, 120, 160, {rot: 90}), luna("a_v2", -A + 2, -280, 560, 120, 160, {rot: 90}));
    l.push(...tramosZ("a_der", A, 0, L, H, "#a4a292").filter((o) => !(o.z > 580 && o.z < 720)), marcoAula("a_marco", A, 590),
        {nombre: "a_dintel", en: [A, -373], z: 650, rot_y: 90, partes: [{nombre: "a_di", rect: [-50, -67, 50, 67], color: "#a4a292", borde: T0}]}, puertaAula("a_puerta", A, 590, {rot: puerta, num: "4"}));
    l.push(...Array.from({length: 8}, (_, i) => caja("a_techo" + i, 0, -H, i * 100 + 50, A * 2 + 20, 10, 100, "#8a8a7c")));
    l.push({nombre: "a_reloj", en: [200, -380], z: L - 4, rot_y: 0.01, partes: [{nombre: "a_rl", circulo: {r: 22, lados: 20}, color: "#d8d4c8", borde: "#2a2a2a"}, {nombre: "a_rh", rect: [-1.5, -14, 1.5, 0], color: "#1a1a1a", borde: T0}]});
    filas.forEach((z, f) => cols.forEach((x, c) => {
        l.push(pupitre(`a_pu${f}${c}`, x, z));
        const especial = f === 1 && c === 0;   // segunda fila, a la izquierda
        if (especial && silla === "girada") l.push(sillaAula(`a_si${f}${c}`, x + 6, z - 52, {rot: 168}));
        else if (especial && silla === "corrida") l.push(sillaAula(`a_si${f}${c}`, x - 18, z - 96, {rot: 152}));
        else l.push(sillaAula(`a_si${f}${c}`, x, z - 46));
    }));
    return l;
}

// ---------------------------------------------------------------- la caseta vista por la camara 5: el guardia y su silla
export function sillaGuardia(n, x, z) {
    return {nombre: n, en: [r1(x), -110], z: r1(z), partes: [
        {nombre: n + "_pie", en: [0, 70], solido: {tipo: "cilindro", radio: 5, alto: 70, lados: 8}, color: "#1a1a1a"},
        {nombre: n + "_base", en: [0, 106], solido: {tipo: "caja", ancho: 60, alto: 6, fondo: 60}, color: "#1a1a1a"},
        {nombre: n + "_a", en: [0, 24], solido: {tipo: "caja", ancho: 70, alto: 12, fondo: 64}, color: "#2a2e34"},
        {nombre: n + "_r", en: [0, -60], z: -30, solido: {tipo: "caja", ancho: 66, alto: 130, fondo: 10}, color: "#2a2e34"}]};
}
// el guardia de espaldas (carton mirando hacia +z). pose "pie" (con la radio en la mano derecha) o "sentado" (cabeza gacha; la cabeza va aparte)
// sube el ancla de un objeto plano a la altura A sin moverlo: el orden de dibujo usa el ancla, y en el piso
// un cuerpo de pie queda detras de lo que esta sobre una mesa (la radio tapaba al guardia sentado)
export const anclaEn = (o, A) => {
    const py = (p) => { const q = {...p};
        if (q.poligono) q.poligono = q.poligono.map(([x, y]) => [x, r1(y - A)]);
        if (q.rect && !q.en) q.rect = [q.rect[0], r1(q.rect[1] - A), q.rect[2], r1(q.rect[3] - A)];
        else if (q.en) q.en = [q.en[0], r1(q.en[1] - A)];
        return q; };
    return {...o, en: [o.en[0], r1(o.en[1] + A)], ...(o.pivote ? {pivote: [o.pivote[0], r1(o.pivote[1] - A)]} : {}), partes: o.partes.map(py)};
};
export function guardia(n, x, z, {pose = "pie", cabezaClaves} = {}) {
    const C = {camisa: "#4a5262", sombra: "#363c48", pantalon: "#1c1e24", pelo: "#14110e", piel: "#8a6a52"};
    const dy = pose === "sentado" ? 110 : 0;   // sentado: todo mas abajo
    const cuerpo = {nombre: n, en: [r1(x), 0], z, partes: [
        ...(pose === "pie" ? [{nombre: n + "_pi", poligono: [[-26, 0], [-24, -160], [-2, -160], [-6, 0]], color: C.pantalon, borde: T0}, {nombre: n + "_pd", poligono: [[26, 0], [24, -160], [2, -160], [6, 0]], color: C.pantalon, borde: T0}] : []),
        {nombre: n + "_t", poligono: [[-30, -160 + dy], [-34, -230 + dy], [-44, -300 + dy], [-30, -318 + dy], [30, -318 + dy], [44, -300 + dy], [34, -230 + dy], [30, -160 + dy]], color: C.camisa, borde: T0},
        {nombre: n + "_ts", poligono: [[10, -170 + dy], [30, -160 + dy], [34, -230 + dy], [44, -300 + dy], [30, -310 + dy], [18, -240 + dy]], color: C.sombra, borde: T0},
        {nombre: n + "_bi", poligono: [[-44, -300 + dy], [-52, -240 + dy], [-50, -186 + dy], [-40, -186 + dy], [-38, -240 + dy]], color: C.camisa, borde: T0},
        {nombre: n + "_bd", poligono: [[44, -300 + dy], [52, -240 + dy], [50, -186 + dy], [40, -186 + dy], [38, -240 + dy]], color: C.sombra, borde: T0},
        {nombre: n + "_cu", rect: [-8, -330 + dy, 8, -316 + dy], color: C.piel, borde: T0},
        ...(pose === "pie" ? [{nombre: n + "_radio", rect: [42, -196, 56, -150], color: "#111", borde: T0}] : [])]};
    const cabeza = {nombre: n + "_cabeza", en: [r1(x), 0], z: z - 1, pivote: [0, -330 + dy], ...(cabezaClaves ? {claves: cabezaClaves} : {}), partes: [
        {nombre: n + "_ca", poligono: [[-18, -330 + dy], [-22, -350 + dy], [-20, -372 + dy], [-8, -382 + dy], [8, -382 + dy], [20, -372 + dy], [22, -350 + dy], [18, -330 + dy]], color: C.pelo, borde: T0},
        {nombre: n + "_or1", rect: [-24, -360 + dy, -20, -346 + dy], color: C.piel, borde: T0}, {nombre: n + "_or2", rect: [20, -360 + dy, 24, -346 + dy], color: C.piel, borde: T0}]};
    const A = pose === "sentado" ? -180 : -190, c = anclaEn(cuerpo, A), h = anclaEn(cabeza, A);
    c.partes.push({nombre: h.nombre, en: [0, 0], pivote: h.pivote, ...(h.claves ? {claves: h.claves} : {}), partes: h.partes});
    return [c];
}
// puerta de la caseta en la pared izquierda (cerca de la camara) y un abrigo colgado al lado
export const puertaCaseta = () => [
    {nombre: "c_puerta", en: [-338, -240], z: 40, rot_y: 90, partes: [{nombre: "cpu_h", rect: [-85, -180, 85, 240], color: "#5a4e3a", borde: "#1e1a12"},
        {nombre: "cpu_v", rect: [-48, -140, 48, -40], color: "#8a9a90", borde: "#2a2a24"}, {nombre: "cpu_vl", rect: [-48, -140, 48, -40], color: "#c8d8c8", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, -90], radio: 80, colores: [[0, "rgba(200,220,200,0.55)"], [1, "rgba(200,220,200,0)"]]}}, {nombre: "cpu_p", en: [64, 40], circulo: {r: 5, lados: 10}, color: "#9a9080", borde: T0}]},
    {nombre: "c_abrigo", en: [-326, -240], z: 190, rot_y: 55, partes: [{nombre: "cab_g", rect: [-4, -178, 4, -166], color: "#999", borde: T0},
        {nombre: "cab_cap", en: [0, -142], circulo: {r: 28, lados: 16}, color: "#4a463e", borde: "#1e1c18"},
        {nombre: "cab_a", poligono: [[-26, -120], [26, -120], [50, -92], [58, 170], [-58, 170], [-50, -92]], color: "#4a463e", borde: "#1e1c18"},
        {nombre: "cab_s", poligono: [[10, -118], [26, -120], [50, -92], [58, 170], [30, 170], [22, -80]], color: "#36332c", borde: T0},
        {nombre: "cab_c", poligono: [[-14, -122], [0, -86], [14, -122]], color: "#1a1a16", borde: T0}]}];
