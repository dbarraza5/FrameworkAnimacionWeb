// Enfield, fase 5: escenas 6 a 9 (guion_enfield.md). Primera persona. Sin sonido todavia: "toc", "(voz ronca)" y "(roce)"
// en pantalla marcan los sonidos y se quitan en la fase de audio.
import {OJO, texto, tramo, pasa, azar, K} from "./base.mjs";
import {escenaPOV, sub, ruido, paso, por} from "./pov.mjs";
import {pasillo, cuartoNinas, fondoNegro, puerta, escoba, silla, PASILLO} from "./casa.mjs";
import {grabadora, visor, flash, negro, rendija, tinte} from "./pantalla.mjs";
import {ninaEspaldas, ninaSombra} from "./figuras.mjs";
const G = 180 / Math.PI;
const mirar = (c, o, baja = 9) => ({gy: (t) => { const [cx, , cz] = c(t), [ox, , oz] = o(t); return Math.atan2(ox - cx, oz - cz) * G; },
    gx: (t) => { const [cx, cy, cz] = c(t), [ox, oy, oz] = o(t); return Math.atan2(-(oy - cy), Math.hypot(ox - cx, oz - cz)) * G + baja; }});
const toc = (l, fy = 0.3, txt = "toc") => l.map((t, i) => texto(txt, t + 20, t + 800, fy + (i % 3) * 0.035, 28, {color: "#a8a090", fuente: "serif", entrada: 0}));
const pila = (t) => 0.96 + 0.04 * Math.sin(t / 37) * Math.sin(t / 113);
// visible solo entre a y b
const solo = (o, a, b) => ({...o, claves: {...(o.claves || {}), opacidad: a > 0 ? [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]] : [[0, 1, "mantener"], [b, 0, "mantener"]]}});
// aguja del vumetro: reposo con un temblor minimo; picos en los golpes y "voz" entre tramos
const vumetro = (dur, sem, {golpes = [], voz = []}) => { const z = azar(sem), k = [];
    for (let t = 0; t <= dur; t += 100) {
        let v = -36 + z() * 4;
        for (const g of golpes) if (t >= g && t < g + 600) v = Math.max(v, 34 - (t - g) / 600 * 60);
        for (const [a, b] of voz) if (t >= a && t < b) v = Math.max(v, -22 + z() * 40 * (Math.sin((t - a) / 260) > -0.3 ? 1 : 0.3));
        k.push([t, Math.round(v), "suave"]); }
    return k; };
// contador de vueltas de la grabadora (texto sobre las ruedas del contador)
const contador = (n, a, b) => texto(n, a, b, 0.888, 17, {en: {cuadro: [0.714, 0.888]}, color: "#16140f", fuente: "sans", sombra: "rgba(0,0,0,0)", resplandor: 0, entrada: 0});
const LUNA = {direccion: [0.1, 0.4, 1], intensidad: 0.75, ambiente: 0.5, cartones: true};

// =============================================================== 6. Los investigadores (19 s) — tres noches con la grabadora
{
    const DUR = 19000, N2 = 6000, N3 = 11000, KN = [8600, 12600, 13500, 15000, 15350], tiembla = ruido(66, DUR);
    const C = (t) => [t < N2 ? -40 : t < N3 ? 40 : -10, -272 + 2 * Math.sin(t / 3400 * 6.28), t < N2 ? -60 : t < N3 ? -20 : -50];
    const O = (t) => t < N2 ? por([[0, -20, -200, 420], [N2, 20, -210, 420]])(t)
        : t < N3 ? por([[N2, 60, -220, 420], [8600, 60, -220, 420], [9000, -150, -250, 300], [9900, -150, -250, 300], [10600, 40, -220, 420], [N3, 40, -220, 420]])(t)
        : por([[N3, 0, -200, 420], [12600, 0, -200, 420], [13100, -280, -260, 230], [DUR, -280, -262, 232]])(t);
    const m = mirar(C, O, 0);
    escenaPOV({n: 6, nombre: "6. Los investigadores", dur: DUR, luz: null,
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 0.6 * tiembla(t), gx: (t) => m.gx(t) + 0.4 * tiembla(t + 700), gz: (t) => 0.3 * Math.sin(t / 2600)},
        temblor: KN.map((t) => ({desde: t, hasta: t + 220, amplitud: 2})),
        luzEscena: LUNA,
        lugares: () => [fondoNegro(), ...cuartoNinas({})],
        pantalla: () => [negro("penumbra", [[0, 0.42]]), ...grabadora("graba", {dur: DUR, vu: vumetro(DUR, 61, {golpes: KN})}),
            negro("fundido", K([0, 1, "lineal"], [600, 0, "mantener"], [N2 - 600, 0, "lineal"], [N2, 1, "lineal"], [N2 + 500, 0, "mantener"], [N3 - 600, 0, "lineal"], [N3, 1, "lineal"], [N3 + 500, 0, "mantener"], [DUR - 700, 0, "lineal"], [DUR, 1]))],
        dialogos: [sub("Dos investigadores de lo paranormal\npasaron meses en esa casa.", 900, 5200), sub("Grabaron noche tras noche.", 6700, 10200),
            sub("Según ellos, los golpes\nllegaron a contestar preguntas.", 15900, 18300),
            contador("0 1 2", 500, N2 - 500), contador("1 8 4", N2 + 400, N3 - 500), contador("3 4 7", N3 + 400, DUR - 600), ...toc(KN)]});
}

// =============================================================== 7. La voz (16 s) — la grabadora; al fondo, la nina de espaldas
{
    const DUR = 16000, VOZ = [[3200, 6000], [6500, 9400], [9900, 11800]], tiembla = ruido(77, DUR);
    const C = (t) => [-30 + 40 * tramo(t, 0, DUR), -272 + 2 * Math.sin(t / 3400 * 6.28), -40 + 80 * tramo(t, 0, DUR)];
    const m = mirar(C, () => [190, -175, 320], 0);
    escenaPOV({n: 7, nombre: "7. La voz", dur: DUR, luz: null,
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 0.5 * tiembla(t), gx: (t) => m.gx(t) + 0.4 * tiembla(t + 500), gz: (t) => 0.3 * Math.sin(t / 2600)},
        luzEscena: LUNA,
        lugares: () => [fondoNegro(), ...cuartoNinas({}), ninaEspaldas("nina", 190, -50, 300)],
        pantalla: () => [negro("penumbra", [[0, 0.38]]), ...grabadora("graba", {dur: DUR, vu: vumetro(DUR, 71, {voz: VOZ})}),
            negro("fundido", K([0, 1, "lineal"], [700, 0, "mantener"], [DUR - 700, 0, "lineal"], [DUR, 1]))],
        dialogos: [sub("Y entonces, una de las niñas,\nde once años,", 700, 3400), sub("empezó a hablar con una voz ronca.", 3500, 6300), sub("La voz de un hombre mayor.", 6500, 9200),
            sub("Para unos,\nera imposible de explicar.", 9500, 12500), sub("Para otros, era un truco.", 12800, 15300),
            contador("5 0 9", 300, DUR - 600), ...VOZ.map(([a]) => texto("(voz ronca)", a, a + 1400, 0.3, 26, {color: "#8a8478", fuente: "serif", entrada: 0}))]});
}

// =============================================================== 8. Las dudas (24 s) — por la rendija: la escoba; por el visor: el salto
{
    const DUR = 24000, CORTE = 10000, FZ = 13600, FIN = 16700, HIT = [4300, 5000, 6900, 7600], tiembla = ruido(88, DUR);
    // A: la sombra golpea el techo con el palo de la escoba (y de la escoba: -120 en reposo, -180 toca el techo)
    const golpe = (base) => { const k = [[0, base, "mantener"], [2600, base, "suave"], [3400, base - 20, "mantener"]];
        for (const t of HIT) k.push([t - 220, base - 20, "entrar"], [t, base - 60, "salir"], [t + 300, base - 24, "mantener"]);
        k.push([8600, base - 24, "suave"], [9400, base]); return k; };
    const brazosA = golpe(0), escobaA = golpe(-120);
    // B: salta en la cama; el flash la congela en el aire
    const sy = K([0, -80, "mantener"], [CORTE + 900, -80, "salir"], [CORTE + 1250, -140, "entrar"], [CORTE + 1600, -80, "mantener"], [CORTE + 2400, -80, "salir"], [CORTE + 2750, -150, "entrar"],
        [CORTE + 3100, -80, "mantener"], [FZ - 350, -80, "salir"], [FZ, -172, "mantener"]);
    const CA = (t) => [-10 + 6 * Math.sin(t / 1900), -330, 0], CB = () => [-10, -300, -150];
    const C = (t) => (t < CORTE ? CA(t) : CB(t));
    const m = mirar(C, (t) => (t < CORTE ? [-30, -300, 380] : [185, -290, 360]), 0);
    const quieto = (t) => (t > FZ && t < FIN ? 0 : 1);
    const osc = [[0, 0.42, "mantener"], [CORTE, 0.82, "mantener"], [FZ, 0, "mantener"], [FIN, 0.9, "mantener"]];
    escenaPOV({n: 8, nombre: "8. Las dudas", dur: DUR, luz: null,
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 0.7 * tiembla(t) * quieto(t), gx: (t) => m.gx(t) + 0.5 * tiembla(t + 400) * quieto(t), gz: (t) => 0.3 * Math.sin(t / 2600) * quieto(t)},
        temblor: HIT.map((t) => ({desde: t, hasta: t + 200, amplitud: 1.5})),
        luzEscena: LUNA,
        lugares: () => [fondoNegro(), ...cuartoNinas({}).filter((o) => o.nombre !== "n_lamp" || 0),
            ...ninaSombra("sombra", -30, 0, 370, {pose: "escoba", brazosClaves: {y: brazosA}}).map((o) => solo(o, 0, CORTE)),
            solo(escoba("escoba", -30, 410, {y: -120, claves: {y: escobaA}}), 0, CORTE),
            ...ninaSombra("salta", 190, -80, 360, {pose: "salto", claves: {y: sy}, brazosClaves: {y: sy}}).map((o) => solo(o, CORTE, DUR))],
        pantalla: () => [negro("oscuro", osc), solo(rendija("rendija", {x0: 170, x1: 540, claves: {x: K([0, 0, "suave"], [5000, 6, "suave"], [CORTE, -4])}}), 0, CORTE),
            tinte("tinte", K([0, 0, "mantener"], [FZ + 30, 0.16, "mantener"], [FIN, 0, "mantener"])), flash("flash", [FZ], 0.6),
            ...visor("visor", {aguja: K([CORTE, 20, "suave"], [12000, -14, "suave"], [FZ, 6])}).map((o) => solo(o, CORTE, FIN)),
            negro("fundido", K([0, 1, "lineal"], [600, 0, "mantener"], [CORTE - 500, 0, "lineal"], [CORTE, 1, "lineal"], [CORTE + 400, 0, "mantener"], [FIN, 0, "mantener"], [FIN + 1, 1]))],
        estatica: K([0, 0.07], [FZ, 0.07, "mantener"], [FZ + 30, 0.03, "mantener"], [FIN, 0.07]),
        dialogos: [sub("Pero también hubo trucos.", 600, 3000), sub("Un investigador vio a la niña\ngolpear el techo con una escoba.", 3300, 8000),
            sub("Y la foto más famosa,\nla de la niña «flotando»…", 10500, 13400), sub("para algunos, es solo\nun salto desde la cama.", 13900, 16600),
            sub("Años después, las niñas admitieron\nhaber fingido algunas cosas.", 17300, 20700, 0.5), sub("Pocas, dijeron. No todas.", 21000, 23500, 0.5), ...toc(HIT, 0.22)]});
}

// =============================================================== 9. Final (24 s) — salimos por el pasillo; la linterna se apaga; la silla
{
    const DUR = 24000, APAGA = 10800, OFF = 19000, tiembla = ruido(99, DUR);
    const C = (t) => [0, OJO + 7 * Math.abs(paso(t, 500, 6800)) + 2 * Math.sin(t / 3400 * 6.28), -260 + 580 * (t < 500 ? 0 : t > 6800 ? 1 : (() => { const u = (t - 500) / 6300; return u * 0.15 + 0.85 * tramo(u, 0, 1); })())];
    const O = por([[0, 0, -300, 900], [5600, 0, -300, 900], [6600, 260, -250, 470], [8800, 260, -250, 470], [9400, 240, -240, 480], [11600, 240, -240, 480], [13000, -30, -170, 700], [DUR, -30, -170, 700]]);
    const m = mirar(C, O, 8);
    const luzI = (t) => { if (t < 9400) return pila(t); if (t < APAGA) { const f = [[9400, 0.3], [9480, 1], [9700, 0.15], [9760, 0.9], [10100, 0.05], [10200, 0.7], [10500, 0.1], [10560, 0.5]]; return f.reduce((v, [d, b]) => (t >= d ? b : v), 1); }
        return 0; };
    escenaPOV({n: 9, nombre: "9. Final", dur: DUR, quien: "investigador",
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 1.2 * tiembla(t) * (t > 9000 ? 1 : 0.3), gx: m.gx, gz: (t) => 0.9 * paso(t, 500, 6800) * 0.5 + 0.3 * Math.sin(t / 2600)},
        luz: (t) => ({x: 360 + 22 * tiembla(t) * (t > 9000 ? 1 : 0.25), y: 760 + 12 * Math.abs(paso(t, 500, 6800)) + 18 * tiembla(t + 3100) * (t > 9000 ? 1 : 0.25), i: luzI(t)}),
        ojos: (t) => tramo(t, 11600, 13800), manoBob: (t) => 12 * Math.abs(paso(t, 500, 6800)), manoTiembla: (t) => tiembla(t) * (t > 9000 ? 1 : 0.3),
        lugares: (h) => [fondoNegro(), ...pasillo({niebla: h.niebla}),
            puerta("puerta_d", PASILLO.ancho, PASILLO.PD.z, {rot_y: [[0, 72]], niebla: h.niebla}), puerta("puerta_i", -PASILLO.ancho, PASILLO.PI.z, {rot_y: [[0, 90]], niebla: h.niebla}),
            silla("silla", -30, 700, {x: K([0, -30, "mantener"], [15200, -30, "entrar"], [15700, 0, "salir"], [16000, 4]), rot_y: K([0, 0, "mantener"], [15200, 0, "entrar"], [15800, -16])})],
        pantalla: () => [negro("fundido", K([0, 1, "lineal"], [700, 0, "mantener"], [OFF - 700, 0, "lineal"], [OFF, 1]))],
        dialogos: [sub("Los golpes terminaron en 1979.", 900, 3700), sub("Una de esas niñas, ya adulta,", 4000, 6400), sub("sigue diciendo\nque casi todo fue real.", 6400, 9200),
            sub("¿Fue el juego de dos niñas…", 12600, 15200), sub("o pasó algo en esa casa\nque nadie pudo explicar?", 15400, 18600),
            texto("(roce)", 9000, 10200, 0.3, 26, {color: "#8a8478", fuente: "serif", entrada: 0}), texto("(roce)", 15200, 16200, 0.3, 26, {color: "#8a8478", fuente: "serif", entrada: 0}),
            texto("Basado en hechos reales.\nAlgunos momentos fueron dramatizados.", OFF + 500, DUR - 300, 0.5, 30, {fuente: "sans", entrada: 600})]});
}
