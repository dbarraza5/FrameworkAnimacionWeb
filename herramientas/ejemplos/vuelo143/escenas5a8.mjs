// "Sin una gota" (Vuelo 143), fase 5: escenas 5 a 8 en papel recortado (colores P2).
// Plan: documento/planeacion_vuelo143.md · guion: documento/guion_vuelo143.md (version 2).
//   5. La pista equivocada  el 767 baja sobre los campos · Gimli desde el avion · la pista de carreras con los chicos en bici
//   6. De costado           de frente, alto · se ladea contra el viento y baja · endereza sobre los arboles
//   7. Chispas              toca, se pliega la rueda de nariz · de cerca: neumaticos y chispas · desde atras: a ~150 m de las familias
//   8. El Planeador de Gimli sobre la nariz, toboganes, la gente en el pasto · el avion reparado vuela al atardecer · la pregunta
// Subtitulos con tiempos estimados (se ajustan con la voz en la fase 7).
//   node herramientas/ejemplos/vuelo143/escenas5a8.mjs  ->  escena5.json ... escena8.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, rad2, curva, pista, sombras, perfil, frente, bocanadas, cielo, nubes, nubesSueltas, franja, K, sv, r1, ESTILO_ESCENA, LUZ, sinEncimar} from "./mundo.mjs";
import {gimliCostado, gimliLlegada, finalNariz, avionGimli, puntoGimli, GIMLI, sombrasLugar} from "./lugares.mjs";
import {sol as solLuz, rayos, resplandor, vineta, turb, rayas} from "../comun/luz.mjs";
// "vector con luz" (fase L3): lo que se agrega solo en luz; con VUELO_PAPEL=1 queda el papel de antes
const L = (arr) => (LUZ ? arr : []);
const SOLC = "255,190,130";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// ================================================================ textos y ayudas (como en escenas1a4.mjs)
const ESTILO = ESTILO_ESCENA;   // luz por defecto; papel con VUELO_PAPEL=1
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.85)", resplandor: 10, entrada: 200, vertical: "centro", color: "#ffffff"};
// subtitulos a 36: una linea de hasta ~32 letras entra en 600 px (zona segura de 60 px por lado)
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
// rotulo arriba; el tamano baja si la linea es larga, para que entre en el ancho
const rot = (s, a, b, extra = {}, fy = 0.1) => texto(s, a, b, fy, Math.min(36, Math.floor(1120 / s.length)), {...ROT, ...extra});
const en = (s, a, b, x, y, tam, extra = {}) => texto(s, a, b, r1(y / 1280 * 1000) / 1000, tam, {...ROT, entrada: 150, ...extra, en: {cuadro: [r1(x / 720 * 1000) / 1000, r1(y / 1280 * 1000) / 1000]}});
const aparece = (dur, a, d = 250) => pista(dur, (t) => sv((t - a) / d));
const salida = (t, T) => 1 - (1 - Math.min(1, Math.max(0, t / T))) ** 2;          // frena hasta parar en T
function arma(nombre, planos, textos) {
    const {escena: e} = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : sinEncimar(textos)), estilo: ESTILO});
    return e;
}
const veloArriba = () => R("velo_top", -200, -200, 920, 300, "rgba(0,0,0,0)", {degradado: lin([0, 0], [0, 300], [[0, "rgba(10,16,28,0.55)"], [1, "rgba(10,16,28,0)"]])});
// pseudoazar fijo (los cuadros salen iguales en cada corrida)
const azar = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// chispas de papel: salen de pos(t) entre t0 y t1 y vuelan hacia atras (derecha) y caen
function chispas(n, dur, t0, t1, pos, {cada = 60, vida = 480, vx = [180, 520], vy = [-260, -60], g = 900, tam = 1} = {}) {
    const col = ["#ffb020", "#ffe070", "#ff6a20"], l = [];
    for (let k = 0, ts = t0; ts < t1; k++, ts += cada) {
        const [x0, y0] = pos(ts), ux = vx[0] + (vx[1] - vx[0]) * azar(k), uy = vy[0] + (vy[1] - vy[0]) * azar(k + 50);
        const a = Math.max(0, ts - 20), b = Math.min(dur, ts + vida);
        const f = (t) => Math.max(0, Math.min(1, (t - ts) / 1000));
        l.push(R(`${n}${k}`, -3 * tam, -1.2 * tam, 3 * tam, 1.2 * tam, col[k % 3], {en: [x0, y0], rotacion: r1(-20 - 30 * azar(k + 9)), ...(LUZ ? {mezcla: "suma"} : {}), claves: {
            x: muestras2(a, b, (t) => x0 + ux * f(t)), y: muestras2(a, b, (t) => y0 + uy * f(t) + 0.5 * g * f(t) ** 2),
            opacidad: [[0, 0], [a, 0, "mantener"], [ts, 1], [b - 120, 0.9], [b, 0, "mantener"], [dur, 0]]}}));
    }
    return l;
}
const muestras2 = (a, b, f) => { const l = []; for (let t = a; t <= b + 0.1; t += 40) l.push([Math.round(t), r1(f(t)), "lineal"]); return l; };
// el sol: en luz con halo que suma y rayos que laten (d: duracion del plano)
const sol = (x, y, r = 46, d = 6000, desde = x < 360 ? -120 : -150) => (LUZ ? [...solLuz("sol", x, y, r, {luz: SOLC}), G("rayos", [0, 0], rayos("rayo", x, y, d, SOLC, {desde}), {opacidad: 0.4})]
    : [C("sol_halo", x, y, r * 2.2, "rgba(255,220,160,0.25)", 32), C("sol", x, y, r, "#ffe6b0", 32)]);
// la luz de las chispas: un resplandor que titila en el punto de contacto (pos(t) o fijo), entre t0 y t1
const brasa = (n, d, t0, t1, pos, r = 70) => L([resplandor(n, 0, 0, r, "255,170,60", 0.6, {claves: {
    x: pista(d, (t) => r1(pos(Math.max(t0, Math.min(t1, t)))[0]), 40), y: pista(d, (t) => r1(pos(Math.max(t0, Math.min(t1, t)))[1]), 40),
    opacidad: pista(d, (t) => (t < t0 || t > t1 ? 0 : r1((0.65 + 0.35 * Math.sin(t / 37) * Math.sin(t / 23)) * 100) / 100), 30)}})]);

// ================================================================ ESCENA 5: la pista equivocada (14,5 s)
// campos de Manitoba vistos desde arriba y lejos: franjas de cultivo, arboles, el lago al fondo y la pista chiquita
function campos(Y = 860) {
    const verdes = ["#9aa852", "#b4ac5e", "#7e9446", "#a8a058", "#8a9a4a"];
    return [R("campo", -400, Y, 1120, 1700, "#8a9a4a", {degradado: lin([0, Y], [0, 1280], [[0, "#a8a860"], [1, "#6a7a3a"]])}),
        P("lago_far", [[-400, Y - 4], [260, Y - 2], [300, Y + 2], [-400, Y + 6]], "#9ab0c8"),
        ...Array.from({length: 7}, (_, i) => { const y0 = Y + 10 + i * i * 9, y1 = Y + 10 + (i + 1) * (i + 1) * 9; return P(`surco${i}`, [[-400, y0], [1120, y0], [1120, y1], [-400, y1]], verdes[i % 5]); }),
        ...Array.from({length: 10}, (_, i) => C(`arbol_l${i}`, -20 + i * 80 + (i % 3) * 17, Y + 4, 14 + (i % 3) * 4, "#4a5a30", 12)),
        P("pista_far", [[400, Y + 40], [470, Y + 40], [520, Y + 70], [430, Y + 70]], "#6a6662")];
}
function escena5() {
    const A = 2600, B = 2400, CC = 6600;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B], FIN = t[2] + CC;
    const planos = [
        {dur: A, objs: (d) => sombras([cielo(K), ...sol(140, 700, 46, d), ...nubesSueltas(K, d), ...campos(), ...L([resplandor("bruma", 140, 860, 520, SOLC, 0.3)]),
            perfil("av5", K, {x: 470, y: 380, e: 0.5, claves: {x: pista(d, (u) => 470 - 160 * u / d), y: pista(d, (u) => r1(380 + 200 * u / d + (LUZ ? 4 * turb(u) : 0))),
                rotacion: LUZ ? pista(d, (u) => r1((-4 + 0.8 * turb(u, 2)) * 10) / 10) : [[0, -4]]}}), ...L([vineta("vin", 0.4)]), franja()]),
            de: [360, 640, 1.0], a: [360, 660, 1.03]},
        {dur: B, objs: () => [...sombrasLugar(gimliLlegada(K)), franja()], de: [360, 640, 1.0], a: [360, 780, 1.45]},
        {dur: CC, objs: (d) => [...sombrasLugar(gimliCostado(K, {dur: d, apartan: 200})), franja()], de: [360, 760, 1.0], a: [330, 940, 1.4]}];
    const textos = [rot("Gimli: antigua base aérea", 300, t[2]),
        rot("Sábado: jornada familiar de carreras", t[2] + 300, FIN),
        sub("No sabían que\nuna de sus pistas", 200, t[1] - 100),
        sub("ahora era de carreras.", t[1], t[2] - 100),
        sub("Ese sábado había autos, carpas", t[2] + 100, t[2] + 2900),
        sub("y chicos en bicicleta\nsobre el asfalto.", t[2] + 3000, FIN)];
    const e = arma("5. La pista equivocada", planos, textos);
    // luz: el avion baja con turbulencia (camara de a bordo en el plano B)
    if (LUZ) e.camara.temblor = [{desde: t[1], hasta: t[2], amplitud: 1.6, entrada: 200, decae: false}];
    return e;
}

// ================================================================ ESCENA 6: de costado (17 s)
// el tren de un 767 visto de frente o de atras (coordenadas de frente(): el fuselaje es un circulo de radio 62)
const trenFrente = (n) => [R(n + "_ln", -3, 50, 3, 96, "#6a7078"), R(n + "_rn1", -12, 90, -3, 110, "#1a1a1e"), R(n + "_rn2", 3, 90, 12, 110, "#1a1a1e"),
    ...[-1, 1].flatMap((s) => [R(`${n}_lp${s}`, s * 90 - 3, 26, s * 90 + 3, 100, "#6a7078"), R(`${n}_rp${s}a`, s * 90 - 16, 92, s * 90 - 4, 114, "#1a1a1e"), R(`${n}_rp${s}b`, s * 90 + 4, 92, s * 90 + 16, 114, "#1a1a1e")])];
// fondo: campos y arboles vistos desde cerca del piso, horizonte en Y
const fondoBajo = (Y, d = 6000) => [cielo(K), ...sol(600, Y - 60, 40, d), ...L([resplandor("bruma", 600, Y, 560, SOLC, 0.3)]),
    R("campo", -400, Y, 1120, 1700, "#8a9a4a", {degradado: lin([0, Y], [0, 1280], [[0, "#a8a860"], [1, "#5a6a30"]])}),
    ...Array.from({length: 16}, (_, i) => G(`arbol${i}`, [-80 + i * 58, Y + 6], [C(`arb${i}a`, 0, -24, 26 + (i % 3) * 6, "#5a6a3a", 14), C(`arb${i}b`, 16, -16, 20, "#4a5a30", 12)], {escala: 0.9 + (i % 4) * 0.1}))];
// el avion de frente con tren, dentro de un grupo que se inclina, se achata (la nariz desviada) y se acerca
const avionFrente = (n, d, {x, y, s, rot, yaw}) => G(n, [0, 0], [frente(n + "_f", K, {x: 0, y: 0, e: 1, aspasI: [[0, 0]], aspasD: [[0, 0]]}), G(n + "_tren", [0, 0], trenFrente(n + "_t"))],
    {pivote: [0, 0], claves: {x: pista(d, x), y: pista(d, y), rotacion: pista(d, rot), escala_x: pista(d, (t) => r1(s(t) * yaw(t) * 10000) / 10000), escala_y: pista(d, (t) => r1(s(t) * 10000) / 10000)}});
// rachas de viento: flechas de papel que entran por la izquierda
const viento = (d, t0, t1 = d) => Array.from({length: 4}, (_, i) => { const a = t0 + i * 650;
    return G(`viento${i}`, [-120, 560 + (i % 2) * 120], [P(`vt${i}`, [[-60, -5], [40, -5], [40, -16], [72, 0], [40, 16], [40, 5], [-60, 5]], "#f4f0e4")],
        {...(LUZ ? {desenfoque: 1.5} : {}), claves: {x: pista(d, (t) => -120 + 900 * Math.max(0, ((t - a) % 2600) / 2600)), opacidad: pista(d, (t) => (t < a || t > t1 ? 0 : (LUZ ? 0.6 : 0.85) * Math.sin(Math.PI * (((t - a) % 2600) / 2600)) * (1 - sv((t - t1 + 600) / 600))))}}); });
function escena6() {
    const A = 3300, B = 5300, CC = 4800;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B], FIN = t[2] + CC, BANK = -28;
    // un solo plano (sin cortes): el avion se acerca creciendo parejo (ancho = alto), se ladea contra el viento y endereza.
    // La escala crece cada vez mas rapido (como algo que se acerca) y todo usa curvas suaves: nada salta entre cuadros.
    const LADEA = A + 1500, ENDEREZA = t[2] + 1200;
    const u = (q) => q / FIN;
    const planos = [
        {dur: FIN, objs: (d) => sombras([...fondoBajo(1060, d), ...nubesSueltas(K, d), ...viento(d, A + 1200, ENDEREZA),
            avionFrente("av6", d, {x: (q) => r1(360 + 30 * sv((q - LADEA) / 2000) - 20 * sv((q - ENDEREZA) / 1500) + (LUZ ? 3 * turb(q, 5) : 0)), y: (q) => r1(360 + 380 * sv(u(q) * 0.5 + u(q) ** 2 * 0.5) + (LUZ ? 4 * turb(q) : 0)),
                s: (q) => 0.4 + 0.45 * (0.35 * u(q) + 0.65 * u(q) ** 2.2), rot: (q) => BANK * (sv((q - LADEA) / 1600) - sv((q - ENDEREZA) / 1500)), yaw: () => 1}), ...L([vineta("vin", 0.4)]), franja()]),
            de: [360, 640, 1.0], a: [360, 660, 1.0]}];
    const textos = [rot("Demasiado alto · sin flaps", 300, t[1]),
        rot("Deslizamiento lateral", t[1] + 300, t[2], {color: "#ffd166"}), rot("una maniobra de planeador", t[1] + 700, t[2], {}, 0.145),
        en("VIENTO", t[1] + 900, t[2], 120, 500, 30, {color: "#ffffff"}),
        sub("Llegaban demasiado altos\ny sin flaps.", 200, t[1] - 100),
        sub("Pearson usó un truco\nde planeador:", t[1] + 100, t[1] + 3100),
        sub("ladeó el avión contra el viento\npara bajar sin acelerar.", t[1] + 3200, t[2] - 100),
        sub("A metros del suelo,\nlo enderezó.", t[2] + 900, FIN)];
    const e = arma("6. De costado", planos, textos);
    // luz: el viento sacude el avion mientras va ladeado
    if (LUZ) e.camara.temblor = [{desde: LADEA - 500, hasta: ENDEREZA + 800, amplitud: 1.4, entrada: 500, decae: false}];
    return e;
}

// ================================================================ ESCENA 7: chispas (17 s)
const Y7 = 840;
const pistaCostado = (Y, d = 6000) => [cielo(K), ...sol(620, Y - 90, 38, d),
    R("campo_lejos", -400, Y - 70, 1120, Y - 30, "#8a9a4a"), ...Array.from({length: 14}, (_, i) => C(`arbol_f${i}`, -40 + i * 62, Y - 72, 16 + (i % 3) * 5, "#5a6a3a", 12)),
    R("pista", -400, Y - 30, 1120, Y + 60, "#6a6662", {degradado: lin([0, Y - 30], [0, Y + 60], [[0, "#76726e"], [1, "#5a5652"]])}),
    R("campo", -400, Y + 60, 1120, 1700, "#8a9a4a", {degradado: lin([0, Y + 60], [0, 1280], [[0, "#9aa04e"], [1, "#5a6a30"]])})];
// el punto de la nariz que toca el piso con el cabeceo final
const NARIZ = [[-306, 6], [-300, 16], [-280, 25], [-230, 31]].reduce((m, p) => (puntoGimli(p, {px: 0, py: 0, grados: GIMLI.cabeceo})[1] > puntoGimli(m, {px: 0, py: 0, grados: GIMLI.cabeceo})[1] ? p : m));
function planoToque(d) {
    // A: toca con el tren principal (humo), corre, se pliega la rueda de nariz y la nariz cae contra la pista echando chispas
    const e = 0.72, TOQUE = 300, PLIEGA = 1500, CAE = 1850, X0 = 660, X1 = 300;
    const px = (t) => X0 + (X1 - X0) * salida(t, d * 1.3), py = (t) => Y7 - 26 * (1 - sv(t / TOQUE));
    const gr = (t) => GIMLI.cabeceo * sv((t - PLIEGA) / (CAE - PLIEGA));
    const av = avionGimli("av7", K, {px: X0, py: Y7, e, claves: {x: pista(d, px), y: pista(d, py), rotacion: pista(d, (t) => r1(gr(t) * 10) / 10)}, nariz: [[0, 0], [PLIEGA, 0, "mantener"], [PLIEGA + 260, -80]]});
    const humo = bocanadas("hum7", TOQUE, px(TOQUE) + e * 0, Y7 - 6, 220, -30, d, 6, "#f4f0ea");
    const ch = chispas("ch7_", d, CAE, d, (t) => puntoGimli(NARIZ, {px: px(t), py: Y7, e, grados: gr(t)}), {cada: 55});
    // luz: la brasa de la nariz que roza el asfalto, la vineta
    return [...sombras([...pistaCostado(Y7, d), av]), ...humo, ...brasa("brasa7", d, CAE, d, (t) => puntoGimli(NARIZ, {px: px(t), py: Y7, e, grados: gr(t)}), 60), ...ch, ...L([vineta("vin", 0.4)]), franja()];
}
function planoCerca(d) {
    // B: de cerca, el avion ya sobre la nariz; la pista corre por debajo (frena); revientan dos neumaticos; chispas en la nariz
    const e = 1.9, PX = 640, PY = 900, G0 = {px: PX, py: PY, e, grados: GIMLI.cabeceo};
    const v0 = 640, v1 = 160, s = (t) => v0 * t / 1000 - (v0 - v1) * (t / 1000) ** 2 / (2 * d / 1000);
    const marcas = Array.from({length: 15}, (_, i) => G(`marca${i}`, [-2600 + i * 250, PY + 40], [R(`marca${i}r`, 0, 0, 120, 8, "#e8e4dc")], {claves: {x: pista(d, (t) => -2600 + i * 250 + s(t))}}));
    const fondo = [cielo(K), ...sol(600, PY - 150, 38, d), R("campo_lejos", -400, PY - 110, 1120, PY - 40, "#8a9a4a"),
        R("pista", -400, PY - 40, 1120, PY + 120, "#6a6662", {degradado: lin([0, PY - 40], [0, PY + 120], [[0, "#76726e"], [1, "#55514d"]])}), ...marcas,
        R("campo", -400, PY + 120, 1120, 1700, "#8a9a4a", {degradado: lin([0, PY + 120], [0, 1280], [[0, "#9aa04e"], [1, "#5a6a30"]])})];
    const av = avionGimli("av7c", K, {px: PX, py: PY, e, rotacion: GIMLI.cabeceo, nariz: -80});
    const [rx, ry] = puntoGimli([14, 68], G0);
    const revienta = (k, t0) => [...bocanadas(`rev${k}_`, t0, rx - 10 + k * 30, ry, 160, -50, d, 5, "#3a3a3e"),
        ...Array.from({length: 6}, (_, i) => { const ux = 80 + 240 * azar(i + k * 10), uy = -200 - 200 * azar(i + k * 10 + 3), f = (t) => Math.max(0, Math.min(1, (t - t0) / 1000));
            return R(`goma${k}_${i}`, -6, -3, 6, 3, "#1a1a1e", {en: [rx + k * 30, ry], claves: {x: pista(d, (t) => rx + k * 30 + ux * f(t)), y: pista(d, (t) => ry + uy * f(t) + 450 * f(t) ** 2), rotacion: pista(d, (t) => 400 * f(t) * (i % 2 ? 1 : -1)),
                opacidad: [[0, 0], [t0, 0, "mantener"], [t0 + 30, 1], [t0 + 700, 1], [t0 + 900, 0]]}}); })];
    const nz = puntoGimli(NARIZ, G0);
    // luz: rayas de velocidad sobre la pista (corren hacia la derecha, como las marcas), la brasa de la nariz y la vineta
    return [...sombras([...fondo, ...L(rayas("veloc", d, "rgba(255,240,220,0.55)", 10, PY - 30, PY + 110)), av]), ...revienta(0, 600), ...revienta(1, 1050),
        ...brasa("brasa7c", d, 0, d, () => nz, 110), ...chispas("ch7c_", d, 0, d, () => nz, {cada: 35, vx: [260, 720], vy: [-320, -60], tam: 1.8}), ...L([vineta("vin", 0.45)]), franja(-400, 1400)];
}
// el 767 visto desde atras: deriva y estabilizadores adelante, las toberas de los motores, el tren
const trasera = (n) => G(n, [0, 0], [
    ...[-1, 1].map((s) => P(`${n}_ala${s}`, [[s * 50, 14], [s * 460, -12], [s * 462, -2], [s * 50, 34]], K.alaSombra)),
    ...[-1, 1].flatMap((s) => [R(`${n}_pil${s}`, s * 150 - 8, 18, s * 150 + 8, 34, K.alaSombra), C(`${n}_mo${s}`, s * 150, 48, 38, K.motor, 28, {degradado: rad2(38, [[0, K.fusLuz], [1, K.alaSombra]])}),
        C(`${n}_to${s}`, s * 150, 48, 24, "#2a2e34", 24), C(`${n}_co${s}`, s * 150, 48, 10, "#8a9098", 16)]),
    C(n + "_fus", 0, 0, 62, K.fuselaje, 32, {degradado: rad2(64, [[0, K.fusLuz], [0.7, K.fuselaje], [1, K.panza]])}),
    C(n + "_cola", 0, -14, 30, K.fuselaje, 24), P(n + "_est", [[-150, -26], [150, -26], [150, -18], [-150, -18]], K.ala),
    P(n + "_deriva", [[-6, -30], [6, -30], [3, -196], [-3, -196]], K.rojo), ...trenFrente(n + "_t")]);
function planoLejos(d) {
    // D: desde atras, la pista en perspectiva; el avion se frena y para; las familias y los autos quedan a ~150 m; los chicos se apartan
    let fondo = gimliLlegada(K);
    fondo = fondo.map((o) => (/^chico\d$/.test(o.nombre) ? {...o, claves: {x: pista(d, (t) => o.en[0] - 70 * sv((t - 200) / 2200))}} : o));
    const AX = 392, esc = (t) => 0.8 - 0.12 * salida(t, 1800), ay = (t) => 1060 - 60 * salida(t, 1800);
    const av = G("av7d", [AX, 1060], [trasera("tr7")], {pivote: [0, 0], claves: {x: [[0, AX]], y: pista(d, (t) => 1060 - 60 * salida(t, 1800)),
        escala_x: pista(d, (t) => r1((0.8 - 0.12 * salida(t, 1800)) * 1000) / 1000), escala_y: pista(d, (t) => r1((0.8 - 0.12 * salida(t, 1800)) * 1000) / 1000)}});
    // la nariz toca el piso delante del avion (tapada por el fuselaje): las chispas asoman a los lados, a ras de la pista
    const ch = chispas("ch7d_", d, 0, 1700, (t) => [AX + (Math.floor(t / 50) % 2 ? 1 : -1) * 58 * esc(t), ay(t) + 96 * esc(t)], {cada: 50, vx: [-140, 140], vy: [-90, -20], g: 500, tam: 1.4});
    // la medida: rayas desde delante del avion hasta las familias
    const M0 = [214, 900], M1 = [262, 640];
    const rayas = Array.from({length: 9}, (_, i) => { const u = (i + 0.5) / 9, x = M0[0] + (M1[0] - M0[0]) * u, y = M0[1] + (M1[1] - M0[1]) * u;
        return R(`medida${i}`, -2.5, -10, 2.5, 10, "#ffd166", {en: [r1(x), r1(y)], rotacion: 10, claves: {opacidad: aparece(d, 1900 + i * 60, 120)}}); });
    const puntas = [P("medida_a", [[M0[0] - 12, M0[1] - 4], [M0[0] + 12, M0[1] - 4], [M0[0] + 1, M0[1] + 14]], "#ffd166", {claves: {opacidad: aparece(d, 1900, 120)}}),
        P("medida_b", [[M1[0] - 12, M1[1] + 4], [M1[0] + 12, M1[1] + 4], [M1[0] + 3, M1[1] - 14]], "#ffd166", {claves: {opacidad: aparece(d, 2400, 120)}})];
    return [...sombrasLugar([...fondo, av]), ...brasa("brasa7d", d, 0, 1700, (t) => [AX, ay(t) + 96 * esc(t)], 90), ...ch, ...rayas, ...puntas, franja()];
}
function escena7() {
    const A = 3300, B = 6300, D = 5000;   // fase 7: al ritmo de la voz
    const t = [0, A, A + B], FIN = t[2] + D;
    const planos = [
        {dur: A, objs: planoToque, de: [450, 730, 1.35], a: [330, 750, 1.4]},
        // paneo de cerca: empieza en el tren principal con el ala y el motor (revientan los neumaticos) y corre hasta la nariz (chispas)
        {dur: B, objs: planoCerca, de: [720, 830, 1.25], a: [300, 830, 1.25]},
        {dur: D, objs: planoLejos, de: [360, 700, 1.0], a: [360, 700, 1.0]}];
    const textos = [rot("Tren delantero sin trabar", 1600, t[2] - 200),
        rot("Se detuvo a ~150 m de las familias", t[2] + 2400, FIN, {color: "#ffd166"}),
        en("~150 m", t[2] + 2400, FIN, 150, 770, 34, {color: "#ffd166"}),
        sub("Al tocar tierra,\nla rueda delantera cedió.", 200, t[1] - 100),
        sub("Frenaron tan fuerte que\nreventaron dos neumáticos,", t[1] + 100, t[1] + 3300),
        sub("y la nariz se arrastró\nechando chispas.", t[1] + 3400, t[2] - 100),
        sub("Pararon a ciento cincuenta\nmetros de las familias.", t[2] + 100, FIN)];
    const e = arma("7. Chispas", planos, textos);
    // luz: la camara tiembla al tocar, mucho mas cuando revientan las gomas y la nariz roza; se calma al frenar
    if (LUZ) e.camara.temblor = [{desde: 300, hasta: t[1], amplitud: 2, entrada: 150, decae: false}, {desde: t[1], hasta: t[2], amplitud: 3.5, entrada: 50, decae: true},
        {desde: t[2], hasta: t[2] + 1900, amplitud: 1.5, entrada: 50, decae: true}];
    return e;
}

// ================================================================ ESCENA 8: el Planeador de Gimli (20,5 s)
// tiras de papel con los cambios que pidio el informe: entran desde la izquierda, una por una; el texto va encima (en, dialogo)
const OSC = "#3a3e44";
const ICONOS = [
    (n) => [P(n + "_pesa", [[-258, 22], [-212, 22], [-220, -10], [-250, -10]], OSC), C(n + "_asa", -235, -16, 10, OSC, 16), C(n + "_asa2", -235, -16, 5, "#f4ecd8", 12)],
    (n) => [C(n + "_cab", -235, -14, 9, OSC, 16), P(n + "_cue", curva([[-254, 24], [-251, 6], [-235, -1], [-219, 6], [-216, 24]], 2), OSC)],
    (n) => [P(n + "_hoja1", [[-262, -12], [-237, -6], [-237, 24], [-262, 18]], "#3a5a8a"), P(n + "_hoja2", [[-208, -12], [-233, -6], [-233, 24], [-208, 18]], "#4a6a9a")],
    (n, d, t0) => [C(n + "_ind", -235, 4, 22, "#2a2e34", 24), C(n + "_esf", -235, 4, 18, "#f4f0e4", 24),
        G(n + "_aguja", [-235, 4], [P(n + "_agp", [[-2, 0], [2, 0], [0, -15]], "#c8282a")], {claves: {rotacion: pista(d, (t) => r1(-70 + 120 * sv((t - t0 - 300) / 900)))}}), C(n + "_cen", -235, 4, 3, OSC, 8)]];
const tarjeta = (k, y, t0, d) => G(`tarj${k}`, [360, y], [...L([R(`tarj${k}_s`, -294, -32, 308, 50, "#1e0a28", {opacidad: 0.35, desenfoque: 7})]),
    R(`tarj${k}_p`, -300, -40, 300, 40, "#f4ecd8", LUZ ? {degradado: lin([0, -40], [0, 40], [[0, "#fff8e8"], [1, "#e8dcc4"]])} : {}), R(`tarj${k}_b`, -300, -40, -288, 40, K.rojo), ...ICONOS[k](`tarj${k}`, d, t0)],
    {rotacion: k % 2 ? -1 : 1, claves: {x: pista(d, (t) => r1(360 - 70 * (1 - sv((t - t0) / 450)))), opacidad: aparece(d, t0, 300)}});
const TARJETAS = ["Una sola unidad: kg", "Un responsable del combustible", "Más capacitación", "Indicadores funcionando"];
function escena8() {
    // cierre con datos (pedido del usuario, 2026-12-23): lo que pidio el informe de 1985, en tiras de papel sobre el cielo
    const A = 7000, B = 5000, CC = 24000;   // 36 s: la voz del cierre dura 33,7 s
    const t = [0, A, A + B], FIN = t[2] + CC;
    const TT = [16200, 20300, 23400, 26300], YT = [250, 350, 450, 550];   // cuando el narrador nombra cada cambio
    const planos = [
        {dur: A, objs: (d) => [...sombrasLugar(finalNariz(K, {x: 390, y: 900, d})), franja()], de: [360, 640, 1.0], a: [340, 760, 1.15]},
        // un solo plano: el avion reparado deriva hacia el sol y se aleja achicandose; las tarjetas aparecen encima. Camara quieta (textos sobre las tarjetas)
        {dur: B + CC, objs: (d) => { const w = (q) => sv((q - 3000) / 23000);
            return sombras([cielo(K), ...sol(180, 820, 50, d), ...nubesSueltas(K, d), ...nubes(K, d, 1020, 0.8, 50),
                perfil("av8", K, {x: 470, y: 560, e: 0.8, claves: {x: pista(d, (q) => r1(470 - 10 * q / 1000)), y: pista(d, (q) => r1(560 + (LUZ ? 6 * turb(q) : 5 * Math.sin(q / 500)) + 170 * w(q))),
                    ...Object.fromEntries(["escala_x", "escala_y"].map((p) => [p, pista(d, (q) => Math.round((0.8 - 0.62 * w(q)) * 10000) / 10000)]))}}),
                ...L([vineta("vin", 0.4)]), ...TT.map((tg, k) => tarjeta(k, YT[k], tg - A, d)), franja()]); },
            de: [360, 640, 1.0], a: [360, 640, 1.0]}];
    const textos = [rot("69 a bordo · 0 muertos · 10 heridos leves", 300, 3300),
        rot("Pilotos: castigados… y premiados en 1985", 3400, A),
        rot("Voló hasta 2008 · «Gimli Glider»", t[1] + 300, t[2]),
        rot("El informe de 1985 pidió:", t[2] + 300, FIN, {color: "#ffffff"}),
        ...TARJETAS.map((s, k) => en(s, TT[k] + 250, FIN, 410, YT[k], 28, {color: "#2a2016", sombra: "rgba(255,250,235,0.6)", resplandor: 4})),
        sub("Nadie murió;\nhubo diez heridos leves.", 200, 3300),
        sub("A los pilotos los castigaron…\ny después los premiaron.", 3400, A - 100),
        sub("Lo apodaron el Planeador\nde Gimli y voló hasta 2008.", t[1] + 100, t[2] - 100),
        sub("El informe de 1985\npidió cambios:", t[2] + 100, TT[0] - 100),
        sub("Una sola unidad en toda\nla flota: el sistema métrico.", TT[0], TT[1] - 100),
        sub("Un responsable claro\ndel cálculo de combustible.", TT[1], TT[2] - 100),
        sub("Más capacitación\npara pilotos y cargadores.", TT[2], TT[3] - 100),
        sub("Y no volar sin indicadores\nde combustible.", TT[3], 29000),
        sub("Para que un número\nmal convertido no vuelva\na dejar un avión sin una gota.", 29100, FIN)];
    return arma("8. El Planeador de Gimli", planos, textos);
}

for (const [f, fn] of [["escena5.json", escena5], ["escena6.json", escena6], ["escena7.json", escena7], ["escena8.json", escena8]]) {
    const e = fn();
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos");
}
