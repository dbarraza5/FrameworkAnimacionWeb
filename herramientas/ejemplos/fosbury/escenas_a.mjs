// Fase 4: escenas 2 a 5 de "El peor saltador" (la 1 es el gancho, gancho.mjs).
//   node herramientas/ejemplos/fosbury/escenas_a.mjs  -> escena_2.json ... escena_5.json
// Subtitulos con tiempos estimados (la voz se graba en la fase 6 y ahi se ajustan).
import {saltador, persona, mezclaPose, camina, rie, FLOP, TIJ, TEC_FLOP, TEC_TIJERA, TEC_VENTRAL, DICK, GRIS, COLEGIO, ENT1, OBRERO, DE_PIE, ANOTA, PX} from "./cuerpo.mjs";
import {crearSalto, muestras} from "./salto.mjs";
import {estadio, salto, colegio, foso, polvo, contador, pictograma, ojos, pz, rect, G_, GY, TINTA} from "./mundo.mjs";
import {r2, M, T, sub, enMundo, visible, saltoP, escribe, marca, salto_en, camara, cruz} from "./util.mjs";
// ---------------------------------------------------------------- tecnicas de transicion (escena 4)
// "un poco mas atras": la tijera con el cuerpo echado hacia atras en el cruce
const MEDIO = {apoyo: TIJ.apoyo, despega: TIJ.despega, cadera: TEC_TIJERA.cadera - 20,
    vuelo: (c, k) => { const atras = (p, b) => ({...p, b}); return [[0, TIJ.despega], [Math.round(c * 0.55), atras(TIJ.sube, -14)], [c, atras({...TIJ.cruza, a: {...TIJ.cruza.a, torso: -10, cabeza: 12}}, -38)],
        [c + 160, atras(TIJ.cambia, -30)], [k, atras(TIJ.cae, -6)], [k + 450, TIJ.queda]]; }};
// la duda: se da vuelta pero levanta la cabeza para ver la barra; la cadera se dobla (no se arquea) y la bota
const DUDA = {apoyo: FLOP.apoyo, despega: FLOP.despega, cadera: 22,
    vuelo: (c, k) => [[0, FLOP.despega], [100, FLOP.gira], [280, {...FLOP.tumba, b: 40, a: {...FLOP.tumba.a, cabeza: 30}}],
        [c, {f: -1, b: 62, a: {torso: -4, cabeza: 40, muslo1: 128, pierna1: 172, pie1: 0, muslo2: 134, pierna2: 178, pie2: 0, brazo1: 120, ante1: 140, brazo2: 112, ante2: 132}}],
        [k, {...FLOP.cae, a: {...FLOP.cae.a, cabeza: 30}}], [k + 400, FLOP.tendido]]};

// ================================================================ 2. Asi se saltaba antes
{
    const DUR = 13000, BA = 1600, BB = 4600, h = M(1.5);
    const A = crearSalto({tecnica: TEC_TIJERA, bx: BA, h, sobra: 26, suelo: GY + 6, VX: 0.45}), sa = salto_en(A, 0, {r0: 700});
    const B = crearSalto({tecnica: TEC_VENTRAL, bx: BB, h, sobra: 30, suelo: GY + 6, VX: 0.4}), sb = salto_en(B, 6000, {r0: 900});
    const PA = saltoP("a_", BA, h, {caida: "arena"}), PB = saltoP("b_", BB, h, {caida: "virutas"});
    // la fila de saltadores que esperan su turno (gris, todos iguales)
    const fila = [0, 1, 2, 3].flatMap((i) => persona(`fila${i}_`, BA - 1020 + i * 82, (t) => ({...DE_PIE, a: {...DE_PIE.a, cabeza: 3 * Math.sin(t / 700 + i)}}), muestras(DUR, 400), GRIS, {plano: -2}));
    const objs = [estadio(-1000, 6400), ...PA.atras, ...PB.atras, ...fila, pictograma("picto", BB + 720, GY - 330, 1),
        ...saltador("ta_", sa.pose, muestras(6000), {P: GRIS}), ...saltador("vb_", (s) => sb.pose(Math.max(6000, s)), muestras(DUR, 40, 6000), {P: GRIS}), ...PA.delante, ...PB.delante,
        polvo("polvo_a", A.pose(A.TL).cad[0], GY - 2, sa.cae, "#e9d29a"), polvo("polvo_b", B.pose(B.TL).cad[0], GY - 2, sb.cae, "#c99a62")];
    const cam = camara([[0, BA - 900, 790, 1.05], [1500, BA - 500, 790, 1.05], [sa.cae, BA + 60, 780, 1.1], [5999, BA + 90, 780, 1.1, "mantener"],
        [6000, BB - 480, 780, 1.1], [sb.cae, BB + 80, 780, 1.1], [10200, BB + 160, 780, 1.1], [11400, BB + 640, GY - 330, 1.7], [DUR - 1, BB + 660, GY - 330, 1.75]]);
    marca(2, {salta: [0, 6000], cae: [sa.cae, sb.cae]});
    escribe(2, "2. Así se saltaba antes", DUR, cam, objs, [T("La tijera", 300, 5800), T("El rodillo ventral", 6200, 10200),
        sub("Hasta entonces, todos saltaban\nde frente o de lado y caían de pie,", 200, 5600), sub("porque abajo solo había\narena o virutas de madera.", 5800, 10000), sub("Caer de espaldas\nera una locura.", 10300, DUR - 200)]);
}

// ================================================================ 3. El peor del equipo
{
    const DUR = 11000, BX = 1600, h = M(1.5);
    const D = crearSalto({tecnica: TEC_TIJERA, bx: BX, h, sobra: -16, suelo: GY + 6, VX: 0.45}), sd = salto_en(D, 0, {r0: 800, lento: 1.15});
    const tc = sd.cumbre - 60, P = salto(BX, h, {caida: "virutas", madera: true, cae: tc});
    // se rien los companeros; el entrenador anota y despues se tapa la cara con la libreta
    const ries = (i) => (t) => t < tc + 250 ? DE_PIE : rie(t, i * 170);
    const TAPA = {...DE_PIE, a: {...DE_PIE.a, cabeza: 22, torso: 4, brazo1: 122, ante1: 328, brazo2: 168, ante2: 150}};
    const ent = (t) => mezclaPose({...ANOTA, cad: [0, 0]}, {...TAPA, cad: [0, 0]}, (t - tc - 700) / 450);
    const objs = [colegio(-1200, 2800), ...P.atras, ...persona("cp1_", BX + 450, ries(0), muestras(DUR, 80), GRIS, {plano: -3, mira: -1}), ...persona("cp2_", BX + 530, ries(1), muestras(DUR, 80), GRIS, {plano: -3, mira: -1}),
        ...persona("ent_", BX + 340, ent, muestras(DUR, 60), ENT1, {plano: -2, mira: -1}),
        ...saltador("dk_", sd.pose, muestras(DUR), {P: COLEGIO}), ...P.delante, polvo("polvo", D.pose(D.TL).cad[0], GY - 2, sd.cae, "#c99a62"),
        contador("cont", BX + 120, 440, "", {e: 0.9, t0: tc + 1100}), cruz("cruz", BX + 270, 440, tc + 1400, 0.9)];
    const cam = camara([[0, sd.pose(0).cad[0] + 160, 790, 1.15], [tc, BX - 40, 780, 1.12], [tc + 1300, BX + 190, 770, 1.0], [DUR - 1, BX + 200, 770, 1.03]]);
    marca(3, {salta: [0], cae: [sd.cae], barra: [tc]});
    escribe(3, "3. El peor del equipo", DUR, cam, objs, [T("Dick Fosbury, 16 años", 200, 3600), enMundo("1,50 m", BX + 120, 440, tc + 1200, DUR, 48, "#ff8a6a"),
        sub("Dick Fosbury era uno de los peores\nsaltadores de su colegio, en Oregón.", 200, 5200), sub("No pasaba ni un metro y medio.", 5400, 8000), sub("Así que probó algo distinto.", 8300, DUR - 200)]);
}

// ================================================================ 4. El invento y el miedo
{
    const DUR = 19000, BX = 1600, OX = 9000;
    // cuatro saltos en el mismo lugar; entre uno y otro hay un corte (la camara cambia un poco)
    const J = [{a: 0, b: 3500, tec: TEC_TIJERA, h: 1.6, sobra: 26, lento: 1.3}, {a: 3500, b: 7000, tec: MEDIO, h: 1.7, sobra: 30, lento: 1.3},
        {a: 7000, b: 11000, tec: TEC_FLOP, h: 1.8, sobra: 40, lento: 1.45}, {a: 11000, b: 14800, tec: DUDA, h: 1.9, sobra: -8, lento: 1.3}];
    J.forEach((j) => { j.S = crearSalto({tecnica: j.tec, bx: BX, h: M(j.h), sobra: j.sobra, suelo: GY + 6, VX: j.tec === TEC_TIJERA || j.tec === MEDIO ? 0.45 : 0.39}); j.s = salto_en(j.S, j.a, {lento: j.lento}); });
    const cual = (s) => J.find((j) => s < j.b) || J[J.length - 1];
    const dick = saltador("dk_", (s) => cual(s).s.pose(s), muestras(14800), {P: COLEGIO});
    const barras = J.flatMap((j, i) => { const P = saltoP(`j${i}_`, BX, M(j.h), {caida: "ninguna", madera: true, ventana: [j.a, j.b], ...(j.tec === DUDA ? {cae: j.s.cumbre - 40} : {})});
        return [P]; });
    // el foso se dibuja una vez; las barras de cada salto van sin foso, en el mismo lugar
    const fosoFijo = G_("foso_fijo", foso(BX - 110, BX + 520, "virutas"), {plano: -1});
    const ojo = ojos("ojo", {t0: 14800 + 150, gira: 14800 + 2500, fin: DUR, lugar: "colegio"}).map((o) => ({...o, en: [(o.en ? o.en[0] : 0) + OX, o.en ? o.en[1] : 0]}));
    const objs = [colegio(-1200, 2800), fosoFijo, ...barras.flatMap((b) => b.atras), ...dick, ...barras.flatMap((b) => b.delante),
        ...J.map((j, i) => visible(polvo(`polvo${i}`, j.S.pose(j.S.TL).cad[0], GY - 2, j.s.cae, "#c99a62"), j.a, j.b)), contador("cont", BX - 160, 360, "", {e: 0.8, t0: 100}), ...ojo];
    const cam = camara([[0, BX + 40, 760, 0.95], [3499, BX + 60, 760, 0.96, "mantener"], [3500, BX + 10, 740, 1.0], [6999, BX + 20, 740, 1.0, "mantener"],
        [7000, BX + 60, 770, 0.95], [10999, BX + 70, 770, 0.97, "mantener"], [11000, BX + 20, 750, 1.02], [14799, BX + 30, 750, 1.03, "mantener"], [14800, OX + 360, 640, 1], [DUR - 1, OX + 360, 640, 1]]);
    marca(4, {salta: J.map((j) => j.a), cae: J.map((j) => j.s.cae), barra: [J[3].s.cumbre - 40], miedo: [14800]});
    escribe(4, "4. El invento y el miedo", DUR, cam, objs, [...J.map((j) => enMundo(j.h.toFixed(2).replace(".", ",") + " m", BX - 160, 360, j.a + 150, j.b - 1, 40)),
        T("Un poco más atrás…", 3600, 6900), T("Lo difícil: dejar de verla", 15000, DUR - 200),
        sub("Empezó con la tijera.", 200, 3300), sub("Pero cada vez que subían la barra,\nse echaba un poco más hacia atrás,", 3500, 7300), sub("hasta pasar de espaldas.", 7500, 10800),
        sub("Lo difícil no era la técnica.\nEra el miedo:", 11100, 14500), sub("correr hacia la barra y,\nen el último segundo, dejar de verla.", 14900, DUR - 200)]);
}

// ================================================================ 5. La suerte
{
    const DUR = 10000, BX = 1600, h = M(1.8), MOV = 900, LLEGA = 3200, SALE = 3700;
    const P = salto(BX, h, {caida: "colchon", madera: true, colchonAparte: true});
    const colchon = {...P.colchon, claves: {x: [[0, MOV, "mantener"], [500, MOV, "suave"], [LLEGA, 0]]}};
    const viejo = G_("viejo", foso(BX - 110, BX + 520, "virutas"), {plano: -1, claves: {opacidad: [[0, 1, "mantener"], [LLEGA - 700, 1, "lineal"], [LLEGA, 0]]}});
    // dos obreros empujan la colchoneta desde la derecha y despues se van
    const off = (t) => t < 500 ? MOV : t < LLEGA ? MOV * (1 - (t - 500) / (LLEGA - 500)) : 0;
    const EMPUJA = (t) => { const c = camina(t / 900, {brazos: false}); return {f: -1, b: 0, a: {...c, torso: 24, cabeza: -14, brazo1: 116, ante1: 100, brazo2: 120, ante2: 104}}; };
    const obrero = (k) => persona(`ob${k}_`, (t) => t < SALE ? BX + 670 + k * 62 + off(t) : BX + 670 + k * 62 + (t - SALE) * 0.22,
        (t) => t < LLEGA ? EMPUJA(t + k * 300) : t < SALE ? {...DE_PIE, f: -1} : {f: 1, b: 0, a: camina((t - SALE) / 900 + k * 0.3)}, muestras(DUR, 60), OBRERO, {plano: -1});
    // Dick cae de espaldas en la espuma, rebota y sonrie
    const D = crearSalto({tecnica: TEC_FLOP, bx: BX, h, sobra: 40, fin: 7000}), sd = salto_en(D, 4300, {r0: 1300, lento: 1.2});
    const rebote = (s) => { const p = sd.pose(Math.max(4300, s)), d = sd.real(s) - D.TL; return d > 0 ? {...p, cad: [p.cad[0], p.cad[1] - 26 * Math.exp(-d / 260) * Math.abs(Math.sin(d / 120))]} : p; };
    const objs = [colegio(-1200, 3200), viejo, ...P.atras, colchon, ...obrero(0), ...obrero(1), ...saltador("dk_", rebote, muestras(DUR, 40, 4300), {P: {...COLEGIO, sonrisa: true}}), ...P.delante];
    const fin = D.pose(D.TL + 600).cad;
    const cam = camara([[0, BX + 200, 820, 0.85], [700, BX + 200, 820, 0.85], [1500, BX + 600 + off(1500), 800, 0.95], [LLEGA, BX + 600, 800, 0.95], [LLEGA + 400, BX + 420, 810, 0.9], [4300, BX + 200, 800, 0.95], [sd.cumbre, BX + 60, 760, 1.0], [sd.cae + 700, fin[0], fin[1] - 40, 1.3], [DUR - 1, fin[0] - 10, fin[1] - 30, 1.9]]);
    marca(5, {empuja: [500, LLEGA], salta: [4300], cae: [sd.cae]});
    escribe(5, "5. La suerte", DUR, cam, objs, [T("Adiós, virutas", 300, 2700), T("Hola, espuma", 2900, 5200),
        sub("Y tuvo suerte: su colegio cambió\nlas virutas por colchonetas de espuma.", 200, 5600), sub("Ahora, caer de espaldas no dolía.", 6000, DUR - 200)]);
}
