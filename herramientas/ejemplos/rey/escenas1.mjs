// "El traje nuevo del emperador", fase 4: escenas 1 a 6 en papel recortado. Escribe escena_1.json ... escena_6.json
// Guion v2 (aprobado): documento/guion_rey_desnudo.md. Plan: documento/planeacion_rey_desnudo.md
// La narracion va como subtitulos con tiempos estimados (2,4 palabras/s); el audio se graba despues (fase 7).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {pieza, curva} from "../anime/dibujo.mjs";
import {emperador, forastero, ministro, funcionario, cortesano, mezcla} from "./personajes.mjs";
import {salonRopero, salonTrono, tallerNoche, conSombra} from "./lugares.mjs";
import {conVoz} from "./voz.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
const ESCALA = 1.45, PISO = 1050;
const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);
const C = (n, x, y, r, color, lados = 14, extra = {}) => ({nombre: n, en: [r1(x), r1(y)], circulo: {r, lados}, color, borde: T0, ...extra});

// ---------------------------------------------------------------- utilidades
// pone una figura en el cuadro (x, piso, tamaño); las claves x / y de la figura son relativas a su origen y se corren al lugar
const corre = (l, d) => l.map(([t, v, i]) => [t, r1(v + d), ...(i ? [i] : [])]);
const pon = (o, x, {y = PISO, e = ESCALA, espejo = false, sombra = true} = {}) => { const f = {...o, en: [x, y], escala: r1((o.escala || 1) * e * 100) / 100, ...(espejo ? {espejo: true} : {}),
    ...(o.claves ? {claves: {...o.claves, ...(o.claves.x ? {x: corre(o.claves.x, x)} : {}), ...(o.claves.y ? {y: corre(o.claves.y.map(([t, v, i]) => [t, v * e, i]), y)} : {})}} : {})};
    return sombra ? conSombra(f, 9, 6) : [f]; };
const quieto = {hasta: 0};
// claves a partir de una lista [t, v] (suave entre puntos)
const tramo = (pts, interp = "suave") => pts.map(([t, v]) => [t, v, interp]);
// visible solo entre a y b (cambios secos)
const ver = (a, b, dur) => { const l = [[0, a <= 0 ? 1 : 0, "mantener"]]; if (a > 0) l.push([a, 1, "mantener"]); if (b < dur) l.push([b, 0, "mantener"]); return l; };
const visible = (objs, a, b, dur) => objs.map((o) => ({...o, claves: {...(o.claves || {}), opacidad: ver(a, b, dur)}}));
const muestras = (dur, f, paso = 50) => { const l = []; for (let t = 0; t <= dur; t += paso) l.push([t, r1(f(t))]); return l; };
const onda = (dur, a, b, per, fase = 0) => muestras(dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + fase) / per)));
// agrega piezas a una parte de la figura (por ejemplo, algo en la mano: brazo1)
// (busca la parte en todo el arbol: los brazos de perfil() van dentro de grupos que se inclinan)
const enParte = (fig, sufijo, piezas) => { const nb = `${fig.nombre}_${sufijo}`, f = (o) => (o.nombre === nb ? {...o, partes: [...o.partes, ...piezas]} : o.partes ? {...o, partes: o.partes.map(f)} : o); return f(fig); };
// agrega piezas a la figura justo antes del brazo de adelante (quedan entre el cuerpo y ese brazo)
const antesDelBrazo = (fig, piezas) => { const nb = `${fig.nombre}_brazo1`, f = (o) => { if (!o.partes) return o; const i = o.partes.findIndex((p) => p.nombre === nb); if (i < 0) return {...o, partes: o.partes.map(f)}; const l = [...o.partes]; l.splice(i, 0, ...piezas); return {...o, partes: l}; }; return f(fig); };

// ---------------------------------------------------------------- utileria
// pila de papeles sin firmar (sobre las manos: base en y0)
const pila = (n, x0, x1, y0, hojas = 8) => ({nombre: n, partes: Array.from({length: hojas}, (_, i) => P(`${n}_h${i}`, [[x0 + (i % 3) * 3 - 2, y0 - i * 6], [x1 + (i % 2) * 4, y0 - i * 6 - 1], [x1 + (i % 2) * 4, y0 - i * 6 - 6], [x0 + (i % 3) * 3 - 2, y0 - i * 6 - 5]], i % 2 ? "#f4efe2" : "#e4ddcc"))
    .concat([P(`${n}_sello`, [[x1 - 18, y0 - hojas * 6 + 2], [x1 - 4, y0 - hojas * 6 + 2], [x1 - 4, y0 - hojas * 6 + 8], [x1 - 18, y0 - hojas * 6 + 8]], "#a8283a")])});
// bolsa de oro que cuelga de la mano (centro de la mano en x, y)
const bolsa = (n, x, y, extra = {}) => ({nombre: n, en: [x, y], partes: [P(`${n}_b`, curva([[-10, 2], [-18, 24], [-12, 38], [12, 38], [18, 24], [10, 2]], 3), "#8a5a2a"),
    P(`${n}_a`, [[-9, 0], [9, 0], [8, 6], [-8, 6]], "#5a3a1a"), C(`${n}_m1`, -4, 26, 4, "#e2b23c", 8), C(`${n}_m2`, 6, 22, 3, "#f0c84a", 8)], ...extra});
// tablones del telar desarmado (al hombro) y el peine bajo el brazo
const tablones = (n) => ({nombre: n, partes: [P(`${n}_1`, [[-130, -168], [62, -226], [66, -214], [-126, -156]], "#8a5a32"), P(`${n}_2`, [[-120, -150], [70, -206], [73, -196], [-117, -140]], "#6a4222")]});
const peine = (n) => ({nombre: n, partes: [P(`${n}_m`, [[-34, -150], [56, -150], [56, -140], [-34, -140]], "#8a5a32"), ...Array.from({length: 8}, (_, i) => P(`${n}_d${i}`, [[-30 + i * 11, -140], [-28 + i * 11, -140], [-28 + i * 11, -122], [-30 + i * 11, -122]], "#6a4222")),
    P(`${n}_b`, [[-34, -124], [56, -124], [56, -116], [-34, -116]], "#8a5a32")]});
const rollo = (n, x, y, c, extra = {}) => ({nombre: n, en: [x, y], partes: [P(`${n}_c`, [[-34, -12], [34, -12], [34, 12], [-34, 12]], c), C(`${n}_p`, 34, 0, 12, mezcla(c, "#ffffff", 0.3), 12), C(`${n}_p2`, 34, 0, 5, mezcla(c, "#000000", 0.2), 8)], ...extra});

// ---------------------------------------------------------------- subtitulos (narrador)
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const narra = (lineas) => lineas.map(([tx, a, b]) => texto(tx, a, b, 0.8, 40, SUB));
const escena = (nombre, planos, lineas) => { const m = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : narra(lineas)), estilo: ESTILO}); return conVoz(m.escena, m.inicios); };

// ================================================================ 2. El emperador (12,4 s)
const TRAJES = [["#2e4a7a", "#20365a"], ["#3a6a4a", "#2a4e36"], ["#d8a84a", "#b0842e"], ["#6a2a6a", "#4e1e4e"], ["#a8283a", "#7e1c2a"]];
function escena2() {
    const DA = 8200, DB = 4200, CADA = DA / TRAJES.length;
    // retazos que saltan al cambiarse (del color del traje que se va)
    const retazos = (k, t0, c) => Array.from({length: 5}, (_, i) => { const dx = (i - 2) * 34 + (k % 2 ? 10 : -10), dy = -60 - (i % 3) * 30;
        return {nombre: `ret${k}_${i}`, en: [380 + 10, 800], partes: [P(`ret${k}_${i}_p`, [[-9, -5], [10, -6], [8, 6], [-8, 5]], c)],
            claves: {x: tramo([[0, 390], [t0, 390], [t0 + 500, 390 + dx]]), y: tramo([[0, 800], [t0, 800], [t0 + 500, 800 + dy], [t0 + 700, 800 + dy + 30]]),
                rotacion: tramo([[0, 0], [t0, 0], [t0 + 700, (i % 2 ? 1 : -1) * 160]]), opacidad: [[0, 0, "mantener"], [t0, 1, "lineal"], [t0 + 450, 1, "lineal"], [t0 + 700, 0, "mantener"]]}}; });
    const A = {dur: DA, de: [380, 650, 1.0], a: [410, 630, 1.1], objs: (f) => [...salonRopero(),
        ...TRAJES.flatMap((tr, k) => visible(pon(emperador(`emp${k}`, {dur: f, ...quieto, gala: true, traje: tr,
            // en cada traje se mira y levanta la mano: "¡miren esto!"
            brazo: tramo([[0, 0], [250, 0], [650, -45 - k * 6], [CADA - 250, -45 - k * 6], [CADA, 0]].map(([t, v]) => [Math.min(f, t + k * CADA), v]))}), 380), k * CADA, (k + 1) * CADA, f)),
        ...TRAJES.slice(0, -1).flatMap(([c], k) => retazos(k, (k + 1) * CADA, c))]};
    const conPapeles = (fig, n) => antesDelBrazo(fig, [pila(`${n}_pila`, 54, 124, -160, n === "fun" ? 14 : 9)]);
    const B = {dur: DB, de: [330, 660, 1.0], a: [300, 690, 1.08], objs: (f) => [...salonTrono(),
        // el trono vacio: los ministros esperan con los papeles sin firmar; el funcionario cabecea de sueño
        ...pon(conPapeles(ministro("min", {brazo_d: -70, brazo_i: -70, sonrisa: false}), "min"), 220),
        ...pon(conPapeles(funcionario("fun", {brazo_d: -70, brazo_i: -70, sonrisa: false}, {inclina: tramo([[0, 0], [1200, 0], [2600, 9], [3000, 2], [3400, 10]])}), "fun"), 10),
        // mas papeles esperando sobre el asiento del trono
        ...conSombra({...pila("pila_trono", -70, 40, 0, 12), en: [370, 760]}, 4, 5)]};
    return escena("2. El emperador", [A, B], [
        ["Había una vez un emperador\nal que solo le importaba la ropa.", 200, 4500],
        ["Tenía un traje\npara cada hora del día…", 4700, 8000],
        ["…y mientras se cambiaba,\nel reino esperaba.", DA + 200, DA + DB - 100]]);
}

// ================================================================ 3. Los forasteros (12 s)
function escena3() {
    const DA = 3800, DB = 5400, DC = 2800, LLEGA = 3000;
    const anda = (fig, x0, x1) => ({...fig, claves: {...fig.claves, x: tramo([[0, x0], [LLEGA, x1]], "lineal").concat([[DA, x1, "mantener"]])}});
    const A = {dur: DA, de: [400, 680, 1.0], a: [420, 680, 1.03], objs: (f) => [...salonTrono(),
        ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 200),
        // entran caminando desde la derecha con el telar desarmado
        ...pon(anda(antesDelBrazo(forastero("f1", 0, {}, {dur: f, camina: true, hasta: LLEGA}), [tablones("f1_tab")]), 380, 0), 520, {espejo: true}),
        ...pon(anda(antesDelBrazo(forastero("f2", 1, {}, {dur: f, camina: true, hasta: LLEGA, fase: 300}), [peine("f2_pei")]), 420, 0), 650, {espejo: true})]};
    // la reverencia exagerada (dos veces), los brazos abiertos
    const rev = (d) => tramo([[0, 0], [400 + d, 0], [900 + d, 42], [2000 + d, 42], [2500 + d, 0], [3200 + d, 0], [3700 + d, 34], [4500 + d, 34], [4900 + d, 0]]);
    const brazoRev = (d) => tramo([[0, 0], [400 + d, 0], [900 + d, -95], [2000 + d, -95], [2500 + d, 0], [3200 + d, 0], [3700 + d, -80], [4500 + d, -80], [4900 + d, 0]]);
    const B = {dur: DB, de: [380, 700, 1.04], a: [430, 700, 1.12], objs: (f) => [...salonTrono(),
        ...conSombra({...tablones("tab_piso"), en: [690, 1062], rotacion: 16, escala: 1.2}, 4, 4),
        ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 200),
        ...pon(forastero("f1", 0, {sonrisa: true}, {dur: f, inclina: rev(0), brazos: {d: brazoRev(0), i: brazoRev(100)}}), 490, {espejo: true}),
        ...pon(forastero("f2", 1, {sonrisa: true}, {dur: f, inclina: rev(250), brazos: {d: brazoRev(250), i: brazoRev(350)}}), 690, {espejo: true})]};
    const C3 = {dur: DC, de: [570, 720, 1.9], a: [570, 700, 2.1], objs: (f) => [...salonTrono(),
        ...pon(forastero("f1", 0, {sonrisa: true}), 520, {espejo: true}), ...pon(forastero("f2", 1, {sonrisa: true}), 650, {espejo: true})]};
    return escena("3. Los forasteros", [A, B, C3], [
        ["Un día llegaron al palacio\ndos forasteros.", 200, DA - 100],
        ["Dijeron que eran tejedores,\ny que su tela era\nla más hermosa del mundo.", DA + 200, DA + DB - 100],
        ["Pero tenía un secreto.", DA + DB + 200, DA + DB + DC - 100]]);
}

// ================================================================ 4. La tela magica (12,8 s)
function escena4() {
    const DA = 5400, DB = 4400, DC = 3000;
    const A = {dur: DA, de: [400, 680, 1.02], a: [380, 670, 1.1], objs: (f) => [...salonTrono(),
        ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 200),
        // el alto "muestra" la tela entre las manos; el bajo la señala de arriba abajo
        ...pon(forastero("f1", 0, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -70, -86, 1600), i: onda(f, -78, -92, 1600, 200)}}), 480, {espejo: true}),
        ...pon(forastero("f2", 1, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -40, -130, 2200), i: tramo([[0, -10]])}}), 640, {espejo: true})]};
    const B = {dur: DB, de: [250, 730, 2.0], a: [256, 712, 2.3], objs: (f) => [...salonTrono(),
        ...pon(cortesano("cor1", 1, {sonrisa: false}), 60, {e: 1.3}), ...pon(cortesano("cor2", 2, {sonrisa: false}), -40, {e: 1.3}),
        ...pon(emperador("emp", {dur: f, ...quieto, gala: true}), 200)]};
    // el emperador les da una bolsa de oro; el alto la toma; el bajo mira de reojo al alto
    const DA_BOLSA = 1000, VUELTA = 1800;
    const C4 = {dur: DC, de: [380, 680, 1.15], a: [390, 680, 1.18], objs: (f) => [...salonTrono(),
        ...pon(enParte(emperador("emp", {dur: f, ...quieto, gala: true, brazo: tramo([[0, 0], [500, -70], [DA_BOLSA + 200, -70], [DA_BOLSA + 700, -5]])}), "brazo1",
            [bolsa("emp_bolsa", 6, -96, {claves: {opacidad: ver(0, DA_BOLSA, f)}})]), 200),
        ...visible(pon(enParte(forastero("f1", 0, {sonrisa: true}, {dur: f, brazos: {d: tramo([[0, -10], [500, -10], [850, -70], [DA_BOLSA + 300, -70], [DA_BOLSA + 700, -30]]), i: tramo([[0, -10]])}}), "brazo1",
            [bolsa("f1_bolsa", 4, -98, {claves: {opacidad: ver(DA_BOLSA, f, f)}})]), 470, {espejo: true}), 0, VUELTA, f),
        ...visible(pon(enParte(forastero("f1b", 0, {sonrisa: true, brazo_d: -30}), "brazo1", [bolsa("f1b_bolsa", 4, -98)]), 470), VUELTA, f, f),
        ...pon(forastero("f2", 1, {sonrisa: true}), 640, {espejo: true})]};
    return escena("4. La tela mágica", [A, B, C4], [
        ["Era invisible para los tontos\ny para quien no merecía su cargo.", 200, DA - 100],
        ["«Así sabré quién sirve\nen mi reino»,\npensó el emperador.", DA + 200, DA + DB - 100],
        ["Y les pagó por adelantado.", DA + DB + 200, DA + DB + DC - 100]]);
}

// ================================================================ 5. El telar vacio (11,6 s)
function escena5() {
    const DA = 5800, DB = 5800, PER = 1900;
    // el alto mete rollos de seda en el saco, uno tras otro (el rollo se ve en la mano mientras el brazo esta arriba)
    const brazoMete = muestras(DA, (t) => { const u = (t % PER) / PER; return u < 0.45 ? -80 : u < 0.75 ? -80 + 55 * Math.sin(Math.PI / 2 * (u - 0.45) / 0.3) : -25 - 55 * ((u - 0.75) / 0.25); });
    const rolloVis = []; for (let t0 = 0; t0 < DA; t0 += PER) rolloVis.push([t0, 1, "mantener"], [t0 + PER * 0.74, 0, "mantener"]);
    const A = {dur: DA, de: [40, 700, 1.0], a: [30, 710, 1.06], objs: (f) => [...tallerNoche(),
        ...pon(enParte(forastero("f1", 0, {sonrisa: true}, {dur: f, brazos: {d: brazoMete, i: tramo([[0, -20]])}}), "brazo1",
            [rollo("f1_rollo", 4, -100, "#c86a8a", {escala: 0.7, rotacion: 0, claves: {opacidad: rolloVis}})]), -40, {espejo: true}),
        // el bajo mira contra la luz una moneda de oro
        ...pon(enParte(forastero("f2", 1, {sonrisa: true}, {dur: f, brazos: {d: tramo([[0, -60], [900, -118], [DA, -118]]), i: tramo([[0, -10]])}}), "brazo1",
            [C("f2_moneda", 4, -102, 8, "#e2b23c", 12)]), 250, {espejo: true})]};
    // dia y noche: la luz del dia entra y se va dos veces mientras tejen
    const dia = {nombre: "luz_dia", en: [0, 0], partes: [{nombre: "ld", rect: [-400, -200, 1120, 1500], color: "rgba(255,236,196,0.30)", borde: T0, mezcla: "suma"}],
        claves: {opacidad: tramo([[0, 0], [900, 0], [1500, 1], [2300, 1], [2900, 0], [3500, 0], [4100, 1], [4800, 1], [5400, 0]])}};
    const teje = (a, b, per, fase = 0) => onda(DB, a, b, per, fase);
    const B = {dur: DB, de: [300, 690, 1.05], a: [210, 800, 1.32], objs: (f) => [...tallerNoche(),
        ...pon(forastero("f1", 0, {inclina: 8}, {dur: f, brazos: {d: teje(-80, -55, 700), i: teje(-60, -40, 700, 350)}}), 40),
        ...pon(forastero("f2", 1, {}, {dur: f, brazos: {d: teje(-90, -60, 900), i: teje(-70, -50, 900, 450)}}), 360, {espejo: true}), dia]};
    return escena("5. El telar vacío", [A, B], [
        ["Pidieron seda fina e hilo de oro,\ny lo guardaron todo\nen sus bolsas.", 200, DA - 100],
        ["Después trabajaron día y noche…\nen telares vacíos.", DA + 300, DA + DB - 100]]);
}

// ================================================================ 6. El ministro (12,4 s)
function escena6() {
    const DA = 3600, DB = 5200, DC = 3600, LLEGA = 2600;
    const tejen = (f) => [...pon(forastero("f1", 0, {inclina: 8, sonrisa: true}, {dur: f, brazos: {d: onda(f, -80, -55, 700), i: onda(f, -60, -40, 700, 350)}}), 40),
        ...pon(forastero("f2", 1, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -90, -60, 900), i: onda(f, -70, -50, 900, 450)}}), 330, {espejo: true})];
    const minA = (f) => { const m = ministro("min", {sonrisa: false}, {dur: f, camina: true, hasta: LLEGA, per: 1300});
        return {...m, claves: {...m.claves, x: tramo([[0, 420], [LLEGA, 0]], "lineal").concat([[f, 0, "mantener"]])}}; };
    const A = {dur: DA, de: [380, 680, 1.0], a: [400, 680, 1.03], objs: (f) => [...tallerNoche(), ...tejen(f), ...pon(minA(f), 500, {espejo: true})]};
    // primer plano: mira el telar, los ojos se le agrandan detras de los lentes; le corre una gota de sudor
    const gota = {nombre: "gota", en: [0, 0], partes: [P("gota_p", curva([[0, -8], [5, 2], [0, 7], [-5, 2]], 3), "#cfe6f4")],
        claves: {x: tramo([[0, 494], [2600, 494]]), y: tramo([[0, 690], [2600, 690], [4200, 742]], "lineal"), opacidad: [[0, 0, "mantener"], [2600, 1, "mantener"], [4300, 0, "mantener"]]}};
    const B = {dur: DB, de: [380, 760, 1.4], a: [480, 720, 2.2], objs: (f) => [...tallerNoche(), ...tejen(f),
        ...pon(ministro("min", {sonrisa: false}, {dur: f, ojos: tramo([[0, 1], [1700, 1], [1900, 2.3], [f, 2.3]])}), 500, {espejo: true}), gota]};
    // por las dudas, aplaude y elogia (sonrisa forzada, los ojos todavia grandes)
    const aplauso = (fase) => muestras(DC, (t) => (t < 300 ? -20 + (-50) * t / 300 : -70 + 16 * Math.sin(2 * Math.PI * (t + fase) / 320)));
    const C6 = {dur: DC, de: [380, 680, 1.06], a: [400, 680, 1.1], objs: (f) => [...tallerNoche(), ...tejen(f),
        ...pon(ministro("min", {sonrisa: true}, {dur: f, ojos: tramo([[0, 1.8]]), brazos: {d: aplauso(0), i: aplauso(160)}}), 500, {espejo: true})]};
    return escena("6. El ministro", [A, B, C6], [
        ["El emperador mandó\na su ministro más sabio.", 200, DA - 100],
        ["El anciano miró el telar\ny no vio nada.\n«¿Seré tonto?», pensó.", DA + 200, DA + DB - 100],
        ["Por las dudas,\nelogió los colores.", DA + DB + 200, DA + DB + DC - 100]]);
}

// ================================================================ 1. El gancho: la escena aprobada en la fase 2 (gancho.mjs), con su nombre final
const g = JSON.parse(fs.readFileSync(path.join(DIR, "escena_g_papel.json"), "utf8"));
const escenas = [["escena_1.json", conVoz({...g, nombre: "1. El desfile"})], ["escena_2.json", escena2()], ["escena_3.json", escena3()], ["escena_4.json", escena4()], ["escena_5.json", escena5()], ["escena_6.json", escena6()]];
for (const [f, e] of escenas) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
