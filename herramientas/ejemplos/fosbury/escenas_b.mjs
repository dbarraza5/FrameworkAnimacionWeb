// Fase 5: escenas 6 a 10 de "El peor saltador".
//   node herramientas/ejemplos/fosbury/escenas_b.mjs  -> escena_6.json ... escena_10.json
// Subtitulos con tiempos estimados (la voz se graba en la fase 6 y ahi se ajustan).
import {saltador, persona, silueta, esqueleto, frente, FLOP, TEC_FLOP, DICK, GRIS, COLEGIO, ENT2, DE_PIE, L, PX} from "./cuerpo.mjs";
import {crearSalto, muestras} from "./salto.mjs";
import {curva, cinta} from "../anime/dibujo.mjs";
import {estadio, colegio, contador, recorte, pezBote, calendario, pizarra, globo, ojos, confeti, podio, medallaPecho, pz, rect, disco, G_, GY, TINTA} from "./mundo.mjs";
import {r2, M, T, sub, enMundo, visible, prefija, saltoP, escribe, marca, salto_en, camara, ventana, textoGlobo} from "./util.mjs";

// antes de "desde" el saltador espera fuera de cuadro (lejos); pasa a su lugar en 1 ms, justo en el corte
const desdeAhi = (pose, desde) => (s) => s < desde ? {...pose(desde), cad: [-20000, 0]} : pose(s);
const tsDesde = (desde, fin) => [0, desde - 1, ...muestras(fin, 40, desde)];
const quieto = (pre, x, pose, P, op = {}) => persona(pre, x, () => pose, [0], P, op);
// el Flop que falla: la cadera no llega (sobra negativa) y la barra cae poco antes de la cumbre
const falla = (bx, h) => crearSalto({tecnica: TEC_FLOP, bx, h, sobra: -14});
const bien = (bx, h, extra = {}) => crearSalto({tecnica: TEC_FLOP, bx, h, sobra: 44, ...extra});
// ojos() en coordenadas de cuadro, corrido a x = ox
const ojosEn = (ox, op) => ojos("ojo", op).map((o) => ({...o, en: [(o.en ? o.en[0] : 0) + ox, o.en ? o.en[1] : 0]}));

// ================================================================ 6. Las burlas
{
    const DUR = 20000, CX = 1000, OFF = 6000, BX = OFF + 1600, h = M(2.0);
    // A. los recortes caen sobre la mesa (0 - 10 s)
    const cae = (o, t, y, rot) => ({...o, claves: {y: [[0, y - 1300, "mantener"], [t, y - 1300, "salir"], [t + 520, y + 10, "suave"], [t + 640, y]], rotacion: [[0, rot - 18, "mantener"], [t, rot - 18, "salir"], [t + 640, rot]]}});
    const arco = {...FLOP.arco, cad: [0, 0]};
    const foto1 = [rect("f1_barra", -120, -14, 120, -10, "#6f6a5e"), ...silueta("f1_dk_", arco, "#4a463e", 0.5, [0, -28])];
    const r1 = cae(recorte("rec1", CX - 120, 520, {rot: -3, foto: foto1}), 1500, 520, -3), r2_ = cae(recorte("rec2", CX + 150, 880, {rot: 3, foto: pezBote("pez", 0, 22, 1)}), 5900, 880, 3);
    // B. el entrenador de la universidad le muestra el salto "correcto" en la pizarra; Dick asiente (10 - 14 s)
    const MUESTRA = {...DE_PIE, a: {...DE_PIE.a, brazo1: 62, ante1: 52, cabeza: 4}};
    const asiente = (t) => ({...DE_PIE, a: {...DE_PIE.a, cabeza: t > 11600 && t < 13200 ? 8 + 10 * Math.abs(Math.sin((t - 11600) / 260)) : 6}});
    // C. salta de espaldas igual; aparecen los globos de burla (14 - 20 s)
    const S = bien(BX, h), sd = salto_en(S, 14000, {r0: 1300, lento: 1.15});
    const P = saltoP("u_", BX, h);
    const objs = [rect("mesa", CX - 700, -300, CX + 700, 1600, "#e8dcc0"), ...Array.from({length: 9}, (_, i) => rect("veta" + i, CX - 700, 40 + i * 150, CX + 700, 43 + i * 150, "#dccfae")), r1, r2_,
        estadio(OFF - 1200, OFF + 3400), ...P.atras, G_("patas", [rect("pata1", BX - 1150, GY - 120, BX - 1142, GY, "#5a3b22"), rect("pata2", BX - 978, GY - 120, BX - 970, GY, "#5a3b22")]), pizarra("piz", BX - 1060, GY - 210, 0.75),
        ...ventana(quieto("ent_", BX - 840, MUESTRA, ENT2, {mira: -1}), [[10000, 14000]]), ...ventana(persona("dkb_", BX - 690, asiente, muestras(14000, 80, 10000), DICK, {mira: -1}), [[10000, 14000]]),
        ...saltador("dk_", (s) => sd.pose(Math.max(14000, s)), muestras(DUR, 40, 14000)), ...P.delante,
        globo("gl_1", BX - 120, 360, 300, 116, 15400, {cola: 1, fin: DUR}), globo("gl_2", BX + 170, 520, 260, 110, 16000, {cola: -1, fin: DUR})];
    const cam = camara([[0, CX, 700, 0.95], [1400, CX, 700, 0.95], [2400, CX - 120, 540, 1.3], [5600, CX - 110, 550, 1.32], [6600, CX + 150, 880, 1.3], [9999, CX + 160, 880, 1.32, "mantener"],
        [10000, BX - 760, 790, 1.35], [13999, BX - 760, 790, 1.4, "mantener"], [14000, sd.pose(14000).cad[0] + 200, 790, 1.15], [sd.cumbre, BX + 20, 720, 1.0], [DUR - 1, BX + 40, 700, 1.0]]);
    marca(6, {papel: [2020, 6420], tiza: [10000], salta: [14000], cae: [sd.cae], globos: [15400, 16000]});
    escribe(6, "6. Las burlas", DUR, cam, objs, [
        textoGlobo("«EL SALTADOR MÁS\nFLOJO DEL MUNDO»", CX - 120, 365, 2150, 9999, 24), textoGlobo("«COMO UN PEZ\nEN UN BOTE»", CX + 150, 730, 6550, 9999, 26),
        textoGlobo("«El saltador más\nflojo del mundo»", BX - 120, 360, 15700, DUR, 26), textoGlobo("«Como un pez\nen un bote»", BX + 170, 520, 16300, DUR, 26),
        T("Fosbury Flop", 17200, DUR - 100, 0.13, 64, "#f4c75a"),
        sub("Pero se burlaban.", 200, 1800), sub("Un diario lo llamó\n«el saltador más flojo del mundo».", 1900, 5800), sub("Otro dijo que parecía\nun pez en un bote.", 6000, 9900),
        sub("Hasta su entrenador quería\nque saltara como todos.", 10100, 13900), sub("Dick no cambió, y su estilo quedó\ncon un nombre: el Fosbury Flop.", 14100, DUR - 200)]);
}

// ================================================================ 7. Mexico 1968
{
    const DUR = 13500, BX = 1600, FX = BX - 1150;
    const J = [{a: 3500, b: 7500, h: 2.16}, {a: 7500, b: 10500, h: 2.20}];
    J.forEach((j, i) => { j.S = bien(BX, M(j.h)); j.s = salto_en(j.S, j.a, {r0: 1500, lento: 1.1}); j.P = saltoP(`j${i}_`, BX, M(j.h), {ventana: [j.a, j.b]}); });
    const cual = (s) => s < J[0].b ? J[0] : J[1];
    // los finalistas calientan (se estiran); van quedando fuera de a uno y al final queda uno gris y Dick
    const estira = (i) => (t) => ({...DE_PIE, a: {...DE_PIE.a, torso: 6 * Math.sin(t / 500 + i), cabeza: 4 * Math.sin(t / 500 + i), brazo1: 180 + 30 * Math.sin(t / 420 + i), ante1: 170 + 30 * Math.sin(t / 420 + i), brazo2: 176 - 26 * Math.sin(t / 460 + i), ante2: 168 - 26 * Math.sin(t / 460 + i)}});
    const fuera = [11000, 11500, 12000, 12500, 99999];
    const finalistas = fuera.flatMap((f, i) => ventana(persona(`fin${i}_`, FX + i * 90, estira(i), muestras(DUR, 120), GRIS, {plano: -2, mira: i % 2 ? -1 : 1}), [[0, Math.min(f, DUR)]], f < DUR ? 300 : 0));
    const objs = [estadio(-1200, 3600), ...J.flatMap((j) => j.P.atras), ...finalistas, ...ventana(quieto("dkq_", FX + 5 * 90 + 20, DE_PIE, DICK), [[0, 3500], [10500, DUR]]),
        ...saltador("dk_", desdeAhi((s) => cual(s).s.pose(s), J[0].a), tsDesde(J[0].a, J[1].b)), ...J.flatMap((j) => j.P.delante),
        contador("cont", BX - 160, 360, "", {e: 0.8, t0: 3600})];
    // antes de 3500 el Dick que salta esta fuera de cuadro (empieza a correr lejos) y despues queda en la colchoneta, fuera del plano de la fila
    const cam = camara([[0, FX + 260, 820, 1.05], [3499, FX + 300, 815, 1.08, "mantener"], [3500, BX + 60, 770, 0.95], [7499, BX + 70, 770, 0.96, "mantener"], [7500, BX + 20, 755, 1.0], [10499, BX + 30, 755, 1.0, "mantener"],
        [10500, FX + 260, 820, 1.05], [DUR - 1, FX + 300, 815, 1.1]]);
    marca(7, {salta: J.map((j) => j.a), cae: J.map((j) => j.s.cae), fuera: fuera.slice(0, 4)});
    escribe(7, "7. México 1968", DUR, cam, objs, [T("Juegos de México, 1968", 200, 3400, 0.13, 42), T("Final de salto alto", 3600, 7000, 0.13, 40),
        ...J.map((j) => enMundo(j.h.toFixed(2).replace(".", ",") + " m", BX - 160, 360, j.a + 150, j.b - 1, 40)),
        sub("Cinco años después llegó a los Juegos\nde México, con 21 años.", 200, 4200), sub("Nadie lo conocía.", 4300, 5800), sub("Pero pasó cada altura\nal primer intento.", 5900, 10200), sub("Al final, solo quedaban dos.", 10400, DUR - 200)]);
}

// ================================================================ 8. El ultimo salto
{
    const DUR = 22000, BX = 1600, h = M(2.24), OX = 9000;
    const F1 = falla(BX, h), F2 = falla(BX, h), B = bien(BX, h);
    const f1 = salto_en(F1, 2800, {r0: 1500, lento: 1.0}), f2 = salto_en(F2, 5600, {r0: 1500, lento: 1.0});
    const fin = salto_en(B, 16200, {r0: B.APEX - 260, lento: 1.6}), POP = fin.esc(B.APEX + 60);
    const P1 = saltoP("f1_", BX, h, {cae: f1.cumbre - 40, ventana: [0, 5600]}), P2 = saltoP("f2_", BX, h, {cae: f2.cumbre - 40, ventana: [5600, 8400]}), P3 = saltoP("ok_", BX, h, {ventana: [16200, null]});
    const pose = (s) => s < 5600 ? f1.pose(Math.max(2800, s)) : s < 16200 ? f2.pose(s) : fin.pose(s);
    // se balancea antes del tercer intento (adelante y atras, la cabeza firme)
    const balancea = (t) => ({...DE_PIE, a: {...DE_PIE.a, torso: 5 + 5 * Math.sin(t / 330), cabeza: -2 - 4 * Math.sin(t / 330), brazo1: 176 + 10 * Math.sin(t / 330), brazo2: 184 - 10 * Math.sin(t / 330)}});
    const SX = BX - 820;
    const objs = [estadio(-1200, 3600), ...[P1, P2, P3].flatMap((P) => P.atras),
        ...ventana(persona("dkq_", (t) => SX + 3 * Math.sin(t / 330), balancea, muestras(DUR, 60), DICK), [[0, 2800], [8400, 10400]]),
        ...saltador("dk_", desdeAhi(pose, 2800), tsDesde(2800, DUR)),
        ...[P1, P2, P3].flatMap((P) => P.delante),
        globo("gl_1", BX - 130, 360, 300, 116, 2800, {cola: 1, fin: POP}), globo("gl_2", BX + 170, 500, 260, 110, 2800, {cola: -1, fin: POP + 120}),
        confeti("conf1", BX - 130, 360, POP), confeti("conf2", BX + 170, 500, POP + 120), confeti("conf3", BX + 20, 250, POP + 260, {cuantos: 30, fuerza: 1.3}),
        contador("cont", BX - 160, 200, "", {e: 0.8, t0: 2850}), ...ojosEn(OX, {t0: 10400 + 150, gira: 12300, fin: 16200})];
    const cam = camara([[0, SX + 250, 780, 0.95], [2799, SX + 270, 780, 0.97, "mantener"], [2800, BX + 50, 760, 0.95], [5599, BX + 60, 760, 0.96, "mantener"], [5600, BX + 10, 740, 1.02], [8399, BX + 20, 740, 1.03, "mantener"],
        [8400, SX + 10, GY - 170, 1.6], [10399, SX + 10, GY - 175, 1.75, "mantener"], [10400, OX + 360, 640, 1], [16199, OX + 360, 640, 1, "mantener"], [16200, BX + 60, 600, 1.0], [DUR - 1, BX + 60, 620, 0.95]]);
    marca(8, {salta: [2800, 5600, 16200], barra: [f1.cumbre - 40, f2.cumbre - 40], cae: [f1.cae, f2.cae, fin.cae], respira: [8400], miedo: [10400], pop: [POP]});
    escribe(8, "8. El último salto", DUR, cam, objs, [enMundo("2,24 m", BX - 160, 200, 2900, 10400, 40), enMundo("2,24 m", BX - 160, 200, 16200, DUR, 40),
        textoGlobo("«El saltador más\nflojo del mundo»", BX - 130, 360, 3000, POP), textoGlobo("«Como un pez\nen un bote»", BX + 170, 500, 3000, POP + 120),
        T("Tercer y último intento", 8500, 10300, 0.13, 40), T("ORO\nRÉCORD OLÍMPICO", POP + 1300, DUR - 100, 0.3, 54, "#f4c75a"),
        sub("La barra subió a\ndos metros veinticuatro.", 200, 2700), sub("Falló una vez.", 2900, 5400), sub("Falló dos.", 5700, 8200), sub("En su último intento,\ncorrió hacia ella…", 8500, 11700), sub("…y se dio vuelta.", 11800, 13300),
        sub("Medalla de oro\ny récord olímpico.", POP + 1400, DUR - 200)], {temblor: {desde: POP, hasta: POP + 1200, amplitud: 7}});
}

// ================================================================ 9. El secreto y despues
// La explicacion va en una pizarra (pedido del usuario, 2026-12-16): arriba el salto de antes, con el centro del cuerpo
// por ENCIMA de la barra; abajo el Flop, con el cuerpo arqueado y el centro por DEBAJO. Un punto recorre cada camino.
{
    const DUR = 16500, OX = 6000, PZ = [12000, 560], FIN1 = 8200;
    const tiza = "#eef0e6", oro = "#f4c75a", [px, py] = PZ, Y = (y) => py + y, X = (x) => px + x;
    const linea = (n, l, t, g = 3.2, color = tiza) => pz(n, cinta(curva(l.map(([x, y]) => [X(x), Y(y)]), 4, false), () => g), color, t > 0 ? {claves: {opacidad: [[0, 0, "mantener"], [t, 0, "lineal"], [t + 250, 1]]}} : {});
    const bola = (n, x, y, r, t, color = tiza) => pz(n, disco(r, X(x), Y(y), 14), color, {claves: {opacidad: [[0, 0, "mantener"], [t, 0, "lineal"], [t + 250, 1]]}});
    // un panel: barra, postes y suelo; yb = altura de la barra (local)
    const panel = (n, yb, t) => [linea(n + "_suelo", [[-280, yb + 110], [280, yb + 110]], t, 2.2), linea(n + "_p1", [[-200, yb - 6], [-200, yb + 110]], t, 3), linea(n + "_p2", [[200, yb - 6], [200, yb + 110]], t, 3),
        linea(n + "_barra", [[-206, yb], [206, yb]], t + 150, 4.5, "#f3b3a0")];
    // camino del centro del cuerpo: puntitos que aparecen al pasar el punto, y el punto que se mueve
    const camino = (n, y0, cima, t0, t1, ap = 0) => {
        const P = (u) => { const x = -250 + 500 * u; return [x, cima + (y0 - cima) * ((x - ap) / 250) ** 2]; };
        const pts = Array.from({length: 26}, (_, i) => i / 25), out = [];
        pts.forEach((u, i) => { const [x, y] = P(u); out.push(pz(`${n}_r${i}`, disco(2.6, X(x), Y(y), 8), oro, {claves: {opacidad: [[0, 0, "mantener"], [Math.round(t0 + u * (t1 - t0)), 0.85, "mantener"]]}})); });
        const ts = Array.from({length: 41}, (_, i) => i / 40);
        out.push({nombre: n + "_punto", en: [X(P(0)[0]), Y(P(0)[1])], pivote: [0, 0], plano: 3, partes: [pz(n + "_halo", disco(13, 0, 0, 18), "rgba(255,236,150,0.45)"), pz(n + "_aro", disco(8, 0, 0, 16), "#fbf6ea"), pz(n + "_nucleo", disco(5.5, 0, 0, 16), oro)],
            claves: {x: ts.map((u) => [Math.round(t0 + u * (t1 - t0)), r2(X(P(u)[0])), "lineal"]), y: ts.map((u) => [Math.round(t0 + u * (t1 - t0)), r2(Y(P(u)[1])), "lineal"]),
                opacidad: [[0, 0, "mantener"], [t0 - 200, 0, "lineal"], [t0, 1, "mantener"]]}});
        return out;
    };
    // la pizarra queda en la parte de arriba del cuadro: abajo van los subtitulos. Cada panel: titulo y explicacion arriba, dibujo abajo
    const A = -170, B = 230;   // barra de cada panel (local)
    const pizarraG = [rect("pz_pared", X(-1200), Y(-1400), X(1200), Y(1600), "#d9ccb0", {degradado: {tipo: "lineal", de: [0, Y(-1400)], a: [0, Y(1600)], colores: [[0, "#e3d7bc"], [1, "#c9bb9c"]]}}),
        rect("pz_marco", X(-340), Y(-400), X(340), Y(400), "#7a5434"), rect("pz_negro", X(-322), Y(-382), X(322), Y(382), "#2f4a3e"),
        ...Array.from({length: 6}, (_, i) => rect("pz_borron" + i, X(-300 + i * 100), Y(-360 + (i % 3) * 250), X(-230 + i * 100), Y(-350 + (i % 3) * 250), "rgba(238,240,230,0.06)")),
        linea("pz_div", [[-300, 30], [300, 30]], 0, 1.6, "rgba(238,240,230,0.5)"), rect("pz_repisa", X(-330), Y(400), X(330), Y(414), "#5e3f26"), rect("pz_tiza", X(180), Y(392), X(220), Y(400), "#eef0e6")];
    // ANTES (rodillo ventral): el cuerpo pasa recto, boca abajo, por encima de la barra; el centro va por ENCIMA
    const antes = [...panel("an", A, 300),
        linea("an_cuerpo", [[-66, A - 34], [0, A - 36], [56, A - 34]], 700, 5), bola("an_cab", 74, A - 36, 11, 700),
        linea("an_pi1", [[-66, A - 34], [-104, A - 16], [-120, A + 6]], 800, 4), linea("an_pi2", [[-66, A - 34], [-102, A - 58], [-118, A - 80]], 800, 4),
        linea("an_br1", [[40, A - 34], [52, A - 6], [60, A + 18]], 850, 3.5), linea("an_br2", [[34, A - 34], [24, A - 10], [30, A + 14]], 850, 3.5),
        ...camino("an_c", A + 100, A - 36, 1400, 3000)];
    // FLOP: espalda arqueada sobre la barra, cabeza y piernas colgando a los dos lados; el centro va por DEBAJO
    const flop = [...panel("fl", B, 3300),
        linea("fl_espalda", [[-64, B + 6], [-40, B - 20], [-8, B - 30], [26, B - 24], [52, B - 2], [62, B + 18]], 3700, 6), bola("fl_cab", 64, B + 40, 11, 3700),
        linea("fl_pierna", [[-64, B + 6], [-84, B + 34], [-92, B + 66]], 3800, 4.5), linea("fl_pierna2", [[-58, B + 2], [-74, B + 30], [-78, B + 60]], 3800, 4),
        linea("fl_br1", [[56, B + 8], [70, B + 40], [74, B + 74]], 3850, 3.5), linea("fl_br2", [[50, B + 4], [58, B + 36], [56, B + 70]], 3850, 3.5),
        ...camino("fl_c", B + 105, B + 20, 4400, 6000, 0)];
    // la fila gris de la escena 2: uno por uno se dan vuelta y quedan en color
    const COLORES = ["#e0602f", "#2f6f9a", "#3f7a58", "#c8402a", "#7a4f8a"];
    const fila = COLORES.flatMap((c, i) => { const x = OX + 1200 + i * 92, tc = 8800 + i * 650, P = {...DICK, camiseta: c, camisetaS: c, short: "#2b3a4a", shortS: "#1f2b37", piel: ["#e3a37a", "#c98f6a", "#d9a07c", "#a8714f", "#e7b48c"][i], pelo: ["#5e3f26", "#2a201a", "#8d5a2b", "#1f1a17", "#b07a3a"][i]};
        return [...ventana(quieto(`g${i}_`, x, DE_PIE, GRIS, {plano: -2}), [[0, tc]]), ...ventana(quieto(`c${i}_`, x, DE_PIE, P, {plano: -2, mira: -1}), [[tc, DUR]])]; });
    const anios = [[1972, 8600, 11400], [1980, 11400, 12600], [1993, 12600, DUR]];
    // todo lo que se anima va como objeto suelto (las claves de piezas anidadas no se usan aca)
    const objs = [G_("pizarra9", pizarraG, {plano: 0}), ...[...antes, ...flop].map((o) => ({plano: o.claves && o.claves.x ? 3 : 1, ...o})),
        prefija(estadio(OX - 600, OX + 2800), "b_"), ...fila, calendario("cal", OX + 1240, 430, 0.8), contador("cont", OX + 1530, 430, "", {e: 0.8, t0: 13000})];
    const cam = camara([[0, px, py + 140, 1.0], [900, px, py + 140, 1.0], [1700, px, Y(A - 40), 1.4], [3000, px, Y(A - 40), 1.4], [3700, px, Y(B - 40), 1.4], [6200, px, Y(B - 40), 1.4], [7000, px, py + 140, 1.0], [FIN1 - 1, px, py + 140, 1.02, "mantener"],
        [FIN1, OX + 1380, 760, 1.15], [DUR - 1, OX + 1380, 750, 1.2]]);
    const chalk = (texto, x, y, d, hh, tam = 30, color = tiza) => ({estilo: "texto", texto, desde: d, hasta: hh, en: [X(x), Y(y)], tamano: tam, color, alinear: "centro", vertical: "centro", velocidad: 0, fuente: "sans", entrada: 250});
    escribe(9, "9. El secreto y después", DUR, cam, objs, [
        chalk("ANTES", 0, A - 170, 300, FIN1, 32), chalk("el centro del cuerpo pasa por ENCIMA", 0, A - 128, 2700, FIN1, 22),
        chalk("FLOP", 0, B - 170, 3300, FIN1, 32, oro), chalk("el centro pasa ¡por DEBAJO!", 0, B - 128, 5800, FIN1, 24, oro),
        ...anios.map(([a, d, hh]) => textoGlobo(String(a), OX + 1240, 448, d, hh, 44)), enMundo("2,45 m", OX + 1530, 430, 13200, DUR, 40),
        T("1972: 28 de 40", 8800, 11400, 0.13, 42), T("Hoy: todos", 13600, DUR - 100, 0.13, 46, "#f4c75a"),
        sub("El secreto: al arquearse,\nel centro de su cuerpo podía\npasar por debajo de la barra.", 200, FIN1 - 200), sub("Cuatro años después, siete de cada diez\nsaltadores olímpicos saltaban como él.", 8300, 13400), sub("Hoy, todos.", 13700, DUR - 200)]);
}

// ================================================================ 10. Cierre
{
    const DUR = 17000, BX = 1600, h = M(1.5), X = BX - 300, VUELTA = 5000, CAMBIO = 9000, NEGRO = 15600;
    const PC = saltoP("c_", BX, h, {caida: "virutas", madera: true});
    // con miedo: mira la barra, tiembla apenas y baja la cabeza; despues se da vuelta y respira hondo
    const miedo = (t) => ({...DE_PIE, a: {...DE_PIE.a, cabeza: 12 + 3 * Math.sin(t / 900), torso: 2, brazo1: 182 + 1.2 * Math.sin(t / 40), brazo2: 178 + 1.2 * Math.sin(t / 37)}});
    const respira = (t) => { const u = Math.max(0, Math.sin(Math.min(1, (t - VUELTA - 600) / 2600) * Math.PI)); return {...DE_PIE, a: {...DE_PIE.a, cabeza: -10 * u + 4, torso: -4 * u, brazo1: 186 - 8 * u, brazo2: 176 - 8 * u}}; };
    // el Dick del podio aparece encima (fundido), en el mismo lugar del cuadro
    const PD = podio("podio", X), fundeEn = (o) => ({...o, claves: {...(o.claves || {}), opacidad: [[0, 0, "mantener"], [CAMBIO, 0, "lineal"], [CAMBIO + 2000, 1, "mantener"]]}});
    const yPodio = GY - PD.alto[1];
    const objs = [colegio(-1200, 2800), ...PC.atras, ...ventana(persona("m_", X, miedo, muestras(VUELTA, 40), COLEGIO), [[0, VUELTA]]),
        ...ventana(persona("v_", X, respira, muestras(DUR, 60, VUELTA), COLEGIO, {mira: -1}), [[VUELTA, CAMBIO + 2000]], 0), ...PC.delante,
        fundeEn({...estadio(-1200, 2800), plano: 5}), fundeEn({...PD.partes, plano: 6}),
        // en el podio, de frente a la camara, saludando y con la medalla (pedido del usuario, 2026-12-16)
        fundeEn({...frente("p_dick", X, yPodio, DICK), plano: 7}),
        {...rect("negro", X - 1500, -800, X + 1500, 2400, "#0b0d0f"), plano: 9, claves: {opacidad: [[0, 0, "mantener"], [NEGRO, 0, "lineal"], [DUR - 200, 1]]}}];
    const cam = camara([[0, X + 60, GY - 200, 1.35], [VUELTA, X + 30, GY - 200, 1.45], [CAMBIO, X + 20, GY - 210, 1.5], [CAMBIO + 2000, X + 20, GY - 260, 1.4], [DUR - 1, X + 20, GY - 265, 1.45]]);
    escribe(10, "10. Cierre", DUR, cam, objs, [T("El peor salto del mundo…", 1200, 5600, 0.18, 42), T("…hoy es el único.", 9400, 14800, 0.18, 46, "#f4c75a"),
        sub("Lo que todos llamaban\nel peor salto del mundo\nhoy es la única forma de saltar.", 300, 6800), sub("A veces, lo que parece un error…", 7000, 10200), sub("…es solo algo que nadie\nse había atrevido a probar.", 10400, NEGRO + 600)]);
}
