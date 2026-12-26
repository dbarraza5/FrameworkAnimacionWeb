// OBSOLETO (2026-12-24): reemplazado por escenas.mjs (personajes de papel). NO correr: pisa escena1..7.json de la v2.
// «Sin remitente», fase 5: escenas 5 a 7 en vector con luz (V3). Tiempos de la voz ESTIMADOS (~13 letras/s) hasta tener la toma.
//   5. Soltar el hilo (20,5 s)     terraza: la mano suelta, el hilo se recoge y la caja brilla; la mesa (vende), la plaza (lo pasa), el tacho (se apaga)
//   6. Ver a alguien feliz (29 s)  el niño pedalea; el frasco de colecta con muchas manos; la camara se abre y alguien mira desde lejos
//   7. Sin remitente (21 s)        vereda: deja la caja en el umbral, se va con las manos en los bolsillos, la puerta se abre; «Felices fiestas»
//   node herramientas/ejemplos/remitente/escenas5a7.mjs  ->  escena5.json ... escena7.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, G, pista, r1, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../comun/luz.mjs";
import {manoLuz} from "../vuelo143/lugares.mjs";
import {PISO, E_P, V, ent, terraza, living, esquina, fondoBalanza, plaza, vereda, caja, hilo, frasco, mesa} from "./mundo.mjs";
import {persona, ciclista, PERSONAS} from "./personajes.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
const arma = (nombre, planos, textos) => montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: ESTILO_ESCENA}).escena;
const mano = (x, rot, espejo = false, y = PISO, e = E_P) => (t) => { const [hx, hy] = manoLuz(x, y, e, typeof rot === "function" ? rot(t) : rot); return [espejo ? x - (hx - x) : hx, hy]; };
const suma = (f, [dx, dy]) => (t) => { const [x, y] = f(t); return [x + dx, y + dy]; };
const op = (d, f) => pista(d, (t) => r1(Math.max(0, Math.min(1, f(t))) * 100) / 100, 40);
// grados de rueda por ms para que la bici no patine: avanza v px/ms con ruedas de radio 42·e
const rueda = (v, e) => (v * 360) / (2 * Math.PI * 42 * e);

// ================================================================ ESCENA 5 — Soltar el hilo (20,5 s)
function escena5() {
    const A = 7000, B = 3500, CC = 3700, D = 6300;
    // 1) terraza: ella sostiene la caja; el hilo va al dedo de quien regalo. En «y soltar» la mano se abre y baja,
    //    el hilo se recoge hacia su mano y desaparece, la caja enciende su propia luz
    const corte1 = (d) => { const XQ = 140, XO = 530, T_SUELTA = 4300;
        const rotQ = (t) => -22 + 26 * ent(t, T_SUELTA, T_SUELTA + 1400), rotO = -62;
        const mQ = mano(XQ, rotQ), mO = mano(XO, rotO, true);
        const pos = suma(mO, [-34, 4]), dedo = suma(mQ, [9, -4]), borde = suma(pos, [-40, -2]);
        const aparece = (t) => 1 - ent(t, T_SUELTA + 200, T_SUELTA + 1300);
        return [...terraza(d), caja("caja", d, pos, {brillo: (t) => ent(t, T_SUELTA + 600, T_SUELTA + 2200)}),
            ...persona("otra", d, XO, PISO, {espejo: true, brazos: {del: {rot: rotO, puno: true}, tras: {rot: rotO + 6, puno: true}}, fase: 700}),
            ...persona("quien", d, XQ, PISO, {brazos: {del: {rot: rotQ}}}),
            ...hilo("hilo", d, dedo, borde, (t) => r1(6 + 50 * ent(t, T_SUELTA, T_SUELTA + 900)), aparece),
            C("nudo_dedo", 0, 0, 3.4, V.hilo.color, 10, {claves: {x: pista(d, (t) => r1(dedo(t)[0]), 40), y: pista(d, (t) => r1(dedo(t)[1]), 40), opacidad: pista(d, (t) => (aparece(t) > 0.05 ? 1 : 0), 40)}}),
            vineta("vin_e", 0.5, [360, 760])]; };
    // 2) living: la caja que brilla se vuelve una mesa sencilla con comida; la madre y la nena se sientan
    const corte2 = (d) => { const T_MESA = 500;
        return [...living(d), G("mesa_g", [0, 0], [mesa("mesa", d, 360, 1040, 1.1)], {claves: {opacidad: op(d, (t) => ent(t, T_MESA, T_MESA + 900))}}),
            G("caja_g", [0, 0], [caja("caja", d, [360, 820], {brillo: () => 1})], {claves: {opacidad: op(d, (t) => 1 - ent(t, T_MESA, T_MESA + 700))}}),
            ...persona("madre", d, 160, PISO, {brazos: {del: {rot: -30}}, fase: 300}),
            ...persona("nena", d, 560, PISO, {espejo: true, e: 1.05, brazos: {del: {rot: (t) => -20 - 40 * ent(t, 1600, 2300)}}, fase: 900}),
            vineta("vin_e", 0.45, [360, 760])]; };
    // 3) plaza: ella se la pasa a la tercera persona; la caja sigue brillando (no hay hilo)
    const corte3 = (d) => { const XO = 230, XT = 500;
        const rotO = (t) => -70 + 40 * ent(t, 1900, 2800), rotT = (t) => -20 - 50 * ent(t, 200, 1300) + 26 * ent(t, 2300, 3500);
        const mO = mano(XO, rotO), mT = mano(XT, rotT, true);
        const pos = (t) => { const [ox, oy] = mO(t), [tx, ty] = mT(t), u = ent(t, 1300, 2100); return [ox + 38 + (tx - ox - 76) * u, oy + 6 + (ty - oy) * u]; };
        return [...plaza(d), caja("caja", d, pos, {brillo: () => 1}),
            ...persona("tercera", d, XT, PISO, {espejo: true, brazos: {del: {rot: rotT, puno: true}}}),
            ...persona("otra", d, XO, PISO, {brazos: {del: {rot: rotO, puno: true}}}), vineta("vin_e", 0.5)]; };
    // 4) esquina: la caja abandonada sobre el tacho apaga su luz despacio
    const corte4 = (d) => [...esquina(d), caja("caja", d, [300, 822], {brillo: (t) => 1 - ent(t, 1200, 5200)}),
        R("frio", -400, -400, 1120, 1700, "#0a1838", {mezcla: "multiplicar", claves: {opacidad: op(d, (t) => 0.45 * ent(t, 2400, 5800))}})];
    const planos = [{dur: A, objs: corte1, claves_cam: {x: [[0, 330], [4000, 340], [A - 1, 330]], y: [[0, 760], [A - 1, 770]], zoom: [[0, 1.25], [4000, 1.32], [A - 1, 1.5]]}},
        {dur: B, objs: corte2, de: [360, 760, 1.05], a: [360, 770, 1.12]},
        {dur: CC, objs: corte3, de: [360, 700, 1.0], a: [370, 700, 1.05]},
        {dur: D, objs: corte4, de: [300, 820, 1.3], a: [300, 840, 1.55]}];
    return arma("5. Soltar el hilo", planos, [sub("Quizá regalar de verdad\nes pensar en lo que el otro necesita…", 300, 4200), sub("y soltar.", 4400, 6800),
        sub("Si lo vende por necesidad,\nle ayudó.", 7200, 10300), sub("Si lo pasa a otro,\nsiguió haciendo bien.", 10700, 14100),
        sub("Lo único que de verdad da pena\nes que termine en la basura,", 14600, 17600), sub("cuando a alguien más\npodía servirle.", 17800, 20300)]);
}

// ================================================================ ESCENA 6 — Ver a alguien feliz (29 s)
function escena6() {
    const A = 7600, B = 7000, CC = 14400;
    // 1) plaza de cerca: el niño pedalea por primera vez, despacio y riendo; la camara lo sigue
    const corte1 = (d) => { const v = 0.085, e = 1.2, x = (t) => 40 + v * t;
        return [...plaza(d), ...ciclista("nino", d, x, 1100, e, rueda(v, e)), vineta("vin_e", 0.45)]; };
    // 2) el frasco de colecta: manos distintas (sin caras) dejan una moneda cada una y el nivel sube
    const corte2 = (d) => { const FX = 360, FY = 700, FE = 1.5, ranura = [FX, FY - 70 * FE];
        const MANGAS = ["#3a6ab8", "#c8584a", "#4a8a5a", "#d8b04a", "#7a5aa8", "#e8e2d4", "#4a4e5a"];
        const pieles = ["#f0c8a0", "#c89068", "#8a5a3a", "#e8b890", "#a8704a", "#f4d4b4", "#6a4028"];
        const manos = pieles.map((piel, k) => { const t0 = 300 + k * 900, lado = k % 2 ? 1 : -1, sx = FX + lado * (260 + 40 * (k % 3)), dx = lado * (20 + 12 * (k % 2));
            const llega = (t) => ent(t, t0, t0 + 700) - ent(t, t0 + 1100, t0 + 1800);
            const hx = (t) => r1(sx + (FX + dx - sx) * llega(t)), hy = (t) => r1(-260 + (ranura[1] - 50 + 260) * llega(t));
            const caida = (t) => ent(t, t0 + 800, t0 + 1100);
            return [G(`mano${k}`, [0, 0], [R(`mano${k}_brazo`, -16, -620, 16, -10, MANGAS[k], {rotacion: lado * 18}), C(`mano${k}_palma`, 0, 0, 17, piel, 14)],
                    {claves: {x: pista(d, hx, 40), y: pista(d, hy, 40)}}),
                C(`moneda${k}`, 0, 0, 7, k % 3 ? "#e0b84a" : "#c0c4cc", 10, {claves: {x: pista(d, (t) => r1(hx(t) + (ranura[0] - hx(t)) * caida(t)), 40),
                    y: pista(d, (t) => r1(hy(t) + 12 + (ranura[1] - hy(t) - 12) * caida(t)), 40), opacidad: pista(d, (t) => (t > t0 && t < t0 + 1150 ? 1 : 0), 40)}})]; }).flat();
        const lleno = (t) => 0.2 + 0.75 * ent(t, 900, 6800);
        return [...fondoBalanza(d), resplandor("frasco_halo", FX, FY + 40, 320, V.calido, 0.28), frasco("frasco", d, FX, FY, lleno, FE), ...manos]; };
    // 3) la plaza se abre: el niño cruza por el camino; a unos metros, alguien con las manos en los bolsillos mira y sonrie
    const corte3 = (d) => { const v = 0.08, e = 1.4, x = (t) => -120 + v * t;
        const calor = (t) => ent(t, 7000, 10000);
        return [...plaza(d), resplandor("mira_calor", 640, 820, 230, V.calido, 0.55, {claves: {opacidad: op(d, calor)}}),
            ...persona("mira", d, 640, 965, {espejo: true, e: 1.0, bolsillos: true, fase: 400, parpadeos: [2000, 6400, 11000]}),
            ...ciclista("nino", d, x, 1130, e, rueda(v, e)), vineta("vin_e", 0.5)]; };
    const planos = [{dur: A, objs: corte1, claves_cam: {x: [[0, 220], [A - 1, 600]], y: [[0, 960], [A - 1, 950]], zoom: [[0, 1.45], [A - 1, 1.5]]}},
        {dur: B, objs: corte2, de: [360, 660, 1.15], a: [360, 670, 1.25]},
        {dur: CC, objs: corte3, claves_cam: {x: [[0, 120], [4500, 330], [10000, 420], [CC - 1, 440]], y: [[0, 1000], [4500, 980], [10000, 860], [CC - 1, 860]],
            zoom: [[0, 1.55], [4500, 1.5], [10000, 0.98], [CC - 1, 0.98]]}}];
    return arma("6. Ver a alguien feliz", planos, [sub("Porque lo más hermoso de un regalo\nes simplemente ver a esa persona feliz", 300, 4500),
        sub("porque le hizo mucho bien.", 4600, 7400), sub("Tal vez no vino de una sola mano,", 7800, 10400),
        sub("sino de muchos que hicieron\nuna colecta con esfuerzo.", 10500, 14400), sub("O tal vez ni siquiera pudiste\naportar nada porque no tenías…", 14900, 19600),
        sub("y aun así, ver desde lejos a un niño\nestrenando su primera bicicleta", 20100, 25200), sub("te llena el corazón igual.", 25300, 28700)]);
}

// ================================================================ ESCENA 7 — Sin remitente (21 s)
// quien regalo deja la caja en el umbral, se da vuelta y se va despacio con las manos en los bolsillos (sin hilo);
// cuando ya se fue, la puerta se abre y la luz de adentro inunda la vereda. Cierre en silencio: «Felices fiestas»
function escena7() {
    // empieza con la caja ya en el umbral (recien dejada): el brazo vuelve, se queda un instante mirandola y se va
    const DUR = 21000, XQ = 320, T_VUELTA = 2600, T_ANDA = 2900, T_PUERTA = 11500;
    const rotQ = (t) => -16 + 22 * ent(t, 200, 1400), pos = [452, 976];
    const sale = (t) => -0.045 * Math.max(0, t - T_ANDA);                               // camina hacia la izquierda, despacio
    const andar = (t) => ent(t, T_ANDA - 200, T_ANDA + 500);
    const rebote = (t) => (t > T_ANDA ? -3 * Math.abs(Math.sin((t - T_ANDA) / 900 * 2 * Math.PI)) * andar(t) : 0);
    const planos = [{dur: DUR, objs: (d) => [...vereda(d, {puerta: (t) => ent(t, T_PUERTA, T_PUERTA + 2200)}),
        caja("caja", d, pos, {brillo: (t) => 0.4 + 0.6 * ent(t, T_PUERTA, T_PUERTA + 2200)}),
        G("quien_deja", [0, 0], persona("quien", d, XQ, PISO, {brazos: {del: {rot: rotQ}}}), {claves: {opacidad: pista(d, (t) => (t < T_VUELTA ? 1 : 0), 40)}}),
        G("quien_va", [0, 0], persona("quien", d, XQ, PISO, {espejo: true, bolsillos: true, andar, nombre: "quien_v"}),
            {claves: {opacidad: pista(d, (t) => (t < T_VUELTA ? 0 : 1), 40), x: pista(d, (t) => r1(sale(t)), 40), y: pista(d, (t) => r1(rebote(t)), 40)}}),
        vineta("vin_e", 0.45, [400, 800])],
        claves_cam: {x: [[0, 400], [T_ANDA, 380], [T_PUERTA, 330], [DUR - 1, 360]], y: [[0, 830], [T_PUERTA, 780], [DUR - 1, 760]],
            zoom: [[0, 1.3], [T_ANDA, 1.25], [T_PUERTA, 1.05], [DUR - 1, 1.0]]}}];
    return arma("7. Sin remitente", planos, [sub("Por eso el regalo más libre\nes el que llega en el anonimato,", 300, 4400), sub("sin firma y sin hilo.", 4500, 6800),
        sub("¿Te suena esa frase de Jesús:", 7200, 9300), sub("«que no sepa tu mano izquierda\nlo que hace tu derecha»?", 9400, 13600),
        sub("Quizá, en el fondo,\ntambién nos invitaba a esto.", 14000, 17600),
        texto("Felices fiestas", 18000, DUR, 0.3, 70, {color: "#ffe6b8", resplandor: 22, entrada: 900, sombra: "rgba(2,2,2,0.9)"})]);
}

const salida = {"escena5.json": escena5(), "escena6.json": escena6(), "escena7.json": escena7()};
for (const [f, e] of Object.entries(salida)) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms,", e.objetos.length, "objetos"); }
