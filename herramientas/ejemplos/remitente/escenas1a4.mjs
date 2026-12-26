// OBSOLETO (2026-12-24): reemplazado por escenas.mjs (personajes de papel). NO correr: pisa escena1..7.json de la v2.
// «Sin remitente», fase 4: escenas 1 a 4 en vector con luz (V3). Tiempos de la voz ESTIMADOS (~13 letras/s) hasta tener la toma.
//   1. El hilo (10 s)            terraza: la caja cambia de manos y aparece el hilo hasta el dedo de quien la dio
//   2. Esperar algo (12 s)       living: ella abre el regalo (una camisa); el hilo lleva una chispa de vuelta al pecho de quien regalo
//   3. Cuando no sale (19 s)     tres cortes: se lo pasa a otra persona (plaza), lo vende (esquina), el hilo lo arrastra de vuelta (living frio)
//   4. La pregunta (12 s)        la balanza: la caja de un lado, el espejo del otro, unidos por el hilo; se inclina y duda
//   node herramientas/ejemplos/remitente/escenas1a4.mjs  ->  escena1.json ... escena4.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, pista, curva, r1, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../comun/luz.mjs";
import {manoLuz} from "../vuelo143/lugares.mjs";
import {PISO, E_P, V, ent, terraza, living, esquina, fondoBalanza, plaza, caja, hilo, balanza, espejo} from "./mundo.mjs";
import {persona} from "./personajes.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
const arma = (nombre, planos, textos) => montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: ESTILO_ESCENA}).escena;
// mano de una persona (puno) en el instante t; espejo: mira a la izquierda
const mano = (x, rot, espejo = false, y = PISO, e = E_P) => (t) => { const [hx, hy] = manoLuz(x, y, e, typeof rot === "function" ? rot(t) : rot); return [espejo ? x - (hx - x) : hx, hy]; };
const suma = (f, [dx, dy]) => (t) => { const [x, y] = f(t); return [x + dx, y + dy]; };
const fija = (p) => () => p;
const temblor = (t0, t1, a = 3) => (t) => (t > t0 && t < t1 ? a * Math.sin((t - t0) / 35) * (1 - (t - t0) / (t1 - t0)) : 0);
// chispa tibia que recorre el hilo de b a a (el carino que vuelve)
const chispa = (n, d, a, b, cuelga, t0, t1) => { const u = (t) => Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    const pos = (t) => { const [ax, ay] = a(t), [bx, by] = b(t), v = 1 - u(t), s = cuelga(t); return [ax + (bx - ax) * v, ay + (by - ay) * v + s * 4 * v * (1 - v)]; };
    return G(n, [0, 0], [resplandor(n + "_luz", 0, 0, 34, "255,120,110", 0.7), C(n + "_p", 0, 0, 3, "#ffe0d0", 10)],
        {claves: {x: pista(d, (t) => r1(pos(t)[0]), 40), y: pista(d, (t) => r1(pos(t)[1]), 40), opacidad: pista(d, (t) => (t > t0 && t < t1 + 200 ? 1 : 0), 40)}}); };

// ================================================================ ESCENA 1 — El hilo (10 s)
function escena1() {
    const T_DA = 2400, T_TOMA = 3400, T_HILO = 4600, T_TENSO = 7400, XQ = 165, XO = 560;
    const rotQ = (t) => -76 + 40 * ent(t, T_TOMA, T_TOMA + 1400);
    const rotO = (t) => -22 - 54 * ent(t, 600, T_DA) + 48 * ent(t, T_TOMA + 300, T_TOMA + 2600);
    const paso = (t) => r1(60 * ent(t, T_TOMA + 200, T_TOMA + 2400));
    const manoQ = mano(XQ, rotQ), manoO0 = mano(XO, rotO, true), manoO = (t) => { const [x, y] = manoO0(t); return [x + paso(t), y]; };
    const pos = (t) => { const [qx, qy] = manoQ(t), [ox, oy] = manoO(t), u = ent(t, T_DA, T_TOMA); return [qx + 38 + (ox - 38 - qx - 38) * u, qy + 6 + (oy - qy) * u]; };
    const dedo = suma(manoQ, [9, -4]), borde = suma(pos, [-40, -2]);
    const cuelga = (t) => r1(70 * (1 - ent(t, T_HILO + 1200, T_TENSO)) + 4);
    const planos = [{dur: 10000, objs: (d) => [...terraza(d), caja("caja", d, pos),
        G("otra_paso", [0, 0], persona("otra", d, XO, PISO, {espejo: true, brazos: {del: {rot: rotO, puno: true}}, fase: 900}), {claves: {x: pista(d, paso, 50)}}),
        ...persona("quien", d, XQ, PISO, {brazos: {del: {rot: rotQ, puno: true}}}),
        ...hilo("hilo", d, dedo, borde, cuelga, (t) => ent(t, T_HILO, T_HILO + 900), temblor(T_TENSO, T_TENSO + 700)),
        C("nudo_dedo", 0, 0, 3.4, V.hilo.color, 10, {claves: {x: pista(d, (t) => r1(dedo(t)[0]), 40), y: pista(d, (t) => r1(dedo(t)[1]), 40), opacidad: pista(d, (t) => (t > T_HILO ? 1 : 0), 50)}}),
        vineta("vin_e", 0.5, [360, 760])],
        claves_cam: {x: [[0, 360], [3800, 360], [9600, 380]], y: [[0, 700], [3800, 720], [9600, 790]], zoom: [[0, 1], [3800, 1.06], [9600, 1.38]]}}];
    return arma("1. El hilo", planos, [sub("¿En qué momento un regalo\ndeja de ser un regalo?", 300, 3600), sub("Justo cuando, sin darnos cuenta,", 4200, 6400),
        sub("le dejamos un hilo\natado a nuestra mano.", 6500, 9700)]);
}

// ================================================================ ESCENA 2 — Esperar algo de vuelta (12 s)
// ella (derecha) sostiene la caja frente a su pecho y la abre: la tapa sube, sale una camisa celeste doblada y la levanta.
// Quien regalo (izquierda) mira expectante; el hilo va de la camisa a su pecho y una chispa tibia viaja de vuelta hacia el.
function escena2() {
    const A = 6200, B = 5800, XQ = 150, XO = 530;
    const T_TAPA = 1200, T_CAMISA = 2600, T_ALZA = 4200;
    const rotO = (t) => -58 - 26 * ent(t, T_ALZA, T_ALZA + 900);              // al final levanta la camisa para verla
    const manoD = mano(XO, rotO, true), manoT = mano(XO, (t) => rotO(t) + 6, true);
    const cajaPos = (t) => { const [x, y] = manoD(t); return [x - 30, y + 4 + 40 * ent(t, T_ALZA, T_ALZA + 900)]; };   // la caja baja un poco cuando alza la camisa
    const camisaPos = (t) => { const [x, y] = manoD(t); return [x - 30, y - 10 - 46 * ent(t, T_CAMISA, T_CAMISA + 800)]; };
    const pecho = fija([XQ + 30, r1(PISO - 232 * E_P)]);
    const objs = (d, t0) => {
        const tt = (f) => (t) => f(t + t0);       // el plano B sigue el tiempo del A (misma accion, otra camara)
        const camisa = G("camisa", [0, 0], [P("camisa_f", curva([[-34, -24], [34, -24], [38, 22], [-38, 22]], 4), "#8ec4e8", {degradado: lin([-38, 0], [38, 0], [[0, "#5a8ab0"], [1, "#b8e0f8"]])}),
            P("camisa_cuello", [[-12, -24], [0, -12], [12, -24], [6, -28], [0, -20], [-6, -28]], "#e8f4fc"), R("camisa_botones", -1, -12, 1, 20, "#5a7a98")],
            {claves: {x: pista(d, (t) => r1(tt(camisaPos)(t)[0]), 40), y: pista(d, (t) => r1(tt(camisaPos)(t)[1]), 40), opacidad: pista(d, (t) => (t + t0 > T_CAMISA ? 1 : 0), 40)}});
        const tapa = G("tapa", [0, 0], [R("tapa_f", -44, -8, 44, 6, "#f4ecdc", {degradado: lin([0, -8], [0, 6], [[0, "#fff8ea"], [1, "#b8ab96"]])}), R("tapa_cinta", -6, -8, 6, 6, "#d8a63a")],
            {pivote: [0, 0], claves: {x: pista(d, (t) => r1(tt(cajaPos)(t)[0] + 60 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40), y: pista(d, (t) => r1(tt(cajaPos)(t)[1] - 34 - 50 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40),
                rotacion: pista(d, (t) => r1(30 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40), opacidad: pista(d, (t) => r1((1 - ent(t + t0, T_TAPA + 600, T_TAPA + 1100)) * 100) / 100, 40)}});
        const extremo = (t) => { const [x, y] = tt(camisaPos)(t); return [x - 30, y]; };
        const cuelga = () => 40;
        return [...living(d).filter((o) => !(t0 && /^cortina1/.test(o.nombre))), caja("caja", d, tt(cajaPos)), camisa, tapa,
            ...persona("otra", d, XO, PISO, {espejo: true, brazos: {del: {rot: tt(rotO), puno: true}, tras: {rot: (t) => tt(rotO)(t) + 6, puno: true}}, fase: 600}),
            ...persona("quien", d, XQ, PISO, {brazos: {del: {rot: -8}}, parpadeos: [2200, 7600].map((p) => p - t0)}),
            ...hilo("hilo", d, pecho, extremo, cuelga, (t) => (t + t0 > T_CAMISA + 300 ? 1 : 0)),
            chispa("chispa1", d, pecho, extremo, cuelga, 5400 - t0, 7000 - t0), chispa("chispa2", d, pecho, extremo, cuelga, 8200 - t0, 9800 - t0),
            resplandor("pecho_luz", pecho(0)[0], pecho(0)[1], 60, "255,120,110", 0.5, {claves: {opacidad: pista(d, (t) => { const u = t + t0; return r1(Math.max(0, Math.max(1 - Math.abs(u - 7100) / 600, 1 - Math.abs(u - 9900) / 600)) * 100) / 100; }, 50)}}),
            vineta("vin_e", 0.5, [360, 760])]; };
    const planos = [{dur: A, objs: (d) => objs(d, 0), claves_cam: {x: [[0, 360]], y: [[0, 690], [A - 1, 680]], zoom: [[0, 1], [A - 1, 1.05]]}},
        {dur: B, objs: (d) => objs(d, A), claves_cam: {x: [[0, 250], [B - 1, 240]], y: [[0, 700], [B - 1, 690]], zoom: [[0, 1.7], [B - 1, 1.85]]}}];
    return arma("2. Esperar algo de vuelta", planos, [sub("Es muy humano:", 300, 1600), sub("nos ilusiona verlo usado\ndelante nuestro,", 1700, 5000),
        sub("sentir el cariño de vuelta…", 5200, 7800), sub("o ese pequeño orgullo\nde haber sido nosotros.", 8000, 11800)]);
}

// ================================================================ ESCENA 3 — Cuando no sale como imaginábamos (19 s)
// el hilo entra por la izquierda del cuadro (quien regalo no se ve: queda fuera, atado al otro extremo)
function escena3() {
    const A = 6300, B = 6300, CC = 6400;
    const fuera = fija([-60, 720]);
    // 1) ella (izquierda) se lo pasa a la tercera persona (derecha); el hilo se tensa al alejarse la caja
    const corte1 = (d) => { const XO = 230, XT = 520;
        const rotO = (t) => -70 + 40 * ent(t, 2600, 3600), rotT = (t) => -20 - 50 * ent(t, 600, 2000) + 30 * ent(t, 3000, 4800);
        const mO = mano(XO, rotO), mT = mano(XT, rotT, true), paso = (t) => r1(70 * ent(t, 3200, 5200));
        const pos = (t) => { const [ox, oy] = mO(t), [tx, ty] = mT(t), u = ent(t, 2000, 2800); return [ox + 38 + (tx + paso(t) - ox - 76) * u, oy + 6 + (ty - oy) * u]; };
        return [...plaza(d), caja("caja", d, pos), G("tercera_paso", [0, 0], persona("tercera", d, XT, PISO, {espejo: true, brazos: {del: {rot: rotT, puno: true}}}), {claves: {x: pista(d, paso, 50)}}),
            ...persona("otra", d, XO, PISO, {brazos: {del: {rot: rotO, puno: true}}}),
            ...hilo("hilo", d, fuera, suma(pos, [-40, 0]), (t) => r1(90 * (1 - ent(t, 2400, 5000)) + 3), () => 1, temblor(5000, 5800, 4)), vineta("vin_e", 0.5)]; };
    // 2) lo vende: quien compra le da billetes y se lleva la caja; el hilo vibra incomodo
    const corte2 = (d) => { const XO = 250, XC = 510;
        const rotO = (t) => -70 + 20 * ent(t, 3000, 4000), rotC = (t) => -20 - 52 * ent(t, 400, 1800) + 32 * ent(t, 3600, 5200);
        const mO = mano(XO, rotO), mC = mano(XC, rotC, true);
        const pos = (t) => { const [ox, oy] = mO(t), [cx, cy] = mC(t), u = ent(t, 2600, 3400); return [ox + 38 + (cx - ox - 76) * u, oy + 6 + (cy - oy) * u]; };
        const billete = (t) => { const [ox, oy] = mO(t), [cx, cy] = mC(t), u = ent(t, 1800, 2600); return [cx - 6 + (ox + 6 - cx + 6) * u, cy - 14 + (oy - 14 - cy + 14) * u]; };
        return [...esquina(d).filter((o) => !/^tacho/.test(o.nombre)), caja("caja", d, pos),
            G("billetes", [0, 0], [R("billete1", -16, -8, 16, 8, "#6a9a6a", {degradado: lin([-16, 0], [16, 0], [[0, "#4a7a4a"], [1, "#9ac89a"]])}), R("billete2", -14, -4, 18, 10, "#7aaa7a")],
                {claves: {x: pista(d, (t) => r1(billete(t)[0]), 40), y: pista(d, (t) => r1(billete(t)[1]), 40), opacidad: pista(d, (t) => (t > 1500 ? 1 : 0), 40)}}),
            ...persona("compra", d, XC, PISO, {espejo: true, brazos: {del: {rot: rotC, puno: true}}}),
            ...persona("otra", d, XO, PISO, {brazos: {del: {rot: rotO, puno: true}}}),
            ...hilo("hilo", d, fuera, suma(pos, [-40, 0]), (t) => r1(60 * (1 - ent(t, 2800, 4400)) + 4), () => 1, (t) => (t > 3400 ? 2.2 * Math.sin(t / 28) : 0)), vineta("vin_e", 0.55)]; };
    // 3) el hilo tira y arrastra la caja fuera de sus manos, hacia la izquierda; el living se enfria y queda en silencio
    const corte3 = (d) => { const XO = 470, T_TIRA = 2600;
        const rotO = (t) => -64 + 54 * ent(t, T_TIRA + 400, T_TIRA + 1800);
        const mO = mano(XO, rotO, true);
        const pos = (t) => { const [ox, oy] = mO(0), u = ent(t, T_TIRA, T_TIRA + 1900); return [ox - 38 - 560 * u ** 1.4, oy + 6 + 60 * Math.sin(u * Math.PI)]; };
        const frio = pista(d, (t) => r1(0.55 * ent(t, T_TIRA, T_TIRA + 1600) * 100) / 100, 50);
        return [...living(d), caja("caja", d, pos), ...persona("otra", d, XO, PISO, {espejo: true, brazos: {del: {rot: rotO, puno: true}, tras: {rot: (t) => rotO(t) + 6, puno: true}}}),
            ...hilo("hilo", d, fuera, suma(pos, [-40, 0]), (t) => r1(80 * (1 - ent(t, 1200, T_TIRA)) + 2), () => 1, temblor(T_TIRA - 200, T_TIRA + 300, 5)),
            R("frio", -400, -400, 1120, 1700, "#0a1838", {mezcla: "multiplicar", claves: {opacidad: frio}}), vineta("vin_e", 0.6)]; };
    const planos = [{dur: A, objs: corte1, de: [360, 700, 1.0], a: [380, 700, 1.05]}, {dur: B, objs: corte2, de: [380, 700, 1.05], a: [370, 710, 1.1]},
        {dur: CC, objs: corte3, de: [360, 690, 1.0], a: [330, 700, 1.08]}];
    return arma("3. Cuando no sale como imaginábamos", planos, [sub("Por eso nos incomoda cuando\nel otro ya tenía uno", 300, 3300),
        sub("y decide pasárselo\na alguien más,", 3400, 6200), sub("o nos duele\nsi lo vende por necesidad.", 6500, 11900),
        sub("Y a veces, cuando no se cumplen\nlas expectativas,", 12700, 15200), sub("algunos tiran del hilo…", 15300, 16900), sub("y lo piden de vuelta.", 17100, 18900)]);
}

// ================================================================ ESCENA 4 — La pregunta (12 s)
// la balanza: la caja en un plato, el espejo en el otro, el hilo de uno al otro; el espejo pesa ("si algo tiene que volver"),
// despues la balanza duda (se mece) en la pregunta
function escena4() {
    const X = 360, Y = 560, L = 190, CG = 146;
    const inclina = (t) => 11 * ent(t, 2200, 4800) - 11 * ent(t, 6400, 7600) + (t > 7600 ? 6 * Math.sin((t - 7600) / 520) : 0);
    const extremo = (s, dy) => (t) => { const a = inclina(t) * Math.PI / 180; return [X + s * L * Math.cos(a) - s * 26, Y + s * L * Math.sin(a) + CG + dy]; };
    const planos = [{dur: 12000, objs: (d) => [...fondoBalanza(d),
        balanza("bal", d, X, Y, inclina, {izq: [caja("bal_caja", d, [0, -32], {e: 0.9})], der: [espejo("bal_espejo", d, 0, -56, 0.9)]}),
        ...hilo("hilo", d, extremo(-1, -40), extremo(1, -60), () => 26)],
        claves_cam: {x: [[0, 360]], y: [[0, 680], [11999, 660]], zoom: [[0, 1], [11999, 1.18]]}}];
    return arma("4. La pregunta", planos, [sub("Pero vale la pena preguntarse:", 300, 2400), sub("si algo tiene que volver\nhacia nosotros", 2500, 5000),
        sub("—aunque sea admiración—,", 5100, 6800), sub("¿estamos regalando del todo…", 7000, 9300), sub("o esperando algo a cambio?", 9500, 11800)]);
}

const salida = {"escena1.json": escena1(), "escena2.json": escena2(), "escena3.json": escena3(), "escena4.json": escena4()};
for (const [f, e] of Object.entries(salida)) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms,", e.objetos.length, "objetos"); }
