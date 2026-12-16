// "La otra mitad del camino" (Everest 1996), fase 3: el mundo en PAPEL RECORTADO FRIO (2D).
// Piezas sin estilo: generar.mjs las viste con comun/estilos.mjs "papel" y la sombra de papel de las capas.
//
// Convenciones:
//   - Personas de perfil, miran a la derecha, pies en y = 0 (~235 px = 1,75 m).
//   - Fondos en coordenadas del CUADRO vertical (x 0..720, y 0..1280, con margen de 140 a los lados):
//     en la escena van con su origen en (L(k) - 360, 0). Cada fondo exporta la linea del piso (LINEAS)
//     para apoyar a las personas: y = enLinea(LINEAS.x, xCuadro).
import {T0, pts2, lineal, radial, lim, conAcciones, persona, ACCIONES_BASE, NEUTRO as NEUTRO_PERSONA, S, C, PI, fase, rect} from "../comun/papel.mjs";

export const poli = (nombre, puntos, color, extra = {}) => ({nombre, poligono: pts2(puntos), color, borde: T0, ...extra});
// una forma sin nombre (para mezclarla dentro de una parte que ya tiene nombre)
export const forma = (puntos, color, extra = {}) => ({poligono: pts2(puntos), color, borde: T0, ...extra});
export const circ = (nombre, en, r, color, extra = {}) => ({nombre, en, circulo: {r, lados: Math.max(10, Math.round(r / 2))}, color, borde: T0, ...extra});
export const enLinea = (L, x) => {
    for (let i = 0; i < L.length - 1; i++) if (x <= L[i + 1][0]) { const [a, b] = [L[i], L[i + 1]], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * Math.max(0, u); }
    return L[L.length - 1][1];
};
export const ondas = (x0, x1, y, a, n, f = 0) => Array.from({length: n + 1}, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y + a * Math.sin(i * 1.7 + f) + a * 0.5 * Math.sin(i * 3.1 + f)]; });
const suave = (u) => { const a = lim(u); return a * a * (3 - 2 * a); };

export const COL = {
    cieloAlto: "#16294a", cieloMedio: "#3b5f8e", horizonte: "#b7cde3", nube: "#eef3f9", nubeSombra: "#d3deeb",
    lejos: "#9fb3cc", lejosNieve: "#dbe5f0", nieve: "#e6edf6", nieveSombra: "#c6d3e3", nieveNorte: "#a9b9cf", roca: "#3a4558", rocaClara: "#56637a",
    noche1: "#060b17", noche2: "#16223a", nieveNoche: "#4e6283", nieveNocheOsc: "#33445f", carpa: "#d9822b", carpaOsc: "#a45c1c",
    alba1: "#0d1832", alba2: "#2e4772", alba3: "#c98a6a", nieveAlba: "#b8c6dc", nieveAlbaOsc: "#8597b4", botella: "#d08a2c",
    morrena: "#7d7f86", morrenaOsc: "#5d6068", hielo: "#cfe0ee", hieloOsc: "#9fb8cf",
};
// colores de los trajes (uno por persona; elegidos para distinguirse, no copian fotos)
export const TRAJES = {Hall: "#d8312b", Fischer: "#e8b52a", Hansen: "#2d6fd1", Harris: "#2f9a5a", Boukreev: "#30343c", Weathers: "#e0662b", Namba: "#8d5bd0",
    "Sherpa 1": "#8a2f3c", "Sherpa 2": "#5f6f2a"};
const tono = (hex, f) => {
    const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return "#" + c.map((x) => Math.round(f >= 0 ? x + (255 - x) * f : x * (1 + f))).map((x) => x.toString(16).padStart(2, "0")).join("");
};

// ================================================================== ALPINISTA
// Todo cuelga de "todo" (pivote en los pies) para poder caer y quedar tendido. El cuerpo se inclina
// sobre la cadera y lleva los brazos. "haz" (luz de la linterna) y "radio" (en la mano de adelante)
// estan apagados: el haz se enciende en la escena con claves_partes; la radio, con la accion.
function pierna(lado, c, cOsc, crampones = true) {
    return {nombre: `muslo_${lado}`, pivote: [0, -110], ...forma([[-15, -116], [13, -116], [12, -64], [-12, -64]], c), partes: [
        poli(`rodillera_${lado}`, [[-12, -94], [12, -94], [12, -91], [-12, -91]], cOsc),
        {nombre: `pierna_${lado}`, pivote: [0, -66], ...forma([[-12, -70], [12, -70], [11, -20], [-11, -20]], c), partes: [
            poli(`polaina_${lado}`, [[-12, -30], [12, -30], [12, -19], [-12, -19]], "#f0c419"),
            poli(`bota_${lado}`, [[-13, -20], [12, -20], [15, -10], [27, -8], [27, -1], [-14, -1]], "#2c3038"),
            ...(crampones ? [poli(`crampon_${lado}`, [[-12, -1], [26, -1], [24, 3], [18, 1], [12, 3], [6, 1], [0, 3], [-6, 1], [-11, 3]], "#9aa3ad")] : []),
        ]},
    ]};
}
function brazo(lado, c, adelante) {
    return {nombre: `brazo_${lado}`, pivote: [2, -180], ...forma([[-10, -186], [10, -186], [9, -142], [-9, -142]], c), partes: [
        {nombre: `antebrazo_${lado}`, pivote: [1, -144], ...forma([[-9, -148], [9, -148], [8, -110], [-8, -110]], c), partes: [
            circ(`guante_${lado}`, [1, -104], 9, "#262a31"),
            ...(adelante ? [
                {nombre: "piolet", partes: [
                    poli("mango", [[-1, -112], [3, -112], [6, -40], [2, -40]], "#6b7079"),
                    poli("cabeza_piolet", [[-14, -114], [18, -118], [20, -113], [-13, -109]], "#b9c0c8"),
                    poli("pico_piolet", [[18, -118], [27, -112], [20, -113]], "#b9c0c8"),
                ]},
                // radio de mano (aparece con "Radio sentado"): cuerpo, antena y luz
                {nombre: "radio", partes: [
                    poli("radio_cuerpo", [[-6, -122], [8, -122], [8, -94], [-6, -94]], "#1d2126"),
                    poli("radio_antena", [[0, -138], [3, -138], [3, -122], [0, -122]], "#1d2126"),
                    circ("radio_luz", [5, -118], 2, "#5bd17a"),
                ]},
            ] : []),
        ]},
    ]};
}
// vaho: una bocanada cada 2,6 s delante de la boca (dos nubecitas que crecen, suben y se borran)
const VAHO_MS = 2600;
function vaho(x, y) {
    // (poligonos sin "en": asi las claves x / y son un desplazamiento, como las olas de pulse/lago.mjs)
    const redondo = (cx, cy, r) => Array.from({length: 12}, (_, i) => [cx + r * C(i * PI / 6), cy + r * S(i * PI / 6)]);
    return {nombre: "vaho", partes: [[0, 0, 6], [7, -3, 4.5]].map(([dx, dy, r], k) => { const x0 = x + dx, y0 = y + dy, t0 = 300 + k * 120;
        return {...poli(`vaho_${k}`, redondo(x0, y0, r), "rgba(236, 242, 250, 0.7)"), pivote: [x0, y0], bucle: "repetir", claves: {
            x: [[0, 0], [t0, 0], [1700, 22 + k * 6], [VAHO_MS, 22 + k * 6]], y: [[0, 0], [t0, 0], [1700, -10 - k * 4], [VAHO_MS, -10 - k * 4]],
            escala_x: [[0, 0.3], [t0, 0.3], [1700, 2.2], [VAHO_MS, 2.2]], escala_y: [[0, 0.3], [t0, 0.3], [1700, 1.6], [VAHO_MS, 1.6]],
            opacidad: [[0, 0], [t0, 0], [t0 + 300, 0.75], [1700, 0], [VAHO_MS, 0]]}}; })};
}
// el haz de la linterna (apagado; la escena lo enciende con claves_partes {haz: {opacidad}})
const haz = () => poli("haz", [[24, -233], [240, -290], [254, -231], [240, -172], [24, -228]], "rgba(255, 240, 190, 0.2)", {mezcla: "suma",
    degradado: lineal([24, -231], [250, -231], [[0, "rgba(255, 240, 190, 0.45)"], [1, "rgba(255, 240, 190, 0)"]])});
// en la montana: capucha, gafas, mascara de oxigeno y linterna frontal
function cabezaMontana(c) {
    return [
        circ("capucha", [3, -214], 22, c),
        circ("piel", [12, -213], 15, "#d8cfbd"),
        circ("cara", [15, -213], 11, "#c99470"),
        poli("gafas", [[5, -224], [27, -224], [28, -214], [6, -213]], "#ffb347", {degradado: lineal([16, -224], [16, -213], [[0, "#ffd27a"], [1, "#c9541c"]])}),
        poli("mascara", [[11, -212], [27, -210], [29, -199], [15, -196]], "#2b2f36"),
        poli("linterna", [[16, -236], [24, -233], [23, -227], [15, -229]], "#d9dde2", {partes: [circ("foco", [23, -230], 2.6, "#fff6c4")]}),
        haz(), vaho(33, -203),
    ];
}
// en el campamento base, a cara descubierta: gorro de lana (o cinta), pelo y lo que ayuda a reconocerlos
function cabezaCampamento(r) {
    const osc = tono(r.piel, -0.18);
    return [
        ...(r.coleta ? [poli("coleta", [[-4, -228], [-12, -224], [-21, -206], [-19, -188], [-13, -190], [-8, -210]], r.pelo)] : []),
        circ("cara", [10, -214], 16, r.piel),
        poli("pelo", [[-7, -205], [-7, -224], [1, -233], [16, -234], [25, -227], [13, -225], [3, -219], [1, -205]], r.pelo),
        circ("oreja", [2, -213], 4, osc),
        poli("nariz", [[24, -218], [30, -208], [24, -206]], osc),
        circ("ojo", [19, -217], 2, "#1d1d22"),
        poli("ceja", [[15, -223], [23, -223], [23, -221], [15, -221]], r.pelo),
        poli("boca", [[20, -203], [25, -203], [25, -201.5], [20, -201.5]], tono(r.piel, -0.35)),
        ...(r.barba ? [poli("barba", [[0, -213], [3, -201], [11, -194], [22, -195], [28, -200], [27, -206], [24, -204.5], [18, -199], [12, -201], [6, -209]], r.pelo)] : []),
        ...(r.gorro ? [poli("gorro", [[-9, -218], [-7, -230], [2, -238], [14, -240], [24, -234], [28, -224], [26, -221], [-8, -216]], r.gorro, {partes: [
            poli("gorro_borde", [[-9, -222], [27, -226], [28, -220], [-8, -216]], tono(r.gorro, -0.25)), circ("pompon", [8, -242], 6, tono(r.gorro, 0.2))]})] : []),
        ...(r.cinta ? [poli("cinta", [[-7, -225], [26, -229], [27, -223], [-6, -220]], r.cinta)] : []),
        haz(), vaho(31, -202),
    ];
}
// rasgos de cada uno para el campamento base. No copian fotos: solo lo que ayuda a distinguirlos
// (la barba de Hall, la coleta rubia de Fischer).
export const RASGOS = {
    Hall: {piel: "#e2ae8a", gorro: "#d8312b", pelo: "#4a3426", barba: true},
    Fischer: {piel: "#e6b48e", pelo: "#e8cc72", coleta: true, cinta: "#e8b52a"},
    Hansen: {piel: "#e2ae8a", gorro: "#2d6fd1", pelo: "#8d8a86"},
    Harris: {piel: "#e6b48e", gorro: "#2f9a5a", pelo: "#6a4a2e"},
    Boukreev: {piel: "#e2ae8a", gorro: "#30343c", pelo: "#c9a35a"},
    Weathers: {piel: "#e2ae8a", gorro: "#e0662b", pelo: "#9a8a7a"},
    Namba: {piel: "#e8c09a", gorro: "#8d5bd0", pelo: "#1e1e22"},
    "Sherpa 1": {piel: "#b07a52", gorro: "#8a2f3c", pelo: "#1e1e22"},
    "Sherpa 2": {piel: "#b07a52", gorro: "#5f6f2a", pelo: "#1e1e22"},
};
// rasgos: null = en la montana (traje completo); {piel, pelo, gorro?, cinta?, barba?, coleta?} = en el campamento base
// (sin mascara, botella, tubo, arnes ni crampones)
export function alpinistaPartes(color, rasgos = null) {
    const base = !!rasgos;
    const c = color, osc = tono(color, -0.3), claro = tono(color, 0.18), costura = tono(color, -0.18);
    const limpiar = (p) => { const {nombre_, ...q} = p; if (q.partes) q.partes = q.partes.map(limpiar); return q; };
    return [limpiar({nombre: "todo", pivote: [0, 0], partes: [
        pierna("lejos", osc, tono(color, -0.45), !base),
        pierna("cerca", c, costura, !base),
        {nombre: "cuerpo", pivote: [0, -112], partes: [
            brazo("lejos", osc, false),
            ...(base ? [] : [poli("botella", [[-44, -236], [-30, -236], [-30, -196], [-44, -196]], "#d08a2c", {partes: [poli("valvula", [[-41, -244], [-33, -244], [-33, -236], [-41, -236]], "#8d949c")]})]),
            poli("mochila", [[-52, -200], [-20, -203], [-16, -122], [-48, -118]], "#39404d", {partes: [poli("bolsillo", [[-49, -160], [-24, -162], [-23, -132], [-47, -130]], "#2c323d")]}),
            poli("torso", [[-25, -112], [23, -112], [27, -140], [25, -176], [15, -194], [-15, -194], [-27, -178], [-29, -140]], c,
                {degradado: lineal([24, -150], [-28, -150], [[0, claro], [1, c]])}),
            poli("costura_1", [[-28, -131], [26, -131], [26, -128], [-28, -128]], costura),
            poli("costura_2", [[-29, -152], [27, -152], [27, -149], [-29, -149]], costura),
            poli("costura_3", [[-27, -173], [25, -173], [25, -170], [-27, -170]], costura),
            ...(base ? [] : [
                poli("arnes", [[-26, -117], [24, -117], [24, -110], [-26, -110]], "#1f2329"),
                circ("mosqueton", [16, -108], 4, "#c9ced4"),
                poli("tubo", [[20, -200], [24, -198], [-14, -168], [-18, -171]], "#2b2f36")]),
            {nombre: "cabeza", pivote: [3, -194], partes: base ? cabezaCampamento(rasgos) : cabezaMontana(c)},
            brazo("cerca", c, true),
        ]},
    ]})];
}
// pose neutra (todas las partes animadas) y acciones. Grados: positivo = horario (y hacia abajo):
// un muslo positivo lleva el pie hacia atras; "todo" positivo cae hacia adelante.
const NEUTRO = {todo: {rotacion: 0, y: 0}, cuerpo: {rotacion: 7}, cabeza: {rotacion: -3},
    muslo_cerca: {rotacion: -4}, pierna_cerca: {rotacion: 6}, muslo_lejos: {rotacion: 5}, pierna_lejos: {rotacion: 4},
    brazo_cerca: {rotacion: -12}, antebrazo_cerca: {rotacion: -26}, brazo_lejos: {rotacion: 6}, antebrazo_lejos: {rotacion: -18},
    piolet: {opacidad: 1}, radio: {opacidad: 0}, haz: {opacidad: 0}};
const R = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? {rotacion: v} : v]));
const paso = (f, fase0, a = 20, b = 18) => ({muslo: -a * S(f + fase0) - 6, pierna: 8 + b * Math.max(0, S(f + fase0 + 1.2))});
// sentado con las rodillas arriba (la cadera queda ~30 px sobre los pies: en la escena la instancia va
// SENTADO_DY px mas abajo, por la escala, para que se siente en el piso)
export const SENTADO_DY = 80;
const SENTADO = {cuerpo: 22, cabeza: 18, muslo_cerca: -115, pierna_cerca: 125, muslo_lejos: -108, pierna_lejos: 118, brazo_cerca: -40, antebrazo_cerca: -70, brazo_lejos: -30, antebrazo_lejos: -64};
// tendido boca abajo: el cuerpo gira 86 grados sobre los pies y sube 28 (el frente apoya en el piso)
const TENDIDO = {todo: {rotacion: 86, y: -28}, cuerpo: 2, cabeza: 12, muslo_cerca: 4, pierna_cerca: 10, muslo_lejos: -2, pierna_lejos: 6, brazo_cerca: 20, antebrazo_cerca: -10, brazo_lejos: 14, antebrazo_lejos: -8};
const mezclar = (A, B, u) => { const r = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = typeof A[k] === "number" ? {rotacion: A[k]} : A[k] || {}, b = typeof B[k] === "number" ? {rotacion: B[k]} : B[k] || {};
    r[k] = {}; for (const p of new Set([...Object.keys(a), ...Object.keys(b)])) r[k][p] = (a[p] ?? NEUTRO[k]?.[p] ?? 0) + ((b[p] ?? NEUTRO[k]?.[p] ?? 0) - (a[p] ?? NEUTRO[k]?.[p] ?? 0)) * u; }
    return r; };
const DE_PIE = {todo: {rotacion: 0, y: 0}, cuerpo: 7, cabeza: -3, muslo_cerca: -4, pierna_cerca: 6, muslo_lejos: 5, pierna_lejos: 4, brazo_cerca: -12, antebrazo_cerca: -26, brazo_lejos: 6, antebrazo_lejos: -18};
// caida "de trapo": ceden las rodillas, cae con gravedad (los brazos y la cabeza atrasados) y rebota apenas
function caer(tl, d) {
    const u = tl / d;
    if (u < 0.3) { const e = suave(u / 0.3); return mezclar(DE_PIE, {todo: {rotacion: 6, y: 16}, cuerpo: 22, cabeza: 10, muslo_cerca: -30, pierna_cerca: 56, muslo_lejos: -18, pierna_lejos: 48, brazo_cerca: 10, antebrazo_cerca: -10, brazo_lejos: 20, antebrazo_lejos: -6}, e); }
    const DOBLADO = {todo: {rotacion: 6, y: 16}, cuerpo: 22, cabeza: 10, muslo_cerca: -30, pierna_cerca: 56, muslo_lejos: -18, pierna_lejos: 48, brazo_cerca: 10, antebrazo_cerca: -10, brazo_lejos: 20, antebrazo_lejos: -6};
    if (u < 0.82) { const v = (u - 0.3) / 0.52, e = v * v; const r = mezclar(DOBLADO, TENDIDO, e); r.cabeza.rotacion -= 14 * S(PI * v); r.brazo_cerca.rotacion -= 50 * S(PI * v); return r; }
    const v = (u - 0.82) / 0.18, r = mezclar(TENDIDO, TENDIDO, 0); r.todo.rotacion -= 3 * S(PI * v); r.cabeza.rotacion += 6 * S(PI * v); return r;
}
// agotado: un paso, una pausa apoyado en el piolet (respira fuerte), el otro paso, otra pausa.
// AGOTADO.avance(tl) dice cuanto del ciclo ya camino (0..1): la escena mueve la instancia con eso, asi no se desliza en las pausas.
export const AGOTADO = {dur: 4400, tramos: [[0, 0.3], [0.5, 0.8]]};
AGOTADO.avance = (tl) => { const u = (tl % AGOTADO.dur) / AGOTADO.dur, vuelta = Math.floor(tl / AGOTADO.dur);
    const hecho = AGOTADO.tramos.reduce((a, [i, f]) => a + suave((u - i) / (f - i)) * 0.5, 0); return vuelta + hecho; };
function agotado(tl, d) {
    const u = tl / d, [[a0, a1], [b0, b1]] = AGOTADO.tramos;
    // la fase del paso: avanza en los tramos y se queda quieta en las pausas
    const f = u < a1 ? PI * suave((u - a0) / (a1 - a0)) : u < b0 ? PI : u < b1 ? PI + PI * suave((u - b0) / (b1 - b0)) : 2 * PI;
    const pausa = u < a1 ? 0 : u < b0 ? S(PI * (u - a1) / (b0 - a1)) : u < b1 ? 0 : S(PI * (u - b1) / (1 - b1));
    const resp = S(2 * PI * u * 6) * pausa;          // jadeo en las pausas
    const A = paso(f, 0, 16, 16), B = paso(f, PI, 16, 16);
    return R({cuerpo: 16 + 12 * pausa + 2.5 * resp, cabeza: -2 + 14 * pausa + 3 * resp, muslo_cerca: A.muslo, pierna_cerca: A.pierna + 6 * pausa, muslo_lejos: B.muslo, pierna_lejos: B.pierna + 6 * pausa,
        brazo_cerca: -22 - 14 * pausa, antebrazo_cerca: -30 + 18 * pausa, brazo_lejos: 8 - 10 * pausa, antebrazo_lejos: -22 - 20 * pausa});
}
const ACCIONES_ALPINISTA = [
    {nombre: "Quieto", dur: 3200, pose: (tl, d) => { const f = fase(tl, d); return R({cuerpo: 7 + 1.5 * S(f), cabeza: -3 + 1.5 * S(f + 0.8), brazo_cerca: -12 + 2 * S(f)}); }},
    {nombre: "Subir", dur: 2000, pose: (tl, d) => { const f = fase(tl, d), a = paso(f, 0), b = paso(f, PI);
        return R({cuerpo: 11 + 2 * S(2 * f), cabeza: -6 + 2 * S(2 * f + 0.6), muslo_cerca: a.muslo, pierna_cerca: a.pierna, muslo_lejos: b.muslo, pierna_lejos: b.pierna,
            brazo_cerca: -18 + 14 * S(f + PI), antebrazo_cerca: -30, brazo_lejos: 8 + 12 * S(f), antebrazo_lejos: -22}); }},
    {nombre: "Caminar", dur: 1200, pose: (tl, d) => { const f = fase(tl, d), a = paso(f, 0, 24, 24), b = paso(f, PI, 24, 24);
        return R({todo: {rotacion: 0, y: -2 * Math.abs(C(f))}, cuerpo: 5, cabeza: -2, muslo_cerca: a.muslo + 4, pierna_cerca: a.pierna, muslo_lejos: b.muslo + 4, pierna_lejos: b.pierna,
            brazo_cerca: -8 + 18 * S(f + PI), antebrazo_cerca: -24, brazo_lejos: 6 + 18 * S(f), antebrazo_lejos: -18}); }},
    // subir con la cuerda fija: la mano de adelante arriba en la cuerda, paso corto y lento
    {nombre: "Cuerda", dur: 2400, pose: (tl, d) => { const f = fase(tl, d), a = paso(f, 0, 14, 22), b = paso(f, PI, 14, 22);
        return R({cuerpo: 16 + 2 * S(f), cabeza: -16, muslo_cerca: a.muslo - 8, pierna_cerca: a.pierna, muslo_lejos: b.muslo - 8, pierna_lejos: b.pierna,
            brazo_cerca: -150 + 10 * S(f), antebrazo_cerca: -18, brazo_lejos: -60 + 8 * S(f + 1), antebrazo_lejos: -40, piolet: {opacidad: 0}}); }},
    {nombre: "Sentado", dur: 3600, pose: (tl, d) => { const f = fase(tl, d); return R({...SENTADO, cuerpo: 24 + 2 * S(f), cabeza: 18 + 2 * S(f + 0.7)}); }},
    // sentado con la radio en la cara (Hall en la Cumbre Sur)
    {nombre: "Radio sentado", dur: 3000, pose: (tl, d) => { const f = fase(tl, d);
        return R({...SENTADO, cuerpo: 18 + 1.5 * S(f), cabeza: 6 + 2 * S(2 * f), brazo_cerca: -132, antebrazo_cerca: -100 + 3 * S(2 * f), piolet: {opacidad: 0}, radio: {opacidad: 1}}); }},
    {nombre: "Agotado", dur: AGOTADO.dur, pose: agotado},
    // doblado: llego sin aire; las manos en las rodillas y el pecho sube y baja
    {nombre: "Doblado", dur: 1300, pose: (tl, d) => { const f = fase(tl, d);
        return R({todo: {rotacion: 0, y: 6}, cuerpo: 32 + 4 * S(f), cabeza: -12 + 4 * S(f + 0.6), muslo_cerca: -30, pierna_cerca: 44, muslo_lejos: -18, pierna_lejos: 36,
            brazo_cerca: -8 + 3 * S(f), antebrazo_cerca: -6, brazo_lejos: 4 + 3 * S(f), antebrazo_lejos: -4}); }},
    // hablar: la mano de adelante acompana lo que dice; la cabeza asiente
    {nombre: "Hablar", dur: 2400, pose: (tl, d) => { const f = fase(tl, d);
        return R({cuerpo: 6 + 1.5 * S(f), cabeza: -4 + 4 * S(2 * f), brazo_cerca: -48 + 12 * S(f), antebrazo_cerca: -64 + 22 * S(2 * f + 0.5), brazo_lejos: 6, antebrazo_lejos: -18}); }},
    {nombre: "Caer", dur: 1500, pose: (tl, d) => caer(tl, d)},
    {nombre: "Tendido", dur: 3000, pose: (tl, d) => { const f = fase(tl, d); const r = mezclar(TENDIDO, TENDIDO, 0); r.cuerpo.rotacion += 0.8 * S(f); return r; }},
    // levantarse (Weathers): empuja con los brazos, se arrodilla y se para (la caida al reves, mas lenta)
    {nombre: "Levantarse", dur: 2600, pose: (tl, d) => { const u = tl / d; const r = caer(Math.max(0, (1 - u) * 1500 * 0.99), 1500);
        r.brazo_cerca.rotacion -= 70 * S(PI * lim(u * 1.4)); r.brazo_lejos.rotacion -= 50 * S(PI * lim(u * 1.4)); return r; }},
    // tambalearse: camina lento, se mece y lleva los brazos rigidos adelante (las manos congeladas)
    {nombre: "Tambalearse", dur: 1800, pose: (tl, d) => { const f = fase(tl, d), a = paso(f, 0, 16, 14), b = paso(f, PI, 16, 14);
        return R({todo: {rotacion: 4 * S(f), y: 0}, cuerpo: 4, cabeza: 4 * S(f + 0.5), muslo_cerca: a.muslo, pierna_cerca: a.pierna, muslo_lejos: b.muslo, pierna_lejos: b.pierna,
            brazo_cerca: -62, antebrazo_cerca: -8, brazo_lejos: -52, antebrazo_lejos: -6, piolet: {opacidad: 0}}); }},
];
export const ACCIONES = ACCIONES_ALPINISTA.map((a) => a.nombre);
export function alpinista(nombre, color, rasgos = null) {
    return conAcciones(nombre, alpinistaPartes(color, rasgos), ACCIONES_ALPINISTA, NEUTRO, {marcas: Object.fromEntries(["EventoGeneral", ...ACCIONES].map((e) => [e, "no_lleva"]))});
}

// ================================================================== OPERADOR DE RADIO (campamento base; persona comun de papel)
// polar y gorro de lana; "Radio" lleva el auricular a la oreja
const OPERADOR = {piel: "#e2b48e", pielOsc: "#c89a76", pelo: "#3a2a1e", peloTipo: "corto", torso: "#2f6f7a", manga: "#2f6f7a", mangaLejos: "#285e68",
    pantalon: "#3b3f48", pantalonLejos: "#30343c", zapatos: "#2a2a2a", gorroLana: "#c8402e",
    prop: (id) => id !== "del" ? [] : [{nombre: "auricular", partes: [rect("aur_cuerpo", -5, -126, 6, -98, "#1d2126"), rect("aur_antena", -1, -140, 2, -126, "#1d2126")]}]};
export function operador(nombre = "Operador de radio") {
    const acc = [...ACCIONES_BASE.filter((a) => a.nombre === "Quieto"),
        {nombre: "Radio", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -118}, antebrazo_del: {rotacion: -118 + 3 * S(2 * p)}, cabeza: {rotacion: 6 + 2 * S(p)}, cuerpo: {y: -0.6 * S(p)}}; }},
        {nombre: "Inclinado", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {rotacion: 14, y: 4}, cabeza: {rotacion: 16 + 2 * S(p)}, brazo_del: {rotacion: -40}, antebrazo_del: {rotacion: -50}}; }}];
    return conAcciones(nombre, persona(OPERADOR), acc, NEUTRO_PERSONA);
}

// ================================================================== OBJETOS
// reloj de pulsera en primer plano (manga del traje, guante y esfera). Agujas con pivote en el centro
// (0, 0): la escena las mueve con claves_partes {aguja_hora: {rotacion}, aguja_min: {rotacion}}
// (rotacion 0 = las 12; 60 = las 2 en la aguja de las horas).
export function reloj() {
    return {tipo: "asset", nombre: "Reloj", partes: [
        poli("manga", [[-420, -120], [-120, -150], [-100, 150], [-420, 160]], "#d8312b", {degradado: lineal([0, -150], [0, 160], [[0, "#e65a4f"], [1, "#b02822"]])}),
        poli("costura_manga", [[-420, 20], [-110, 6], [-110, 14], [-420, 28]], "#a8241f"),
        poli("puno", [[-140, -130], [-60, -120], [-60, 120], [-140, 132]], "#2c3038"),
        poli("guante", [[-70, -110], [260, -90], [300, -30], [300, 60], [250, 110], [-70, 110]], "#262a31"),
        poli("correa", [[-40, -122], [40, -122], [40, 122], [-40, 122]], "#15181c"),
        circ("caja", [0, 0], 92, "#9aa3ad"), circ("esfera", [0, 0], 80, "#f3f1ea"),
        ...Array.from({length: 12}, (_, k) => { const a = k * PI / 6, r0 = k % 3 ? 66 : 58;
            return poli(`marca_${k}`, [[S(a) * r0 - 2, -C(a) * r0], [S(a) * 74 - 2, -C(a) * 74], [S(a) * 74 + 2, -C(a) * 74], [S(a) * r0 + 2, -C(a) * r0]], "#22252b"); }),
        {nombre: "aguja_hora", pivote: [0, 0], ...forma([[-5, 8], [5, 8], [3, -44], [-3, -44]], "#22252b")},
        {nombre: "aguja_min", pivote: [0, 0], ...forma([[-3, 10], [3, 10], [2, -66], [-2, -66]], "#22252b")},
        circ("eje", [0, 0], 6, "#c9541c"),
        poli("brillo", [[-50, -60], [-10, -74], [-30, -40]], "rgba(255,255,255,0.35)"),
    ].map(arreglar)};
}
// la radio de mano en primer plano, sobre la nieve (escena 7, plano final): luz verde que se apaga
export function radioGrande() {
    return conAcciones("Radio en la nieve", [
        poli("rg_sombra", [[-70, 4], [80, 4], [90, 16], [-60, 16]], "rgba(20,30,50,0.3)"),
        poli("rg_cuerpo", [[-40, -170], [42, -170], [46, 0], [-44, 0]], "#1d2126", {degradado: lineal([-40, 0], [46, 0], [[0, "#2a2f36"], [1, "#15181c"]])}),
        poli("rg_antena", [[-24, -300], [-12, -300], [-12, -170], [-24, -170]], "#1d2126"),
        poli("rg_rejilla", [[-28, -90], [30, -90], [30, -20], [-28, -20]], "#2f353d"),
        ...Array.from({length: 5}, (_, k) => poli(`rg_ranura_${k}`, [[-24, -84 + k * 13], [26, -84 + k * 13], [26, -79 + k * 13], [-24, -79 + k * 13]], "#15181c")),
        poli("rg_pantalla", [[-26, -156], [28, -156], [28, -118], [-26, -118]], "#6f8f74"),
        circ("rg_luz", [16, -186], 7, "#5bd17a"),
        circ("rg_halo", [16, -186], 22, "rgba(91, 209, 122, 0.35)", {mezcla: "suma"}),
        poli("rg_nieve", [[-60, 0], [-40, -22], [-10, -14], [20, -30], [60, -10], [80, 4], [-70, 6]], "#e6edf6"),
    ].map(arreglar), [
        {nombre: "Encendida", dur: 1200, pose: (tl, d) => ({rg_luz: {opacidad: 0.6 + 0.4 * S(fase(tl, d))}, rg_halo: {opacidad: 0.5 + 0.5 * S(fase(tl, d))}})},
        {nombre: "Apagarse", dur: 1600, pose: (tl, d) => { const u = 1 - suave(tl / d); return {rg_luz: {opacidad: u}, rg_halo: {opacidad: u}}; }},
        {nombre: "Apagada", dur: 1000, pose: () => ({rg_luz: {opacidad: 0}, rg_halo: {opacidad: 0}})},
    ], {rg_luz: {opacidad: 1}, rg_halo: {opacidad: 1}});
}
export function botella() {
    return {tipo: "asset", nombre: "Botella de oxígeno", partes: [
        poli("bo_cuerpo", [[-34, -16], [30, -16], [36, -8], [36, 8], [30, 16], [-34, 16]], "#d08a2c", {degradado: lineal([0, -16], [0, 16], [[0, "#e6a54a"], [1, "#a86a1e"]])}),
        poli("bo_franja", [[-10, -16], [-2, -16], [-2, 16], [-10, 16]], "#f2f2ee"),
        poli("bo_valvula", [[36, -6], [48, -6], [48, 6], [36, 6]], "#8d949c"),
    ].map((p) => ({...p, poligono: p.poligono.map(([x, y]) => [x, y - 16])}))};
}
// carpa de alta montana (domo de tela con varillas); "luz" opcional encendida por dentro
export function carpa(nombre, color, {luz = false} = {}) {
    const osc = tono(color, -0.28);
    return {tipo: "asset", nombre, partes: [
        poli("ca_cuerpo", [[-90, 0], [-80, -50], [-40, -88], [10, -96], [60, -80], [92, -40], [100, 0]], color),
        poli("ca_lado", [[60, -80], [92, -40], [100, 0], [126, 0], [112, -36]], osc),
        poli("ca_varilla_1", [[-40, -88], [-36, -88], [-12, 0], [-16, 0]], osc),
        poli("ca_varilla_2", [[10, -96], [14, -96], [40, 0], [36, 0]], osc),
        poli("ca_puerta", [[-30, 0], [-14, -52], [8, -58], [26, -40], [30, 0]], luz ? "#ffcf7a" : osc),
        ...(luz ? [circ("ca_brillo", [0, -36], 110, "rgba(255, 190, 110, 0)", {mezcla: "suma", degradado: radial([0, -36], 110, [[0, "rgba(255, 190, 110, 0.35)"], [1, "rgba(255, 190, 110, 0)"]])})] : []),
        poli("ca_nieve", [[-100, 4], [-80, -8], [-40, -4], [0, -10], [60, -6], [130, -4], [140, 6]], "#e6edf6"),
    ]};
}
// helicoptero (generico, sin marcas). "Volar": el rotor gira (la pala se aplana y se estira) y se mece.
export function helicoptero() {
    const partes = [
        {nombre: "he_todo", pivote: [0, -60], partes: [
            poli("he_cola", [[-60, -86], [-250, -96], [-262, -80], [-60, -64]], "#4f5f3f"),
            poli("he_aleta", [[-250, -96], [-270, -140], [-252, -142], [-238, -96]], "#4f5f3f"),
            {nombre: "he_rotor_cola", en: [-258, -112], pivote: [0, 0], ...forma([[-3, -26], [3, -26], [3, 26], [-3, 26]], "#2a2e33")},
            poli("he_cuerpo", [[-70, -130], [40, -136], [110, -110], [130, -70], [110, -40], [-60, -40], [-80, -70]], "#5f7048",
                {degradado: lineal([0, -136], [0, -40], [[0, "#738659"], [1, "#4a5a38"]])}),
            poli("he_franja", [[-76, -84], [126, -84], [124, -76], [-78, -76]], "#f2f2ee"),
            poli("he_cabina", [[30, -128], [96, -112], [120, -78], [40, -80]], "#9fc6dc", {degradado: lineal([40, -128], [110, -80], [[0, "#cfe6f2"], [1, "#7ea9c4"]])}),
            poli("he_ventana", [[-40, -120], [10, -124], [10, -90], [-40, -88]], "#7ea9c4"),
            poli("he_mastil", [[-6, -150], [8, -150], [8, -132], [-6, -132]], "#2a2e33"),
            {nombre: "he_rotor", en: [0, -152], pivote: [0, 0], ...forma([[-230, -4], [230, -4], [230, 4], [-230, 4]], "#2a2e33")},
            poli("he_patin_1", [[-70, -24], [100, -24], [112, -30], [116, -24], [104, -18], [-70, -18]], "#2a2e33"),
            poli("he_pata_1", [[-40, -40], [-34, -40], [-30, -24], [-36, -24]], "#2a2e33"),
            poli("he_pata_2", [[60, -40], [66, -40], [70, -24], [64, -24]], "#2a2e33"),
        ]},
    ];
    return conAcciones("Helicóptero", partes, [
        {nombre: "Volar", dur: 600, pose: (tl, d) => { const f = fase(tl, d); return {he_rotor: {escala_x: 0.15 + 0.85 * Math.abs(C(f * 2)), escala_y: 1}, he_rotor_cola: {escala_y: 0.2 + 0.8 * Math.abs(C(f * 4))}, he_todo: {rotacion: 1.5 * S(f)}}; }},
        {nombre: "Posado", dur: 1000, pose: () => ({})},
    ], {he_rotor: {escala_x: 1, escala_y: 1}, he_rotor_cola: {escala_y: 1}, he_todo: {rotacion: 0}});
}
// nubes de tormenta (capas que suben desde abajo en la escena): tres franjas con bordes en olas
export function nubesTormenta() {
    const capa = (k, y, color, a) => ({nombre: `nt_capa_${k}`, partes: [poli(`nt_forma_${k}`, [...ondas(-400, 1120, y, a, 18, k * 1.3), [1120, y + 900], [-400, y + 900]], color)],
        bucle: "ida_vuelta", claves: {x: [[0, 0, "suave"], [4000, (k % 2 ? 1 : -1) * (40 + 20 * k), "suave"]]}});
    return {tipo: "asset", nombre: "Nubes de tormenta", duracion: 8000, partes: [capa(0, 0, "#7c8aa3", 40), capa(1, 90, "#64728c", 46), capa(2, 200, "#4d5a73", 52)]};
}
function arreglar(p) { const {nombre_, ...q} = p; if (q.partes) q.partes = q.partes.map(arreglar); return q; }

// ================================================================== FONDOS (coordenadas del cuadro)
const cielo = (n, c0, c1, c2, f = 0.6) => poli(n, [[-140, -80], [860, -80], [860, 1100], [-140, 1100]], c1, {degradado: lineal([0, 0], [0, 950], [[0, c0], [f, c1], [1, c2]])});
const estrellas = (n, semilla, y1 = 700) => Array.from({length: 46}, (_, k) => { const x = (k * 157 + semilla * 61) % 980 - 130, y = (k * 211 + semilla * 37) % y1;
    return circ(`${n}_${k}`, [x, y], 1.2 + (k % 3) * 0.7, `rgba(235, 242, 255, ${0.45 + (k % 4) * 0.12})`); });
const banderas = (n, x, y, ancho, alto) => [
    poli(`${n}_poste_1`, [[x - 3, y + 4], [x + 2, y + 4], [x + 2, y - alto], [x - 3, y - alto]], "#5b4a3a"),
    poli(`${n}_poste_2`, [[x + ancho - 2, y + 8], [x + ancho + 3, y + 8], [x + ancho + 3, y - alto * 0.7], [x + ancho - 2, y - alto * 0.7]], "#5b4a3a"),
    poli(`${n}_cuerda`, [[x, y - alto + 2], [x + ancho / 2, y - alto * 0.78], [x + ancho, y - alto * 0.7], [x + ancho, y - alto * 0.7 + 2], [x + ancho / 2, y - alto * 0.78 + 2], [x, y - alto + 4]], "#2b2b2b"),
    ...Array.from({length: Math.round(ancho / 19)}, (_, k, arr) => {
        const u = (k + 0.5) / Math.round(ancho / 19), bx = x + ancho * u, by = y - alto + 2 + (alto * 0.3) * (u < 0.5 ? u * 1.4 : 0.7 + (u - 0.5) * 0.6);
        return {...poli(`${n}_bandera_${k}`, [[-6, 0], [6, 0], [7, 14], [-5, 15]], ["#2f6fd6", "#f2f2ee", "#d6332b", "#2f9a4e", "#f2c230"][k % 5]), en: [bx, by], pivote: [0, 0],
            bucle: "repetir", claves: {rotacion: [[0, -8, "suave"], [500 + k * 27, 8, "suave"], [1200, -8]]}};
    }),
];
// la cumbre: un tripode de metal con cuatro cuerdas de banderas que bajan hasta la nieve y flamean con el viento
const COLORES_LUNGTA = ["#2f6fd6", "#f2f2ee", "#d6332b", "#2f9a4e", "#f2c230"];
function banderasCima(n, [cx, cy], alto = 92) {
    const top = [cx, cy - alto], partes = [
        poli(`${n}_pata_1`, [[cx - 26, cy + 6], [cx - 21, cy + 6], [cx + 1, cy - alto], [cx - 2, cy - alto]], "#8f99a6"),
        poli(`${n}_pata_2`, [[cx + 22, cy + 8], [cx + 27, cy + 8], [cx + 2, cy - alto], [cx - 1, cy - alto]], "#6f7886"),
        poli(`${n}_pata_3`, [[cx - 2, cy + 10], [cx + 3, cy + 10], [cx + 2, cy - alto], [cx - 1, cy - alto]], "#a7b0bc"),
        poli(`${n}_tope`, [[cx - 4, cy - alto - 6], [cx + 4, cy - alto - 6], [cx + 4, cy - alto + 2], [cx - 4, cy - alto + 2]], "#5c6573"),
    ];
    // destinos de cada cuerda (en la nieve) y cuanto cuelga
    [[cx - 170, enLinea(LINEAS.cresta, cx - 170) + 4, 26], [cx - 80, enLinea(LINEAS.cresta, cx - 80) + 2, 16],
        [cx + 70, enLinea(LINEAS.cresta, cx + 70) + 2, 14], [cx + 150, enLinea(LINEAS.cresta, cx + 150) + 4, 22]].forEach(([dx, dy, cuelga], j) => {
        const punto = (u) => [top[0] + (dx - top[0]) * u, top[1] + (dy - top[1]) * u + cuelga * 4 * u * (1 - u)];
        const N = 7, linea = Array.from({length: N + 1}, (_, i) => punto(i / N));
        partes.push(poli(`${n}_cuerda_${j}`, [...linea, ...linea.slice().reverse().map(([x, y]) => [x, y + 2])], "#2b2b2b"));
        const cuantas = Math.round(Math.hypot(dx - top[0], dy - top[1]) / 20);
        for (let k = 0; k < cuantas; k++) {
            const [bx, by] = punto((k + 0.6) / (cuantas + 0.4)), lado = dx < cx ? -1 : 1;
            partes.push({...poli(`${n}_bandera_${j}_${k}`, [[-7, 0], [7, 0], [8 + lado * 2, 17], [-6 + lado * 2, 18]], COLORES_LUNGTA[(k + j) % 5]),
                en: [bx, by], pivote: [0, 0], bucle: "repetir",
                claves: {rotacion: [[0, lado * -6 - 14, "suave"], [320 + ((k * 7 + j * 3) % 5) * 60, lado * -6 + 12, "suave"], [900, lado * -6 - 14]]}});
        }
    });
    return partes;
}
// una roca que asoma de la nieve (base en y, punta hacia arriba) con un poco de nieve encima
const rocaAfuera = (n, x, y, w, h, color) => [
    poli(n, [[x - w / 2, y], [x - w * 0.32, y - h * 0.62], [x - w * 0.08, y - h], [x + w * 0.2, y - h * 0.78], [x + w * 0.36, y - h * 0.42], [x + w / 2, y]], color),
    poli(`${n}_nieve`, [[x - w * 0.36, y - h * 0.55], [x - w * 0.08, y - h], [x + w * 0.2, y - h * 0.78], [x + w * 0.04, y - h * 0.7], [x - w * 0.1, y - h * 0.8], [x - w * 0.22, y - h * 0.52]], COL.nieve),
    poli(`${n}_luz`, [[x + w * 0.2, y - h * 0.78], [x + w * 0.36, y - h * 0.42], [x + w / 2, y], [x + w * 0.22, y]], color === COL.roca ? COL.rocaClara : "#6e7b92"),
];
// la linea del piso de cada fondo (x, y del cuadro)
export const LINEAS = {
    base: [[-140, 1000], [300, 990], [860, 1004]],
    ladera: [[-140, 1180], [200, 1080], [500, 960], [860, 820]],
    escalon: [[-140, 980], [400, 960], [470, 958], [480, 760], [860, 740]],
    cresta: [[-140, 948], [150, 822], [330, 742], [470, 664], [560, 610], [598, 622], [660, 690], [860, 870]],
    collado: [[-140, 930], [200, 905], [420, 890], [620, 880], [860, 872]],
    cumbreSur: [[-140, 860], [120, 800], [260, 830], [430, 890], [600, 940], [860, 960]],
    valle: [[-140, 1010], [360, 1000], [860, 990]],
};
export const CIMA = [560, 610];

function fondoBase() {
    const L = LINEAS.base;
    return [
        cielo("fb_cielo", "#3c6ea6", "#79a6d2", "#d6e6f2", 0.55),
        // el Everest al fondo (piramide de roca con nieve) y su penacho; Nuptse adelante a la izquierda
        poli("fb_everest", [[160, 740], [380, 330], [430, 300], [470, 340], [640, 560], [760, 740]], "#5c6a82"),
        poli("fb_everest_nieve", [[380, 330], [430, 300], [470, 340], [520, 420], [470, 400], [440, 450], [410, 380], [360, 420]], "#eef3f9"),
        poli("fb_everest_luz", [[430, 300], [640, 560], [760, 740], [560, 740], [500, 520], [470, 340]], "#7a89a3"),
        poli("fb_penacho", [[440, 300], [620, 284], [720, 300], [600, 312], [470, 318]], "rgba(240, 246, 252, 0.75)"),
        poli("fb_nuptse", [[-140, 780], [-40, 560], [40, 520], [120, 600], [260, 650], [380, 790]], "#4a5872"),
        poli("fb_nuptse_nieve", [[-40, 560], [40, 520], [120, 600], [60, 590], [20, 640], [-10, 600]], "#dbe5f0"),
        // glaciar del Khumbu: hielo con seracs y morrena gris
        poli("fb_glaciar", [[-140, 820], [860, 780], [860, 900], [-140, 920]], COL.hielo),
        ...[[40, 830, 40], [150, 815, 60], [290, 805, 46], [520, 796, 54], [660, 790, 40]].map(([x, y, h], k) => poli(`fb_serac_${k}`, [[x - 22, y + 10], [x - 8, y - h], [x + 6, y - h * 0.7], [x + 22, y + 10]], k % 2 ? COL.hieloOsc : COL.nube)),
        poli("fb_morrena", [...ondas(-140, 860, 900, 10, 14), [860, 1400], [-140, 1400]], COL.morrena, {degradado: lineal([0, 900], [0, 1300], [[0, COL.morrena], [1, COL.morrenaOsc]])}),
        ...[[20, 1040, 26], [140, 1100, 18], [420, 1060, 30], [600, 1120, 22], [700, 1030, 16]].map(([x, y, r], k) => poli(`fb_piedra_${k}`, [[x - r, y], [x - r * 0.4, y - r * 0.7], [x + r * 0.6, y - r * 0.6], [x + r, y]], COL.morrenaOsc)),
        // chorten (altar de piedras) con banderas que salen hacia los lados
        poli("fb_chorten", [[300, 990], [306, 940], [330, 930], [354, 940], [360, 990]], "#b9b2a4"),
        poli("fb_chorten_top", [[318, 930], [330, 900], [342, 930]], "#8a7f6e"),
        ...banderas("fb_lungta_1", 330, 900, 300, 120), ...banderas("fb_lungta_2", 40, 1000, 280, 180),
    ];
}
function fondoLadera() {
    return [
        cielo("fl_cielo", COL.noche1, "#0f1a30", "#243556", 0.7),
        ...estrellas("fl_estrella", 3, 760),
        // la arista sureste: una ladera enorme que sube de abajo a la izquierda hacia arriba a la derecha
        poli("fl_cara", [[-140, 1300], [-140, 900], [300, 640], [620, 380], [760, 320], [860, 300], [860, 1300]], "#2e3d58"),
        poli("fl_nieve", [[-140, 1300], [-140, 1060], [200, 900], [520, 640], [760, 440], [860, 400], [860, 1300]], "#40547a",
            {degradado: lineal([0, 400], [0, 1300], [[0, "#4b6189"], [1, "#2f3f5c"]])}),
        poli("fl_arista", [[-140, 900], [300, 640], [620, 380], [760, 320], [860, 300], [860, 312], [760, 334], [620, 396], [300, 656], [-140, 916]], "#8aa0c4"),
        ...[[120, 980, 60], [380, 800, 40], [600, 600, 50]].map(([x, y, h], k) => poli(`fl_roca_${k}`, [[x - 30, y], [x - 6, y - h], [x + 20, y - h * 0.5], [x + 34, y]], COL.roca)),
        // la huella del camino, en zigzag
        poli("fl_huella", [[-140, 1180], [200, 1080], [500, 960], [860, 820], [860, 828], [500, 968], [200, 1088], [-140, 1188]], "#5a7099"),
    ];
}
function fondoEscalon() {
    return [
        cielo("fe_cielo", "#0f2244", "#2c5288", "#8fb2d6", 0.65),
        poli("fe_nubes", [...ondas(-140, 860, 1040, 12, 14, 2), [860, 1400], [-140, 1400]], COL.nube),
        // el escalon de roca (unos 12 m): la pared, la repisa angosta y la nieve de arriba
        poli("fe_cornisa_abajo", [[-140, 980], [400, 960], [470, 958], [470, 1400], [-140, 1400]], COL.nieve, {degradado: lineal([0, 960], [0, 1300], [[0, COL.nieve], [1, COL.nieveSombra]])}),
        poli("fe_pared", [[420, 1000], [460, 960], [480, 760], [560, 700], [640, 690], [700, 760], [700, 1400], [420, 1400]], COL.roca),
        poli("fe_pared_luz", [[460, 960], [480, 760], [520, 730], [510, 900], [490, 1000]], COL.rocaClara),
        poli("fe_nieve_arriba", [[480, 760], [860, 740], [860, 790], [700, 780], [600, 740], [520, 776]], COL.nieve),
        // las cuerdas viejas (sueltas) y el tramo donde falta la cuerda nueva
        poli("fe_cuerda_vieja_1", [[476, 770], [480, 770], [450, 980], [446, 980]], "#a5582e"),
        poli("fe_cuerda_vieja_2", [[500, 760], [503, 760], [490, 880], [486, 880]], "#4f6fa8"),
        poli("fe_anclaje", [[474, 764], [486, 764], [486, 776], [474, 776]], "#9aa3ad"),
    ];
}
function fondoCresta() {
    return [
        cielo("fc_cielo", COL.cieloAlto, COL.cieloMedio, COL.horizonte),
        poli("fc_lejos_1", [[-140, 880], [-40, 812], [40, 846], [130, 790], [230, 850], [300, 880]], COL.lejos),
        poli("fc_lejos_1_nieve", [[100, 812], [130, 790], [162, 815], [140, 808], [120, 820]], COL.lejosNieve),
        poli("fc_lejos_2", [[440, 900], [560, 820], [620, 846], [700, 798], [800, 860], [860, 900]], COL.lejos),
        poli("fc_lejos_2_nieve", [[672, 818], [700, 798], [730, 820], [708, 812], [690, 826]], COL.lejosNieve),
        poli("fc_nubes_atras", [...ondas(-140, 860, 868, 10, 14), [860, 1400], [-140, 1400]], COL.nubeSombra),
        poli("fc_nubes", [...ondas(-140, 860, 900, 14, 12, 1), [860, 1400], [-140, 1400]], COL.nube),
        poli("fc_cara_norte", [[560, 610], [700, 632], [860, 690], [860, 870], [660, 690], [598, 622]], COL.nieveNorte,
            {degradado: lineal([0, 610], [0, 880], [[0, "#b7c6da"], [1, "#8b9cb6"]])}),
        poli("fc_cresta", [...LINEAS.cresta, [860, 1400], [-140, 1400]], COL.nieve, {degradado: lineal([0, 640], [0, 1300], [[0, COL.nieve], [1, COL.nieveSombra]])}),
        // estrias de nieve: canales que bajan desde la cresta (asi se ve una cara del Himalaya)
        ...Array.from({length: 7}, (_, k) => {
            const x = -100 + k * 96 + (k % 2) * 22, yt = enLinea(LINEAS.cresta, x) + 14, largo = 170 + (k % 3) * 80, d = (k % 2 ? 1 : -1) * (8 + k * 3);
            return poli(`fc_estria_${k}`, [[x - 2, yt], [x + 14, yt + 10], [x + d + 22, yt + largo * 0.6], [x + d + 6, yt + largo], [x + d - 6, yt + largo * 0.55]], "#d4deea");
        }),
        // rocas que asoman de la nieve, mas abajo de la cresta
        ...[[40, 150, 70, 52, COL.roca], [250, 120, 56, 40, COL.rocaClara], [420, 170, 84, 58, COL.roca], [-80, 260, 90, 64, COL.rocaClara], [520, 300, 70, 46, COL.rocaClara]]
            .flatMap(([x, dy, w, h, c], k) => rocaAfuera(`fc_roca_${k}`, x, enLinea(LINEAS.cresta, x) + dy, w, h, c)),
        // la cornisa de la cumbre, que vuela un poco hacia el lado de la cara norte
        poli("fc_cornisa", [[540, 618], [560, 606], [612, 612], [640, 624], [606, 628], [580, 624]], "#f4f8fc"),
        ...banderasCima("fc_banderas", CIMA),
    ];
}
function fondoCollado(dia) {
    const c = dia ? {cielo: ["#3c5f8e", "#7d9cc2", "#c9d7e6"], lomas: "#9fb0c8", suelo: ["#d9e2ee", "#b3c2d6"], vent: "#b3c2d6", carpa: "#d9822b"}
        : {cielo: [COL.noche1, COL.noche2, COL.noche2], lomas: COL.nieveNocheOsc, suelo: [COL.nieveNoche, COL.nieveNocheOsc], vent: COL.nieveNocheOsc, carpa: COL.carpa};
    const p = dia ? "fd" : "fn";
    return [
        cielo(`${p}_cielo`, ...c.cielo, 0.6),
        ...(dia ? [poli(`${p}_lhotse`, [[300, 860], [520, 560], [600, 520], [700, 640], [860, 700], [860, 860]], "#7d8ea8"),
            poli(`${p}_lhotse_nieve`, [[520, 560], [600, 520], [640, 572], [600, 560], [560, 600]], "#eef3f9")] : estrellas(`${p}_estrella`, 7, 500).slice(0, 12)),
        poli(`${p}_lomas`, [[-140, 860], [80, 820], [260, 850], [480, 810], [700, 846], [860, 830], [860, 960], [-140, 960]], c.lomas),
        poli(`${p}_suelo`, [...LINEAS.collado, [860, 1400], [-140, 1400]], c.suelo[0], {degradado: lineal([0, 880], [0, 1350], [[0, c.suelo[0]], [1, c.suelo[1]]])}),
        poli(`${p}_rocas`, [[40, 1000], [120, 960], [170, 1010], [110, 1040]], COL.roca),
        poli(`${p}_rocas_2`, [[460, 1080], [540, 1050], [600, 1100], [500, 1120]], COL.roca),
        // botellas de oxigeno tiradas (en el Collado Sur hay muchas)
        poli(`${p}_botella_1`, [[220, 1060], [276, 1050], [278, 1064], [222, 1074]], COL.botella),
        poli(`${p}_ventisquero`, [...ondas(-140, 860, 1180, 18, 10, 2), [860, 1400], [-140, 1400]], c.vent),
    ];
}
function fondoCumbreSur(noche) {
    const p = noche ? "fsn" : "fs";
    return [
        noche ? cielo(`${p}_cielo`, COL.noche1, "#111c33", "#22304d", 0.7) : cielo(`${p}_cielo`, COL.alba1, COL.alba2, COL.alba3, 0.75),
        ...(noche ? estrellas(`${p}_estrella`, 11, 760) : []),
        poli(`${p}_nubes`, [...ondas(-140, 860, 880, 8, 14, 3), [860, 1000], [-140, 1000]], noche ? "#2a3650" : "#8a96b4"),
        poli(`${p}_lejos`, [[-140, 880], [60, 836], [160, 860], [300, 820], [430, 870], [860, 880]], noche ? "#1d2840" : "#56688c"),
        poli(`${p}_cresta_cima`, [[380, 900], [620, 640], [700, 600], [860, 620], [860, 1000], [380, 1000]], noche ? "#3a4b6a" : COL.nieveAlbaOsc),
        poli(`${p}_suelo`, [...LINEAS.cumbreSur, [860, 1400], [-140, 1400]], noche ? "#55688a" : COL.nieveAlba,
            {degradado: lineal([0, 820], [0, 1300], [[0, noche ? "#5b6f93" : COL.nieveAlba], [1, noche ? "#3a4a68" : COL.nieveAlbaOsc]])}),
        poli(`${p}_roca`, [[110, 840], [170, 806], [210, 850], [160, 880]], COL.roca),
    ];
}
function fondoValle() {
    return [
        cielo("fv_cielo", "#1d3f75", "#4f7fb8", "#cfe0ef", 0.6),
        // el Valle del Silencio (Cwm Occidental): paredes altas a los dos lados, piso blanco que sube al fondo
        poli("fv_lhotse", [[160, 760], [360, 420], [440, 380], [560, 520], [700, 760]], "#7d8ea8"),
        poli("fv_lhotse_nieve", [[360, 420], [440, 380], [480, 440], [430, 430], [400, 480]], "#eef3f9"),
        poli("fv_pared_izq", [[-140, 1000], [-140, 300], [40, 360], [160, 520], [260, 760], [300, 900]], "#5d6f8f"),
        poli("fv_pared_izq_nieve", [[-140, 300], [40, 360], [160, 520], [120, 540], [20, 420], [-140, 380]], "#dbe5f0"),
        poli("fv_pared_der", [[860, 1000], [860, 260], [700, 360], [600, 560], [520, 800], [480, 920]], "#4e5f7e"),
        poli("fv_pared_der_nieve", [[860, 260], [700, 360], [600, 560], [640, 560], [740, 420], [860, 360]], "#cfdbe8"),
        poli("fv_piso", [[-140, 1400], [-140, 1010], [200, 880], [500, 860], [860, 990], [860, 1400]], COL.nieve, {degradado: lineal([0, 860], [0, 1300], [[0, "#f4f7fb"], [1, COL.nieveSombra]])}),
        ...[[100, 1060, 120], [520, 1100, 160]].map(([x, y, w], k) => poli(`fv_grieta_${k}`, [[x - w / 2, y], [x + w / 2, y - 6], [x + w / 2 - 10, y + 2], [x - w / 2 + 8, y + 6]], COL.hieloOsc)),
    ];
}
function fondoAmanecer() {
    return [
        cielo("fa_cielo", "#1a2a52", "#6a6aa0", "#f0b08a", 0.6),
        // la piramide de la cumbre con luz rosada del amanecer de un lado y azul del otro
        poli("fa_montana", [[-60, 980], [250, 520], [360, 360], [400, 330], [440, 370], [620, 640], [800, 980]], "#4a5a80"),
        poli("fa_luz", [[400, 330], [440, 370], [620, 640], [800, 980], [520, 980], [470, 700], [420, 430]], "#e8a890"),
        poli("fa_nieve_luz", [[400, 330], [440, 370], [500, 470], [460, 460], [430, 520], [415, 420]], "#fbe2d2"),
        poli("fa_nieve_sombra", [[360, 360], [400, 330], [415, 420], [380, 470], [330, 420]], "#c7cfe6"),
        poli("fa_penacho", [[410, 332], [600, 316], [700, 330], [580, 344], [440, 350]], "rgba(255, 236, 226, 0.7)"),
        // el mar de nubes tapa la base de la montana (va adelante)
        poli("fa_nubes", [...ondas(-140, 860, 900, 14, 14, 4), [860, 1400], [-140, 1400]], "#d8c6cf", {degradado: lineal([0, 880], [0, 1300], [[0, "#f0d8d4"], [1, "#9aa0bf"]])}),
    ];
}
// perfil de la ruta (infografia): del Campamento 4 a la cima por la arista sudeste. La escena mueve un punto
// por PERFIL.ruta (y = enLinea(PERFIL.ruta, x)) y escribe los nombres de PERFIL.puntos.
export const PERFIL = {
    ruta: [[110, 1040], [190, 940], [270, 820], [340, 700], [400, 580], [450, 500], [490, 440], [510, 410], [530, 380], [560, 330]],
    puntos: [{nombre: "Campamento 4", alto: "7.900 m", en: [110, 1040]}, {nombre: "El Balcón", alto: "8.400 m", en: [270, 820]},
        {nombre: "Cumbre Sur", alto: "8.750 m", en: [450, 500]}, {nombre: "Escalón Hillary", alto: "8.790 m", en: [510, 410]}, {nombre: "Cima", alto: "8.848 m", en: [560, 330]}],
};
function fondoPerfil() {
    const guiones = [];
    PERFIL.ruta.slice(1).forEach(([x1, y1], i) => {
        const [x0, y0] = PERFIL.ruta[i], largo = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / largo, uy = (y1 - y0) / largo;
        for (let d = 4; d < largo - 4; d += 16) {
            const ax = x0 + ux * d, ay = y0 + uy * d, bx = ax + ux * 8, by = ay + uy * 8;
            guiones.push([[ax - uy * 2.4, ay + ux * 2.4], [bx - uy * 2.4, by + ux * 2.4], [bx + uy * 2.4, by - ux * 2.4], [ax + uy * 2.4, ay - ux * 2.4]]);
        }
    });
    return [
        cielo("pf_cielo", "#0e1830", "#1b2a48", "#2a3c5e", 0.7),
        ...estrellas("pf", 5, 600),
        // la montana lejana (otra cumbre) y la piramide con la arista
        poli("pf_lejos", [[-140, 1300], [-140, 900], [60, 760], [180, 880], [300, 1000], [860, 1300]], "#22324f"),
        poli("pf_montana", [[-140, 1300], [-140, 1170], [110, 1058], [270, 838], [450, 518], [560, 326], [700, 520], [860, 700], [860, 1300]], "#3a4d70",
            {degradado: lineal([0, 330], [0, 1300], [[0, "#5a6f96"], [1, "#2a3a5a"]])}),
        poli("pf_nieve", [[560, 326], [700, 520], [640, 500], [600, 540], [560, 470], [520, 470], [450, 518]], "#dfe7f2"),
        poli("pf_arista", [[-140, 1168], [110, 1054], [270, 834], [450, 514], [560, 322], [562, 330], [452, 522], [272, 842], [112, 1062], [-140, 1174]], "#7f91b2"),
        ...guiones.map((g, i) => poli(`pf_ruta_${i}`, g, "#ffd166")),
        ...PERFIL.puntos.map((q, i) => circ(`pf_marca_${i}`, q.en, 12, "#ffffff", {partes: [circ(`pf_marca_${i}_dentro`, q.en, 6.5, "#2a3a5a")]})),
    ];
}
// corte: la primera parte de la capa CERCANA. Las de antes (cielo, montanas lejanas) van en otro asset,
// "<nombre> (lejos)", que la escena pone detras con paralaje (se corre y crece menos con la camara).
export const FONDOS = [
    {nombre: "Fondo campamento base", corte: "fb_glaciar", partes: fondoBase, linea: "base", titulo: "Campamento base · 5.364 m"},
    {nombre: "Fondo ladera de noche", corte: "fl_cara", partes: fondoLadera, linea: "ladera", titulo: "La arista, de noche"},
    {nombre: "Fondo escalón", corte: "fe_cornisa_abajo", partes: fondoEscalon, linea: "escalon", titulo: "El escalón de roca"},
    {nombre: "Fondo cresta", corte: "fc_cara_norte", partes: fondoCresta, linea: "cresta", titulo: "La cresta y la cima"},
    {nombre: "Fondo collado de noche", corte: "fn_suelo", partes: () => fondoCollado(false), linea: "collado", titulo: "Collado Sur · noche"},
    {nombre: "Fondo collado de día", corte: "fd_suelo", partes: () => fondoCollado(true), linea: "collado", titulo: "Collado Sur · día"},
    {nombre: "Fondo cumbre sur de noche", corte: "fsn_cresta_cima", partes: () => fondoCumbreSur(true), linea: "cumbreSur", titulo: "Cumbre Sur · noche"},
    {nombre: "Fondo cumbre sur al alba", corte: "fs_cresta_cima", partes: () => fondoCumbreSur(false), linea: "cumbreSur", titulo: "Cumbre Sur · alba"},
    {nombre: "Fondo valle", corte: "fv_pared_izq", partes: fondoValle, linea: "valle", titulo: "El valle del helicóptero"},
    {nombre: "Fondo montaña al amanecer", partes: fondoAmanecer, linea: null, titulo: "El Everest al amanecer"},
    {nombre: "Fondo perfil de la ruta", partes: fondoPerfil, linea: null, titulo: "Perfil de la ruta (infografía)"},
];
// las partes de un fondo partidas en {lejos, cerca} (sin corte: todo cerca)
export function capasFondo(f) {
    const partes = f.partes(), i = f.corte ? partes.findIndex((p) => p.nombre === f.corte) : 0;
    if (i < 0) throw new Error(`${f.nombre}: no tiene la parte ${f.corte}`);
    return {lejos: partes.slice(0, i), cerca: partes.slice(i)};
}
// las capas grandes de los fondos (sin contorno ni sombra de papel)
export const CAPAS_FONDO = /_(cielo|nubes|nubes_atras|glaciar|morrena|suelo|piso|cara|nieve|cornisa_abajo|cresta)$/;
