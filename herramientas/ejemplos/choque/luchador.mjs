// Luchadores de "Choque en el cañón" (personajes originales): esqueleto de grupos con pivotes en las articulaciones,
// musculos por perfil, contorno de tinta y acciones por poses clave. Miran a la derecha, pies en y = 0.
import {r2, S, PI, T0, pts2, conAcciones} from "../comun/papel.mjs";
import {curva, cinta, tinta, pieza, cel, ciclo} from "../anime/dibujo.mjs";

const TINTA = "#1a1224", MUSLO = 88, CANA = 86, BRAZO = 56, ANTE = 52, TRONCO = 98;
// perfil de un miembro: [[y, x izquierda, x derecha]...] -> contorno cerrado
const miembro = (l) => curva([...l.map(([y, , d]) => [d, y]), ...[...l].reverse().map(([y, i]) => [i, y])], 4);
const trazoDe = (n, pts, g = 2.6) => pieza(n, cinta([...pts, pts[0], pts[1]], () => g), TINTA);
const sombreado = (w, corte, sombra, base, luz) => luz ? cel([-w, 0], [w, 0], corte, sombra, base, luz, 0.86) : cel([-w, 0], [w, 0], corte, sombra, base);

const P_MUSLO = [[-12, -19, 18], [14, -23, 23], [48, -18, 20], [78, -12, 14], [92, -11, 12]], P_CANA = [[-8, -11, 12], [16, -19, 11], [40, -15, 9], [70, -8, 7], [88, -8, 8]];
const P_BRAZO = [[-12, -14, 14], [6, -18, 19], [28, -12, 15], [44, -10, 12], [60, -10, 10]], P_ANTE = [[-7, -10, 11], [12, -12, 14], [34, -8, 10], [54, -7, 7]];
const PIE = curva([[-9, -8], [8, -8], [14, 2], [30, 9], [33, 15, 1], [-11, 15, 1], [-12, 4]], 3);
const PUNO = curva([[-9, -3], [2, -6], [12, -1], [13, 10], [8, 18], [-5, 18], [-11, 9]], 3);

// cadena de dos huesos dibujada dos veces: primero la tinta y encima el color (asi no queda linea en la rodilla ni el codo)
function cadena(n, en, [p1, l1, c1, e1], [p2, l2, c2, e2], [p3, c3, e3]) {
    const hueso = (suf, f1, f2, f3) => ({nombre: n + "1" + suf, en, pivote: [0, 0], partes: [...f1, {nombre: n + "2" + suf, en: [0, l1], pivote: [0, 0], partes: [...f2, {nombre: n + "3" + suf, en: [0, l2], pivote: [0, 0], partes: f3}]}]});
    return [hueso("_l", [trazoDe(n + "t1", p1)], [trazoDe(n + "t2", p2)], [trazoDe(n + "t3", p3)]),
        hueso("", [pieza(n + "c1", p1, c1.base, {degradado: sombreado(22, 0.36, c1.sombra, c1.base, c1.luz)}), ...(e1 || [])], [pieza(n + "c2", p2, c2.base, {degradado: sombreado(17, 0.38, c2.sombra, c2.base, c2.luz)}), ...(e2 || [])], [pieza(n + "c3", p3, c3.base, {degradado: sombreado(16, 0.34, c3.sombra, c3.base, c3.luz)}), ...(e3 || [])])];
}

// ------------------------------------------------------------------ poses (grados; + = hacia adelante)
const POSES = {
    quieto: {tronco: 2, cabeza: 0, mA: [9, 5], mB: [-11, 3], bA: [4, 16], bB: [-8, 12]},
    guardia: {tronco: 12, cabeza: 4, mA: [40, 42], mB: [-30, 24], bA: [46, 84], bB: [24, 108]},
    guardia2: {tronco: 15, cabeza: 4, mA: [43, 48], mB: [-30, 30], bA: [50, 80], bB: [28, 104]},
    embiste: {tronco: 56, cabeza: 14, mA: [76, 92], mB: [-52, 14], bA: [-38, 30], bB: [-64, 18], aire: 120},
    carga: {tronco: -8, cabeza: 6, mA: [38, 50], mB: [-34, 44], bA: [-62, 118], bB: [54, 70]},
    golpe: {tronco: 30, cabeza: 4, mA: [56, 54], mB: [-50, 6], bA: [94, 2], bB: [-30, 100]},
    cargaB: {tronco: 10, cabeza: 4, mA: [44, 48], mB: [-34, 30], bA: [30, 110], bB: [-58, 110]},
    golpeB: {tronco: 34, cabeza: 2, mA: [58, 58], mB: [-52, 8], bA: [10, 120], bB: [98, 4]},
    rodilla: {tronco: -10, cabeza: 4, mA: [92, 118], mB: [-8, 18], bA: [30, 100], bB: [10, 110]},
    patada: {tronco: -38, cabeza: 10, mA: [102, 4], mB: [-14, 14], bA: [-34, 40], bB: [34, 90]},
    bloqueo: {tronco: -4, cabeza: 8, mA: [34, 40], mB: [-38, 30], bA: [66, 122], bB: [52, 126]},
    recibe: {tronco: -30, cabeza: -26, mA: [34, 10], mB: [-16, 42], bA: [52, 18], bB: [74, 10]},
    vuela: {tronco: -44, cabeza: -10, mA: [70, 22], mB: [48, 34], bA: [86, 8], bB: [104, 12], aire: 120},
    rodillas: {tronco: 34, cabeza: 22, mA: [88, 94], mB: [-6, 88], bA: [10, 6], bB: [60, 50]},
    poder: {tronco: -6, cabeza: -8, mA: [36, 34], mB: [-36, 26], bA: [34, 62], bB: [-30, 48]},
    poder2: {tronco: -9, cabeza: -10, mA: [38, 38], mB: [-38, 30], bA: [40, 58], bB: [-36, 44]},
    invoca: {tronco: -6, cabeza: -6, mA: [16, 8], mB: [-22, 6], bA: [128, 12], bB: [-34, 14]},
    lanza: {tronco: 48, cabeza: 10, mA: [84, 78], mB: [-58, 4], bA: [92, 0], bB: [-70, 60], aire: 130},
    cansado: {tronco: 24, cabeza: 14, mA: [18, 20], mB: [-18, 14], bA: [16, 14], bB: [8, 18]}, cansado2: {tronco: 28, cabeza: 17, mA: [19, 24], mB: [-18, 18], bA: [19, 14], bB: [11, 18]}};
const G = PI / 180, CAMPOS = ["tronco", "cabeza", "mA", "mB", "bA", "bB"];
const mezcla = (a, b, u) => Object.fromEntries([...CAMPOS.map((c) => [c, Array.isArray(a[c]) ? a[c].map((v, i) => v + (b[c][i] - v) * u) : a[c] + (b[c] - a[c]) * u]), ["aire", a.aire === undefined && b.aire === undefined ? undefined : (a.aire ?? alto(a)) + ((b.aire ?? alto(b)) - (a.aire ?? alto(a))) * u]]);
// altura de la cadera para que el pie mas bajo toque el piso
const alto = (p) => Math.max(...[p.mA, p.mB].map(([m, r]) => MUSLO * Math.cos(m * G) + CANA * Math.cos((m - r) * G))) + 15;
const CURVAS = {suave: (u) => u * u * (3 - 2 * u), entrar: (u) => u * u, salir: (u) => 1 - (1 - u) ** 2};
// secuencia de poses: [[t, "pose", curva con la que se llega]...]
const secuencia = (l) => (t) => {
    let i = l.findIndex((k) => k[0] > t); if (i < 0) return aGrupos(POSES[l[l.length - 1][1]]); if (i === 0) i = 1;
    const [a, b] = [l[i - 1], l[i]]; return aGrupos(mezcla(POSES[a[1]], POSES[b[1]], CURVAS[b[2] || "suave"]((t - a[0]) / (b[0] - a[0]))));
};
function aGrupos(p) {
    const r = {cadera: {y: -(p.aire ?? alto(p))}, tronco: {rotacion: p.tronco}, cabeza: {rotacion: p.cabeza - p.tronco * 0.75}};
    const pone = (n, a, b, c) => { for (const s of ["", "_l"]) { r[n + "1" + s] = {rotacion: a}; r[n + "2" + s] = {rotacion: b}; if (c !== undefined) r[n + "3" + s] = {rotacion: c}; } };
    for (const n of ["mA", "mB"]) pone(n, -p[n][0], p[n][1], Math.max(-35, Math.min(40, (p[n][0] - p[n][1]) * 0.8)));
    for (const n of ["bA", "bB"]) pone(n, -p[n][0] - p.tronco, -p[n][1]);
    return r;
}
const ACCIONES = [["Quieto", [[0, "quieto"], [1200, "quieto"]]], ["Guardia", [[0, "guardia"], [600, "guardia2"], [1200, "guardia"]]], ["Embestir", [[0, "guardia"], [160, "embiste", "salir"], [1200, "embiste"]]],
    ["Golpe", [[0, "guardia"], [110, "carga"], [190, "golpe", "entrar"], [330, "golpe"], [480, "guardia"]]], ["Golpe 2", [[0, "guardia"], [110, "cargaB"], [190, "golpeB", "entrar"], [330, "golpeB"], [480, "guardia"]]],
    ["Patada", [[0, "guardia"], [150, "rodilla"], [240, "patada", "entrar"], [480, "patada"], [660, "guardia"]]], ["Bloquear", [[0, "guardia"], [100, "bloqueo", "salir"], [380, "bloqueo"], [500, "guardia"]]],
    ["Recibir", [[0, "guardia"], [80, "recibe", "salir"], [300, "recibe"], [480, "guardia"]]], ["Volar", [[0, "recibe"], [140, "vuela", "salir"], [1500, "vuela"]]],
    ["Arrodillado", [[0, "rodillas"], [1200, "rodillas"]]], ["Levantarse", [[0, "rodillas"], [900, "poder", "suave"]]], ["Poder", [[0, "poder"], [100, "poder2"], [200, "poder"]]],
    ["Invocar", [[0, "quieto"], [500, "invoca"], [1600, "invoca"]]], ["Lanzarse", [[0, "guardia"], [200, "lanza", "salir"], [1400, "lanza"]]], ["Agotado", [[0, "cansado"], [700, "cansado2"], [1400, "cansado"]]]]
    .map(([nombre, l]) => ({nombre, dur: l[l.length - 1][0], pose: secuencia(l)}));

// ------------------------------------------------------------------ personajes
const col = (base, sombra, luz) => ({base, sombra, luz});
const brilloDe = (n, pts, r, rgb) => ({nombre: n, en: pts, circulo: {r, lados: 22}, color: `rgba(${rgb},0)`, borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: r * 0.97, colores: [[0, `rgba(${rgb},0.7)`], [1, `rgba(${rgb},0)`]]}});

export function kael(nombre, {magma = false} = {}) {
    const piel = col("#9a5c38", "#63341f", "#e0a06a"), pant = col("#34333f", "#1c1a26", "#5e5a70"), venda = col("#d9c9a8", "#9c8a70", "#fff4d8"), teal = col("#1f8f8a", "#0f4f5c", "#58c9b4");
    const grieta = (n, l) => magma ? [tinta(n + "a", l, 6, "#ff5a1f", 2), tinta(n + "b", l, 2.6, "#ffe08a", 2)] : [];
    const banda = (n, y0, y1, w0, w1, c) => pieza(n, [[-w0, y0], [w0, y0 + 2], [w1, y1 + 2], [-w1, y1]], c.base, {degradado: sombreado(w0, 0.36, c.sombra, c.base, c.luz)});
    const pierna = (n, at) => cadena(n, [at ? -5 : 4, 0], [miembro(P_MUSLO), MUSLO, at ? col("#24232d", "#15131d") : pant], [miembro(P_CANA), CANA, at ? col("#24232d", "#15131d") : pant, [banda(n + "v1", 40, 58, 14, 11, venda), banda(n + "v2", 60, 78, 11, 9, venda)]], [PIE, col("#b5532a", "#6e2c1a", "#f08a4a")]);
    const brazo = (n, at) => cadena(n, [at ? -8 : 2, -TRONCO + 14], [miembro(P_BRAZO), BRAZO, at ? col("#6f3d26", "#4a2618") : piel, grieta(n + "g1", [[2, 4], [-5, 20], [5, 32], [-2, 50]])],
        [miembro(P_ANTE), ANTE, at ? col("#6f3d26", "#4a2618") : piel, [...grieta(n + "g2", [[-3, 4], [6, 16], [-4, 30], [3, 48]]), ...(magma ? [] : [banda(n + "m", 28, 50, 10.5, 8.5, venda)])]], [PUNO, at ? col("#6f3d26", "#4a2618") : piel, [tinta(n + "d1", [[2, 8], [12, 9]], 1.8, TINTA, 2), tinta(n + "d2", [[1, 13], [10, 14]], 1.8, TINTA, 2), ...grieta(n + "g3", [[-4, 0], [4, 8], [0, 16]]), ...(magma ? [brilloDe(n + "br", [1, 8], 62, "255,110,30")] : [])]]);
    const T = curva([[-18, 8], [-19, -22], [-27, -62], [-25, -86], [-9, -98], [10, -97], [25, -82], [29, -60], [20, -28], [18, 8]], 4);
    const trenzas = [[0, 74, 40, 0], [-5, 88, 20, 0.2], [-9, 96, -2, 0.42], [4, 64, 58, 0.63]].flatMap(([dy, l, c, f], i) => { const linea = (p) => Array.from({length: 17}, (_, j) => { const u = j / 16; return [-14 - l * u, -38 + dy + c * u * u + 11 * u * S(2 * PI * (p + f) - u * 5)]; });
        const w = (k) => (u) => (k + 5.6 * (0.72 + 0.28 * Math.abs(S(u * 15)))) * (1 - u * 0.5);
        return [ciclo(`trz_l${i}`, (p) => cinta(linea(p), w(2)), TINTA, 600), ciclo(`trz${i}`, (p) => cinta(linea(p), w(0)), i % 2 ? "#cfd3e6" : "#f4f3fa", 600)]; });
    const CARA = curva([[-20, -44], [4, -58], [20, -48], [24, -34], [25, -27], [32, -19, 1], [26, -15], [27, -9], [22, 1], [10, 6], [-6, -2], [-16, -18]], 4);
    const cabeza = {nombre: "cabeza", en: [0, -TRONCO + 2], pivote: [0, 0], partes: [...trenzas, trazoDe("cue_l", miembro([[-12, -10, 10], [8, -13, 12]])), pieza("cue", miembro([[-16, -10, 10], [8, -13, 12]]), piel.sombra),
        trazoDe("cara_l", CARA), pieza("cara", CARA, piel.base, {degradado: cel([-20, -20], [30, -26], 0.4, piel.sombra, piel.base, piel.luz, 0.88)}),
        pieza("oreja", curva([[-6, -30], [1, -32], [2, -22], [-3, -16]], 3), piel.base), tinta("oreja_t", [[-5, -29], [0, -27], [-2, -19]], 2, TINTA, 3),
        pieza("ojo", [[12, -32], [22, -33], [22, -26], [15, -25]], "#fff8ee"), pieza("iris", [[17, -32], [21, -32], [21, -25.5], [17, -25]], magma ? "#ff7a1a" : "#8a4a14"), tinta("pest", [[9, -33], [16, -35], [24, -32]], 4, TINTA, 3), tinta("ceja", [[7, -38], [16, -38], [25, -34]], 6, "#e9e7f2", 3),
        tinta("boca", [[16, -8], [22, -9], [27, -9]], 2.4, TINTA, 3), tinta("cicatriz", [[10, -22], [15, -15]], 2, "#e8b48c", 2),
        trazoDe("pelo_l", curva([[-22, -24], [-25, -46], [-8, -64], [12, -62], [24, -48], [22, -42], [8, -48], [-2, -40], [-8, -26], [-14, -20]], 4)), pieza("pelo", curva([[-22, -24], [-25, -46], [-8, -64], [12, -62], [24, -48], [22, -42], [8, -48], [-2, -40], [-8, -26], [-14, -20]], 4), "#f4f3fa", {degradado: cel([-26, -40], [26, -52], 0.4, "#b3b6d4", "#f4f3fa")}),
        tinta("surco1", [[-20, -36], [-6, -52], [16, -56]], 2.2, "#7d7fa6"), tinta("surco2", [[-18, -26], [-10, -42], [4, -48]], 2.2, "#7d7fa6"), pieza("aro", curva([[-21, -36], [-12, -33], [-13, -26], [-22, -28]], 3), "#e07a2e")]};
    const tronco = {nombre: "tronco", pivote: [0, 0], partes: [...brazo("bB", true), trazoDe("tr_l", T), pieza("tr", T, piel.base, {degradado: sombreado(28, 0.34, piel.sombra, piel.base, piel.luz)}),
        tinta("pec", [[2, -62], [14, -58], [26, -64]], 3, piel.sombra), tinta("abd1", [[4, -46], [12, -44], [22, -46]], 2.4, piel.sombra), tinta("abd2", [[12, -56], [13, -42], [10, -26]], 2.4, piel.sombra), ...(magma ? [...grieta("gp", [[16, -84], [8, -70], [18, -58], [9, -44]])] : []),
        pieza("faja", [[-19, -24], [20, -26], [19, 2], [-18, 4]], venda.base, {degradado: sombreado(20, 0.34, venda.sombra, venda.base, venda.luz)}), tinta("faja1", [[-18, -14], [20, -10]], 2, venda.sombra, 2), tinta("faja2", [[-18, -2], [19, -6]], 2, venda.sombra, 2),
        trazoDe("chq_l", curva([[-28, -34, 1], [-29, -64], [-24, -92], [-4, -101], [4, -94], [-2, -64], [2, -36, 1], [-12, -38]], 4)), pieza("chq", curva([[-28, -34, 1], [-29, -64], [-24, -92], [-4, -101], [4, -94], [-2, -64], [2, -36, 1], [-12, -38]], 4), teal.base, {degradado: cel([-28, 0], [6, 0], 0.42, teal.sombra, teal.base)}),
        pieza("chq_f", cinta(curva([[4, -94], [-2, -64], [2, -36]], 5, false), () => 2.4), "#f2b04a"),
        cabeza, ...brazo("bA", false)]};
    const partes = [{nombre: "cadera", en: [0, -170], partes: [...pierna("mB", true), ...pierna("mA", false), tronco]}];
    return conAcciones(nombre, partes, ACCIONES, {...aGrupos(POSES.quieto)});
}

export function vora(nombre) {
    const piel = col("#d9b3a6", "#9a6f78", "#ffe4d2"), traje = col("#4a3a6b", "#2a1f45", "#8a78bd"), placa = col("#a9b4c6", "#646c8a", "#f2f8ff"), at = col("#33284f", "#1f1735");
    const pierna = (n, a) => cadena(n, [a ? -5 : 4, 0], [miembro(P_MUSLO.map(([y, i, d]) => [y, i * 0.9, d * 0.9])), MUSLO, a ? at : traje], [miembro(P_CANA), CANA, a ? col("#6a7088", "#454a64") : placa, [tinta(n + "r", [[-8, 14], [2, 22], [10, 12]], 2.4, "#4b5270", 3)]], [PIE, a ? at : traje]);
    const brazo = (n, a) => cadena(n, [a ? -7 : 1, -TRONCO + 14], [miembro(P_BRAZO.map(([y, i, d]) => [y, i * 0.82, d * 0.82])), BRAZO, a ? at : traje], [miembro(P_ANTE), ANTE, a ? col("#6a7088", "#454a64") : placa, [tinta(n + "r1", [[-9, 16], [11, 18]], 2.2, "#4b5270", 2), tinta(n + "r2", [[-8, 34], [9, 36]], 2.2, "#4b5270", 2)]], [PUNO, a ? at : col("#2b2340", "#171026", "#6cc6e8"), [tinta(n + "d1", [[2, 8], [12, 9]], 1.6, "#120c20", 2)]]);
    const T = curva([[-16, 8], [-14, -24], [-22, -62], [-21, -86], [-8, -98], [8, -97], [20, -84], [28, -66], [16, -30], [17, 8]], 4);
    const capa = (g) => (p) => { const o = (u, v) => S(2 * PI * (p + v) - u * 4) * 13 * u; const b = [[2, -100, 1], [-18, -96], [-34, -60 + o(0.3, 0)], [-66, -6 + o(0.6, 0)], [-112, 48 + o(1, 0), 1], [-92, 66 + o(0.9, 0.15)], [-84, 96 + o(1, 0.25), 1], [-56, 82 + o(0.8, 0.35)], [-38, 112 + o(1, 0.45), 1], [-18, 60], [-8, 0], [4, -80]]; const c = curva(b, 4); return g ? cinta([...c, c[0], c[1]], () => g) : c; };
    const CARA = curva([[-19, -44], [2, -60], [19, -50], [23, -35], [23, -28], [30, -20, 1], [25, -16], [25, -10], [20, 1], [10, 5], [-6, -4], [-16, -20]], 4);
    const cabeza = {nombre: "cabeza", en: [0, -TRONCO + 2], pivote: [0, 0], partes: [pieza("cue", miembro([[-16, -8, 8], [8, -10, 10]]), piel.sombra), trazoDe("cara_l", CARA), pieza("cara", CARA, piel.base, {degradado: cel([-20, -20], [28, -28], 0.36, piel.sombra, piel.base, piel.luz, 0.88)}),
        tinta("tat1", [[-16, -36], [-6, -50], [10, -54]], 3.4, "#2d4fb0"), tinta("tat2", [[-12, -30], [-4, -42], [12, -46]], 3.4, "#2d4fb0"), tinta("tat3", [[19, -22], [15, -14], [17, -6]], 3, "#2d4fb0"),
        pieza("oreja", curva([[-7, -30], [0, -32], [1, -22], [-4, -16]], 3), piel.base), tinta("oreja_t", [[-6, -29], [-1, -27], [-3, -19]], 2, TINTA, 3), pieza("pend", [[-4, -16], [0, -8], [-4, 0], [-8, -8]], "#8fe6ff"),
        pieza("ojo", [[11, -33], [21, -34], [21, -27], [14, -27]], "#f4fbff"), pieza("iris", [[16, -33], [20, -33], [20, -27], [16, -27]], "#39b7e6"), tinta("pest", [[6, -35], [14, -37], [24, -33]], 4.4, TINTA, 3), tinta("ceja", [[7, -42], [15, -42], [23, -38]], 2.6, "#3a2436", 3), tinta("boca", [[15, -8], [20, -9], [25, -9]], 3, "#7a2f4c", 3)]};
    const CUELLO = curva([[-22, -86, 1], [-24, -112, 1], [-10, -104], [8, -102], [16, -108, 1], [18, -84], [2, -78]], 3);
    const tronco = {nombre: "tronco", pivote: [0, 0], partes: [ciclo("capa_l", capa(2.6), TINTA, 600), ciclo("capa", (p) => ({poligono: capa(0)(p), degradado: cel([-110, 60], [10, -40], 0.4, "#4b4e66", "#8d93a8")}), "#8d93a8", 600), ...brazo("bB", true),
        trazoDe("tr_l", T), pieza("tr", T, traje.base, {degradado: sombreado(26, 0.36, traje.sombra, traje.base, traje.luz)}), pieza("peto", curva([[-6, -92], [18, -84], [27, -66], [14, -46], [-4, -56]], 4), placa.base, {degradado: cel([-6, -60], [26, -74], 0.4, placa.sombra, placa.base, placa.luz, 0.85)}), pieza("gema", [[10, -76], [15, -68], [10, -60], [5, -68]], "#6fe0ff"),
        pieza("cinto", [[-16, -8], [17, -10], [17, 0], [-16, 2]], "#2b3f78"), cabeza, trazoDe("cllo_l", CUELLO, 2.2), pieza("cllo", CUELLO, "#8d93a8", {degradado: cel([-24, 0], [18, 0], 0.4, "#4b4e66", "#8d93a8")}), ...brazo("bA", false)]};
    return conAcciones(nombre, [{nombre: "cadera", en: [0, -170], partes: [...pierna("mB", true), ...pierna("mA", false), tronco]}], ACCIONES, {...aGrupos(POSES.quieto)});
}

// ------------------------------------------------------------------ primer plano de ojos (mirada de lado, a la derecha)
export function mirada(pre, {piel, sombra, luz, iris, ceja, marca}) {
    const ojo = (n, x, e) => {
        const B = curva([[-58 * e, 6], [-30 * e, -20], [20 * e, -24], [60 * e, -10], [44 * e, 18], [-10 * e, 24]], 6);
        return {nombre: pre + n, en: [x, 0], partes: [pieza(pre + n + "b", B, "#ffffff", {degradado: cel([0, -24], [0, 24], 0.34, "#a9a6c8", "#ffffff")}),
            {nombre: pre + n + "i", en: [14 * e, -2], claves: {x: [[0, 14 * e], [90, 15 * e], [180, 13 * e], [270, 14 * e]].map(([t, v]) => [t, r2(v)])}, bucle: "repetir", partes: [{nombre: pre + n + "i1", circulo: {r: 22 * e, ry: 23, lados: 36}, color: TINTA, borde: T0}, {nombre: pre + n + "i2", circulo: {r: 18.5 * e, ry: 19.5, lados: 36}, color: iris[1], borde: T0, degradado: {tipo: "lineal", de: [0, -19], a: [0, 19], colores: [[0, iris[0]], [0.42, iris[0]], [0.43, iris[1]], [1, iris[2]]]}},
                {nombre: pre + n + "i3", circulo: {r: 7 * e, lados: 24}, color: "#0a0612", borde: T0}, {nombre: pre + n + "i4", en: [-7 * e, -8], circulo: {r: 5.5 * e, lados: 20}, color: "#ffffff", borde: T0}]},
            pieza(pre + n + "p", [[-72 * e, 4], [-62 * e, 8], [-30 * e, -13], [20 * e, -16], [64 * e, -6], [70 * e, -12], [62 * e, -40], [-40 * e, -44]].map(([a, b]) => [a, b]), piel), pieza(pre + n + "l", cinta(curva([[-66 * e, 8], [-30 * e, -15], [20 * e, -18], [66 * e, -5]], 6, false), (u) => 3 + 6 * S(PI * Math.min(1, u + 0.12))), TINTA),
            tinta(pre + n + "a", [[-34 * e, 24], [6 * e, 28], [42 * e, 20]], 4, sombra), tinta(pre + n + "o", [[-50 * e, 36], [0, 44], [48 * e, 32]], 4, sombra)]};
    };
    return [pieza(pre + "piel", [[-760, -220], [760, -220], [760, 220], [-760, 220]], piel, {degradado: cel([-420, 60], [420, -60], 0.2, sombra, piel, luz, 0.9)}), pieza(pre + "nariz_s", curva([[60, -6], [84, 70], [104, 130, 1], [60, 134], [66, 60]], 4), sombra), tinta(pre + "nariz", [[74, 10], [92, 80], [112, 126]], 5, TINTA),
        ...marca, ojo("oi", -80, 1.25), ojo("od", 180, 0.95),
        tinta(pre + "ci", [[-170, -62], [-90, -66], [10, -24]], 22, ceja), tinta(pre + "cd", [[110, -22], [180, -56], [262, -52]], 19, ceja), tinta(pre + "ceno", [[46, -50], [52, -30], [48, -8]], 4, sombra), tinta(pre + "ceno2", [[70, -50], [66, -32], [70, -14]], 4, sombra)];
}
