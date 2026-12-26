// «Sin remitente», escenas 1 a 7 (v2, 2026-12-24): personajes de papel con el diseño de "El tornillo" (opción A) sobre los lugares V3.
// Correcciones del usuario (reglas 56-61): el hilo solo en 1, 2, 4 (yo-yo) y el primer plano de la 5 (se suelta); caras expresivas;
// sin balanza; la rueda deja ver el fondo; quien mira al niño está de frente; el niño juega de día, con gente.
//   1. El hilo (10 s) · 2. Esperar algo de vuelta (12 s) · 3. Cuando no sale (19 s) · 4. La pregunta: el yo-yo (12 s)
//   5. Soltar el hilo (20,5 s) · 6. Ver a alguien feliz (29 s) · 7. Sin remitente (21 s)
//   node herramientas/ejemplos/remitente/escenas.mjs  ->  escena1.json ... escena7.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, pista, curva, r1, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../comun/luz.mjs";
import {PISO, V, ent, terraza, living, esquina, fondoBalanza, plaza, plazaDia, caja, hilo, frasco, fondoFrasco, manoCerca, mesa, almacenDentro, almacenFuera, mostrador, compras, panDulce} from "./mundo.mjs";
import {persP, manoP, ciclistaP, frente, ponP, reposo} from "./papel.mjs";
import {conVoz} from "./voz.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const sub = (s, a, b) => texto(s, a, b, 0.87, 36, SUB);
const subDia = (s, a, b) => texto(s, a, b, 0.87, 36, {...SUB, sombra: "rgba(0,0,0,1)", resplandor: 26});
// fase 7: la voz (los subtitulos del narrador se ajustan a la toma), la musica y los efectos (voz.mjs, ambiente.mjs)
const arma = (nombre, planos, textos) => { const m = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : textos), estilo: ESTILO_ESCENA}); return conVoz(m.escena, m.inicios); };
const suma = (f, [dx, dy]) => (t) => { const [x, y] = f(t); return [x + dx, y + dy]; };
const fija = (p) => () => p;
const op = (d, f) => pista(d, (t) => r1(Math.max(0, Math.min(1, f(t))) * 100) / 100, 40);
const temblor = (t0, t1, a = 3) => (t) => (t > t0 && t < t1 ? a * Math.sin((t - t0) / 35) * (1 - (t - t0) / (t1 - t0)) : 0);
const rueda = (v, e) => (v * 360) / (2 * Math.PI * 42 * e);
// la mano de una persona en el instante t (rot: numero o funcion)
const mano = (clave, x, rot, {espejo = false, y = PISO, e = 1.75} = {}) => (t) => manoP(clave, x, y, typeof rot === "function" ? rot(t) : rot, {e, espejo});
// ---------------------------------------------------------------- pasar algo de mano en mano (regla 63)
// Las personas están cerca y el objeto va de las manos de una a las de la otra; los brazos doblan el codo (alcanza_d/_i de persP).
const lerp2 = ([ax, ay], [bx, by], u) => [ax + (bx - ax) * u, ay + (by - ay) * u];
const mas = (f, dx, dy) => (t) => { const [x, y] = f(t); return [x + dx, y + dy]; };
// sostiene: la persona p ({clave, x, espejo, mueve, e}) tiene las dos manos en el costado del objeto que da hacia ella, con peso w(t) (0: brazos al costado)
// devuelve {d, i}: los objetivos de la mano de adelante y la de atras
const sostiene = (p, objeto, w, {lado = 40, alto = 4} = {}) => {
    const dir = p.espejo ? 1 : -1, x = (t) => p.x + (p.mueve ? p.mueve(t) : 0), e = p.e || 1.75;
    const quieta = (t, k) => { const [rx, ry] = reposo(p.clave, x(t), PISO, {e, espejo: p.espejo}); return [rx + dir * k * 4, ry]; };
    const mano = (k) => (t) => { const [ox, oy] = objeto(t); return lerp2(quieta(t, k), [ox + dir * (lado + k * 6), oy + alto + k * 8], w(t)); };
    return {d: mano(0), i: mano(1)};
};
// pase de A a B: A tiene el objeto contra el pecho, lo acerca a mitad de camino (ext), B estira las manos (recibe) y se lo lleva (lleva);
// A suelta al empezar lleva. Devuelve {pos, a: {d, i}, b: {d, i}}. p.mueve corre a la persona (y el objeto la sigue)
const pase = (A, B, {ext, recibe, lleva, y = PISO - 232, cerca = 88, tiene = () => 1}) => {
    const xA = (t) => A.x + (A.mueve ? A.mueve(t) : 0), xB = (t) => B.x + (B.mueve ? B.mueve(t) : 0), dir = Math.sign(B.x - A.x);
    const medio = (t) => [(xA(t) + xB(t)) / 2, y - 4];
    const pos = (t) => (t < lleva[0] ? lerp2([xA(t) + dir * cerca, y + 6], medio(t), ent(t, ext[0], ext[1])) : lerp2(medio(t), [xB(t) - dir * cerca, y + 6], ent(t, lleva[0], lleva[1])));
    return {pos, a: sostiene(A, pos, (t) => tiene(t) * (1 - ent(t, lleva[0] + 150, lleva[0] + 1100))), b: sostiene(B, pos, (t) => ent(t, recibe[0], recibe[1]))};
};
const nudo = (n, d, p, vis) => C(n, 0, 0, 3.4, V.hilo.color, 10, {claves: {x: pista(d, (t) => r1(p(t)[0]), 40), y: pista(d, (t) => r1(p(t)[1]), 40), opacidad: pista(d, (t) => (vis(t) ? 1 : 0), 40)}});
const chispa = (n, d, a, b, cuelga, t0, t1) => { const u = (t) => Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    const pos = (t) => { const [ax, ay] = a(t), [bx, by] = b(t), v = 1 - u(t), s = cuelga(t); return [ax + (bx - ax) * v, ay + (by - ay) * v + s * 4 * v * (1 - v)]; };
    return G(n, [0, 0], [resplandor(n + "_luz", 0, 0, 34, "255,120,110", 0.7), C(n + "_p", 0, 0, 3, "#ffe0d0", 10)],
        {claves: {x: pista(d, (t) => r1(pos(t)[0]), 40), y: pista(d, (t) => r1(pos(t)[1]), 40), opacidad: pista(d, (t) => (t > t0 && t < t1 + 200 ? 1 : 0), 40)}}); };

// ================================================================ ESCENA 1 — El hilo (10 s)
function escena1() {
    // regla 63: están cerca; él tiene la caja contra el pecho, la acerca a mitad de camino y ella la toma con las dos manos
    const T_DA = 2400, T_TOMA = 3400, T_HILO = 4600, T_TENSO = 7400, XQ = 230, XO = 490, YM = PISO - 232;
    const Q = {clave: "quien", x: XQ}, O = {clave: "otra", x: XO, espejo: true};
    const pos = (t) => (t < T_TOMA ? lerp2([XQ + 88, YM + 6], [(XQ + XO) / 2, YM - 4], ent(t, 500, T_DA)) : lerp2([(XQ + XO) / 2, YM - 4], [XO - 88, YM + 6], ent(t, T_TOMA, T_TOMA + 900)));
    const mQ = sostiene(Q, pos, (t) => 1 - ent(t, T_TOMA + 150, T_TOMA + 1200)), mO = sostiene(O, pos, (t) => ent(t, 1300, T_DA));
    const dedo = mas(mQ.d, 6, -4), borde = mas(pos, -40, -2);
    const cuelga = (t) => r1(70 * (1 - ent(t, T_HILO + 1200, T_TENSO)) + 4);
    const planos = [{dur: 10000, objs: (d) => [...terraza(d), caja("caja", d, pos),
        ...persP("otra", "otra", d, XO, PISO, {espejo: true, alcanza_d: mO.d, alcanza_i: mO.i, cara: [[0, "neutra"], [1500, "sorpresa"], [T_TOMA + 400, "alegre"]]}),
        ...persP("quien", "quien", d, XQ, PISO, {alcanza_d: mQ.d, alcanza_i: mQ.i, cara: [[0, "ilusion"], [T_TOMA + 1200, "alegre"]]}),
        ...hilo("hilo", d, dedo, borde, cuelga, (t) => ent(t, T_HILO, T_HILO + 900), temblor(T_TENSO, T_TENSO + 700)),
        nudo("nudo_dedo", d, dedo, (t) => t > T_HILO), vineta("vin_e", 0.5, [360, 760])],
        claves_cam: {x: [[0, 360], [3800, 360], [9600, 370]], y: [[0, 720], [3800, 730], [9600, 780]], zoom: [[0, 1.05], [3800, 1.1], [9600, 1.38]]}}];
    return arma("1. El hilo", planos, [sub("¿En qué momento un regalo\ndeja de ser un regalo?", 300, 3600), sub("Justo cuando, sin darnos cuenta,", 4200, 6400),
        sub("le dejamos un hilo\natado a nuestra mano.", 6500, 9700)]);
}

// ================================================================ ESCENA 2 — Esperar algo de vuelta (12 s)
// ella abre el regalo (una camisa) y la levanta; quien regalo mira con ilusion; el hilo va de la camisa a su pecho y vuelven chispas tibias
function escena2() {
    const A = 5200, B = 6800, XQ = 160, XO = 540, T_TAPA = 1200, T_CAMISA = 2600, T_ALZA = 4200;
    // ella tiene la caja con las dos manos contra el pecho (regla 63) y la levanta un poco para ver la camisa
    const O = {clave: "otra", x: XO, espejo: true};
    const cajaPos = (t) => [XO - 86, PISO - 226 - 26 * ent(t, T_ALZA, T_ALZA + 900)];
    const mO = sostiene(O, cajaPos, () => 1);
    const camisaPos = (t) => { const [x, y] = cajaPos(t); return [x, y - 30 - 30 * ent(t, T_CAMISA, T_CAMISA + 800)]; };   // asoma de la caja y queda apoyada
    const pecho = fija([XQ + 34, PISO - 300]);
    const objs = (d, t0) => {
        const tt = (f) => (t) => f(t + t0);
        const camisa = G("camisa", [0, 0], [P("camisa_f", curva([[-34, -24], [34, -24], [38, 22], [-38, 22]], 4), "#8ec4e8", {degradado: lin([-38, 0], [38, 0], [[0, "#5a8ab0"], [1, "#b8e0f8"]])}),
            P("camisa_cuello", [[-12, -24], [0, -12], [12, -24], [6, -28], [0, -20], [-6, -28]], "#e8f4fc"), R("camisa_botones", -1, -12, 1, 20, "#5a7a98")],
            {claves: {x: pista(d, (t) => r1(tt(camisaPos)(t)[0]), 40), y: pista(d, (t) => r1(tt(camisaPos)(t)[1]), 40), opacidad: pista(d, (t) => (t + t0 > T_CAMISA ? 1 : 0), 40)}});
        const tapa = G("tapa", [0, 0], [R("tapa_f", -44, -8, 44, 6, "#f4ecdc", {degradado: lin([0, -8], [0, 6], [[0, "#fff8ea"], [1, "#b8ab96"]])}), R("tapa_cinta", -6, -8, 6, 6, "#d8a63a")],
            {pivote: [0, 0], claves: {x: pista(d, (t) => r1(tt(cajaPos)(t)[0] + 60 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40), y: pista(d, (t) => r1(tt(cajaPos)(t)[1] - 34 - 50 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40),
                rotacion: pista(d, (t) => r1(30 * ent(t + t0, T_TAPA, T_TAPA + 900)), 40), opacidad: pista(d, (t) => r1((1 - ent(t + t0, T_TAPA + 600, T_TAPA + 1100)) * 100) / 100, 40)}});
        const extremo = (t) => { const [x, y] = tt(camisaPos)(t); return [x - 30, y]; };
        const cuelga = () => 40, sh = (l) => l.map(([a, g]) => [a - t0, g]);
        return [...living(d).filter((o) => !(t0 && /^cortina1/.test(o.nombre))), caja("caja", d, tt(cajaPos)), camisa, tapa,
            ...persP("otra", "otra", d, XO, PISO, {espejo: true, alcanza_d: tt(mO.d), alcanza_i: tt(mO.i), cara: sh([[-99999, "neutra"], [T_CAMISA, "sorpresa"], [T_ALZA, "alegre"]])}),
            ...persP("quien", "quien", d, XQ, PISO, {brazo_d: -8, cara: sh([[-99999, "ilusion"], [7000, "alegre"]])}),
            ...hilo("hilo", d, pecho, extremo, cuelga, (t) => (t + t0 > T_CAMISA + 300 ? 1 : 0)),
            chispa("chispa1", d, pecho, extremo, cuelga, 5400 - t0, 7000 - t0), chispa("chispa2", d, pecho, extremo, cuelga, 8200 - t0, 9800 - t0),
            resplandor("pecho_luz", pecho(0)[0], pecho(0)[1], 60, "255,120,110", 0.5, {claves: {opacidad: pista(d, (t) => { const u = t + t0; return r1(Math.max(0, Math.max(1 - Math.abs(u - 7100) / 600, 1 - Math.abs(u - 9900) / 600)) * 100) / 100; }, 50)}}),
            vineta("vin_e", 0.5, [360, 760])]; };
    const planos = [{dur: A, objs: (d) => objs(d, 0), claves_cam: {x: [[0, 360]], y: [[0, 700], [A - 1, 690]], zoom: [[0, 1.02], [A - 1, 1.07]]}},
        {dur: B, objs: (d) => objs(d, A), claves_cam: {x: [[0, 250], [B - 1, 240]], y: [[0, 760], [B - 1, 750]], zoom: [[0, 1.7], [B - 1, 1.85]]}}];
    return arma("2. Esperar algo de vuelta", planos, [sub("Es muy humano:", 300, 1600), sub("nos ilusiona verlo usado\ndelante nuestro,", 1700, 5000),
        sub("sentir el cariño de vuelta…", 5200, 7800), sub("o ese pequeño orgullo\nde haber sido nosotros.", 8000, 11800)]);
}

// ================================================================ ESCENA 3 — Cuando no sale como imaginábamos (19 s), SIN hilo (regla 56)
// quien regalo mira desde un costado: le incomoda que lo pase, le duele que lo venda; al final vuelve y se lo lleva
function escena3() {
    const A = 6300, B = 5600, CC = 7700;   // fase 7: el living empieza antes para que «Y a veces…» y el tirón coincidan con la voz
    // regla 63: se la pasan de mano en mano, de cerca y con los codos doblados
    const corte1 = (d) => { const XO = 300, XT = 545, paso = (t) => r1(60 * ent(t, 3300, 5200));
        const O = {clave: "otra", x: XO}, T = {clave: "tercera", x: XT, espejo: true, mueve: paso};
        const p = pase(O, T, {ext: [1500, 2500], recibe: [900, 2500], lleva: [2700, 3500]});
        return [...plaza(d), ...persP("quien", "quien_lejos", d, 70, 1000, {e: 1.35, cara: [[0, "neutra"], [2600, "duda"]]}), caja("caja", d, p.pos),
            ...persP("tercera", "tercera", d, XT, PISO, {espejo: true, alcanza_d: p.b.d, alcanza_i: p.b.i, mueve: paso, cara: [[0, "sorpresa"], [2400, "alegre"]]}),
            ...persP("otra", "otra", d, XO, PISO, {alcanza_d: p.a.d, alcanza_i: p.a.i, cara: "alegre"}), vineta("vin_e", 0.5)]; };
    // él le da los billetes (ella los toma con la otra mano) y después ella le pasa la caja
    const corte2 = (d) => { const XO = 305, XC = 550, YM = PISO - 232, BM = [(XO + XC) / 2, YM - 30];
        const O = {clave: "otra", x: XO}, Cm = {clave: "compra", x: XC, espejo: true};
        const p = pase(O, Cm, {ext: [2300, 3200], recibe: [2500, 3200], lleva: [3400, 4200]});
        const restC = (t) => reposo("compra", XC, PISO, {espejo: true}), restO = (t) => reposo("otra", XO, PISO);
        const compraD = (t) => (t < 1900 ? lerp2(restC(t), BM, ent(t, 400, 1500)) : lerp2(BM, p.b.d(t), ent(t, 1900, 2900)));
        const otraI = (t) => lerp2(lerp2(restO(t), [BM[0] - 6, BM[1] + 4], ent(t, 1000, 1700)), [restO(t)[0] - 4, restO(t)[1]], ent(t, 2000, 2800));
        const billete = (t) => (t < 1850 ? mas(compraD, -8, -8)(t) : mas(otraI, 6, -8)(t));
        return [...esquina(d).filter((o) => !/^tacho/.test(o.nombre)), ...persP("quien", "quien_lejos", d, 95, 1000, {e: 1.35, cara: [[0, "duda"], [3000, "triste"]]}), caja("caja", d, p.pos),
            ...persP("compra", "compra", d, XC, PISO, {espejo: true, alcanza_d: compraD, alcanza_i: p.b.i, cara: "neutra"}),
            ...persP("otra", "otra", d, XO, PISO, {alcanza_d: p.a.d, alcanza_i: otraI, cara: [[0, "triste"], [3600, "duda"]]}),
            G("billetes", [0, 0], [R("billete1", -16, -8, 16, 8, "#6a9a6a", {degradado: lin([-16, 0], [16, 0], [[0, "#4a7a4a"], [1, "#9ac89a"]])}), R("billete2", -14, -4, 18, 10, "#7aaa7a")],
                {claves: {x: pista(d, (t) => r1(billete(t)[0]), 40), y: pista(d, (t) => r1(billete(t)[1]), 40), opacidad: pista(d, (t) => (t > 1200 ? 1 : 0), 40)}}),
            vineta("vin_e", 0.55)]; };
    // quien regalo entra, le saca la caja de las manos y se la lleva; ella se queda con las manos vacias y el living se enfria
    const corte3 = (d) => { const XO = 520, XQ = 120, T_LLEGA = 1800, T_TOMA = 3500, T_VA = 4300, YM = PISO - 232;
        const entra = (t) => r1(170 * ent(t, 200, T_LLEGA) - 190 * ent(t, T_VA, T_VA + 1800));
        const Q = {clave: "quien", x: XQ, mueve: entra}, O = {clave: "otra", x: XO, espejo: true};
        const pos = (t) => lerp2([XO - 86, YM + 6], [XQ + entra(t) + 86, YM + 6], ent(t, T_TOMA, T_TOMA + 600));
        const mQ = sostiene(Q, pos, (t) => ent(t, T_LLEGA - 300, T_TOMA)), mO = sostiene(O, pos, (t) => 1 - ent(t, T_TOMA + 200, T_TOMA + 1300));
        const frio = pista(d, (t) => r1(0.5 * ent(t, T_TOMA, T_TOMA + 1600) * 100) / 100, 50);
        return [...living(d), caja("caja", d, pos),
            ...persP("otra", "otra", d, XO, PISO, {espejo: true, alcanza_d: mO.d, alcanza_i: mO.i, cara: [[0, "neutra"], [T_LLEGA, "sorpresa"], [T_TOMA + 600, "triste"]]}),
            ...persP("quien", "quien", d, XQ, PISO, {alcanza_d: mQ.d, alcanza_i: mQ.i, mueve: entra, camina: false, cara: [[0, "duda"], [T_TOMA, "neutra"]]}),
            R("frio", -400, -400, 1120, 1700, "#0a1838", {mezcla: "multiplicar", claves: {opacidad: frio}}), vineta("vin_e", 0.6)]; };
    const planos = [{dur: A, objs: corte1, de: [360, 720, 1.0], a: [380, 720, 1.05]}, {dur: B, objs: corte2, de: [380, 720, 1.05], a: [370, 730, 1.1]},
        {dur: CC, objs: corte3, de: [360, 710, 1.0], a: [340, 720, 1.06]}];
    return arma("3. Cuando no sale como imaginábamos", planos, [sub("Por eso nos incomoda cuando\nel otro ya tenía uno", 300, 3300),
        sub("y decide pasárselo\na alguien más,", 3400, 6200), sub("o nos duele\nsi lo vende por necesidad.", 6500, 11900),
        sub("Y a veces, cuando no se cumplen\nlas expectativas,", 12000, 15200), sub("algunos tiran del hilo…", 15300, 16900), sub("y lo piden de vuelta.", 17100, 18900)]);
}

// ================================================================ ESCENA 4 — La pregunta: el regalo vuelve como un yo-yo (12 s)
// fondo nocturno limpio; él le tiende la caja, el hilo se estira… y la caja vuelve a su mano antes de llegar a las de ella
function escena4() {
    const XQ = 95, XO = 625, TIROS = [[1500, 0.7], [4200, 0.82], [6900, 0.88], [9700, 0.92]];
    const tiro = (t) => { let u = 0; for (const [t0, a] of TIROS) u = Math.max(u, a * ent(t, t0, t0 + 480) * (1 - ent(t, t0 + 640, t0 + 1000))); return u; };
    // regla 63: él tiene la caja a la altura del pecho y la lanza con un movimiento corto del antebrazo; ella espera con las manos adelante
    const YM = PISO - 232, empuja = (t) => { let u = 0; for (const [t0] of TIROS) u = Math.max(u, ent(t, t0 - 120, t0 + 200) * (1 - ent(t, t0 + 260, t0 + 700))); return u; };
    const Q = {clave: "quien", x: XQ}, O = {clave: "otra", x: XO, espejo: true};
    const enQ = (t) => [XQ + 92 + 26 * empuja(t), YM + 6 - 10 * empuja(t)], enO = (t) => [XO - 120 - 22 * tiro(t), YM + 2];
    const pos = (t) => { const [ax, ay] = enQ(t), [bx, by] = enO(t), u = tiro(t); return [ax + (bx - ax) * u, ay + (by - ay) * u - 30 * Math.sin(u * Math.PI)]; };
    const mQ = sostiene(Q, enQ, () => 1), mO = sostiene(O, enO, () => 1);
    const dedo = mas(mQ.d, 6, -4), borde = mas(pos, -40, -2);
    const caraO = [[0, "neutra"], ...TIROS.flatMap(([t0]) => [[t0 + 200, "ilusion"], [t0 + 760, "triste"]])];
    const planos = [{dur: 12000, objs: (d) => [...fondoBalanza(d), resplandor("luz_centro", 360, 760, 360, V.calido, 0.12), caja("caja", d, pos),
        ...persP("otra", "otra", d, XO, PISO, {espejo: true, alcanza_d: mO.d, alcanza_i: mO.i, cara: caraO}),
        ...persP("quien", "quien", d, XQ, PISO, {alcanza_d: mQ.d, alcanza_i: (t) => reposo("quien", XQ, PISO), cara: [[0, "neutra"], [9000, "duda"]]}),
        ...hilo("hilo", d, dedo, borde, (t) => r1(30 * (1 - Math.min(1, tiro(t) / 0.6)) + 2)), nudo("nudo_dedo", d, dedo, () => true)],
        claves_cam: {x: [[0, 360]], y: [[0, 760], [11999, 750]], zoom: [[0, 1.05], [11999, 1.15]]}}];
    return arma("4. La pregunta", planos, [sub("Pero vale la pena preguntarse:", 300, 2400), sub("si algo tiene que volver\nhacia nosotros", 2500, 5000),
        sub("—aunque sea admiración—,", 5100, 6800), sub("¿estamos regalando del todo…", 7000, 9300), sub("o esperando algo a cambio?", 9500, 11800)]);
}

// ================================================================ ESCENA 5 — Soltar el hilo (20,5 s)
function escena5() {
    const A = 7000, B = 3500, CC = 3700, D = 6600;   // fase 7: +300 ms para que termine la voz
    // 1) terraza: ella tiene la caja; el hilo va de la caja a la mano de él. En «y soltar» él abre la mano: el hilo se suelta de su mano,
    //    se recoge hacia la caja y la caja enciende su luz
    const corte1 = (d) => { const XQ = 150, XO = 545, T_SUELTA = 4300;
        // ella tiene la caja contra el pecho; él tiene la mano adelante con el hilo, doblando el codo, y al soltar la baja (regla 63)
        const O = {clave: "otra", x: XO, espejo: true}, pos = fija([XO - 86, PISO - 226]), mO = sostiene(O, pos, () => 1), borde = mas(pos, -40, -2);
        const mQ = (t) => lerp2([XQ + 92, PISO - 262], reposo("quien", XQ, PISO), ent(t, T_SUELTA + 300, T_SUELTA + 1500));
        const dedo = (t) => { const [x, y] = mQ(t), u = ent(t, T_SUELTA, T_SUELTA + 900); return [x + 6 + 40 * u, y - 4 + 60 * u]; };
        const vis = (t) => 1 - ent(t, T_SUELTA + 100, T_SUELTA + 1200);
        return [...terraza(d), caja("caja", d, pos, {brillo: (t) => ent(t, T_SUELTA + 600, T_SUELTA + 2200)}),
            ...persP("otra", "otra", d, XO, PISO, {espejo: true, alcanza_d: mO.d, alcanza_i: mO.i, cara: [[0, "neutra"], [T_SUELTA + 900, "alegre"]]}),
            ...persP("quien", "quien", d, XQ, PISO, {alcanza_d: mQ, cara: [[0, "duda"], [T_SUELTA + 700, "alegre"]]}),
            ...hilo("hilo", d, borde, dedo, (t) => r1(8 + 50 * ent(t, T_SUELTA, T_SUELTA + 900)), vis), nudo("nudo_dedo", d, dedo, (t) => t < T_SUELTA + 150),
            vineta("vin_e", 0.5, [360, 760])]; };
    const corte2 = (d) => [...living(d), G("mesa_g", [0, 0], [mesa("mesa", d, 360, 1040, 1.1)], {claves: {opacidad: op(d, (t) => ent(t, 500, 1400))}}),
        G("caja_g", [0, 0], [caja("caja", d, [360, 820], {brillo: () => 1})], {claves: {opacidad: op(d, (t) => 1 - ent(t, 500, 1200))}}),
        ...persP("madre", "madre", d, 150, PISO, {brazo_d: -30, cara: [[0, "sorpresa"], [1300, "alegre"]]}),
        ...persP("nena", "nena", d, 575, PISO, {espejo: true, brazo_d: (t) => -20 - 50 * ent(t, 1600, 2300), cara: [[0, "ilusion"], [1500, "risa"]]}),
        vineta("vin_e", 0.45, [360, 760])];
    const corte3 = (d) => { const XO = 275, XT = 520;
        const p = pase({clave: "otra", x: XO}, {clave: "tercera", x: XT, espejo: true}, {ext: [200, 1100], recibe: [100, 1100], lleva: [1300, 2100]});
        return [...plaza(d), caja("caja", d, p.pos, {brillo: () => 1}),
            ...persP("tercera", "tercera", d, XT, PISO, {espejo: true, alcanza_d: p.b.d, alcanza_i: p.b.i, cara: [[0, "sorpresa"], [1800, "risa"]]}),
            ...persP("otra", "otra", d, XO, PISO, {alcanza_d: p.a.d, alcanza_i: p.a.i, cara: "alegre"}), vineta("vin_e", 0.5)]; };
    const corte4 = (d) => [...esquina(d), caja("caja", d, [300, 822], {brillo: (t) => 1 - ent(t, 1200, 5200)}),
        R("frio", -400, -400, 1120, 1700, "#0a1838", {mezcla: "multiplicar", claves: {opacidad: op(d, (t) => 0.45 * ent(t, 2400, 5800))}})];
    const planos = [{dur: A, objs: corte1, claves_cam: {x: [[0, 340], [4000, 345], [A - 1, 330]], y: [[0, 740], [A - 1, 750]], zoom: [[0, 1.2], [4000, 1.28], [A - 1, 1.45]]}},
        {dur: B, objs: corte2, de: [360, 760, 1.02], a: [360, 770, 1.1]},
        {dur: CC, objs: corte3, de: [380, 720, 1.0], a: [390, 720, 1.05]},
        {dur: D, objs: corte4, de: [300, 820, 1.3], a: [300, 840, 1.55]}];
    return arma("5. Soltar el hilo", planos, [sub("Quizá regalar de verdad\nes pensar en lo que el otro necesita…", 300, 4200), sub("y soltar.", 4400, 6800),
        sub("Si lo vende por necesidad,\nle ayudó.", 7200, 10300), sub("Si lo pasa a otro,\nsiguió haciendo bien.", 10700, 14100),
        sub("Lo único que de verdad da pena\nes que termine en la basura,", 14300, 17600), sub("cuando a alguien más\npodía servirle.", 17800, 20300)]);
}

// ================================================================ ESCENA 6 — Ver a alguien feliz (29 s), la plaza DE DÍA (regla 61)
// gente de la plaza: una pareja que pasea, dos vecinas que charlan junto al banco, una nena que saluda junto a las hamacas
const gentePlaza = (d) => [
    ...persP("nena", "p_nena", d, 205, 800, {e: 0.7, brazo_d: (t) => -150 + 20 * Math.sin(t / 220), cara: "risa"}),
    ...persP("tercera", "p_pasea1", d, 330, 770, {e: 0.62, camina: true, per: 1100, mueve: (t) => -0.03 * t, espejo: true, cara: "alegre"}),
    ...persP("otra", "p_pasea2", d, 372, 770, {e: 0.6, camina: true, per: 1050, mueve: (t) => -0.03 * t, espejo: true, cara: "risa"}),
    ...persP("madre", "p_vecina1", d, 495, 970, {e: 0.9, brazo_d: (t) => -30 - 12 * Math.sin(t / 400), cara: "alegre"}),
    ...persP("compra", "p_vecina2", d, 592, 970, {e: 0.9, espejo: true, cara: "risa"})];
// velo oscuro en la franja de los subtitulos (el texto no tiene contorno: sobre el dia claro no se leia)
const veloSub = () => R("velo_sub", -400, 1170, 1400, 1800, "rgba(10,20,10,0.55)", {degradado: lin([0, 1170], [0, 1420], [[0, "rgba(10,20,10,0)"], [0.45, "rgba(10,20,10,0.45)"], [1, "rgba(10,20,10,0.6)"]])});
function escena6() {
    const A = 7600, B = 7000, CC = 14400;
    const corte1 = (d) => { const v = 0.085, e = 1.25, x = (t) => 40 + v * t;
        return [...plazaDia(d), ...gentePlaza(d), ...ciclistaP("nino", d, x, 1110, e, rueda(v, e)), veloSub()]; };
    // regla 65: manos de verdad (puño, palma, dedos, pulgar con la moneda), que entran en diagonal; distintas personas
    // (un niño, una abuela con reloj, alguien con un billete doblado); de dia, sobre una mesa con mantel
    const corte2 = (d) => { const FX = 360, FY = 700, FE = 1.5, ranura = [FX, FY - 70 * FE], MESA = FY + 132 * FE;
        const gente6 = [
            {piel: "#f0c8a0", manga: "#3a6ab8"}, {piel: "#8a5a3a", manga: "#d8b04a", billete: true}, {piel: "#e8c8a8", manga: "#7a5aa8", reloj: true, moneda: "#c0c4cc"},
            {piel: "#c89068", manga: "#c8584a", e: 1.5}, {piel: "#a8704a", manga: "#4a8a5a"}, {piel: "#f4d4b4", manga: "#e8e2d4", reloj: true}, {piel: "#6a4028", manga: "#4a4e5a", moneda: "#c0c4cc"}];
        const manos = gente6.map((g, k) => { const t0 = 300 + k * 900, lado = k % 2 ? 1 : -1, ang = lado * (28 + 6 * (k % 3)), e = (g.e || 2.1);
            const L = 520, sx = FX + lado * L * Math.sin(Math.abs(ang) * Math.PI / 180) + lado * 60, sy = ranura[1] - 40 - L * Math.cos(ang * Math.PI / 180);
            const llega = (t) => ent(t, t0, t0 + 700) - ent(t, t0 + 1150, t0 + 1850);
            // la mano queda arriba de la ranura, un poco hacia su lado; los dedos apuntan a la ranura
            const qx = FX + lado * 24, qy = ranura[1] - 38 * e;
            const hx = (t) => r1(sx + (qx - sx) * llega(t)), hy = (t) => r1(sy + (qy - sy) * llega(t));
            const SUELTA = t0 + 820, caida = (t) => ent(t, SUELTA, SUELTA + 300);
            const rad = ang * Math.PI / 180, ox = (-Math.sin(rad) * 26 + Math.cos(rad) * 2) * e, oy = (Math.cos(rad) * 26 + Math.sin(rad) * 2) * e;
            const tiene = pista(d, (t) => (t < SUELTA ? 1 : 0), 40);
            return [G(`mano${k}`, [0, 0], [G(`mano${k}_g`, [0, 0], manoCerca(`mano${k}`, g.piel, g.manga, {...g, tieneMoneda: tiene}), {pivote: [0, 0], rotacion: ang, escala: e})],
                    {claves: {x: pista(d, hx, 40), y: pista(d, hy, 40)}}),
                g.billete
                    ? R(`moneda${k}`, -7, -16, 7, 16, "#6a9a6a", {claves: {x: pista(d, (t) => r1(hx(t) + ox + (ranura[0] - hx(t) - ox) * caida(t)), 40),
                        y: pista(d, (t) => r1(hy(t) + oy + (ranura[1] - hy(t) - oy) * caida(t)), 40), opacidad: pista(d, (t) => (t >= SUELTA && t < SUELTA + 300 ? 1 : 0), 40)}})
                    : C(`moneda${k}`, 0, 0, 8 * e, g.moneda || "#e0b84a", 12, {claves: {x: pista(d, (t) => r1(hx(t) + ox + (ranura[0] - hx(t) - ox) * caida(t)), 40),
                        y: pista(d, (t) => r1(hy(t) + oy + (ranura[1] - hy(t) - oy) * caida(t)), 40), opacidad: pista(d, (t) => (t >= SUELTA && t < SUELTA + 300 ? 1 : 0), 40)}})]; }).flat();
        return [...fondoFrasco(d, MESA), resplandor("frasco_halo", FX, FY + 40, 300, V.calido, 0.18), frasco("frasco", d, FX, FY, (t) => 0.2 + 0.75 * ent(t, 900, 6800), FE), ...manos,
            R("velo_frasco", -400, 940, 1120, 1700, "rgba(10,20,10,0.5)", {degradado: lin([0, 940], [0, 1120], [[0, "rgba(10,20,10,0)"], [1, "rgba(10,20,10,0.6)"]])})]; };
    // la camara se abre: el niño cruza; a un costado, alguien con las manos en los bolsillos lo mira de frente (regla 60) y sonrie
    const corte3 = (d) => { const v = 0.08, e = 1.4, x = (t) => -120 + v * t;
        return [...plazaDia(d), ...gentePlaza(d), ...ponP(frente("mira", "mira", {bolsillos: true, mira: -1, gesto: "paz"}), 620, 1040, {e: 1.6}),
            ...ciclistaP("nino", d, x, 1150, e, rueda(v, e)), veloSub()]; };
    const planos = [{dur: A, objs: corte1, claves_cam: {x: [[0, 220], [A - 1, 600]], y: [[0, 950], [A - 1, 940]], zoom: [[0, 1.45], [A - 1, 1.5]]}},
        {dur: B, objs: corte2, de: [360, 660, 1.15], a: [360, 670, 1.25]},
        {dur: CC, objs: corte3, claves_cam: {x: [[0, 120], [4500, 330], [10000, 400], [CC - 1, 410]], y: [[0, 1000], [4500, 980], [10000, 850], [CC - 1, 850]],
            zoom: [[0, 1.55], [4500, 1.5], [10000, 0.98], [CC - 1, 0.98]]}}];
    return arma("6. Ver a alguien feliz", planos, [subDia("Porque lo más hermoso de un regalo\nes simplemente ver a esa persona feliz", 300, 4500),
        subDia("porque le hizo mucho bien.", 4600, 7400), subDia("Tal vez no vino de una sola mano,", 7800, 10400),
        subDia("sino de muchos que hicieron\nuna colecta con esfuerzo.", 10500, 14400), subDia("O tal vez ni siquiera pudiste\naportar nada porque no tenías…", 14900, 19600),
        subDia("y aun así, ver desde lejos a un niño\nestrenando su primera bicicleta", 20100, 25200), subDia("te llena el corazón igual.", 25300, 28700)]);
}

// ================================================================ ESCENA 7 — Sin remitente: la cuenta pagada en el almacén (21 s)
// 1) adentro: él le paga al almacenero sin decir nada y se va; la madre, detras, cuenta monedas y no lo ve
// 2) ella intenta devolver el pan dulce porque no le alcanza; el almacenero se lo devuelve: «Ya está pagado»; ella mira hacia la puerta y no hay nadie
// 3) afuera: la vidriera encendida (adentro, ella y la nena felices) y él que se aleja por la vereda con las manos en los bolsillos; «Felices fiestas»
function escena7() {
    const A = 7000, B = 7000, CC = 7000, XA = 585;
    const monedas = (n, d, m) => G(n, [0, 0], [C(n + "_1", -4, 0, 4, "#e0b84a", 8), C(n + "_2", 4, 2, 4, "#c0c4cc", 8), C(n + "_3", 0, -4, 4, "#e0b84a", 8)],
        {claves: {x: pista(d, (t) => r1(m(t)[0] + 6), 40), y: pista(d, (t) => r1(m(t)[1] - 8), 40)}});
    const corte1 = (d) => { const XQ = 290, XM = 70, XN = -15, T_PAGA = 1000, T_VUELTA = 2700, T_ANDA = 2900, T_AVANZA = 4300, ENCUENTRO = [440, 798];
        // regla 63: las manos se encuentran sobre el mostrador, con los codos doblados
        const mQ = (t) => lerp2(lerp2(reposo("quien", XQ, PISO), ENCUENTRO, ent(t, 300, T_PAGA)), reposo("quien", XQ, PISO), ent(t, T_PAGA + 500, T_PAGA + 1300));
        const mA = (t) => lerp2(lerp2(reposo("almacenero", XA, PISO, {espejo: true}), [ENCUENTRO[0] + 18, ENCUENTRO[1] + 2], ent(t, 500, T_PAGA + 100)), reposo("almacenero", XA, PISO, {espejo: true}), ent(t, T_PAGA + 900, T_PAGA + 1700));
        const billete = (t) => (t < T_PAGA + 300 ? mas(mQ, 10, -6)(t) : mas(mA, -8, -6)(t));
        const avanza = (t) => r1(140 * ent(t, T_AVANZA, T_AVANZA + 1500));
        // la madre cuenta monedas en la palma, con el codo doblado
        const mM = (t) => [XM + avanza(t) + 62, PISO - 250 + 4 * Math.sin(t / 260)];
        return [...almacenDentro(d),
            ...persP("quien", "quien", d, XQ, PISO, {alcanza_d: mQ, cara: [[0, "neutra"], [T_PAGA + 600, "alegre"]], visible: (t) => t < T_VUELTA}),
            ...persP("quien", "quien_va", d, XQ, PISO, {espejo: true, bolsillos: true, camina: true, per: 1000, mueve: (t) => -0.095 * Math.max(0, t - T_ANDA), cara: "alegre", visible: (t) => t >= T_VUELTA}),
            ...persP("nena", "nena", d, XN, PISO, {brazo_d: -20, mueve: avanza, cara: [[0, "neutra"], [T_AVANZA, "ilusion"]]}),
            ...persP("madre", "madre", d, XM, PISO, {alcanza_d: mM, mueve: avanza, cara: "duda"}), monedas("monedas", d, mM),
            ...persP("almacenero", "almacenero", d, XA, PISO, {espejo: true, alcanza_d: mA, cara: [[0, "neutra"], [T_PAGA + 400, "alegre"]]}),
            G("billete", [0, 0], [R("billete_f", -14, -7, 14, 7, "#6a9a6a", {degradado: lin([-14, 0], [14, 0], [[0, "#4a7a4a"], [1, "#9ac89a"]])})],
                {claves: {x: pista(d, (t) => r1(billete(t)[0]), 40), y: pista(d, (t) => r1(billete(t)[1]), 40), opacidad: pista(d, (t) => (t > 300 && t < T_PAGA + 1500 ? 1 : 0), 40)}}),
            ...mostrador(), ...compras(), panDulce("pan_dulce", d, [432, 846]), vineta("vin_e", 0.45, [360, 800])]; };
    // ella le acerca el pan dulce (no le alcanza); él lo toma, «Ya está pagado», y se lo devuelve a las manos; ella lo abraza y mira a la puerta
    const corte2 = (d) => { const XM = 310, XN = 230, T_DEVUELVE = 1200, T_PAGADO = 2400, T_MIRA = 4600, ENC = [452, 800];
        const enPecho = (t) => (t < T_MIRA ? [XM + 66, PISO - 262] : [XM - 66, PISO - 262]);
        const pan = (t) => (t < T_PAGADO + 300 ? lerp2(enPecho(t), ENC, ent(t, T_DEVUELVE, T_DEVUELVE + 900)) : lerp2(ENC, enPecho(t), ent(t, T_PAGADO + 300, T_PAGADO + 1100)));
        const M = {clave: "madre", x: XM}, MM = {clave: "madre", x: XM, espejo: true}, Al = {clave: "almacenero", x: XA, espejo: true};
        const mM = sostiene(M, pan, () => 1, {lado: 20, alto: -12}), mMM = sostiene(MM, pan, () => 1, {lado: 20, alto: -12});
        const mA = sostiene(Al, pan, (t) => ent(t, T_DEVUELVE + 300, T_DEVUELVE + 900) * (1 - ent(t, T_PAGADO + 700, T_PAGADO + 1500)), {lado: 20, alto: -12});
        const globo = (t) => (t > T_PAGADO && t < T_PAGADO + 2600 ? 1 : 0);
        return [...almacenDentro(d), panDulce("pan_dulce", d, pan),
            ...persP("nena", "nena", d, XN, PISO, {brazo_d: (t) => -20 - 110 * ent(t, T_PAGADO + 800, T_PAGADO + 1300), cara: [[0, "triste"], [T_PAGADO + 300, "sorpresa"], [T_PAGADO + 900, "risa"]]}),
            ...persP("madre", "madre", d, XM, PISO, {alcanza_d: mM.d, alcanza_i: mM.i, cara: [[0, "triste"], [T_PAGADO + 200, "sorpresa"]], visible: (t) => t < T_MIRA}),
            ...persP("madre", "madre_mira", d, XM, PISO, {espejo: true, alcanza_d: mMM.d, alcanza_i: mMM.i, cara: [[0, "sorpresa"], [T_MIRA + 700, "alegre"]], visible: (t) => t >= T_MIRA}),
            ...persP("almacenero", "almacenero", d, XA, PISO, {espejo: true, alcanza_d: mA.d, alcanza_i: mA.i, cara: [[0, "neutra"], [T_PAGADO - 200, "alegre"]]}),
            ...mostrador(), ...compras(),
            // el globo de «Ya está pagado» (el texto va en dialogos, pegado a la pantalla: la camara de este plano no se mueve)
            G("globo", [0, 0], [E("globo_f", 480, 560, 100, 40, "#fffaf0"), P("globo_cola", [[520, 590], [548, 592], [572, 640]], "#fffaf0")], {claves: {opacidad: pista(d, globo, 40)}}),
            vineta("vin_e", 0.45, [420, 800])]; };
    const corte3 = (d) => { const dentro = [...persP("almacenero", "f_almacenero", d, 500, 1000, {e: 0.95, espejo: true, cara: "alegre", brazo_d: -30}),
            ...persP("madre", "f_madre", d, 300, 1000, {e: 0.95, cara: "risa", brazo_d: -50}), ...persP("nena", "f_nena", d, 230, 1000, {e: 0.95, cara: "risa", brazo_d: (t) => -140 + 20 * Math.sin(t / 240)})];
        return [...almacenFuera(d, dentro), ...persP("quien", "quien_vereda", d, 560, 1120, {e: 1.55, espejo: true, bolsillos: true, camina: true, per: 1100, mueve: (t) => -0.065 * t, cara: "alegre"})]; };
    // "Ya está pagado": pantalla [0.5 + (480-420)*1.45/720, 0.5 + (560-800)*1.45/1280] con la camara fija del plano 2
    const globoTexto = {estilo: "texto", texto: "Ya está pagado.", desde: A + 2400, hasta: A + 5000, en: {cuadro: [0.621, 0.228]}, tamano: 30, color: "#2a1a10", alinear: "centro", vertical: "centro",
        velocidad: 0, entrada: 120, fuente: "sans"};
    const planos = [{dur: A, objs: corte1, de: [360, 790, 1.0], a: [360, 790, 1.04]}, {dur: B, objs: corte2, de: [420, 800, 1.45], a: [420, 800, 1.45]},
        {dur: CC, objs: corte3, de: [360, 820, 1.0], a: [340, 800, 0.95]}];
    return arma("7. Sin remitente", planos, [sub("Por eso el regalo más libre\nes el que llega en el anonimato,", 300, 4400), sub("sin firma y sin hilo.", 4500, 6800),
        sub("¿Te suena esa frase de Jesús:", 7200, 9300), globoTexto, sub("«que no sepa tu mano izquierda\nlo que hace tu derecha»?", 9400, 13600),
        sub("Quizá, en el fondo,\ntambién nos invitaba a esto.", 14000, 17600),
        texto("Felices fiestas", 18000, 21000, 0.17, 70, {color: "#ffe6b8", resplandor: 22, entrada: 900, sombra: "rgba(2,2,2,0.9)"})]);
}

const salida = {"escena1.json": escena1(), "escena2.json": escena2(), "escena3.json": escena3(), "escena4.json": escena4(), "escena5.json": escena5(), "escena6.json": escena6(), "escena7.json": escena7()};
for (const [f, e] of Object.entries(salida)) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms,", e.objetos.length, "objetos"); }
