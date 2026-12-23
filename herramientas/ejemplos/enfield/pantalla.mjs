// Enfield: lo que va pegado a la pantalla (pantalla: true; coordenadas de 720 x 1280): la luz de la linterna,
// las manos de cada visitante, el visor de la camara de fotos, la grabadora y el flash.
import {r1, r2, T0, P2, curva} from "./base.mjs";
const OSC = (a) => `rgba(2,3,8,${a})`;
const pz = (nombre, pts, color, extra = {}) => ({nombre, poligono: P2(pts), color, borde: T0, ...extra});

// ---------------------------------------------------------------- linterna: velo con agujero, calido, punto caliente y apagado
// luz(t) -> {x, y, i}; devuelve los objetos en el orden de dibujo (la mano va entre `debajo` y `encima`)
export function linterna({luz, pista, R = 290, pre = "", ojos = null}) {
    // ojos(t) 0..1: la vista se acostumbra a la oscuridad (se va el velo y el negro baja)
    const sigue = {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10)}, I = pista((t) => luz(t).i, 100);
    const calido = {nombre: pre + "calido", pantalla: true, en: [360, 600], pivote: [0, 0], circulo: {r: R, lados: 40}, color: "#ffd9a0", borde: T0, mezcla: "suma",
        degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, "rgba(255,214,150,0.14)"], [0.5, "rgba(255,190,120,0.05)"], [1, "rgba(255,170,100,0)"]]}, claves: {...sigue, opacidad: I}};
    const nucleo = {nombre: pre + "nucleo", pantalla: true, en: [360, 600], pivote: [0, 0], circulo: {r: 90, lados: 30}, color: "#fff2d8", borde: T0, mezcla: "suma",
        degradado: {tipo: "radial", centro: [0, 0], radio: 90, colores: [[0, "rgba(255,240,210,0.10)"], [1, "rgba(255,230,190,0)"]]}, claves: {...sigue, opacidad: I}};
    const velo = {nombre: pre + "velo", pantalla: true, en: [360, 600], pivote: [0, 0], rect: [-4000, -4000, 4000, 4000], color: OSC(0.96), borde: T0,
        degradado: {tipo: "radial", centro: [0, 0], radio: R, colores: [[0, OSC(0)], [0.35, OSC(0.04)], [0.62, OSC(0.42)], [0.85, OSC(0.86)], [1, OSC(0.96)]]}, claves: {...sigue, ...(ojos ? {opacidad: pista((t) => 1 - ojos(t))} : {})}};
    const apaga = {nombre: pre + "apaga", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: OSC(1), borde: T0, claves: {opacidad: pista((t) => (1 - luz(t).i) * (ojos ? 1 - 0.55 * ojos(t) : 1))}};
    return {debajo: [calido, nucleo, velo], encima: [apaga]};
}
// negro de pantalla con claves de opacidad (fundidos, barridos)
export const negro = (n, opacidad) => ({nombre: n, pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: OSC(1), borde: T0, claves: {opacidad}});
// flash de fotos: blanco que se apaga en ~250 ms
export const flash = (n, tiempos, fuerza = 0.92) => { const k = [[0, 0, "mantener"]]; for (const t of tiempos) k.push([t, 0, "lineal"], [t + 25, fuerza, "salir"], [t + 280, 0, "mantener"]);
    return {nombre: n, pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#fffaf0", borde: T0, claves: {opacidad: k}}; };

// ---------------------------------------------------------------- mangas y piel
export const MANGAS = {
    vecino: {base: "#3d4a32", sombra: "#2c3624", linea: "#26301f", tipo: "lana"},           // chaleco de lana
    policia: {base: "#1e2433", sombra: "#151a26", linea: "#0b0e16", tipo: "uniforme"},     // uniforme azul marino
    fotografo: {base: "#5a3e26", sombra: "#45301c", linea: "#2e1e10", tipo: "pana"},       // chaqueta de pana
    investigador: {base: "#58544c", sombra: "#45423b", linea: "#33302a", tipo: "tweed"},   // saco de tweed
};
const PIEL = {base: "#d4a07a", sombra: "#ad7552", luz: "#ebc19c", linea: "#6e4430", una: "#e9c2ad"};
function manga(n, M, pts, sombra, puno) {
    const p = [pz(n + "_m", pts, M.base, {borde: M.linea}), pz(n + "_ms", sombra, M.sombra)];
    const [a, b, c, d] = pts;   // a,b: borde del puno; c,d: lejos
    if (M.tipo === "lana" || M.tipo === "pana") for (let k = 1; k < 5; k++) { const u = k / 5, x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u, x1 = d[0] + (c[0] - d[0]) * u, y1 = d[1] + (c[1] - d[1]) * u;
        p.push(pz(`${n}_c${k}`, [[x0 - 1.5, y0 + 16], [x0 + 1.5, y0 + 16], [x1 + 2, y1], [x1 - 2, y1]], M.linea)); }
    if (M.tipo === "tweed") for (let k = 0; k < 14; k++) { const u = (k * 37 % 14) / 14, v = (k * 53 % 14) / 14, x = a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v + 20;
        p.push(pz(`${n}_t${k}`, [[x, y], [x + 6, y - 2], [x + 7, y], [x + 1, y + 2]], M.linea)); }
    p.push(pz(n + "_p", puno, M.tipo === "uniforme" ? M.base : M.sombra, {borde: M.linea}));
    if (M.tipo === "lana") for (let k = 0; k < 11; k++) { const u = k / 10, x = puno[0][0] + (puno[1][0] - puno[0][0]) * u, y = puno[0][1] + (puno[1][1] - puno[0][1]) * u;
        p.push(pz(`${n}_r${k}`, [[x, y + 2], [x + 2.4, y + 2], [x + 3, y + 42], [x + 0.6, y + 42]], M.linea)); }
    if (M.tipo === "uniforme") { const [x, y] = [(puno[1][0] + puno[2][0]) / 2 - 14, (puno[1][1] + puno[2][1]) / 2];
        p.push({nombre: n + "_bo", en: [r1(x), r1(y)], circulo: {r: 6, lados: 12}, color: "#b8bcc4", borde: "#5a5e66"}, {nombre: n + "_bb", en: [r1(x - 1.5), r1(y - 1.5)], circulo: {r: 2, lados: 8}, color: "#eef0f4", borde: T0}); }
    return p;
}
const dedo = (n, y, w = 22) => { const a = curva([[-46, y], [-30, y - w / 2 - 1], [20, y - w / 2], [38, y - w / 2 + 2], [44, y], [38, y + w / 2 - 1], [-30, y + w / 2]], 4);
    return [pz(n, a, PIEL.base, {borde: PIEL.linea}), pz(n + "s", [[-40, y + 3], [36, y + 2], [36, y + w / 2 - 2], [-34, y + w / 2 - 1]], PIEL.sombra),
        pz(n + "n", curva([[24, y - 7], [36, y - 6], [38, y + 1], [28, y + 2]], 3), PIEL.luz), pz(n + "l", [[-8, y - w / 2 + 3], [-6, y - w / 2 + 3], [-5, y + w / 2 - 3], [-7, y + w / 2 - 3]], PIEL.linea)]; };

// ---------------------------------------------------------------- mano derecha con la linterna (abajo a la derecha); claves {rotacion, x, y}
export function manoLinterna(n, {quien = "vecino", en = [560, 1190], claves = {}, luzI = null}) {
    const M = MANGAS[quien];
    return {nombre: n, pantalla: true, en, pivote: [0, 0], claves, partes: [
        ...manga(n + "_ma", M, [[-64, 40], [60, 28], [130, 320], [-34, 330]], [[20, 40], [60, 28], [130, 320], [60, 326]], [[-66, 28], [62, 16], [68, 64], [-60, 76]]),
        pz(n + "_l", [[-21, 12], [21, 12], [21, -150], [-21, -150]], "#4f5359", {borde: "#1f2125"}),
        pz(n + "_lb", [[-13, 10], [-6, 10], [-6, -148], [-13, -148]], "#7d838b"),
        ...Array.from({length: 6}, (_, i) => pz(`${n}_le${i}`, [[-21, -112 - i * 6], [21, -118 - i * 6], [21, -116 - i * 6], [-21, -110 - i * 6]], "#3a3d42")),
        pz(n + "_lk", [[-6, -136], [6, -136], [6, -146], [-6, -146]], "#7a2a22", {borde: "#2a0e0a"}),
        pz(n + "_lc", [[-24, -150], [24, -150], [34, -204], [-34, -204]], "#5c6066", {borde: "#1f2125"}),
        pz(n + "_lcb", [[-16, -150], [-8, -150], [-14, -204], [-24, -204]], "#8e939a"),
        pz(n + "_la", [[-36, -204], [36, -204], [36, -214], [-36, -214]], "#9a9ea4", {borde: "#2a2c30"}),
        pz(n + "_lv", [[-32, -214], [32, -214], [29, -220], [-29, -220]], "#d8c89c", {mezcla: "suma"}),
        pz(n + "_pa", curva([[-46, -100], [-10, -108], [30, -100], [50, -64], [52, -10], [36, 24], [-34, 30], [-48, -20]], 5), PIEL.base, {borde: PIEL.linea}),
        pz(n + "_ps", curva([[10, -20], [52, -14], [36, 24], [-34, 30], [-20, 8]], 4), PIEL.sombra),
        ...dedo(n + "_d1", -86), ...dedo(n + "_d2", -62), ...dedo(n + "_d3", -38), ...dedo(n + "_d4", -15, 20),
        pz(n + "_pu", curva([[24, -46], [44, -96], [36, -128], [20, -132], [10, -110], [4, -50]], 5), PIEL.base, {borde: PIEL.linea}),
        pz(n + "_pus", curva([[30, -60], [42, -96], [36, -120], [32, -100], [22, -56]], 4), PIEL.sombra),
        pz(n + "_un", curva([[16, -126], [30, -128], [32, -114], [18, -112]], 4), PIEL.una, {borde: "#b08070"}),
        pz(n + "_pul", [[12, -92], [30, -96], [30, -94], [12, -90]], PIEL.linea),
        ...(luzI ? [{nombre: n + "_luz", en: [0, -170], circulo: {r: 200, lados: 30}, color: "#ffcf96", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, 0], radio: 200, colores: [[0, "rgba(255,210,150,0.22)"], [0.6, "rgba(255,190,120,0.06)"], [1, "rgba(255,180,110,0)"]]}, claves: {opacidad: luzI}}] : []),
    ]};
}

// ---------------------------------------------------------------- mano izquierda abierta que se estira (revisar la silla, apoyarse en la pared)
// la punta de los dedos hacia arriba; `en` es la muneca
export function manoAbierta(n, {quien = "policia", en = [200, 1230], claves = {}, palma = false}) {
    const M = MANGAS[quien], P = PIEL, p = [...manga(n + "_ma", M, [[-58, 10], [56, 0], [40, 300], [-120, 300]], [[-58, 10], [-10, 6], [-60, 300], [-120, 300]], [[-60, 0], [58, -10], [62, 34], [-56, 44]])];
    p.push(pz(n + "_dorso", curva([[-46, -6], [-52, -60], [-38, -104], [0, -116], [40, -104], [52, -56], [46, -4]], 5), P.base, {borde: P.linea}));
    // dedos: [x de la base, angulo, largo, ancho]
    const DED = [[-34, -14, 92, 19], [-12, -4, 106, 20], [12, 4, 100, 20], [33, 13, 80, 17]];
    DED.forEach(([bx, a, L, w], i) => { const g = a * Math.PI / 180, ux = Math.sin(g), uy = -Math.cos(g), vx = -uy, vy = ux, b = [bx, -100];
        const at = (s, d) => [b[0] + ux * s + vx * d, b[1] + uy * s + vy * d];
        p.push(pz(`${n}_d${i}`, curva([at(0, -w / 2), at(L * 0.55, -w / 2 + 1), at(L - 6, -w / 2 + 2), at(L, 0), at(L - 6, w / 2 - 2), at(L * 0.55, w / 2 - 1), at(0, w / 2)], 4), P.base, {borde: P.linea}),
            pz(`${n}_d${i}s`, [at(4, w / 2 - 6), at(L - 10, w / 2 - 6), at(L - 8, w / 2 - 2), at(4, w / 2 - 1)], P.sombra),
            pz(`${n}_d${i}k1`, [at(L * 0.36, -w / 2 + 3), at(L * 0.36 + 2, -w / 2 + 3), at(L * 0.36 + 2, w / 2 - 3), at(L * 0.36, w / 2 - 3)], P.linea),
            pz(`${n}_d${i}k2`, [at(L * 0.68, -w / 2 + 4), at(L * 0.68 + 1.6, -w / 2 + 4), at(L * 0.68 + 1.6, w / 2 - 4), at(L * 0.68, w / 2 - 4)], P.linea),
            pz(`${n}_d${i}u`, curva([at(L - 18, -w / 2 + 4), at(L - 3, -w / 2 + 5), at(L - 3, w / 2 - 5), at(L - 18, w / 2 - 4)], 3), palma ? P.base : P.una, {borde: palma ? T0 : "#b08070"}),
            pz(`${n}_d${i}n`, curva([at(-2, -w / 2 + 3), at(6, -w / 2 + 2), at(8, 0), at(0, 1)], 3), P.luz)); });
    // pulgar hacia la derecha
    p.push(pz(n + "_pu", curva([[40, -30], [70, -58], [94, -86], [104, -96], [96, -108], [76, -94], [48, -70], [34, -50]], 4), P.base, {borde: P.linea}),
        pz(n + "_pus", curva([[44, -36], [70, -60], [92, -84], [86, -76], [62, -54], [40, -40]], 3), P.sombra),
        pz(n + "_pun", curva([[88, -98], [100, -104], [104, -96], [94, -90]], 3), P.una, {borde: "#b08070"}),
        pz(n + "_ten", [[-20, -40], [-18, -40], [-10, -96], [-12, -96]], P.sombra), pz(n + "_ten2", [[10, -40], [12, -40], [14, -98], [12, -98]], P.sombra));
    return {nombre: n, pantalla: true, en, pivote: [0, 0], claves, partes: p};
}

// ---------------------------------------------------------------- visor de una camara reflex de los 70 (mascara negra con la ventana)
// ventana [x0, y0, x1, y1]; medidor = claves y de la aguja del fotometro
export function visor(n, {ventana: [x0, y0, x1, y1] = [70, 250, 650, 1030], claves = {}, aguja = null} = {}) {
    const N = "#050506", cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rc = 34, p = [
        {nombre: n + "_a", rect: [-100, -100, 820, y0], color: N, borde: T0}, {nombre: n + "_b", rect: [-100, y1, 820, 1380], color: N, borde: T0},
        {nombre: n + "_i", rect: [-100, y0, x0, y1], color: N, borde: T0}, {nombre: n + "_d", rect: [x1, y0, 820, y1], color: N, borde: T0}];
    // esquinas redondeadas
    for (const [sx, sy, ex, ey] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        const arco = Array.from({length: 7}, (_, k) => { const a = k / 6 * Math.PI / 2; return [sx + ex * rc * (1 - Math.cos(a)), sy + ey * rc * (1 - Math.sin(a))]; });
        p.push(pz(`${n}_e${p.length}`, [[sx, sy], ...arco.reverse()], N)); }
    // vineta del vidrio, telemetro partido en el centro y anillo de microprismas
    p.push({nombre: n + "_vi", en: [cx, cy], rect: [x0 - cx, y0 - cy, x1 - cx, y1 - cy], color: T0, borde: T0, degradado: {tipo: "radial", centro: [0, 0], radio: (x1 - x0) * 0.75, colores: [[0, "rgba(0,0,0,0)"], [0.7, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.55)"]]}},
        {nombre: n + "_mp", en: [cx, cy], circulo: {r: 92, lados: 40}, color: "rgba(255,255,255,0.05)", borde: "rgba(230,230,220,0.35)"},
        {nombre: n + "_tl", en: [cx, cy], circulo: {r: 44, lados: 32}, color: "rgba(255,255,255,0.04)", borde: "rgba(230,230,220,0.5)"},
        {nombre: n + "_tc", rect: [cx - 44, cy - 0.8, cx + 44, cy + 0.8], color: "rgba(230,230,220,0.45)", borde: T0});
    // marcas de las esquinas del encuadre
    for (const [x, y, ex, ey] of [[x0 + 50, y0 + 50, 1, 1], [x1 - 50, y0 + 50, -1, 1], [x0 + 50, y1 - 50, 1, -1], [x1 - 50, y1 - 50, -1, -1]])
        p.push({nombre: `${n}_k${p.length}`, rect: [Math.min(x, x + ex * 40), Math.min(y, y + ey * 2), Math.max(x, x + ex * 40), Math.max(y, y + ey * 2)], color: "rgba(230,230,220,0.5)", borde: T0},
            {nombre: `${n}_k${p.length + 1}`, rect: [Math.min(x, x + ex * 2), Math.min(y, y + ey * 40), Math.max(x, x + ex * 2), Math.max(y, y + ey * 40)], color: "rgba(230,230,220,0.5)", borde: T0});
    // fotometro a la derecha, fuera de la ventana: escala y aguja; luces del flash abajo
    for (let k = 0; k <= 8; k++) p.push({nombre: `${n}_f${k}`, rect: [x1 + 16, cy - 120 + k * 30, x1 + (k === 4 ? 40 : 30), cy - 118 + k * 30], color: k === 4 ? "#d8d0b0" : "#8a8678", borde: T0});
    p.push({nombre: n + "_fm", rect: [x1 + 16, cy - 122, x1 + 18, cy + 122], color: "#5a5850", borde: T0},
        {nombre: n + "_lf1", en: [cx - 30, y1 + 34], circulo: {r: 6, lados: 10}, color: "#3a1a14", borde: T0}, {nombre: n + "_lf2", en: [cx + 30, y1 + 34], circulo: {r: 6, lados: 10}, color: "#c83a24", borde: T0},
        {nombre: n + "_lf2h", en: [cx + 30, y1 + 34], circulo: {r: 16, lados: 14}, color: "#ff5a30", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 16, colores: [[0, "rgba(255,90,48,0.5)"], [1, "rgba(255,90,48,0)"]]}});
    const agujaO = {nombre: n + "_ag", pantalla: true, en: [x1 + 12, cy], ...(aguja ? {claves: {y: aguja}} : {}), partes: [pz(n + "_agp", [[0, -6], [12, 0], [0, 6]], "#e8e0c0")]};
    return [{nombre: n, pantalla: true, en: [0, 0], claves, partes: p}, agujaO];
}

// ---------------------------------------------------------------- grabadora de casete portatil en las manos (abajo al centro)
// gira = ms por vuelta de los carretes (0 = quietos); vu = claves de rotacion de la aguja (-40 .. 40)
export function grabadora(n, {en = [360, 1110], quien = "investigador", dur, gira = 1600, vu = null, claves = {}} = {}) {
    const M = MANGAS[quien], P = PIEL, W = 400, H = 260, x0 = -W / 2, y0 = -H / 2, p = [];
    // manos a los lados (por detras del aparato) con mangas que salen de abajo
    for (const s of [-1, 1]) {
        p.push(...manga(`${n}_ma${s > 0 ? "d" : "i"}`, M, [[s * 150, 120], [s * 250, 90], [s * 330, 300], [s * 150, 300]].map(([x, y]) => [x, y]), [[s * 210, 110], [s * 250, 90], [s * 330, 300], [s * 260, 300]], [[s * 148, 100], [s * 252, 70], [s * 262, 112], [s * 156, 140]]));
        p.push(pz(`${n}_pa${s}`, curva([[s * 190, 110], [s * 240, 80], [s * 236, 20], [s * 210, -40], [s * 190, -20], [s * 180, 60]], 4), P.base, {borde: P.linea}));
    }
    // cuerpo
    p.push({nombre: n + "_c", rect: [x0, y0, -x0, -y0], color: "#26262a", borde: "#0e0e10"},
        {nombre: n + "_tp", rect: [x0 + 8, y0 + 8, -x0 - 8, y0 + 60], color: "#8a8a8e", borde: T0, degradado: {tipo: "lineal", de: [x0, 0], a: [-x0, 0], colores: [[0, "#7a7a7e"], [0.5, "#a4a4a8"], [1, "#77777b"]]}},
        {nombre: n + "_mar", rect: [x0 + 8, y0 + 64, -x0 - 8, y0 + 68], color: "#4a4a4e", borde: T0});
    // teclas de piano (una roja: grabar) y la tecla de grabar hundida
    ["#c8c8cc", "#c8c8cc", "#b83a2a", "#c8c8cc", "#c8c8cc", "#c8c8cc"].forEach((c, i) => p.push({nombre: `${n}_k${i}`, rect: [x0 + 30 + i * 58, y0 + 14 + (i === 2 || i === 3 ? 6 : 0), x0 + 80 + i * 58, y0 + 52], color: c, borde: "#3a3a3e"}));
    // ventana del casete con los dos carretes
    const wx0 = -110, wy0 = y0 + 84, wx1 = 110, wy1 = y0 + 186;
    p.push({nombre: n + "_cv", rect: [wx0, wy0, wx1, wy1], color: "#14161a", borde: "#5a5a5e"}, {nombre: n + "_ce", rect: [wx0 + 12, wy0 + 10, wx1 - 12, wy1 - 10], color: "#3a3832", borde: T0},
        {nombre: n + "_cl", rect: [wx0 + 20, wy0 + 16, wx1 - 20, wy0 + 40], color: "#e8e0cc", borde: T0}, {nombre: n + "_cll", rect: [wx0 + 26, wy0 + 26, wx0 + 120, wy0 + 28], color: "#8a7a6a", borde: T0},
        {nombre: n + "_cc", rect: [-38, wy0 + 50, 38, wy0 + 82], color: "#1e1c18", borde: T0});
    const carrete = (k, cx) => { const cy = wy0 + 66, partes = [{nombre: `${n}_r${k}c`, circulo: {r: 20, lados: 18}, color: "#6a5a40", borde: "#2a2218"}, {nombre: `${n}_r${k}b`, circulo: {r: 9, lados: 12}, color: "#e8e0cc", borde: T0}];
        for (let s = 0; s < 6; s++) { const a = s * Math.PI / 3; partes.push(pz(`${n}_r${k}s${s}`, [[Math.cos(a) * 3, Math.sin(a) * 3], [Math.cos(a + 0.25) * 8.5, Math.sin(a + 0.25) * 8.5], [Math.cos(a - 0.25) * 8.5, Math.sin(a - 0.25) * 8.5]], "#2a2218")); }
        return {nombre: `${n}_r${k}`, pantalla: true, en: [r1(en[0] + cx), r1(en[1] + cy)], pivote: [0, 0], partes, ...(gira ? {claves: {rotacion: [[0, 0, "lineal"], [dur, r1(360 * dur / gira)]]}} : {})}; };
    // vumetro a la derecha y contador
    p.push({nombre: n + "_vu", rect: [126, wy0, 182, wy0 + 50], color: "#e8dcb0", borde: "#3a3a3e"}, {nombre: n + "_vur", rect: [164, wy0 + 6, 176, wy0 + 12], color: "#c83a24", borde: T0},
        {nombre: n + "_vul", rect: [132, wy0 + 6, 164, wy0 + 8], color: "#3a3a3e", borde: T0},
        {nombre: n + "_co", rect: [126, wy0 + 62, 182, wy0 + 84], color: "#111", borde: "#5a5a5e"},
        ...[0, 1, 2].map((i) => ({nombre: `${n}_cn${i}`, rect: [132 + i * 16, wy0 + 66, 144 + i * 16, wy0 + 80], color: "#d8d4c8", borde: T0})));
    // parlante (rejilla) a la izquierda
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) p.push({nombre: `${n}_h${i}${j}`, en: [-180 + i * 13, wy0 + 12 + j * 13], circulo: {r: 3, lados: 8}, color: "#0c0c0e", borde: T0});
    p.push({nombre: n + "_mi", en: [-150, y0 + 228], circulo: {r: 10, lados: 12}, color: "#3a3a3e", borde: "#0e0e10"}, {nombre: n + "_luz", en: [150, y0 + 228], circulo: {r: 5, lados: 10}, color: "#d83a24", borde: T0});
    const agujaVU = {nombre: n + "_vua", pantalla: true, en: [r1(en[0] + 154), r1(en[1] + wy0 + 48)], pivote: [0, 0], ...(vu ? {claves: {rotacion: vu}} : {}), partes: [pz(n + "_vuap", [[-1, 0], [1, 0], [0.6, -40], [-0.6, -40]], "#1a1a1a")]};
    // los pulgares por delante, apretando los costados
    const pulgares = {nombre: n + "_pu", pantalla: true, en, partes: [-1, 1].map((s) => pz(`${n}_pu${s}`, curva([[s * 200, 40], [s * 214, -10], [s * 206, -50], [s * 190, -46], [s * 186, 10]], 4), P.base, {borde: P.linea}))};
    return [{nombre: n, pantalla: true, en, pivote: [0, 0], claves, partes: p}, carrete(1, -60), carrete(2, 60), agujaVU, pulgares];
}

// ---------------------------------------------------------------- rendija de una puerta entreabierta: negro a los lados y el canto de la hoja
// x0..x1 = la abertura en la pantalla; claves (x) para asomarse
export function rendija(n, {x0 = 250, x1 = 470, claves = {}} = {}) {
    const N = "#030304";
    return {nombre: n, pantalla: true, en: [0, 0], claves, partes: [
        {nombre: n + "_i", rect: [-900, -100, x0, 1380], color: N, borde: T0},
        {nombre: n + "_d", rect: [x1, -100, 1600, 1380], color: N, borde: T0},
        // canto de la hoja (madera apenas iluminada) y sombra suave hacia adentro
        {nombre: n + "_k", rect: [x1, -100, x1 + 16, 1380], color: "#2a2018", borde: T0, degradado: {tipo: "lineal", de: [x1, 0], a: [x1 + 16, 0], colores: [[0, "#3e3022"], [1, "#120e0a"]]}},
        {nombre: n + "_si", rect: [x0, -100, x0 + 60, 1380], color: T0, borde: T0, degradado: {tipo: "lineal", de: [x0, 0], a: [x0 + 60, 0], colores: [[0, "rgba(3,3,4,0.9)"], [1, "rgba(3,3,4,0)"]]}},
        {nombre: n + "_sd", rect: [x1 - 60, -100, x1, 1380], color: T0, borde: T0, degradado: {tipo: "lineal", de: [x1 - 60, 0], a: [x1, 0], colores: [[0, "rgba(3,3,4,0)"], [1, "rgba(3,3,4,0.9)"]]}}]};
}
// tinte de foto vieja (cuadro congelado)
export const tinte = (n, opacidad, color = "#c8a46a") => ({nombre: n, pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color, borde: T0, claves: {opacidad}});

// ---------------------------------------------------------------- mano relajada (dorso), en primer plano desde abajo
// Dedos juntos y apenas curvos hacia el centro, de largos distintos, el pulgar pegado al costado y pliegues suaves.
// (manoAbierta, con los dedos abiertos en abanico, parece de maniqui: Camara 4, regla 17)
export function manoRelajada(n, {quien = "guardia", en = [200, 1230], claves = {}, giro = -8}) {
    const M = MANGAS[quien], P = PIEL, p = [...manga(n + "_ma", M, [[-58, 10], [56, 0], [40, 300], [-120, 300]], [[-58, 10], [-10, 6], [-60, 300], [-120, 300]], [[-60, 0], [58, -10], [62, 34], [-56, 44]])];
    // pulgar primero (queda detras del dorso): sale de abajo a la derecha y sube pegado al indice
    p.push(pz(n + "_pu", curva([[30, -16], [58, -28], [82, -46], [98, -66], [106, -84], [100, -96], [88, -92], [76, -74], [58, -58], [30, -50]], 5), P.base, {borde: P.linea}),
        pz(n + "_pus", curva([[34, -22], [60, -34], [84, -54], [96, -74], [86, -66], [60, -46], [34, -38]], 4), P.sombra),
        pz(n + "_pun", curva([[94, -92], [101, -95], [104, -86], [97, -84]], 3), P.una, {borde: "#b08070"}));
    // dedos: [x de la base, angulo, largo, ancho, curva]; del menique al indice para que cada uno tape el borde del de al lado
    const DED = [[-37, -6, 86, 18, 6], [-15, -2, 106, 21, 3], [8, 1, 114, 22, 1], [29, 5, 102, 21, -4]];
    DED.forEach(([bx, a, L, w, cv], i) => { const g = a * Math.PI / 180, ux = Math.sin(g), uy = -Math.cos(g), vx = -uy, vy = ux, b = [bx, -96];
        // d: hacia los costados; el dedo se curva cv px hacia el centro en la punta y se afina
        const at = (s, d) => { const f = s / L, dd = d * (1 - 0.18 * f) + cv * f * f; return [r1(b[0] + ux * s + vx * dd), r1(b[1] + uy * s + vy * dd)]; };
        p.push(pz(`${n}_d${i}`, curva([at(-6, -w / 2), at(L * 0.5, -w / 2), at(L - 8, -w / 2 + 1), at(L, 0), at(L - 8, w / 2 - 1), at(L * 0.5, w / 2), at(-6, w / 2)], 5), P.base, {borde: P.linea}),
            pz(`${n}_d${i}s`, curva([at(2, w / 2 - 5), at(L - 12, w / 2 - 4), at(L - 9, w / 2 - 1), at(2, w / 2)], 3), P.sombra),
            pz(`${n}_d${i}k`, curva([at(L * 0.42, -w / 2 + 5), at(L * 0.44, 0), at(L * 0.42, w / 2 - 5), at(L * 0.40, 0)], 3), P.sombra),
            pz(`${n}_d${i}u`, curva([at(L - 17, -w / 2 + 5), at(L - 4, -w / 2 + 6), at(L - 3, 0), at(L - 4, w / 2 - 6), at(L - 17, w / 2 - 5)], 3), P.una, {borde: T0}),
            pz(`${n}_d${i}n`, curva([at(L * 0.55, -w / 2 + 3), at(L * 0.75, -w / 2 + 3), at(L * 0.75, -w / 2 + 6), at(L * 0.55, -w / 2 + 6)], 2), P.luz)); });
    // dorso encima de la base de los dedos: nudillos redondeados
    p.push(pz(n + "_dorso", curva([[-48, -2], [-54, -50], [-50, -92], [-36, -104], [-14, -108], [8, -110], [30, -104], [44, -90], [50, -56], [46, -2]], 6), P.base, {borde: P.linea}),
        ...[[-37, -100], [-15, -104], [8, -105], [29, -99]].map(([x, y], i) => pz(`${n}_nu${i}`, curva([[x - 8, y + 2], [x, y - 3], [x + 8, y + 2], [x, y + 5]], 3), P.luz)),
        pz(n + "_dsom", curva([[-48, -2], [-52, -40], [-44, -40], [-40, -2]], 3), P.sombra),
        pz(n + "_ten", curva([[-12, -50], [-9, -50], [-10, -92], [-13, -92]], 2), "rgba(173,117,82,0.4)"), pz(n + "_ten2", curva([[12, -50], [15, -50], [12, -94], [9, -94]], 2), "rgba(173,117,82,0.4)"));
    return {nombre: n, pantalla: true, en, pivote: [0, 0], rotacion: giro, claves, partes: p};
}
