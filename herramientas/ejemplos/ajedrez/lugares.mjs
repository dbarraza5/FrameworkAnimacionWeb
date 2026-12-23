// "Un grano en la primera casilla": lugares y utilería en papel recortado, en coordenadas del cuadro (720 × 1280).
// El piso donde se paran las figuras del salón es y = PISO (1050), igual que la base de la montaña del gancho.
//   salon()                      el salón del trono: pared con friso, nicho central, celosías con rayos de luz, columnas, lámparas, piso de losas
//                                {ambiente: true} agrega la utilería de la fase 6 (guirnaldas, nichos con lamparitas, alfombra, pie de lámpara,
//                                cántaro, pebetero con humo, vasija llena y chamara); ver ambPared() y ambPiso()
//   trono(x)                     tarima con escalones, asiento con almohadón y respaldo, y la sombrilla real encima
//   pieza(tipo, color)           piezas del chaturanga de lado: soldado, caballo, elefante, carro, consejero, rey (marfil u oscura)
//   mesaBaja(x)                  la mesa baja donde se juega (de lado), con el tablero visto de canto
//   tableroArriba(n, {...})      el tablero de 8 × 8 visto desde arriba, con los granos de cada casilla (1, 2, 4, 8…)
//   carreta(n, x, y)             carreta de madera de dos ruedas, llena de trigo
//   tierra(n, x, y, r), estrellas(n, k), campos(n)
import {curva, tinta} from "../anime/dibujo.mjs";
import {PI, rad, R, C, E, P, G, lin, rad2, mezcla} from "../tornillo/base.mjs";
import {columna, lampara, grano} from "./gancho.mjs";
export const PISO = 1050;
const T0 = "rgba(0,0,0,0)";
const azar = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PIEDRA = "#c9a476", PIEDRA_O = "#8a6440";

// ---------------------------------------------------------------- el salón del trono
// sin: expresión regular con los nombres amb_ que se quitan en un plano (donde pasan personajes, regla 18); AMB_DERECHA, AMB_PEBETERO
export const AMB_DERECHA = /^amb_(pebetero|humo\d+|vasija|chamara)$/, AMB_PEBETERO = /^amb_(pebetero|humo\d+)$/;
export function salon({luz = 1, ambiente = true, sin = null} = {}) {
    const l = [];
    l.push(R("pared", -400, -400, 1120, PISO, "#b88a58", {degradado: lin([0, -400], [0, PISO], [[0, "#6a4428"], [0.55, "#c49a66"], [1, "#9a6e42"]])}));
    // friso tallado arriba: banda con rombos y una fila de flores
    l.push(R("friso", -400, 40, 1120, 120, "#8a5a32"), R("friso_b", -400, 112, 1120, 122, "#5a3a20"),
        ...Array.from({length: 18}, (_, i) => P(`friso_d${i}`, [[-380 + i * 88, 80], [-356 + i * 88, 56], [-332 + i * 88, 80], [-356 + i * 88, 104]], "#c89a5a")),
        ...Array.from({length: 18}, (_, i) => C(`friso_f${i}`, -336 + i * 88, 80, 7, "#e0b870", 8)));
    // nicho central: marco de piedra con dintel y una cortina roja recogida
    l.push(G("nicho", [360, 0], [R("ni_m", -170, 220, 170, PISO, PIEDRA_O), R("ni_f", -140, 250, 140, PISO, "#4a2a18", {degradado: lin([0, 250], [0, PISO], [[0, "#2a160c"], [1, "#5a3420"]])}),
        R("ni_d", -200, 190, 200, 250, PIEDRA, {degradado: lin([0, 190], [0, 250], [[0, "#e6c494"], [1, "#8a6440"]])}), ...Array.from({length: 7}, (_, i) => C(`ni_r${i}`, -150 + i * 50, 220, 8, "#e6c494", 10)),
        P("ni_ci", curva([[-140, 250], [-60, 250], [-90, 420], [-130, 620], [-140, 640]], 3), "#9a2430"), P("ni_cd", curva([[140, 250], [60, 250], [90, 420], [130, 620], [140, 640]], 3), "#9a2430"),
        tinta("ni_ti", [[-138, 560], [-112, 540]], 5, "#e2b23c"), tinta("ni_td", [[138, 560], [112, 540]], 5, "#e2b23c")]));
    // celosías (jali) a los lados del nicho, con rayos de luz que bajan al piso
    for (const [k, x] of [[0, 110], [1, 610]]) {
        const rombos = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) rombos.push(P(`jali${k}_${i}_${j}`, [[-36 + i * 18, 330 + j * 22], [-27 + i * 18, 319 + j * 22], [-18 + i * 18, 330 + j * 22], [-27 + i * 18, 341 + j * 22]], "#ffe8b0"));
        l.push(G(`jali${k}`, [x, 0], [R(`jali${k}_m`, -50, 300, 50, 480, PIEDRA_O), R(`jali${k}_f`, -40, 312, 40, 470, "#3a2210"), ...rombos]));
        l.push(P(`rayo${k}`, [[x - 40, 312], [x + 40, 312], [x + (k ? -120 : 260), PISO + 60], [x + (k ? -300 : 80), PISO + 60]], "#ffe0a0",
            {mezcla: "suma", opacidad: 0.18 * luz, degradado: lin([x, 312], [x, PISO], [[0, "rgba(255,230,170,0.9)"], [1, "rgba(255,230,170,0.1)"]])}));
    }
    // columnas en los bordes y lámparas colgando
    [-30, 750].forEach((x, i) => l.push(columna(`col${i}`, x, 110)));
    l.push(lampara("lamp0", 200, 260), lampara("lamp1", 520, 260));
    // piso de losas de piedra roja con brillo
    l.push(R("piso", -400, PISO, 1120, 1700, "#7a3628", {degradado: lin([0, PISO], [0, 1700], [[0, "#9a4a34"], [1, "#3a160e"]])}),
        ...Array.from({length: 8}, (_, i) => R(`piso_l${i}`, -400, PISO + 30 + i * 70, 1120, PISO + 33 + i * 70, "rgba(255,210,160,0.1)")),
        ...Array.from({length: 12}, (_, i) => R(`piso_v${i}`, -380 + i * 140, PISO, -377 + i * 140, 1700, "rgba(40,10,4,0.25)")));
    if (ambiente) { // guirnaldas y nichos van detrás de columnas y celosías; lo del piso, delante de las columnas
        const iC = l.findIndex((o) => o.nombre === "col0"); l.splice(iC, 0, ...ambPared());
        const iP = l.findIndex((o) => o.nombre === "piso_v11"); l.splice(iP + 1, 0, ...ambPiso().filter((o) => !(sin && sin.test(o.nombre))));
    }
    return l;
}

// ---------------------------------------------------------------- ambientación del salón (fase 6)
// Utilería sobria de un palacio del norte de la India hacia los siglos VI-VII (época del chaturanga). Fuentes consultadas 2026-12-22:
//  - Bana, "Harshacharita" (s. VII, la corte del rey Harsha), trad. Cowell y Thomas: abanicos de cola de yak (chowries/chamara) que se agitan
//    junto al rey, guirnaldas de jazmín blanco, vasijas de oro y plata, almohadas de cuero entre los regalos.
//    https://franpritchett.com/00litlinks/harshacharita/chapter02.htm · https://franpritchett.com/00litlinks/harshacharita/chapter07.htm
//  - Kalidasa, "Meghaduta" (s. IV-V), estrofa 32 (Ujjayini): por las ventanas de las mansiones sale el perfume del incienso (dhupa) con que se
//    perfuma el cabello; la trad. de Ryder dice "odours through the windows drifting from perfumed hair". https://www.swaveda.com/texts/meghaduta/1/
//  - La vasija llena (purna-ghata / kalasha) como signo de abundancia en el arte gupta (sello de Vaishali, LACMA):
//    https://collections.lacma.org/object/66623 · https://artsandculture.google.com/story/-gWBFN3kKhydJQ
//  - Lámpara de aceite de barro en platillo, Sarnath (¿gupta?): https://collections.maa.cam.ac.uk/objects/594211
//  - Escenas de corte en las pinturas de Ajanta (s. V): https://ignca.gov.in/ajanta/html/Introduction.htm
// Genérico de la época (sin fuente puntual, sin afirmar nada): el pie de lámpara de bronce, el cántaro de barro, la alfombra plana a rayas, el pebetero.
// Nada va detrás de las cabezas (y 620-720 entre x 90 y 700) ni tapa la mesa, el trono, el nicho o las celosías.
const BRONCE = "#b08a44", BRONCE_O = "#6a5226", BARRO = "#a0583a", BARRO_O = "#6a3220";
const bronceD = (x0, x1) => lin([x0, 0], [x1, 0], [[0, BRONCE_O], [0.4, "#d0aa60"], [1, BRONCE_O]]);
// la pared: guirnaldas de flores colgadas bajo el friso, y dos nichos chicos con una lamparita de aceite sobre las celosías
function ambPared() {
    const l = [], gl = [];
    for (let k = 0; k < 8; k++) { const x0 = -40 + k * 100, x1 = x0 + 100;
        for (let i = 1; i < 12; i++) { const u = i / 12, x = x0 + (x1 - x0) * u, y = 138 + 34 * Math.sin(PI * u);
            gl.push(C(`amb_gu${k}_${i}`, x, y, i % 2 ? 5.5 : 4.6, i % 2 ? "#d8963a" : "#eedcb0", 10)); }
        // en cada gancho, un remate de hojas que cuelga
        gl.push(C(`amb_gn${k}`, x0, 136, 4, "#8a6440", 8), E(`amb_gh${k}a`, x0 - 4, 152, 3.5, 9, "#6a7a44", {rotacion: 15}), E(`amb_gh${k}b`, x0 + 4, 154, 3.5, 10, "#5a6a3a", {rotacion: -15}));
    }
    gl.push(C("amb_gn8", 760, 136, 4, "#8a6440", 8));
    l.push(G("amb_guirnaldas", [0, 0], gl));
    for (const [k, x] of [[0, 110], [1, 610]]) {
        l.push(G(`amb_nicho${k}`, [x, 288], [
            P(`amb_ni${k}_m`, curva([[-36, 0], [-36, -52], [-26, -70], [0, -80], [26, -70], [36, -52], [36, 0]], 3), PIEDRA_O),
            P(`amb_ni${k}_f`, curva([[-27, 0], [-27, -48], [-18, -62], [0, -69], [18, -62], [27, -48], [27, 0]], 3), "#7a5232", {degradado: lin([0, -69], [0, 0], [[0, "#6a4428"], [1, "#9a6e42"]])}),
            R(`amb_ni${k}_r`, -40, -2, 40, 6, PIEDRA),
            E(`amb_ni${k}_lp`, 0, -6, 11, 4.5, BARRO, {degradado: lin([-11, 0], [11, 0], [[0, BARRO_O], [0.5, "#c07850"], [1, BARRO_O]])}),
            C(`amb_ni${k}_hl`, 0, -16, 16, "rgba(255,210,130,0.3)", 16, {mezcla: "suma", degradado: rad2(16, [[0, "rgba(255,220,150,0.6)"], [1, "rgba(255,190,100,0)"]])}),
            P(`amb_ni${k}_fl`, curva([[-3, -9], [0, -22], [3, -9], [0, -7]], 3), "#ffd890",
                {pivote: [0, -8], claves: {escala_y: [[0, 1, "suave"], [700 + k * 130, 1.18, "suave"], [1400 + k * 260, 1]]}, bucle: "repetir"})]));
    }
    return l;
}
// el piso, solo en los bordes: un pie de lámpara de bronce y un cántaro de barro a la izquierda;
// a la derecha un pebetero con humo tenue, una vasija llena con hojas y un abanico de cola de yak (chamara) apoyado en la columna;
// y una alfombra plana a rayas, de tonos apagados, delante del centro (bajo los pies, sin tapar nada)
function ambPiso() {
    const l = [];
    // alfombra: banda baja en perspectiva, del color del piso con rayas apagadas
    l.push(G("amb_alfombra", [360, PISO], [P("amb_al_b", [[-250, 8], [250, 8], [290, 92], [-290, 92]], "#6a3a30"),
        ...[22, 70].map((y, i) => P(`amb_al_r${i}`, [[-250 - y * 0.47, y], [250 + y * 0.47, y], [250 + (y + 7) * 0.47, y + 7], [-250 - (y + 7) * 0.47, y + 7]], "#8a6a4a")),
        P("amb_al_c", [[-238, 38], [238, 38], [246, 56], [-246, 56]], "#4e3a4a"),
        ...Array.from({length: 13}, (_, i) => P(`amb_al_d${i}`, [[-216 + i * 36, 47], [-207 + i * 36, 41], [-198 + i * 36, 47], [-207 + i * 36, 53]], "#9a7a58"))]));
    // izquierda: cántaro de barro (medio tapado por el borde) y pie de lámpara de bronce con su llama
    l.push(G("amb_cantaro", [6, PISO], [E("amb_ca_c", 0, -40, 32, 38, BARRO, {degradado: lin([-32, 0], [32, 0], [[0, BARRO_O], [0.45, "#c07850"], [1, BARRO_O]])}),
        R("amb_ca_cu", -12, -86, 12, -72, BARRO_O), E("amb_ca_bo", 0, -86, 16, 5, "#b06a44"), tinta("amb_ca_li", [[-28, -50], [28, -50]], 2, "#d8a070")]));
    l.push(G("amb_pie_lampara", [30, PISO], [E("amb_pl_b", 0, -6, 26, 7, BRONCE, {degradado: bronceD(-26, 26)}), R("amb_pl_bb", -14, -18, 14, -8, BRONCE_O),
        R("amb_pl_t", -3.5, -226, 3.5, -16, BRONCE, {degradado: bronceD(-3.5, 3.5)}),
        ...[-70, -130, -190].map((y, i) => E(`amb_pl_n${i}`, 0, y, 7, 4, BRONCE, {degradado: bronceD(-7, 7)})),
        P("amb_pl_p", [[-22, -232], [22, -232], [12, -224], [-12, -224]], BRONCE, {degradado: bronceD(-22, 22)}),
        C("amb_pl_h", 0, -246, 34, "rgba(255,210,130,0.3)", 20, {mezcla: "suma", degradado: rad2(34, [[0, "rgba(255,220,150,0.55)"], [1, "rgba(255,190,100,0)"]])}),
        P("amb_pl_f", curva([[-4, -233], [0, -252], [4, -233], [0, -230]], 3), "#ffd890",
            {pivote: [0, -232], claves: {escala_y: [[0, 1, "suave"], [800, 1.2, "suave"], [1500, 1]]}, bucle: "repetir"})]));
    // derecha: el abanico apoyado contra la columna, detrás de la vasija
    l.push(G("amb_chamara", [706, PISO], [R("amb_ch_m", -2.5, -150, 2.5, 0, "#c09a48", {degradado: bronceD(-2.5, 2.5)}), R("amb_ch_v", -4, -156, 4, -148, BRONCE_O),
        P("amb_ch_c", curva([[-5, -154], [-12, -190], [-10, -232], [0, -250], [10, -232], [12, -190], [5, -154]], 4), "#efe8da", {degradado: lin([-12, 0], [12, 0], [[0, "#cfc6b4"], [0.5, "#f6f0e2"], [1, "#cfc6b4"]])})],
        {rotacion: 7}));
    l.push(G("amb_vasija", [678, PISO], [E("amb_va_b", 0, -4, 18, 5, BRONCE_O), C("amb_va_c", 0, -34, 30, BRONCE, 24, {degradado: bronceD(-30, 30)}),
        R("amb_va_cu", -10, -72, 10, -60, BRONCE_O), E("amb_va_bo", 0, -72, 16, 5, "#d0aa60"),
        ...[-50, -25, 0, 25, 50].map((g, i) => E(`amb_va_h${i}`, 0, -96, 7, 24, i % 2 ? "#6a7a44" : "#5a6a3a", {en: [Math.sin(g * PI / 180) * 22, -72 - Math.cos(g * PI / 180) * 22], rotacion: g})),
        C("amb_va_co", 0, -84, 9, "#8a6440", 12)]));
    // pebetero de bronce de tres patas, con el humo tenue que sube (partículas chicas, claras y que titilan: regla 13)
    l.push(G("amb_pebetero", [640, PISO], [tinta("amb_pe_p0", [[-12, -22], [-16, 0]], 3, BRONCE_O), tinta("amb_pe_p1", [[12, -22], [16, 0]], 3, BRONCE_O), tinta("amb_pe_p2", [[0, -22], [0, 0]], 3, BRONCE_O),
        E("amb_pe_c", 0, -26, 17, 9, BRONCE, {degradado: bronceD(-17, 17)}), P("amb_pe_t", curva([[-14, -30], [-8, -42], [0, -46], [8, -42], [14, -30]], 3), BRONCE_O), C("amb_pe_r", 0, -48, 3, BRONCE, 8)]));
    // cada voluta sube y se desvanece; los períodos distintos las desfasan (todas empiezan invisibles, abajo)
    for (let i = 0; i < 7; i++) { const per = 3400 + i * 410, y0 = PISO - 50, y1 = PISO - 250, x0 = 640 + (i % 3 - 1) * 2;
        l.push(C(`amb_humo${i}`, x0, y0, 2 + (i % 3) * 0.5, "#ece6dc", 10, {mezcla: "suma", opacidad: 0.01,
            claves: {y: [[0, y0], [per, y1]], x: [[0, x0, "suave"], [per / 2, x0 + (i % 2 ? 9 : -9), "suave"], [per, x0]],
                opacidad: [[0, 0.01, "suave"], [per * 0.3, 0.1, "suave"], [per, 0.01]]}, bucle: "repetir"}));
    }
    return l;
}
// el trono: tarima de piedra con dos escalones, asiento de madera dorada con almohadón y respaldo; la sombrilla real encima
export function trono(x, {sombrilla = true} = {}) {
    return [G("trono", [x, PISO], [
        R("tr_e1", -150, -30, 150, 0, PIEDRA, {degradado: lin([0, -30], [0, 0], [[0, "#e6c494"], [1, "#8a6440"]])}),
        R("tr_e2", -120, -60, 120, -30, PIEDRA, {degradado: lin([0, -60], [0, -30], [[0, "#e6c494"], [1, "#8a6440"]])}),
        R("tr_res", -90, -330, -60, -60, "#b88a30", {degradado: lin([-90, 0], [-60, 0], [[0, "#e2b23c"], [1, "#8a6420"]])}),
        C("tr_resc", -75, -340, 26, "#e2b23c", 18), C("tr_resj", -75, -340, 10, "#9a2430", 10),
        R("tr_as", -100, -150, 90, -110, "#b88a30", {degradado: lin([0, -150], [0, -110], [[0, "#e2b23c"], [1, "#8a6420"]])}),
        R("tr_pa", -90, -110, -74, -60, "#8a6420"), R("tr_pb", 70, -110, 86, -60, "#8a6420"),
        P("tr_alm", curva([[-90, -150], [-60, -172], [40, -176], [86, -160], [80, -146], [-86, -146]], 3), "#9a2430"),
        tinta("tr_almb", [[-80, -150], [80, -150]], 3, "#e2b23c"),
        ...(sombrilla ? [R("tr_mas", -48, -560, -42, -150, "#8a6420"), P("tr_som", curva([[-190, -520], [-130, -590], [-45, -612], [40, -590], [100, -520]], 4), "#d8a030"),
            ...Array.from({length: 9}, (_, i) => P(`tr_fl${i}`, [[-186 + i * 36, -520], [-168 + i * 36, -520], [-177 + i * 36, -500]], "#9a2430"))] : [])])];
}

// ---------------------------------------------------------------- piezas del chaturanga, de lado (alto ~ 90 u; base en y = 0)
const TONO = {marfil: ["#f2e6cc", "#c8b48a"], oscura: ["#5a3420", "#2e1a0e"]};
export function pieza(n, tipo, color = "marfil", x = 0, y = 0, e = 1) {
    const [a, b] = TONO[color], d = lin([-30, -90], [30, 0], [[0, a], [1, b]]), base = [E(n + "_ba", 0, -4, 30, 8, b), R(n + "_pie", -24, -16, 24, -4, a, {degradado: d})];
    const cuerpo = {
        soldado: [P(n + "_cu", [[-16, -16], [16, -16], [8, -48], [-8, -48]], a, {degradado: d}), C(n + "_ca", 0, -58, 11, a, 14)],
        caballo: [P(n + "_cu", curva([[-18, -16], [16, -16], [14, -40], [22, -64], [30, -72], [26, -84], [8, -88], [-6, -76], [-10, -50]], 3), a, {degradado: d}),
            P(n + "_or", [[4, -86], [8, -100], [12, -86]], a), C(n + "_oj", 14, -76, 2.4, b, 8)],
        elefante: [E(n + "_cu", 0, -42, 26, 26, a, {degradado: d}), C(n + "_cab", 16, -66, 16, a, 14), E(n + "_ore", 6, -64, 8, 12, b),
            P(n + "_tr", curva([[28, -70], [38, -52], [38, -32], [32, -30], [30, -50], [22, -60]], 3), a), tinta(n + "_col", [[24, -56], [34, -48]], 2, "#fff8e0")],
        carro: [R(n + "_caj", -24, -56, 24, -20, a, {degradado: d}), R(n + "_te", -28, -62, 28, -54, b), C(n + "_ru", 0, -22, 16, b, 16), C(n + "_rc", 0, -22, 5, a, 10),
            ...[0, 60, 120].map((g, i) => R(`${n}_ra${i}`, -14, -1.5, 14, 1.5, a, {en: [0, -22], rotacion: g}))],
        consejero: [P(n + "_cu", curva([[-18, -16], [18, -16], [12, -60], [0, -66], [-12, -60]], 3), a, {degradado: d}), C(n + "_ca", 0, -74, 12, a, 14), C(n + "_bo", 0, -90, 5, b, 10)],
        rey: [P(n + "_cu", curva([[-20, -16], [20, -16], [14, -70], [0, -76], [-14, -70]], 3), a, {degradado: d}), C(n + "_ca", 0, -86, 13, a, 14),
            P(n + "_co", [[-14, -96], [-12, -112], [-6, -102], [0, -116], [6, -102], [12, -112], [14, -96]], "#e2b23c")]}[tipo];
    return G(n, [x, y], [...base, ...cuerpo], {escala_x: e, escala_y: e});
}
export const TIPOS = ["soldado", "caballo", "elefante", "carro", "consejero", "rey"];
// la mesa baja (de lado) con el tablero de canto; piezas encima (lista de [tipo, color, x])
export function mesaBaja(x, piezas = []) {
    return [G("mesa", [x, PISO], [R("me_pa", -170, -70, -150, 0, "#6a3e1e"), R("me_pb", 150, -70, 170, 0, "#6a3e1e"), R("me_t", -190, -90, 190, -70, "#8a5a2e", {degradado: lin([0, -90], [0, -70], [[0, "#b07a44"], [1, "#6a4020"]])}),
        ...Array.from({length: 8}, (_, i) => R(`me_c${i}`, -160 + i * 40, -102, -120 + i * 40, -90, i % 2 ? "#7a4626" : "#e6c48c")),
        ...piezas.map(([tipo, color, px], i) => pieza(`me_p${i}`, tipo, color, px, -102, 0.5))])];
}

// ---------------------------------------------------------------- el tablero desde arriba, con los granos
// casilla k (1..64): fila de abajo de izquierda a derecha, la siguiente de derecha a izquierda (como se cuenta en la leyenda: en serpentina)
export const casillaXY = (k, L = 80) => { const f = Math.floor((k - 1) / 8), c = (k - 1) % 8, cc = f % 2 ? 7 - c : c; return [(cc - 3.5) * L, (3.5 - f) * L]; };
// hasta: cuántas casillas tienen trigo; visibles hasta 7 casillas se dibujan grano por grano (1..64), después un montón que crece
// numeros: muestra el número de granos encima de las primeras casillas
export function tableroArriba(n, {x = 360, y = 640, L = 80, hasta = 0, numeros = false, brillo = null} = {}) {
    const partes = [R(n + "_marco", -4.2 * L, -4.2 * L, 4.2 * L, 4.2 * L, "#4a2a16", {degradado: lin([-4 * L, -4 * L], [4 * L, 4 * L], [[0, "#6a3e1e"], [1, "#2e1a0c"]])})];
    for (let k = 1; k <= 64; k++) { const [cx, cy] = casillaXY(k, L), clara = Math.round(cx / L + 3.5 + 3.5 - cy / L) % 2 === 0;
        partes.push(R(`${n}_c${k}`, cx - L / 2, cy - L / 2, cx + L / 2, cy + L / 2, clara ? "#e6c48c" : "#7a4626")); }
    if (brillo) { const [bx, by] = casillaXY(brillo, L); partes.push(R(n + "_br", bx - L / 2, by - L / 2, bx + L / 2, by + L / 2, "#fff2c0", {mezcla: "suma", opacidad: 0.45})); }
    for (let k = 1; k <= hasta; k++) { const [cx, cy] = casillaXY(k, L), cant = 2 ** (k - 1);
        if (cant <= 64) for (let i = 0; i < cant; i++) { const a = i * 2.39996, r = cant === 1 ? 0 : Math.sqrt(i / cant) * L * 0.38;
            partes.push(grano(`${n}_g${k}_${i}`, cx + r * Math.cos(a), cy + r * Math.sin(a), Math.max(0.35, 0.75 - k * 0.05), azar(k * 100 + i) * 180, ["#e8b44a", "#d9a03a", "#f0c860"][i % 3])); }
        else { const rr = Math.min(L * 0.48, L * (0.18 + 0.03 * (k - 7))); partes.push(C(`${n}_m${k}`, cx, cy, rr, "#e0a840", 18, {degradado: rad2(rr, [[0, "#f6d880"], [1, "#b8802a"]])})); }
    }
    return G(n, [x, y], partes);
}

// ---------------------------------------------------------------- carreta llena de trigo (de lado, mira a la derecha)
export function carreta(n, x, y, e = 1) {
    const rueda = (k, rx) => G(`${n}_ru${k}`, [rx, -40], [C(`${n}_ru${k}a`, 0, 0, 40, "#6a3e1e", 20), C(`${n}_ru${k}b`, 0, 0, 32, "#2e1a0c", 20),
        ...[0, 45, 90, 135].map((g, i) => R(`${n}_ru${k}r${i}`, -32, -3, 32, 3, "#8a5a2e", {rotacion: g})), C(`${n}_ru${k}c`, 0, 0, 7, "#8a5a2e", 10)]);
    return G(n, [x, y], [R(n + "_lan", 90, -84, 220, -76, "#6a3e1e"), R(n + "_caj", -110, -120, 100, -70, "#8a5a2e", {degradado: lin([0, -120], [0, -70], [[0, "#b07a44"], [1, "#6a4020"]])}),
        ...[-80, -40, 0, 40, 80].map((xx, i) => R(`${n}_ta${i}`, xx - 2, -120, xx + 2, -70, "#6a4020")),
        P(n + "_tri", curva([[-110, -120], [-80, -170], [-20, -196], [40, -190], [90, -160], [100, -120]], 4), "#e0a840", {degradado: lin([0, -196], [0, -120], [[0, "#f6d880"], [1, "#c08a30"]])}),
        ...Array.from({length: 14}, (_, i) => grano(`${n}_g${i}`, -90 + i * 13, -135 - 40 * Math.sin(PI * (i + 0.5) / 14) * azar(i + 3), 0.55, azar(i) * 180)),
        rueda(0, -50), rueda(1, 50)], {escala_x: e, escala_y: e});
}

// ---------------------------------------------------------------- la Tierra, las estrellas y los campos
export function estrellas(n, k = 90, {x0 = -300, y0 = -300, x1 = 1020, y1 = 1580} = {}) {
    return [R(n + "_cielo", x0, y0, x1, y1, "#0a0a1a", {degradado: lin([0, y0], [0, y1], [[0, "#04040e"], [1, "#141430"]])}),
        ...Array.from({length: k}, (_, i) => C(`${n}_e${i}`, x0 + azar(i + 1) * (x1 - x0), y0 + azar(i + 200) * (y1 - y0), 1 + azar(i + 400) * 2.4, "#f4f0ff", 8,
            {claves: {opacidad: [[0, 0.4 + 0.6 * azar(i + 7)], [800 + azar(i) * 900, 1, "suave"], [2000 + azar(i) * 900, 0.4 + 0.6 * azar(i + 7)]]}, bucle: "repetir"}))];
}
export function tierra(n, x, y, r) {
    const tierras = [[-0.35, -0.3, 0.32, 0.2], [0.2, -0.1, 0.25, 0.35], [-0.1, 0.35, 0.2, 0.14], [0.45, 0.4, 0.14, 0.1], [-0.55, 0.15, 0.12, 0.18]];
    return G(n, [x, y], [C(n + "_hal", 0, 0, r * 1.08, "rgba(120,170,255,0.35)", 48, {degradado: rad2(r * 1.08, [[0.85, "rgba(120,170,255,0.5)"], [1, "rgba(120,170,255,0)"]])}),
        C(n + "_mar", 0, 0, r, "#2a5aa8", 48, {degradado: {tipo: "radial", centro: [-r * 0.35, -r * 0.35], radio: r * 1.7, colores: [[0, "#4a8ad8"], [0.6, "#1e4a90"], [1, "#0a1a40"]]}}),
        ...tierras.map(([u, v, a, b], i) => E(`${n}_t${i}`, u * r, v * r, a * r, b * r, i % 2 ? "#6a8a3a" : "#c8a050", {rotacion: i * 30})),
        ...[[-0.2, -0.55, 0.4, 0.06], [0.25, 0.15, 0.3, 0.05], [-0.4, 0.55, 0.3, 0.05]].map(([u, v, a, b], i) => E(`${n}_nu${i}`, u * r, v * r, a * r, b * r, "rgba(255,255,255,0.55)", {rotacion: -10 + i * 8})),
        C(n + "_som", 0, 0, r, "rgba(0,0,20,0.45)", 48, {degradado: {tipo: "radial", centro: [-r * 0.35, -r * 0.35], radio: r * 1.7, colores: [[0, "rgba(0,0,20,0)"], [0.55, "rgba(0,0,20,0.05)"], [1, "rgba(0,0,20,0.7)"]]}})]);
}
// campos de trigo: franjas doradas con espigas, bajo un cielo de tarde
export function campos(n, {y0 = 640} = {}) {
    const l = [R(n + "_cielo", -400, -400, 1120, y0, "#f0b86a", {degradado: lin([0, -400], [0, y0], [[0, "#7aa0c8"], [0.7, "#f0c890"], [1, "#f4d8a0"]])})];
    for (let i = 0; i < 6; i++) { const y = y0 + i * i * 22 + i * 30; l.push(R(`${n}_f${i}`, -400, y, 1120, 1700, i % 2 ? "#d9a03a" : "#e8b84a", {degradado: lin([0, y], [0, y + 200], [[0, i % 2 ? "#c8902e" : "#f0c860"], [1, "#b8802a"]])})); }
    for (let i = 0; i < 40; i++) { const x = -40 + i * 21, y = 1140 + azar(i) * 40; l.push(tinta(`${n}_es${i}`, [[x, y + 120], [x + 4, y + 50], [x + 10, y]], 3, "#b8802a"), E(`${n}_ep${i}`, x + 10, y - 8, 6, 16, "#e8b44a", {rotacion: 15})); }
    return l;
}
