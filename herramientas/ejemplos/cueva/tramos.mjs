// "Trece": planos de las escenas 2 a 5 que no estaban en la galeria. Mismas reglas que lugares.mjs: coordenadas del cuadro y tiempos desde 0.
import {r2, S, C, PI, T0, curva, cinta, tinta, pieza, cel, azarDe, radial, vertical, mezcla, borde, capa, estalactita, sentado, sombraDe, buzo} from "./mundo.mjs";
import {dePie, vaiven, PIELES, luz, carta, cabeza, buzoNada} from "./figuras.mjs";
import {lluvia, fila13, tunel, burbujeo, enredaderas, piedras} from "./lugares.mjs";
import {TRECE, R, pared, repisa, techo} from "./repisa.mjs";
const G = (nombre, partes, extra = {}) => ({nombre, en: [0, 0], partes, ...extra});
const lleno = (n, deg, color = "#101828") => pieza(n, [[-400, -400], [1120, -400], [1120, 1700], [-400, 1700]], color, {degradado: deg});
const FONDO = [[1120, 1700], [-400, 1700]];
const brillo = (n, x, y, r, a, c = "255,206,128") => ({nombre: n, en: [x, y], pivote: [0, 0], circulo: {r, lados: 32}, color: "#ffcf86", borde: T0, degradado: radial([0, 0], r, [[0, `rgba(${c},${a})`], [0.45, `rgba(${c},${r2(a * 0.4)})`], [1, `rgba(${c},0)`]])});

// marco de roca con la boca en el medio: dos mitades que se tocan arriba
const marco = (n, boca, color, sem, deg, d = 12) => {
    const z = azarDe(sem * 31), tiembla = (l) => curva(l.map(([x, y]) => [x + (z() - 0.5) * 22, y + (z() - 0.5) * 18]), 4, false), top = boca[Math.floor(boca.length / 2)];
    const izq = tiembla(boca.slice(0, Math.floor(boca.length / 2))), der = tiembla(boca.slice(Math.floor(boca.length / 2) + 1));
    const ex = {degradado: deg};
    const A = capa(n + "i", [[-400, -400], [top[0] + 2, -400], top, ...izq.slice().reverse(), [boca[0][0] - 60, 1700], [-400, 1700]], color, ex, [d, d * 0.6]);
        const B = capa(n + "d", [[1120, -400], [top[0] - 2, -400], top, ...der, [boca[boca.length - 1][0] + 60, 1700], [1120, 1700]], color, ex, [-d, d * 0.6]);
    return [A[0], B[0], A[1], B[1]];
};
const BOCA = [[70, 1010], [58, 850], [86, 716], [140, 620], [226, 566], [318, 486], [420, 448], [520, 476], [596, 556], [656, 680], [676, 850], [656, 1010]];
const crece = (e, dy = 0) => BOCA.map(([x, y]) => [363 + (x - 363) * e, 800 + (y - 800) * e + dy]);

// ------------------------------------------------------------------ la boca de la cueva vista DESDE ADENTRO
// gente: caminan hacia la camara. oscurece, llueve: claves de opacidad. agua: claves [t, 0..1] del agua que entra por el piso
export function desdeDentro({fin, gente = true, oscurece = [[0, 0]], llueve = null, agua = null}) {
    const z = azarDe(43), telas = ["#c2412e", "#2f5597", "#c9b48c", "#3f7a5c"];
    const afuera = G("afuera", [lleno("ci", vertical(380, 880, [[0, "#a9d0cf"], [0.55, "#e6deae"], [1, "#f2dfa4"]])),
        ...capa("a1", [...curva([[-100, 720], [120, 640], [260, 590], [400, 640], [540, 580], [700, 660], [900, 720]], 5, false), ...FONDO], "#7fa39a", {}, [0, -8]),
        ...capa("a2", [...curva([[-100, 790], [140, 740], [300, 770], [430, 735], [600, 770], [900, 760]], 5, false), ...FONDO], "#5c9160", {}, [0, -8]),
        ...Array.from({length: 9}, (_, i) => { const x = i < 5 ? 100 + i * 34 : 500 + (i - 5) * 36, h = 70 + 60 * z(); return pieza("ab" + i, curva([[x - 26, 826, 1], [x - 30, 826 - h * 0.6], [x, 826 - h], [x + 30, 826 - h * 0.55], [x + 26, 826, 1]], 4), i % 2 ? "#3f7a4c" : "#56905a"); }),
        pieza("ap", [[-100, 822], [820, 822], [820, 1000], [-100, 1000]], "#b9a066")]);
    const obj = [afuera, G("tarde", [lleno("ta", vertical(380, 900, [[0, "rgba(30,44,66,0.86)"], [1, "rgba(34,52,66,0.72)"]]))], {claves: {opacidad: oscurece}})];
    if (llueve) obj.push(lluvia("llu", {claves: {opacidad: llueve}, cuantas: 60, color: "#d6e8f2"}));
    // piso de la cueva: la luz de afuera entra y se pierde hacia la camara
    obj.push(G("piso", [...capa("pi", [...borde(-400, 1120, (x) => 852 + 6 * S(x / 60), 8, 50, 9), ...FONDO], "#6c543f", {degradado: vertical(850, 1290, [[0, "#b08f5e"], [0.25, "#7a5c42"], [0.7, "#34262a"], [1, "#171219"]])}, [0, -6]),
        ...Array.from({length: 26}, (_, i) => { const y = 880 + i * 15, x = 360 + (z() - 0.5) * (460 + i * 16), r = 7 + i * 0.8; return pieza("pp" + i, curva([[x - r, y], [x - r * 0.3, y - r * 0.6], [x + r * 0.8, y - r * 0.4], [x + r, y + r * 0.2], [x, y + r * 0.4]], 3), i % 2 ? "rgba(30,22,26,0.5)" : "rgba(190,150,104,0.28)"); })]));
    if (agua) {
        const A = (u) => curva([[300, 850, 1], [430, 850, 1], [440 + 40 * u, 850 + 60 * u], [430 + 120 * u, 850 + 170 * u], [470 + 190 * u, 850 + 330 * u], [400 + 160 * u, 850 + 620 * u], [300 - 130 * u, 850 + 640 * u], [280 - 170 * u, 850 + 330 * u], [300 - 100 * u, 850 + 160 * u], [290 - 10 * u, 850 + 60 * u]], 5).map((p) => p.map(r2));
        const formas = {}, kf = agua.map(([t, u, i], j) => { if (!j) return [t, "", i || "suave"]; formas["f" + j] = {poligono: A(u)}; return [t, "f" + j, i || "suave"]; });
        obj.push(G("entra", [{...pieza("en", A(agua[0][1]), "#5f93a4", {degradado: vertical(850, 1290, [[0, "#b5cdc8"], [0.3, "#5f8d9c"], [1, "#1c3848"]])}), formas, claves: {forma: kf}}]),
            G("brillos", Array.from({length: 11}, (_, i) => { const u = i / 10, y = 872 + u * 330, x = 366 + (z() - 0.5) * 110 * (1 + u), w = 14 + 26 * u; return {...tinta("bb" + i, [[x - w, y], [x, y + 3], [x + w, y]], 4, "#dcece6"), claves: {opacidad: vaiven(0.1, 0.75, 900 + 500 * z(), fin, 300 * z())}}; }), {claves: {opacidad: [[0, 0, "mantener"], [Math.round(fin * 0.72), 0, "suave"], [fin, 1]]}}));
    }
    // piedras sobre el piso, al fondo: van antes que los niños, que siempre pasan por delante
    obj.push(G("rocas", piedras("pb", [[128, 870, 38], [178, 868, 22], [598, 870, 34]], "#7a5f4c", "#4a3832")));
    if (gente) {
        // trece, cada uno a lo suyo: unos conversan, otro alumbra el techo, otro se quedo mirando, uno se da vuelta a llamar y el ultimo corre
        // [x0, u0, avance, paso ms, {opciones}, mira (grados)]. u: cercania (0 lejos, 0.5 cerca)
        const P = [[352, -0.03, 0.17, 690, {}, 0, "entrenador"], [268, 0.0, 0.12, 760, {}, 9], [304, 0.03, 0.12, 700, {}, -10], [446, 0.02, 0.34, 400, {}, 0],
            [520, 0.1, 0, 0, {brazos: "alza"}, -12], [396, 0.12, 0.2, 610, {brazos: "pecho"}, 5], [222, 0.17, 0.16, 640, {}, 0], [336, 0.2, 0.13, 730, {}, 11],
            [470, 0.24, 0, 0, {vista: "espalda", brazos: "alza"}, 0], [278, 0.31, 0.18, 560, {brazos: "pecho"}, -7], [398, 0.35, 0.22, 660, {}, 8], [560, 0.36, 0.14, 600, {}, -11], [196, 0.43, 0.2, 520, {brazos: "alza"}, 10]];
        if (P.length !== 13) throw new Error("tienen que ser 13");
        P.map((p, i) => [p, i]).sort(([a], [b]) => a[1] + a[2] / 2 - b[1] - b[2] / 2).forEach(([[x0, u0, av, per, op, giro, quien], i]) => {
            const K = {x: [], y: [], escala_x: [], escala_y: []}, alto = quien ? 1.16 : [1, 0.9, 1.05, 0.95, 0.87][i % 5], n = av ? 12 : 1;
            for (let j = 0; j <= n; j++) { const v = j / n, t = fin * v, u = u0 + av * v, e = 0.4 + u * 0.8, vaive = av ? (7 + 8 * u) * S(v * 7 + i * 1.9) : 0; K.x.push([Math.round(t), r2(363 + (x0 - 363) * (1 + u * 0.75) + vaive), "lineal"]); K.y.push([Math.round(t), r2(882 + u * 340), "lineal"]); [K.escala_x, K.escala_y].forEach((k) => k.push([Math.round(t), r2(e * alto), "lineal"])); }
            const des = Math.round(z() * 900), mira = giro ? vaiven(-giro * 0.3, giro, 1500 + 900 * z(), fin, 300 * z()) : null, luzEn = op.brazos === "alza" ? [58, -256] : op.brazos === "pecho" ? [8, -138] : [44, -104];
            obj.push({nombre: "dg" + i, en: [K.x[0][1], K.y[0][1]], pivote: [0, 0], claves: K, partes: [...dePie(`d${i}`, {tela: mezcla(telas[(i * 3 + (i >> 2)) % 4], "#0c1226", 0.4), pantalon: i % 3 ? "#121a2c" : "#2a2430", piel: i % 3, pelo: i % 2, ...op}, per ? {camina: {per, hasta: fin, des, brazos: r2(0.6 + 1.2 * z())}, mira} : {fin, des, mira}),
                ...(i % 4 === 1 ? [] : [{...brillo(`d${i}lz`, ...luzEn, 40, 0.95, "255,232,176"), mezcla: "suma"}])]});
        });
    }
    obj.push(G("marco1", marco("m1", crece(1.02), "#33262c", 3, vertical(300, 1280, [[0, "#1d161e"], [0.45, "#4a3836"], [1, "#1a141c"]]))),
        G("plantas", [...enredaderas("en", [[150, 606, 96], [182, 590, 168], [212, 572, 70], [560, 506, 120], [590, 540, 60]], "#2c5a42")]),
        G("marco2", marco("m2", crece(1.28, 10), "#0b0910", 5, undefined, 14)));
    return obj;
}

// ------------------------------------------------------------------ el pasillo hacia adentro, de espaldas, con el agua en los pies
export function pasillo({fin}) {
    const z = azarDe(67), fila = fila13(-2600, fin * 1.55).map((f, i) => ({...f, claves: Object.fromEntries(Object.entries(f.claves).filter(([k]) => k !== "opacidad").map(([k, l]) => [k, recorta(k === "x" ? l.map(([t, v, q]) => [t, r2(363 + (v - 363) * 1.65), q]) : l)])), partes: [...f.partes,
        // el agua les tapa los tobillos y despues las rodillas
        {nombre: `fa${i}`, pivote: [0, 0], claves: {escala_y: [[0, 0.5, "suave"], [fin, 1.25]]}, partes: [pieza(`fa${i}a`, curva([[-46, 16, 1], [-46, -52], [-20, -60], [20, -60], [46, -52], [46, 16, 1]], 4), "#1d4353"), pieza(`fa${i}b`, cinta(curva([[-58, -44], [-28, -56], [28, -56], [58, -44]], 4, false), () => 3), "#8fc4cc")]}]}));
    return [G("hondo", [lleno("ho", radial([363, 740], 560, [[0, "#02040a"], [0.35, "#0a0f1a"], [0.7, "#2a2530"], [1, "#3a2e34"]])),
        ...[[600, 30], [655, 22], [900, 26]].flatMap(([y], i) => [pieza("hv" + i, cinta(borde(-300, 1020, (x) => y + 30 * S(x / 120 + i * 2), 22, 60, 51 + i), () => 4), "#3d3038")])]),
        G("agua", [...capa("ag", [...curva(Array.from({length: 27}, (_, i) => [-400 + i * 59, 812 + (i % 2 ? 3 : -3)]), 4, false), ...FONDO], "#1d4353", {degradado: vertical(812, 1290, [[0, "#0b1c28"], [0.35, "#1d4353"], [1, "#173a4a"]])}, [0, -5]),
            ...Array.from({length: 22}, (_, i) => { const y = 836 + i * 21, x = 363 + (z() - 0.5) * 640, w = 18 + i * 3; return {...tinta("ao" + i, [[x - w, y], [x, y + 4], [x + w, y]], 4, i % 3 ? "#2f6474" : "#c99a5c"), claves: {x: vaiven(-14, 14, 2200 + 900 * z(), fin, 900 * z())}}; })]),
        G("rocas", piedras("pb", [[92, 960, 78], [176, 978, 40], [652, 950, 84]], "#5c463f", "#33262c")), ...fila, {...brillo("calor", 363, 940, 420, 0.28), mezcla: "suma"},
        G("marco1", marco("m1", crece(1.04, -20), "#3c2d32", 7, vertical(300, 1280, [[0, "#1a141c"], [0.5, "#54403a"], [1, "#20181e"]]))),
        G("marco2", marco("m2", crece(1.3), "#0a0910", 11, undefined, 14)),
        // el agua sube por delante
        {nombre: "frente", en: [0, 0], claves: {y: [[0, 190, "suave"], [fin, 0]]}, partes: [...capa("fr", [...curva(Array.from({length: 27}, (_, i) => [-400 + i * 59, 1128 + (i % 2 ? 9 : -9)]), 4, false), ...FONDO], "#0c2836", {}, [0, -8]), pieza("frb", cinta(curva(Array.from({length: 27}, (_, i) => [-400 + i * 59, 1128 + (i % 2 ? 9 : -9)]), 4, false), () => 2.4), "#6aa6b4")]}];
}
// claves que empiezan antes del cero: interpola el valor en 0
function recorta(l) {
    const j = l.findIndex((k) => k[0] >= 0), b = l[j]; if (!j || b[0] === 0) return l.slice(j);
    const a = l[j - 1], u = -a[0] / (b[0] - a[0]); return [[0, r2(a[1] + (b[1] - a[1]) * u), "lineal"], ...l.slice(j)];
}

// ------------------------------------------------------------------ la repisa, del lado de los trece
// velo con un agujero de luz en (x, y); claves de tamaño [[t, e, interp]]
const velo = (x, y, e, a = 0.93) => { const O = (v) => `rgba(3,6,14,${v})`; return {nombre: "velo", en: [x, y], pivote: [0, 0], rect: [-2600, -2600, 2600, 2600], color: O(a), borde: T0,
    degradado: radial([0, 0], 250, [[0, O(0)], [0.4, O(0.08)], [0.7, O(0.5)], [0.9, O(r2(a * 0.92))], [1, O(a)]]), claves: {escala_x: e, escala_y: e}}; };
const linterna = (n) => [pieza(n + "c", curva([[-7, 0, 1], [-7, -17, 1], [7, -17, 1], [7, 0, 1]], 2), "#1a2230"), pieza(n + "v", [[-8, -21], [8, -21], [7, -16], [-7, -16]], "#fff0c4")];
const tranquilo = (p) => p === "sombra" ? "abrazo" : p === "saluda" ? "rodillas" : p;
// las linternas se apagan de a una; apaga = [desde, hasta]; queda la del entrenador
export function repisaApaga({fin, apaga}) {
    const orden = [9, 4, 12, 0, 8, 3, 10, 6, 11, 1, 7, 5], ult = 2, t = (k) => Math.round(apaga[0] + (apaga[1] - apaga[0]) * k / 11);
    const fila = (a, b) => [...TRECE.slice(a, b).map(([x, y, e], i) => ({nombre: "so" + (a + i), en: [x, y - 8], opacidad: 0.45, partes: [sombraDe("so" + (a + i) + "_", e * 1.05)]})),
        ...TRECE.slice(a, b).map(([x, y, e, o], i) => ({nombre: "ni" + (a + i), en: [x, y], partes: [sentado(`n${a + i}_`, {...o, e, pose: tranquilo(o.pose), estado: "despierto"}, {sube: 300 + 170 * ((a + i) % 5), fin, fase: 0.3})]}))];
    const lamp = TRECE.map(([x, y, e], i) => { const k = orden.indexOf(i), off = i === ult ? [[0, 1]] : [[0, 1, "mantener"], [t(k) - 130, 0.35, "mantener"], [t(k) - 70, 1, "mantener"], [t(k), 0]];
        return {nombre: "li" + i, en: [r2(x + 46 * e), y + 4], escala: e, partes: [...linterna("li" + i), {nombre: `li${i}h`, en: [0, -20], mezcla: "suma", claves: {opacidad: off}, partes: [{...brillo(`li${i}a`, 0, 0, 120, 0.5)}, {...brillo(`li${i}b`, 0, 0, 22, 0.95, "255,240,200")}]}]}; });
    const E = [[0, 2.5, "suave"], ...orden.map((_, k) => [t(k), r2(2.5 - 1.42 * ((k + 1) / 12) ** 1.1), "suave"])];
    // el agujero se muda hacia la ultima luz
    const v = velo(400, 620, E); v.claves.y = [[0, 620, "suave"], [apaga[1], 440]]; v.claves.x = [[0, 370, "suave"], [apaga[1], 440]];
    const ult2 = {...brillo("ultima", TRECE[ult][0] + 43, TRECE[ult][1] - 16, 230, 0.3), mezcla: "suma", claves: {opacidad: vaiven(0.75, 1, 1300, fin)}};
    return [pared(azarDe(77)), techo, repisa("barro_1", 500, R[1], 11), ...fila(0, 4), ...lamp.slice(0, 4), repisa("barro_2", 618, R[2], 23), ...fila(4, 9), ...lamp.slice(4, 9), repisa("barro_3", 742, R[3], 37), ...fila(9, 13), ...lamp.slice(9), v, ult2];
}
// meditan: todos con la misma respiracion, y la luz respira con ellos
export function repisaMedita({fin}) {
    const telas = ["#c2412e", "#2f5597", "#c9b48c", "#3f7a5c"], N = (x, y, e, i, o = {}) => [x, y, e, {piel: i % 3, tela: telas[(i * 3 + (i >> 2)) % 4], pelo: (i * 2) % 3, inclina: i % 2 ? 4 : -4, ...o}];
    const atras = [132, 284, 436, 588].map((x, i) => N(x, 520 + (i % 2) * 6, 0.84, i)), medio = [72, 214, 506, 648].map((x, i) => N(x, 644, 0.95, i + 4)), delante = [92, 226, 494, 628].map((x, i) => N(x, 790 + (i === 0 || i === 3 ? -14 : 0), 1.06, i + 8));
    const guia = [360, 706, 1.16, {piel: 1, tela: "#3f7a5c", pelo: 1, entrenador: true}];
    const pon = (l, b) => l.flatMap(([x, y, e, o], i) => [{nombre: "so" + (b + i), en: [x + (x - 360) * 0.06, y - 8], opacidad: 0.45, partes: [sombraDe("so" + (b + i) + "_", e * 1.04)]}, {nombre: "ni" + (b + i), en: [x, y], partes: [sentado(`n${b + i}_`, {...o, e, estado: "medita"}, {sube: 0, fin, fase: 0})]}]);
    const total = [...atras, ...medio, ...delante, guia].length; if (total !== 13) throw new Error("tienen que ser 13");
    const v = velo(360, 650, vaiven(1.5, 1.62, 2600, fin + 2600));
    return [pared(azarDe(77)), techo, repisa("barro_1", 500, R[1], 11), ...pon(atras, 0), repisa("barro_2", 624, R[2], 23), ...pon(medio, 4), ...pon([guia], 8), repisa("barro_3", 764, R[3], 37), ...pon(delante, 9),
        {nombre: "lamp", en: [360, 806], escala: 1.3, partes: linterna("lam")}, v, {...brillo("ultima", 360, 776, 330, 0.42), mezcla: "suma", claves: {opacidad: vaiven(0.75, 1, 2600, fin + 2600)}}];
}

// ------------------------------------------------------------------ gotas de la pared a las manos
export function manos({fin, per = 1150}) {
    const z = azarDe(29), [P, PS] = PIELES[0], PL = mezcla(P, "#ffe2b0", 0.4), caen = [];
    for (let t = 250; t + 520 < fin; t += per) caen.push(Math.round(t));
    // mano de costado, palma arriba y dedos que se curvan
    const dedo = (n, l, a, b, c, cs, una) => { const L = curva(l, 7, false), f = L[L.length - 1], g = (u) => a + (b - a) * u; return [pieza(n + "s", cinta(L, (u) => g(u) + 2.6), cs), {nombre: n + "t", en: f, circulo: {r: b + 2.6, lados: 18}, color: cs, borde: T0}, pieza(n, cinta(L, g), c), {nombre: n + "u", en: f, circulo: {r: b, lados: 18}, color: c, borde: T0},
        ...(una ? [pieza(n + "n", una, mezcla(c, "#fff0dc", 0.5))] : [])]; };
    const mano = (n, frente) => { const c = frente ? P : mezcla(P, PS, 0.55), cs = frente ? PS : mezcla(PS, "#3a2018", 0.35), o = (l) => l;
        const brazo = [pieza(n + "mg", curva([[-860, 640, 1], [-420, 190], [-322, 104], [-270, 130], [-212, 206], [-206, 262], [-300, 400], [-620, 900, 1]], 5), "#33507e", {degradado: {tipo: "lineal", de: [-420, 180], a: [-300, 420], colores: [[0, "#5f86b8"], [0.4, "#33507e"], [1, "#1d3052"]]}}), pieza(n + "pu", cinta(curva([[-322, 108], [-262, 158], [-212, 250]], 5, false), () => 14), "#6f93c4"), tinta(n + "pg1", [[-400, 240], [-360, 250], [-320, 290]], 5, "#1d3052")];
        const palma = pieza(n + "pa", curva(o([[-360, 250], [-286, 138], [-220, 66], [-164, 26], [-112, 18], [-60, 46], [10, 62], [72, 54], [104, 72], [92, 108], [30, 130], [-50, 140], [-130, 156], [-196, 204], [-270, 300]]), 7), c, {degradado: vertical(10, 190, [[0, PL], [0.4, c], [1, cs]])});
        return {brazo, dedos: [dedo(n + "d4", [[58, 84], [126, 68], [166, 14], [160, -38]], 19, 13, mezcla(c, cs, 0.5), cs), dedo(n + "d3", [[62, 86], [144, 66], [190, 4], [186, -56]], 21, 14.5, mezcla(c, cs, 0.34), cs), dedo(n + "d2", [[62, 90], [156, 70], [208, 12], [210, -46]], 22, 15.5, mezcla(c, cs, 0.17), cs), dedo(n + "d1", [[60, 96], [154, 82], [210, 34], [220, -18]], 23, 16, c, cs)].flat(), palma,
            pliegues: [tinta(n + "q1", [[132, 66], [140, 80], [143, 98]], 4, cs), tinta(n + "q2", [[186, 34], [200, 44], [210, 52]], 4, cs), tinta(n + "q3", [[60, 74], [66, 92], [62, 112]], 4, cs)],
            pulgar: dedo(n + "z", [[-150, 84], [-104, 60], [-58, 34], [-22, -4]], 31, 16, c, cs, curva([[-26, -16], [-12, -19], [-8, -6], [-18, 4], [-28, -2]], 4))}; };
    // una sola mano: con la segunda detras, sus dedos asomaban y parecia una mano con ocho dedos
    const A = mano("ma", true);
    const aro = (n, t) => ({nombre: n, en: [0, 2], pivote: [0, 0], poligono: cinta(Array.from({length: 33}, (_, i) => [100 * C(i * PI / 16), 19 * S(i * PI / 16)]), () => 2).map((p) => p.map(r2)), color: "#e6fbfa", borde: T0, claves: {escala_x: [[0, 0.05, "mantener"], [t, 0.08, "salir"], [t + 800, 1.05]], escala_y: [[0, 0.05, "mantener"], [t, 0.08, "salir"], [t + 800, 1.05]], opacidad: [[0, 0, "mantener"], [t, 0.9, "lineal"], [t + 800, 0]]}});
    const PY = 338, MY = 770;
    return [G("roca", [lleno("ro", radial([360, 600], 780, [[0, "#9c6e4e"], [0.45, "#664638"], [1, "#171019"]])),
            ...[150, 270, 470, 620, 800].flatMap((y, i) => capa("rv" + i, [...borde(-400, 1120, (x) => y + 34 * S(x / 140 + i * 1.6), 30, 70, 61 + i * 3), ...FONDO], mezcla("#5a3f45", "#8a6048", i / 5), {}, [0, -10])),
            // hilos de agua que bajan por la pared
            ...[[96, 250, 420], [596, 200, 470], [648, 330, 330]].map(([x, y, h], i) => tinta("hi" + i, [[x, y], [x + 14, y + h * 0.35], [x - 6, y + h * 0.7], [x + 8, y + h]], 8, "#8fc0c4"))]),
        G("techo", [...capa("te", [[-400, -400], [1120, -400], ...borde(-400, 1120, (x) => 130 + 0.12 * Math.abs(x - 360) + 16 * S(x / 70), 34, 60, 19).reverse()], "#4a3338"),
            ...[[90, 150, 44, 130], [214, 130, 34, 90], [362, 110, 62, 224], [520, 128, 38, 110], [650, 150, 46, 170]].flatMap(([x, y, w, h], i) => estalactita("es" + i, x, y - 20, w, h + 10, "#5b3f43", "#a3745a"))]),
        ...caen.map((t, i) => ({nombre: "go" + i, en: [358, PY], pivote: [0, 0], poligono: curva([[0, -22, 1], [8, -2], [0, 9], [-8, -2]], 5).map((p) => p.map(r2)), color: "#d3f6f8", borde: T0, claves: {escala_x: [[0, 0.1, "mantener"], [Math.max(1, t - 240), 0.1, "suave"], [t, 1]], escala_y: [[0, 0.1, "mantener"], [Math.max(1, t - 240), 0.1, "suave"], [t, 1]], y: [[0, PY, "mantener"], [t, PY, "entrar"], [t + 460, MY - 6]], opacidad: [[0, 0, "mantener"], [Math.max(1, t - 240), 1, "mantener"], [t + 460, 0, "mantener"]]}})),
        {nombre: "manos", en: [372, MY], pivote: [0, 0], escala: 1.12, claves: {y: vaiven(MY, MY + 5, 2600, fin), rotacion: vaiven(-0.6, 0.8, 3100, fin)}, partes: [pieza("ag", curva([[-104, 10], [-60, -8], [20, -14], [110, -8], [168, 8], [150, 60], [70, 84], [-40, 78], [-90, 44]], 5), "#5fa3b0", {degradado: vertical(-14, 70, [[0, "#b9e6e4"], [0.35, "#6fb0ba"], [1, "#2f6878"]])}), {nombre: "aros", en: [14, 4], escala: [1, 0.62], partes: caen.map((t, i) => aro("ar" + i, t + 460))}, tinta("agb", [[-70, 12], [-30, 18], [14, 18]], 4, "#e6fbfa"),
            ...A.dedos, A.palma, ...A.pliegues, ...A.pulgar, ...A.brazo]},
        ...caen.flatMap((t, i) => [0, 1, 2, 3].map((j) => { const dx = (j - 1.5) * 34 + 10 * z(), a = t + 460; return {nombre: `sp${i}_${j}`, en: [358, MY], circulo: {r: 3.6, lados: 8}, color: "#d3f6f8", borde: T0, claves: {x: [[0, 358, "mantener"], [a, 358, "lineal"], [a + 380, r2(358 + dx)]], y: [[0, MY, "mantener"], [a, MY - 8, "salir"], [a + 170, MY - 46 - 14 * z(), "entrar"], [a + 380, MY + 4]], opacidad: [[0, 0, "mantener"], [a, 1, "mantener"], [a + 380, 0, "mantener"]]}}; })),
        {nombre: "vin", en: [360, 640], rect: [-900, -1100, 900, 1100], color: "#05070e", borde: T0, degradado: radial([0, 0], 800, [[0, "rgba(5,7,14,0)"], [0.5, "rgba(5,7,14,0.25)"], [1, "rgba(5,7,14,0.95)"]])}, {...brillo("ca", 360, 720, 360, 0.26), mezcla: "suma"}];
}

// ================================================================== escenas 6 a 10
const ola = (n, y, color, fin, amp, per, desfase = 0) => { const l = curva(Array.from({length: 27}, (_, i) => [-400 + i * 59, y + (i % 2 ? 7 : -7)]), 4, false); return G(n, [...capa(n + "c", [...l, ...FONDO], color, {}, [0, -7]), pieza(n + "f", cinta(l, () => 1.8), mezcla(color, "#9fe0e6", 0.45))], {claves: {x: vaiven(-amp, amp, per, fin, desfase)}}); };
// la repisa con el agua subiendo por delante. agua: claves [[t, y]]; quita: indices de los que ya no estan
export function repisaAgua({fin, agua = [[0, 900], [4000, 840]], quita = [], luzE = 1.75, delante = [], abre = 0}) {
    const fila = (a, b) => { const l = TRECE.map((g, i) => [g, i]).slice(a, b).filter(([, i]) => !quita.includes(i)); return [...l.map(([[x, y, e], i]) => ({nombre: "so" + i, en: [x, y - 8], opacidad: 0.45, partes: [sombraDe("so" + i + "_", e * 1.05)]})),
        ...l.map(([[x, y, e, o], i]) => ({nombre: "ni" + i, en: [x, y], partes: [sentado(`n${i}_`, {...o, e, pose: tranquilo(o.pose), estado: "despierto"}, {sube: 300 + 170 * (i % 5), fin, fase: 0.3})]}))]; };
    const sube = {claves: {y: agua.map(([t, y, i]) => [t, y - 900, i || "suave"])}};
    return [pared(azarDe(77)), techo, repisa("barro_1", 500, R[1], 11), ...fila(0, 4), repisa("barro_2", 618, R[2], 23), ...fila(4, 9), repisa("barro_3", 742, R[3], 37), ...fila(9, 13),
        G("agua1", [ola("o1", 900, "#2a5f6c", fin, 12, 3400), ola("o2", 950, "#1f4c5c", fin, 16, 2900, 700)], sube), velo(360, 600, abre ? [[0, 0.3, "salir"], [abre, luzE, "suave"], [fin, luzE * 1.05]] : vaiven(luzE, luzE * 1.03, 2300, fin)), {...brillo("cal", 360, 600, 440, 0.2), mezcla: "suma", ...(abre ? {claves: {opacidad: [[0, 0.2, "suave"], [abre, 1]]}} : {})},
        G("agua2", [ola("o3", 1040, "#0c2836", fin, 14, 3100, 400)], sube), ...delante, G("agua3", [ola("o4", 1130, "#081a27", fin, 18, 2700, 900)], sube)];
}
// los dos buzos del gancho llegan a la repisa: se abre la luz y aparecen los trece
export const llegan = ({fin}) => repisaAgua({fin, agua: [[0, 930], [2600, 925], [fin, 872]], abre: 1100, delante: [
    {nombre: "bz2", en: [560, 1015], pivote: [0, 0], escala: 0.62, rotacion: -5, claves: {y: [[0, 1060, "salir"], [900, 1008, "suave"], [2800, 1016, "suave"], [fin, 1004]]}, partes: buzo("z2_", {borde: "#3d6d8a"})},
    {nombre: "bz1", en: [250, 1080], pivote: [0, 0], escala: 0.9, claves: {y: [[0, 1150, "salir"], [700, 1070, "suave"], [2600, 1080, "suave"], [fin, 1064]], rotacion: [[0, 4, "suave"], [fin, 7]]}, partes: buzo("z1_")}]});
// el buzo abraza al niño dormido y los dos se hunden: queda el resplandor
export function seHunden({fin, t = 1500, quita = [12]}) {
    const X = 360, Y = 1030, baja = [[0, Y, "suave"], [t * 0.6, Y + 8, "suave"], [t, Y, "entrar"], [t + 1500, Y + 420]];
    const M = curva([[0, -68], [25, -60], [33, -38], [28, -12], [12, 2], [-12, 2], [-28, -12], [-33, -38], [-25, -60]], 5);
    const nene = {nombre: "nene", en: [-74, -86], rotacion: 16, escala: 1.12, partes: [pieza("nnc", curva([[-40, 70, 1], [-34, 8], [0, -6], [34, 8], [42, 70, 1]], 4), "#33507e"), ...cabeza("nn", {piel: 0, pelo: 1, ojos: "cerrados"}), pieza("nnm", M, "rgba(150,226,236,0.28)"), pieza("nnb", cinta([...M, M[0]], () => 2.8), "#10161f"), {nombre: "nnr", en: [0, -8], circulo: {r: 10, lados: 16}, color: "#1d2733", borde: T0}]};
    const halo = {...brillo("halo", X, 1080, 300, 0.85, "96,206,200"), mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [t + 600, 0, "suave"], [t + 1400, 1, "suave"], [fin, 0.45]], y: [[0, 1010, "mantener"], [t + 1400, 1010, "suave"], [fin, 1090]], x: [[0, X, "mantener"], [t + 1400, X, "suave"], [fin, X - 150]], escala_x: [[0, 1.3]], escala_y: [[0, 0.75]]}};
    return repisaAgua({fin, agua: [[0, 872], [fin, 856]], quita, delante: [{nombre: "par", en: [X, Y], pivote: [0, 0], claves: {y: baja, rotacion: vaiven(-2, 2, 2600, fin)}, partes: [nene, ...buzo("z1_")]}]}).concat([halo, burbujas("bh", X, 1070, t + 900, fin)]);
}
const burbujas = (n, x, y, t0, fin) => { const z = azarDe(91); return G(n, Array.from({length: 14}, (_, i) => { const a = Math.round(t0 + z() * Math.max(200, fin - t0 - 900)), X = x + (z() - 0.5) * 170; return {nombre: n + i, en: [r2(X), y], circulo: {r: r2(3 + 6 * z()), lados: 10}, color: "#a6ece6", borde: T0, claves: {y: [[0, y, "mantener"], [a, y, "lineal"], [a + 800, r2(y - 150 - 60 * z())]], opacidad: [[0, 0, "mantener"], [a, 0.7, "lineal"], [a + 800, 0]]}}; }), {mezcla: "suma"}); };

// primer plano: una mano de niño escribe en una hoja de cuaderno (garabatos: no imita ninguna carta real)
export function escribe({fin}) {
    const e = 2.3, t0 = 150, d = (fin - 500) / 7, X = [], Y = [];
    const hoja = carta("k", 4, e).map((p) => { const m = /^kg(\d)$/.exec(p.nombre); if (!m) return p.nombre === "kc" ? {...p, pivote: [56 * e, 78 * e], claves: {opacidad: [[0, 0, "mantener"], [fin - 420, 0, "suave"], [fin - 200, 1]]}} : p;
        const i = +m[1], xs = p.poligono.map((q) => q[0]), a = Math.round(t0 + i * d), b = Math.round(a + d * 0.82), x1 = Math.max(...xs), y = (-98 + i * 24) * e;
        for (let j = 0; j <= 6; j++) { const u = j / 6; X.push([Math.round(a + (b - a) * u), r2(-62 * e + (x1 + 62 * e) * u), j < 6 ? "lineal" : "suave"]); Y.push([Math.round(a + (b - a) * u), r2(y - (j % 2 ? 9 : 0)), j < 6 ? "lineal" : "suave"]); }
        return {...p, pivote: [-62 * e, y], claves: {escala_x: [[0, 0.01, "mantener"], [a, 0.01, "lineal"], [b, 1]], opacidad: [[0, 0, "mantener"], [a, 1, "mantener"]]}}; });
    const [P, PS] = PIELES[0], PL = mezcla(P, "#ffe2b0", 0.4);
    const mano = {nombre: "mano", en: [0, 0], pivote: [0, 0], claves: {x: X, y: Y}, partes: [
        pieza("lp", [[0, 0], [10, -18], [104, -128], [118, -116], [22, -8]], "#e0a92e"), pieza("lpp", [[0, 0], [10, -18], [22, -8]], "#2a2430"),
        pieza("mbr", curva([[96, 40], [170, 20], [430, 330], [760, 900, 1], [540, 960, 1], [150, 200]], 5), "#a33a22", {degradado: vertical(20, 560, [[0, "#c2412e"], [1, "#6b241c"]])}),
        pieza("mps", curva([[30, -40], [70, -78], [128, -66], [176, 0], [166, 64], [110, 84], [58, 48]], 5), PS), pieza("mp", curva([[34, -40], [72, -74], [124, -62], [168, 0], [158, 56], [112, 74], [62, 42]], 5), P),
        ...[[[104, -52], [58, -66], [26, -34]], [[128, -22], [78, -40], [40, -8]], [[136, 12], [88, 0], [56, 26]]].flatMap((l, i) => [pieza("ds" + i, cinta(curva(l, 5, false), (u) => 19 - 5 * u), PS), pieza("dd" + i, cinta(curva(l, 5, false), (u) => 16 - 5 * u), i ? P : PL)])]};
    return [G("suelo", [lleno("su", radial([360, 620], 800, [[0, "#a67754"], [0.5, "#6d4a3a"], [1, "#171019"]])), ...[180, 420, 900, 1110].map((y, i) => pieza("sv" + i, cinta(borde(-300, 1020, (x) => y + 24 * S(x / 130 + i), 22, 70, 81 + i), () => 4), "#4a3238"))]),
        {nombre: "hoja", en: [350, 600], rotacion: -5, partes: [...hoja, mano]}, {nombre: "vin", en: [360, 620], rect: [-900, -1100, 900, 1100], color: "#05070e", borde: T0, degradado: radial([0, 0], 760, [[0, "rgba(5,7,14,0)"], [0.5, "rgba(5,7,14,0.22)"], [1, "rgba(5,7,14,0.95)"]])}, {...brillo("ca", 360, 560, 420, 0.2), mezcla: "suma"}];
}

// estrella que titila (cuatro puntas). Origen: el centro
export const estrella = (n, e, fin, des = 0) => { const p = (a, b) => curva([[0, -a, 1], [b, -b], [a * 0.72, 0, 1], [b, b], [0, a, 1], [-b, b], [-a * 0.72, 0, 1], [-b, -b]], 1);
    return [{...brillo(n + "h", 0, 0, 62 * e, 0.7, "196,220,255"), mezcla: "suma", claves: {opacidad: vaiven(0.55, 1, 1500, fin, des)}}, {...brillo(n + "g", 0, 0, 24 * e, 0.95, "255,246,224"), mezcla: "suma"},
        {nombre: n + "r", pivote: [0, 0], poligono: p(40 * e, 3.4 * e), color: "#fdfaf0", borde: T0, claves: {escala_x: vaiven(0.72, 1.15, 1100, fin, des), escala_y: vaiven(0.72, 1.15, 1100, fin, des)}}, {nombre: n + "c", circulo: {r: 5.4 * e, lados: 16}, color: "#ffffff", borde: T0}]; };

// el que vuelve solo: deja los tanques, se aleja y su luz se apaga (no se muestra nada mas)
export function seApaga({fin, t = 3300}) {
    const T = tunel({fin, avanza: 0, sem: 6}), x = [[0, 500, "lineal"], [t, 250]], y = [[0, 650, "suave"], [t * 0.5, 690, "suave"], [t, 672]];
    const tanque = (n, dx, dy, r) => ({nombre: n, en: [588 + dx, 893 + dy], rotacion: r, partes: [pieza(n + "a", curva([[-46, -13], [40, -13], [54, 0], [40, 13], [-46, 13], [-52, 0]], 4), "#aeb8bd", {degradado: vertical(-13, 13, [[0, "#f2f5f7"], [0.5, "#aeb8bd"], [1, "#4a5a64"]])}), pieza(n + "b", [[52, -5], [66, -5], [66, 5], [52, 5]], "#0a0f18"), pieza(n + "c", [[-20, -13], [-14, -13], [-14, 13], [-20, 13]], "#0a0f18")]});
    const E = [[0, 1.9, "suave"], [t * 0.45, 1.4, "suave"], [t * 0.6, 0.95, "suave"], [t * 0.68, 1.15, "suave"], [t * 0.8, 0.6, "suave"], [t * 0.86, 0.75, "suave"], [t, 0.12]].map(([a, ...r]) => [Math.round(a), ...r]);
    const v = velo(400, 660, E, 0.975); v.claves.x = [[0, 430, "lineal"], [t, 190]]; v.claves.y = y;
    return [...T.atras, ...T.delante, tanque("tqa", 0, 0, 3), tanque("tqb", 24, -24, -5), {nombre: "buzo", en: [500, 650], pivote: [0, 0], escala: [-0.62, 0.62], claves: {x, y}, partes: buzoNada("s", {fin, haz: 0.9})}, v,
        G("negro", [lleno("ne", vertical(0, 1280, [[0, "#02040a"], [1, "#02040a"]]))], {claves: {opacidad: [[0, 0, "mantener"], [Math.round(t * 0.8), 0, "suave"], [t, 1]]}})];
}
