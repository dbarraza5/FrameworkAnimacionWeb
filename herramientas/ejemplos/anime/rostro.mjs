// Rin, primer plano: rostro de anime en tres cuartos (mira a la derecha; centro de la cara en [0, 0]).
import {r2, S, PI, T0, pts2} from "../comun/papel.mjs";
import {curva, cinta, tinta, pieza, cel, mechonViento, ciclo} from "./dibujo.mjs";

const TINTA = "#2a1a30", PELO = "#2b3063", PELO_S = "#181a3c", PELO_L = "#5d6cc4", PIEL = "#ffe2cd", SOMBRA = "#e8a59c";

// ojo: dx = lado de la esquina de afuera (-1 izquierda, 1 derecha); e = ancho. El parpado es una pieza color piel que baja.
function ojo(pre, cx, cy, e, dx, K) {
    const F = (l) => l.map(([x, y]) => [x * dx * e, y]);
    const L = {"": [[-50, 8], [-34, -25], [2, -43], [38, -33], [58, 0]], cerrado: [[-48, 20], [-30, 36], [4, 45], [38, 37], [57, 12]],
        grande: [[-51, 6], [-35, -32], [2, -52], [39, -41], [59, -4]], firme: [[-50, 17], [-30, -4], [4, -24], [40, -36], [62, -24]]};
    const formas = (f) => Object.fromEntries(Object.entries(L).filter(([k]) => k).map(([k, l]) => [k, {poligono: pts2(F(f(l)))}]));
    const parpado = (l) => [...curva(l, 6, false), [64, l[4][1] - 6], [66, -78], [0, -92], [-58, -74], [-56, l[0][1] - 2]];
    const pest = (l) => {
        const c = curva(l, 6, false), n = c.length, a = [], b = [], f = l[4];
        c.forEach(([x, y], i) => { const u = i / (n - 1), g = 2.5 + 11 * Math.pow(u, 0.8) * (u > 0.96 ? 0.7 : 1); a.push([x, y - g]); b.push([x, y + 2.5]); });
        return [...a, [f[0] + 13, f[1] - 15], [f[0] + 5, f[1] - 1], [f[0] + 10, f[1] + 5], ...b.reverse()];
    };
    const pliegue = (l) => cinta(curva(l.map(([x, y]) => [x * 0.92, y - 17 - (40 - Math.abs(x)) * 0.06]), 5, false), (u) => 1.6 * S(PI * u));
    const cl = {claves: {forma: K.forma}};
    const iris = (a, b, c) => ({tipo: "lineal", de: [0, -42], a: [0, 42], colores: [[0, a], [0.34, a], [0.36, b], [0.7, b], [1, c]]});
    return {nombre: pre, en: [cx, cy], partes: [
        pieza(pre + "_blanco", F(curva([[-47, 10], [-34, -28], [2, -47], [40, -36], [54, 2], [40, 28], [12, 41], [-22, 35]], 5)), "#ffffff", {degradado: cel([0, -45], [0, 45], 0.36, "#b9b2d6", "#fffdfa")}),
        {nombre: pre + "_mirada", claves: {x: K.mirada.map(([t, v, i]) => [t, r2(v * e), i])}, partes: [
            {nombre: pre + "_aro", en: [2, -2], circulo: {r: r2(34 * e), ry: 43, lados: 44}, color: "#0c2236", borde: T0},
            {nombre: pre + "_iris", en: [2, -2], circulo: {r: r2(30 * e), ry: 39, lados: 44}, color: "#1c8da6", borde: T0, degradado: iris("#0f3c5c", "#1b93ad", "#9ff3e4"),
                colores: {poder: {degradado: iris("#b3541a", "#ffb02e", "#fff6b8")}}, claves: {forma: K.poder}},
            {nombre: pre + "_pupila", en: [2, -4], pivote: [0, 0], circulo: {r: r2(11.5 * e), ry: 17, lados: 30}, color: "#071422", borde: T0, claves: {escala_x: K.pupila, escala_y: K.pupila}},
            {nombre: pre + "_media", en: [2, 23], circulo: {r: r2(17 * e), ry: 8, lados: 28}, color: "rgba(210,255,246,0.55)", borde: T0},
            {nombre: pre + "_luz1", en: [-10, -19], circulo: {r: r2(10.5 * e), ry: 12.5, lados: 28}, color: "#ffffff", borde: T0, claves: {x: [[0, -10], [130, -8.6], [260, -10.8], [400, -10]], y: [[0, -19], [170, -17.6], [400, -19]]}, bucle: "repetir"},
            {nombre: pre + "_luz2", en: [13, 14], elipse: [r2(5.5 * e), 6.5], color: "#ffffff", borde: T0, claves: {y: [[0, 14], [160, 16], [320, 14]]}, bucle: "repetir"}]},
        tinta(pre + "_bajo", F([[-28, 38], [4, 45], [34, 36], [50, 16]]), 4, "#7a3b4a"),
        {...pieza(pre + "_parpado", F(parpado(L[""])), PIEL), formas: formas(parpado), ...cl},
        {...pieza(pre + "_pliegue", F(pliegue(L[""])), "#b5646a"), formas: formas(pliegue), ...cl},
        {...pieza(pre + "_pestana", F(pest(L[""])), "#17122a"), formas: formas(pest), ...cl}]};
}

// K: claves {forma (parpados), mirada, poder, pupila, boca, ceja: [[t, giro, dy, interp]]}
export function rostro(K) {
    const CARA = curva([[-150, -80], [-60, -200], [90, -200], [150, -90], [147, -20], [153, 26], [138, 92], [92, 158], [50, 197], [18, 199], [-58, 166], [-122, 100], [-149, 25]], 6);
    const v = [];
    // casco de pelo de atras y melena al viento
    v.push(pieza("pelo_atras", curva([[150, -120], [90, -240], [-50, -270], [-170, -215], [-225, -90], [-220, 60], [-190, 170], [-120, 230], [0, 190], [80, 60]], 6), PELO_S));
    const MEL = [[[[-90, 190], [-210, 235], [-350, 250], [-500, 300], [-620, 290]], 58, 0.0, 0], [[[-110, -190], [-260, -235], [-420, -215], [-580, -250], [-720, -225]], 46, 0.12, 0],
        [[[-110, 120], [-260, 160], [-430, 190], [-600, 230], [-790, 215]], 82, 0.2, 0], [[[-120, -120], [-300, -165], [-480, -140], [-680, -175], [-860, -140]], 78, 0.3, 0],
        [[[-110, 60], [-290, 70], [-470, 110], [-680, 110], [-900, 150]], 92, 0.42, 1], [[[-110, -50], [-300, -80], [-500, -50], [-700, -75], [-930, -30]], 92, 0.5, 1], [[[-110, 5], [-300, -5], [-520, 30], [-740, 15], [-960, 60]], 80, 0.6, 1],
        [[[-150, 110], [-280, 175], [-400, 225], [-540, 215]], 26, 0.7, 1], [[[-160, -95], [-300, -130], [-440, -105], [-600, -130]], 26, 0.8, 1], [[[-165, 20], [-330, 40], [-500, 85], [-660, 70]], 24, 0.9, 1]];
    MEL.forEach(([e, w, d, l], i) => v.push(...mechonViento("melena" + i, e, w, ["#232754", "#282c5c", PELO][i % 3], PELO_S, 1800, {amp: 30, desfase: d, g: 2, luz: l && i < 7 ? "#4753a3" : null})));
    // cuello, abrigo y bufanda
    v.push(pieza("cuello", curva([[-62, 110, 1], [66, 130, 1], [62, 240], [90, 330, 1], [-110, 330, 1], [-70, 240]], 5), PIEL, {degradado: cel([-40, 330], [70, 120], 0.12, PIEL, SOMBRA)}));
    v.push(pieza("hombros", curva([[-90, 290, 1], [100, 290, 1], [230, 345], [330, 420], [380, 620, 1], [-420, 620, 1], [-360, 420], [-230, 345]], 5), "#f1ecf7", {degradado: cel([-200, 480], [240, 440], 0.45, "#a49cc9", "#f4eef6")}));
    v.push(tinta("solapa1", [[-70, 330], [-20, 420], [30, 560]], 6, "#39407e"), tinta("solapa2", [[110, 330], [70, 420], [30, 560]], 6, "#39407e"));
    [[0.1, 34, "#8f1538", [[-70, 290], [-230, 300], [-400, 380], [-580, 350], [-800, 430]]], [0.6, 42, "#c81f3a", [[-60, 262], [-220, 250], [-400, 320], [-600, 270], [-860, 330]]]].forEach(([d, w, c, e], i) => {
        const b = curva(e, 4, false), n = b.length;
        v.push(ciclo("cinta" + i, (p) => cinta(b.map(([x, y], k) => [x, y + 30 * (k / n) * S(2 * PI * (p + d) - k / n * 5)]), (u) => w * (0.6 + 0.5 * u)), c, 1800));
    });
    v.push(pieza("bufanda_a", curva([[-128, 235], [-30, 268], [90, 262], [140, 222], [165, 280], [120, 345], [0, 372], [-110, 352], [-165, 290]], 5), "#d8263f", {degradado: cel([-150, 340], [150, 230], 0.42, "#97163a", "#dd2b43")}));
    v.push(tinta("pliegue1", [[-120, 290], [-20, 318], [100, 300], [150, 262]], 6, "#7a1030"), tinta("pliegue2", [[-90, 335], [0, 348], [90, 328]], 5, "#7a1030"), tinta("pliegue3", [[-130, 260], [-60, 290], [10, 298]], 4, "#7a1030"));
    // cara
    v.push(pieza("cara_l", cinta([...CARA, CARA[0], CARA[1]], () => 2.2), TINTA));
    v.push(pieza("cara", CARA, PIEL, {degradado: {tipo: "radial", centro: [78, 10], radio: 400, colores: [[0, PIEL], [0.535, PIEL], [0.54, SOMBRA], [1, SOMBRA]]}}));
    [[-92, 84, 46], [112, 84, 32]].forEach(([x, y, r], i) => v.push({nombre: "rubor" + i, en: [x, y], circulo: {r, ry: r * 0.6, lados: 24}, color: "rgba(255,110,110,0.4)", borde: T0, degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, "rgba(255,105,105,0.5)"], [1, "rgba(255,105,105,0)"]]}}));
    v.push(tinta("trazo_rubor1", [[-104, 92], [-96, 78]], 3, "#e0787a"), tinta("trazo_rubor2", [[-90, 94], [-82, 80]], 3, "#e0787a"), tinta("trazo_rubor3", [[-76, 95], [-68, 81]], 3, "#e0787a"));
    v.push(ojo("ojo_i", -62, 24, 1.02, -1, K), ojo("ojo_d", 86, 22, 0.78, 1, K));
    v.push(pieza("nariz_s", [[34, 92], [47, 88], [40, 101]], SOMBRA), tinta("nariz", [[47, 78], [51, 90], [42, 95]], 3, "#a4505a"));
    // boca: linea, abierta (habla) y sonrisa
    const B = {"": [[-2, 141], [14, 144], [30, 143], [46, 138], [30, 146], [14, 147]], a: [[2, 137], [14, 134], [30, 134], [42, 136], [32, 158], [14, 159]],
        o: [[10, 138], [17, 134], [27, 134], [35, 138], [28, 153], [17, 153]]};
    v.push({...pieza("boca", curva(B[""], 4), "#8a2f3e"), formas: Object.fromEntries(["a", "o"].map((k) => [k, {poligono: pts2(curva(B[k], 4))}])), claves: {forma: K.boca}});
    v.push(tinta("labio", [[12, 167], [22, 169], [32, 166]], 2.4, "#d98c86"));
    // sombra del flequillo sobre la frente
    v.push(pieza("sombra_flequillo", curva([[-146, -90], [-50, -190], [90, -190], [148, -80], [144, -36, 1], [122, -66], [104, -34, 1], [70, -74], [36, -38, 1], [6, -84], [-34, -42, 1], [-70, -82], [-108, -26, 1], [-138, 20, 1]], 4), SOMBRA));
    // pelo de adelante: casco y mechones
    v.push(pieza("casco_l", curva([[160, -66, 1], [166, -160], [84, -262], [-50, -278], [-172, -215], [-212, -80], [-176, -20, 1], [-120, -130], [0, -170], [100, -160]], 6), PELO_S));
    v.push(pieza("casco", curva([[155, -80, 1], [160, -160], [80, -256], [-50, -272], [-166, -210], [-205, -86], [-174, -36, 1], [-120, -130], [0, -165], [100, -155]], 6), PELO));
    [[[[20, -240], [-100, -200], [-158, -90], [-166, 40], [-212, 170]], 27, 13], [[[84, -235], [146, -170], [164, -70], [156, 20], [134, 104]], 17, 8], [[[30, -240], [-60, -195], [-114, -110], [-146, -30]], 33, 6],
        [[[74, -236], [122, -170], [132, -90], [118, -28]], 25, 6], [[[40, -240], [-8, -180], [-44, -110], [-84, -44]], 35, 6], [[[66, -240], [84, -170], [78, -100], [52, -36]], 30, 6], [[[52, -242], [36, -180], [16, -110], [-18, -44]], 32, 6]]
        .forEach(([e, w, a], i) => v.push(...mechonViento("flequillo" + i, e, w, PELO, PELO_S, 1800, {amp: a, desfase: i * 0.13})));
    // banda de brillo en zigzag sobre el pelo
    v.push(pieza("brillo_pelo", curva([[-150, -150, 1], [-112, -196], [-40, -222], [40, -226], [104, -206], [146, -158, 1], [120, -176], [108, -158, 1], [92, -190], [66, -176, 1], [52, -202], [24, -186, 1], [8, -206], [-24, -184, 1], [-38, -202], [-72, -172, 1], [-84, -190], [-116, -154, 1], [-124, -172]], 3), PELO_L));
    [[[-40, -268], [-90, -310], [-150, -318]], [[60, -258], [30, -300], [-30, -322]]].forEach((e, i) => v.push(...mechonViento("rebelde" + i, e, 7, PELO, PELO_S, 900, {amp: 10, desfase: i * 0.4, g: 1.5})));
    // contraluz del atardecer en el borde derecho
    v.push(pieza("luz_pelo", cinta(curva([[158, -90], [160, -165], [84, -256], [0, -275]], 6, false), (u) => 4.5 * S(PI * u)), "#ffb27a"));
    v.push(pieza("luz_cara", cinta(curva([[149, -14], [151, 28], [136, 92], [92, 156]], 6, false), (u) => 4 * S(PI * u)), "#fff3dc"));
    // cejas (encima del pelo, como en el anime)
    const ceja = (n, x, y, e, dx) => ({nombre: n, en: [x, y], pivote: [0, 0], claves: {rotacion: K.ceja.map(([t, a, , i]) => [t, a * -dx, i || "lineal"]), y: K.ceja.map(([t, , d, i]) => [t, y + d, i || "lineal"])},
        partes: [tinta(n + "_t", [[-40 * dx * e, 8], [-6 * dx * e, -5], [44 * dx * e, 2]], 8, "#191638")]});
    v.push(ceja("ceja_i", -66, -48, 1, -1), ceja("ceja_d", 88, -50, 0.8, 1));
    return v;
}
