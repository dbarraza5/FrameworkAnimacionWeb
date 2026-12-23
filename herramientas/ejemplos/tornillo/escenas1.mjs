// "El tornillo", fase 4: escenas 1 a 6 en papel recortado. Escribe escena_1.json ... escena_6.json
// Guion v2 (aprobado): documento/guion_tornillo.md. Plan: documento/planeacion_tornillo.md
// La narracion va como subtitulos con tiempos estimados; la voz (Damian) se graba en la fase 7 y los tiempos se ajustan a ella.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, texto} from "../enfield/base.mjs";
import {cinta, tinta} from "../anime/dibujo.mjs";
import {montar} from "../cueva/montar.mjs";
import {conVoz} from "./voz.mjs";
import {PI, R, C, P, G, lin, tubo, muestras, tramoK, sombras, LATON, LATON_O, HIERRO, HIERRO_C, COBRE, ACERO} from "./base.mjs";
import {nave, maquina, pieMaquina, engranaje, MESAS, mesa, PISO, CENTROS} from "./maquina.mjs";
import {experto, dueno, mecanico, obrero, conObjeto, agrega, pon, llave, martillo, manual, reloj, aceitera} from "./personajes.mjs";
import {oficina, escritorio, porton, calendario, PISO_C, ESCALA_C} from "./lugares.mjs";
import {planoA, planoB, planoC, planoD, textosB, TA, TB} from "./gancho.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};

// ---------------------------------------------------------------- utilidades
const va = (dur, per, a, b, fase = 0) => muestras(0, dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * PI * (t + fase) / per)), 50);
// camina de x0 a x1 (el paso lo da perfil con camina: true)
const anda = (fig, x0, x1, dur, hasta = dur) => ({...fig, claves: {...(fig.claves || {}), x: muestras(0, dur, (t) => x0 + (x1 - x0) * Math.min(1, t / hasta), 100)}});
// cambia una parte de la figura (la busca en todo el arbol)
const cambia = (fig, nombre, f) => { const v = (p) => (p.nombre === nombre ? f(p) : p.partes ? {...p, partes: p.partes.map(v)} : p); return v(fig); };
// cierra los ojos a los t ms (parpado del color de la piel y una raya), y los abre a los t1
const cierraOjos = (fig, piel, t, t1 = null) => agrega(fig, `${fig.nombre}_sup`, [G(`${fig.nombre}_cierra`, [0, 0], [C(`${fig.nombre}_par`, 14, -238, 3.6, piel, 10),
    tinta(`${fig.nombre}_ojc`, [[9, -237], [14, -235], [19, -237]], 1.6, "#1c1a1e")], {opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t, 1, "mantener"], ...(t1 ? [[t1, 0, "mantener"]] : [])]}})]);
// golpea el piso con la punta del pie (el zapato de adelante gira sobre el talon)
const golpeaPie = (fig, dur, per = 420) => cambia(fig, `${fig.nombre}_za1`, (z) => ({...z, pivote: [-8, 0], claves: {rotacion: muestras(0, dur, (t) => -14 * Math.max(0, Math.sin(2 * PI * t / per)), 50)}}));
// la camara tiembla (un chirrido) entre a y b
const tiembla = (dur, de, a, b, amp = 6) => ({x: [[0, de[0], "suave"], ...muestras(a, b, (t) => de[0] + amp * Math.sin(t / 23) * (1 - (t - a) / (b - a)), 40).slice(1), [dur - 1, de[0]]],
    y: [[0, de[1], "suave"], ...muestras(a, b, (t) => de[1] + amp * Math.cos(t / 29) * (1 - (t - a) / (b - a)), 40).slice(1), [dur - 1, de[1]]], zoom: [[0, de[2], "suave"], [dur - 1, de[2] * 1.04]]});
// los obreros en sus mesas (idle: quietos, con los brazos caidos: sin nada que hacer)
const obreros = (dur, {idle = false} = {}) => [...MESAS.flatMap((x, i) => pon(obrero(`ob${i}`, i, idle ? {brazo_d: 6, brazo_i: -6} : {},
    idle ? {} : {dur, brazos: {d: va(dur, 900 + i * 80, -60, -90, i * 200), i: va(dur, 1100, -40, -70, 300)}}), x, PISO, {espejo: i % 2 === 1})), ...MESAS.map((x, i) => mesa(`mesa${i}`, x))];

// ---------------------------------------------------------------- subtitulos (narrador)
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const narra = (lineas) => lineas.map(([tx, a, b, x]) => texto(tx, a, b, 0.8, 40, {...SUB, ...(x || {})}));
// sobre papel claro (la factura): letra oscura con un halo claro
const SUB_PAPEL = {color: "#2a1a0e", sombra: "rgba(250,242,222,0.95)", resplandor: 14};
const escena = (nombre, planos, lineas, extra = () => []) => { const m = montar(nombre, planos, {dialogos: (p, t, k) => [...(k ? [] : narra(lineas)), ...extra(p, t, k)], estilo: ESTILO}); return conVoz(m.escena, m.inicios); };

// ================================================================ 1. El gancho (10 s): el plano aprobado en la fase 2 (gancho.mjs)
function escena1() {
    const TA1 = TA + 300; // fase 7: la primera frase de la voz real dura 2,8 s
    const DC = 4400;
    return escena("1. El gancho", [{dur: TA1, objs: (f) => sombras(planoA(f)), de: [360, 700, 1.0], a: [360, 720, 1.04]},
        {dur: TB, objs: (f) => sombras(planoB(f)), de: [360, 560, 1.0], a: [400, 700, 1.22]},
        {dur: DC, objs: (f) => sombras(planoC(f)), de: [360, 640, 1.0], a: [360, 600, 1.14]}], [
        ["Apretó un tornillo\ndurante dos segundos.", 200, TA1 - 100], ["Cobró diez mil dólares.", TA1 + 150, TA1 + TB - 100, SUB_PAPEL], ["Y tenía razón.", TA1 + TB + 300, TA1 + TB + DC - 200, SUB_PAPEL]],
        (p, t, k) => (k === 1 ? textosB(t, k) : []));
}

// ================================================================ 2. La máquina (14 s)
function escena2() {
    const D1 = 6000, D2 = 4000, D3 = 4000;
    return escena("2. La máquina", [
        // la camara sube por la maquina: no se le ve principio ni fin
        {dur: D1, objs: (f) => sombras(planoD(f)), de: [360, 1180, 0.86], a: [360, -560, 0.86]},
        // de cerca: los engranajes que encajan y los pistones
        {dur: D2, objs: (f) => sombras([...nave(), ...maquina()]), de: [470, 1060, 1.5], a: [560, 940, 1.62]},
        // de lejos: los obreros chiquitos al pie, las correas que suben y llevan la fuerza a toda la fabrica
        {dur: D3, objs: (f) => sombras([...nave(), ...maquina(), ...pieMaquina(), ...obreros(f)]), de: [360, 760, 0.62], a: [360, 700, 0.55]}], [
        ["Había una vez una fábrica\ncon la máquina más complicada\ndel mundo.", 300, D1 - 200],
        ["Miles de engranajes,\ntubos y palancas.", D1 + 300, D1 + D2 - 200],
        ["Si ella se detenía,\nse detenía todo.", D1 + D2 + 300, D1 + D2 + D3 - 100]]);
}

// ================================================================ 3. Se detiene (12 s)
// cajas sin terminar que caen una sobre otra (x, piso, t en que cae cada una)
const cajaSin = (n, x, y, t, k) => G(n, [x, y], [R(n + "_c", -80, -110, 80, 0, "#9a7444", {degradado: lin([0, -110], [0, 0], [[0, "#b08a56"], [1, "#7a5630"]])}),
    ...[-74, -40].map((yy, i) => R(`${n}_t${i}`, -80, yy, 80, yy + 5, "rgba(50,30,12,0.45)")), R(n + "_e", -80, -110, 80, -100, "#6a4a26"),
    // lo que asoma: piezas sin armar
    ...(k % 2 ? [engranaje(n + "_g", -30, -118, 26, {color: LATON, quieto: true})] : [R(n + "_v", 10, -160, 22, -104, ACERO, {rotacion: 12}), R(n + "_v2", 30, -150, 40, -104, HIERRO_C, {rotacion: -8})])],
    {claves: {y: [[0, y - 900, "mantener"], [t, y - 900, "entrar"], [t + 380, y, "suave"], [t + 470, y - 14, "suave"], [t + 560, y]]}});
function escena3() {
    const DA = 4500, DB = 3500, DC = 3500, DD = 1600, PARA = 1700; // fase 7: la oficina dura 3,5 s (la tercera frase de la voz)
    const camA = [470, 1060, 1.5];
    return escena("3. Se detiene", [
        // los engranajes, los pistones y el vapor... y a los 1,7 s todo frena a la vez (la camara tiembla con el chirrido)
        {dur: DA, objs: () => sombras([...nave(), ...maquina({para: [PARA, 900]})]), claves_cam: tiembla(DA, camA, PARA, PARA + 900)},
        // los obreros de brazos cruzados frente a la maquina quieta
        {dur: DB, objs: () => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina(), ...obreros(0, {idle: true})]), de: [400, 1330, 0.86], a: [400, 1340, 0.92]},
        // la oficina: el reloj vuela, el dueño tamborilea en el escritorio
        {dur: DC, objs: (f) => [...sombras([...oficina({rapido: 900}), ...pon(dueno("du", {}, {dur: f, brazos: {d: va(f, 260, -38, -48)}}), 330, PISO_C, {e: ESCALA_C, sombra: false})]),
            ...sombras(escritorio(360))], de: [290, 620, 1.12], a: [310, 640, 1.04]},
        // las cajas sin terminar se apilan al pie de la maquina quieta
        {dur: DD, objs: () => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina({sin: ["amb_aceitera"]}), cajaSin("cj0", -300, PISO, 60, 0), cajaSin("cj1", -130, PISO, 300, 1),
            cajaSin("cj2", -220, PISO - 110, 600, 2), cajaSin("cj3", -40, PISO, 820, 3), cajaSin("cj4", -100, PISO - 110, 1050, 4), cajaSin("cj5", -170, PISO - 220, 1280, 5)]),
            de: [-170, 1400, 1.1], a: [-170, 1380, 1.16]}], [
        ["Y una mañana…\nse detuvo.", 300, DA - 200],
        ["Los obreros se quedaron\nde brazos cruzados,", DA + 200, DA + DB - 100],
        ["y cada hora quieta\ncostaba una fortuna.", DA + DB + 200, DA + DB + DC + DD - 100]]);
}

// ================================================================ 4. Los intentos (13 s)
// chispas de un golpe: destellos que se repiten con el martillo
const chispas = (n, x, y, per, fase) => G(n, [x, y], Array.from({length: 5}, (_, i) => { const a = -PI / 2 + (i - 2) * 0.5;
    return C(`${n}_${i}`, 0, 0, 4, "#ffd860", 8, {mezcla: "suma", claves: {x: [[0, 0], [fase, 0, "mantener"], [fase + 1, 0, "salir"], [fase + 220, r1(40 * Math.cos(a))], [per, r1(40 * Math.cos(a))]],
        y: [[0, 0], [fase, 0, "mantener"], [fase + 1, 0, "salir"], [fase + 220, r1(40 * Math.sin(a) + 14)], [per, r1(40 * Math.sin(a) + 14)]],
        opacidad: [[0, 0], [fase, 0, "mantener"], [fase + 1, 1, "lineal"], [fase + 220, 0], [per, 0]]}, bucle: "repetir"}); }));
// un mecanico colgado de una soga, con las dos manos arriba (pies en x, y)
// (los dos brazos van detras de la cabeza: el de adelante, levantado, le cruzaba la cara)
const colgado = (n, k, x, y, dur) => { const m0 = mecanico(n, k, {brazo_d: -178, brazo_i: -160}), b = m0.partes.find((p) => p.nombre === `${n}_supb`);
    const m = {...m0, partes: [m0.partes[0], b, ...m0.partes.slice(1).filter((p) => p !== b)]};
    return [R(n + "_soga", x + 2, -1400, x + 7, y - 330, "#8a6a3a"), ...pon({...m, claves: {y: va(dur, 1800, -6, 6)}}, x, y)]; };
// piezas desarmadas en el piso (engranajes apoyados de canto, tornillos, un tramo de tubo, la tapa de un cilindro)
const piezasPiso = () => [engranaje("pz_g1", -60, PISO - 70, 70, {color: LATON, quieto: true, fase: 7}), engranaje("pz_g2", 60, PISO - 44, 44, {color: COBRE, quieto: true}),
    engranaje("pz_g3", 1040, PISO - 56, 56, {color: HIERRO_C, quieto: true, fase: 3}), G("pz_tubo", [0, 0], [tubo("pz_tu", [[300, PISO - 18], [520, PISO - 24]], 30, COBRE), R("pz_br", 512, PISO - 52, 530, PISO + 4, "#7a3e22")]),
    G("pz_tapa", [860, PISO], [R("pz_ta", -60, -24, 60, 0, HIERRO), ...[-40, 0, 40].map((x, i) => C(`pz_tm${i}`, x, -12, 5, "#6e7c76", 8))]),
    ...[[200, 0], [230, 1], [700, 2], [740, 3], [620, 4]].map(([x, i]) => G(`pz_to${i}`, [x, PISO - 6], [R(`pz_to${i}_v`, -12, -3, 12, 3, ACERO, {rotacion: i * 37}), C(`pz_to${i}_c`, -12, 0, 6, ACERO, 8)]))];
function escena4() {
    const DA = 4500, DB = 4500, DC = 4000;
    return escena("4. Los intentos", [
        // colgados de la maquina: martillazos en la pasarela, llaves, uno colgado de una soga
        {dur: DA, objs: (f) => sombras([...nave(), ...maquina({marcha: false}),
            ...pon(conObjeto(mecanico("mc0", 0, {}, {dur: f, brazos: {d: va(f, 500, -40, -150)}}), 1, martillo("mc0_ma")), -60, 640), chispas("ch0", 40, 480, 500, 230),
            ...pon(conObjeto(mecanico("mc1", 1, {inclina: 10}, {dur: f, brazos: {d: va(f, 700, -70, -110, 200)}}), 1, llave("mc1_ll")), 190, 640, {espejo: true}),
            ...pon(conObjeto(mecanico("mc2", 2, {}, {dur: f, brazos: {d: va(f, 600, -90, -130, 100)}}), 1, llave("mc2_ll")), 620, -470, {espejo: true}),
            ...colgado("mc3", 3, 430, 300, f)]), de: [300, 380, 0.78], a: [330, 300, 0.82]},
        // desarmaron: piezas en el piso, uno carga un engranaje, otro lee el manual
        {dur: DB, objs: (f) => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina({sin: ["amb_aceitera", "amb_balde", "amb_cajon"]}), ...piezasPiso(),
            ...pon(anda(conObjeto(mecanico("mc4", 1, {brazo_d: -40}, {dur: f, camina: true, per: 1000}), 1, [engranaje("mc4_g", 6, 10, 30, {color: LATON, quieto: true})]), -200, 420, f), 0, PISO),
            ...pon(conObjeto(mecanico("mc5", 2, {brazo_d: -70, brazo_i: -60, inclina: 10}), 1, manual("mc5_man")), 780, PISO, {espejo: true}),
            ...pon(conObjeto(mecanico("mc6", 0, {inclina: 30}, {dur: f, brazos: {d: va(f, 800, -20, -50)}}), 1, llave("mc6_ll")), 560, PISO)]), de: [470, 1330, 0.84], a: [520, 1330, 0.88]},
        // pasan los dias: las hojas del calendario caen; uno se rasca la cabeza
        {dur: DC, objs: (f) => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina(), calendario("cal", 860, 1100, {caen: [250, 800, 1350, 1900, 2450, 3000]}),
            ...pon(mecanico("mc7", 3, {brazo_d: 4, brazo_i: -4}, {dur: f, inclina: tramoK([[0, 4], [900, 4], [1800, 16], [f, 18]])}), 700, PISO)]), de: [800, 1220, 1.3], a: [800, 1240, 1.36]}], [
        ["Los mejores mecánicos\nlo intentaron todo.", 300, DA - 200],
        ["Desarmaron, cambiaron piezas,\nleyeron cada manual.", DA + 200, DA + DB - 100],
        ["Pero nadie\nencontraba la falla.", DA + DB + 300, DA + DB + DC - 100]]);
}

// ================================================================ 5. El experto (11 s)
function escena5() {
    const DA = 3500, DB = 4500, DC = 3000;
    // POV del dueño: lo mira de arriba abajo (de la cabeza a la caja chica, y vuelta)
    const camC = {x: [[0, 250, "suave"], [1300, 250, "suave"], [DC - 1, 380]], y: [[0, 700, "suave"], [1300, 960, "suave"], [DC - 1, 780]], zoom: [[0, 2.2, "suave"], [1300, 2.2, "suave"], [DC - 1, 1.25]]};
    return escena("5. El experto", [
        // alguien le habla al dueño de un viejo experto
        {dur: DA, objs: (f) => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina(),
            ...pon(mecanico("mc0", 2, {}, {dur: f, brazos: {d: va(f, 600, -30, -70)}}), 420, PISO), ...pon(dueno("du", {brazo_d: -20}), 640, PISO, {espejo: true})]),
            de: [540, 1340, 1.05], a: [540, 1330, 1.1]},
        // se abre el porton y entra el viejo con su caja chica
        // (el viejo va detras de las hojas: mientras estan cerradas no se ve; aparece al abrirse)
        {dur: DB, objs: (f) => { const pt = porton({abre: [200, 1300]}), h = pt.findIndex((o) => o.nombre === "hoja_i");
            return sombras([...pt.slice(0, h), ...pon(anda(experto("ex", {}, {dur: f, camina: true, hasta: f - 700, per: 1150}), 300, 500, f, f - 700), 0, PISO_C, {e: ESCALA_C}), ...pt.slice(h)]); },
            de: [360, 700, 1.0], a: [400, 760, 1.1]},
        // el dueño lo mira de arriba abajo, sin fe
        {dur: DC, objs: () => sombras([...porton(), ...pon(experto("ex2"), 250, PISO_C, {e: ESCALA_C}), ...pon(dueno("du2", {brazo_d: 8, brazo_i: -8, inclina: -6}), 560, PISO_C, {e: ESCALA_C, espejo: true})]),
            claves_cam: camC}], [
        ["Entonces alguien habló\nde un viejo experto.", 300, DA - 100],
        ["Llegó con una caja\nde herramientas pequeña,", DA + 300, DA + DB - 100],
        ["y casi no habló.", DA + DB + 300, DA + DB + DC - 100]]);
}

// ================================================================ 6. Escucha (12 s)
// las lineas de luz: van de engranaje en engranaje y despues todas al punto (la falla); t0: cuando empiezan
const PUNTO = [470, 1470];
function lineasLuz(t0, dur) {
    const orden = ["volante", "polea1", "gB0", "gB1", "gB2", "gA0", "gA1", "gA2", "gA3", "pis1_disco", "pis2_disco"].filter((n) => CENTROS[n] || n.endsWith("_disco"));
    const pos = (n) => (n === "pis1_disco" ? [300, 1300] : n === "pis2_disco" ? [440, 1300] : CENTROS[n].slice(0, 2));
    const L = [], cada = 160, ver = (t, a = 0.85) => ({opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t, 0, "lineal"], [t + 200, a, "suave"], [dur - 1, a]]}});
    orden.forEach((n, i) => { const p = pos(n); L.push(C(`luz_p${i}`, p[0], p[1], 9, "#fff0b0", 12, {mezcla: "suma", ...ver(t0 + i * cada, 0.9)}));
        if (i) { const q = pos(orden[i - 1]); L.push(P(`luz_l${i}`, cinta([q, p], () => 2.2), "#ffe9a0", {mezcla: "suma", ...ver(t0 + i * cada - 80, 0.7)})); } });
    // todas al punto
    const t1 = t0 + orden.length * cada + 200;
    orden.forEach((n, i) => L.push(P(`luz_c${i}`, cinta([pos(n), PUNTO], () => 1.6), "#fff4c8", {mezcla: "suma", ...ver(t1 + i * 50, 0.55)})));
    L.push(C("luz_punto", PUNTO[0], PUNTO[1], 16, "#ffffff", 16, {mezcla: "suma", opacidad: 0, claves: {opacidad: [[0, 0, "mantener"], [t1 + 500, 0, "lineal"], [t1 + 700, 1, "suave"], [t1 + 1000, 0.6, "suave"], [t1 + 1300, 1, "suave"], [dur - 1, 0.8]],
        escala_x: [[0, 1], [t1 + 700, 1, "suave"], [t1 + 1000, 1.6, "suave"], [t1 + 1300, 1]], escala_y: [[0, 1], [t1 + 700, 1, "suave"], [t1 + 1000, 1.6, "suave"], [t1 + 1300, 1]]}}));
    return [G("lineas_luz", [0, 0], L)];
}
function escena6() {
    const DA = 5000, DB = 4200, DC = 2800;
    const tuboAp = () => [G("tubo_ap", [0, 0], [tubo("tap", [[740, PISO], [740, 1300], [780, 1250], [1140, 1250]], 34, COBRE), R("tap_br", 712, 1380, 768, 1396, "#7a3e22")])];
    return escena("6. Escucha", [
        // camina despacio frente a la maquina; mira sin tocar. Al fondo, el dueño y un mecanico
        {dur: DA, objs: (f) => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina(), ...tuboAp(),
            ...pon(anda(experto("ex", {}, {dur: f, camina: true, per: 1500}), -260, 380, f), 0, PISO),
            ...pon(conObjeto(dueno("du", {brazo_d: -100}), 1, reloj("du_re")), 870, PISO, {espejo: true}), ...pon(mecanico("mc0", 1), 980, PISO, {espejo: true})]),
            de: [-120, 1330, 0.95], a: [540, 1330, 0.95]},
        // apoya la mano en el tubo, cierra los ojos... y ve el sistema entero: lineas de luz de engranaje en engranaje, que se juntan en un punto
        {dur: DB, objs: (f) => [...sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina(), ...tuboAp(),
            ...pon(cierraOjos(experto("ex2", {brazo_d: -84, inclina: 4}), "#e0b08e", 700), 622, PISO)]), ...lineasLuz(1100, f)],
            de: [560, 1300, 1.1], a: [470, 1150, 0.82]},
        // el dueño golpea el piso con el pie y mira el reloj de bolsillo
        {dur: DC, objs: (f) => sombras([...nave(), ...maquina({marcha: false}), ...pieMaquina({sin: ["amb_cajon"]}), ...pon(golpeaPie(conObjeto(dueno("du2", {brazo_d: -112}), 1, reloj("du2_re")), f), 820, PISO, {espejo: true})]),
            de: [780, 1440, 1.7], a: [780, 1430, 1.8]}], [
        ["Primero no tocó nada.\nCaminó alrededor de la máquina.", 300, DA - 100],
        ["Apoyó la mano.\nEscuchó.", DA + 300, DA + DB - 100],
        ["El dueño miraba el reloj.", DA + DB + 200, DA + DB + DC - 100]]);
}

export {va, anda, cambia, cierraOjos, golpeaPie, tiembla, obreros, narra, escena, SUB, SUB_PAPEL, ESTILO, PUNTO};
const escenas = [escena1, escena2, escena3, escena4, escena5, escena6];
const solo = process.argv[2] ? process.argv[2].split(",").map(Number) : [1, 2, 3, 4, 5, 6];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const k of solo) { const e = escenas[k - 1](), f = `escena_${k}.json`; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
