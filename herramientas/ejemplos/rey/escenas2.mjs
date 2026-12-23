// "El traje nuevo del emperador", fase 5: escenas 7 a 12 en papel recortado. Escribe escena_7.json ... escena_12.json
// Guion v2 (aprobado): documento/guion_rey_desnudo.md. Plan: documento/planeacion_rey_desnudo.md
// La narracion va como subtitulos con tiempos estimados (2,4 palabras/s); el audio se graba despues (fase 7).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {pieza, curva} from "../anime/dibujo.mjs";
import {emperador, chambelan, forastero, cortesano, ninoEnHombros} from "./personajes.mjs";
import {salonRopero, tallerNoche, calle, frente, ciudadArriba, conSombra} from "./lugares.mjs";
import {desfile} from "./gancho.mjs";
import {conVoz} from "./voz.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
const ESCALA = 1.45, PISO = 1050;
const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);

// ---------------------------------------------------------------- utilidades (las mismas de escenas1.mjs)
const corre = (l, d) => l.map(([t, v, i]) => [t, r1(v + d), ...(i ? [i] : [])]);
const pon = (o, x, {y = PISO, e = ESCALA, espejo = false, sombra = true} = {}) => { const f = {...o, en: [x, y], escala: r1((o.escala || 1) * e * 100) / 100, ...(espejo ? {espejo: true} : {}),
    ...(o.claves ? {claves: {...o.claves, ...(o.claves.x ? {x: corre(o.claves.x, x)} : {}), ...(o.claves.y ? {y: corre(o.claves.y.map(([t, v, i]) => [t, v * e, i]), y)} : {})}} : {})};
    return sombra ? conSombra(f, 9, 6) : [f]; };
const quieto = {hasta: 0};
const tramo = (pts, interp = "suave") => pts.map(([t, v]) => [t, v, interp]);
const muestras = (dur, f, paso = 50) => { const l = []; for (let t = 0; t <= dur; t += paso) l.push([t, r1(f(t))]); return l; };
const onda = (dur, a, b, per, fase = 0) => muestras(dur, (t) => a + (b - a) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + fase) / per)));
// camina de x0 a x1 (relativo al lugar donde se pone) y se queda
const anda = (fig, x0, x1, llega, dur) => ({...fig, claves: {...fig.claves, x: tramo([[0, x0], [llega, x1]], "lineal").concat([[dur, x1, "mantener"]])}});
// aplauso de perfil: los dos brazos adelante, golpeando
const aplauso = (dur, fase = 0, desde = 0) => muestras(dur, (t) => (t < desde ? 0 : t < desde + 300 ? -70 * (t - desde) / 300 : -70 + 16 * Math.sin(2 * Math.PI * (t + fase) / 320)));

// quita lo que la camara nunca ve en ese plano (entre x0 y x1, con margen): lo que se mueve en x y los fondos de origen 0 se quedan
const recorta = (objs, x0, x1, m = 220) => objs.filter((o) => (o.claves && o.claves.x) || !o.en || o.en[0] === 0 || (o.en[0] >= x0 - m && o.en[0] <= x1 + m));

const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const narra = (lineas) => lineas.map(([tx, a, b, extra]) => texto(tx, a, b, 0.8, 40, {...SUB, ...(extra || {})}));
const escena = (nombre, planos, lineas, extra = []) => { const m = montar(nombre, planos, {dialogos: (p, t, k) => (k ? [] : [...narra(lineas), ...extra]), estilo: ESTILO}); return conVoz(m.escena, m.inicios); };
const finDe = (planos, k) => planos.slice(0, k + 1).reduce((s, p) => s + p.dur, 0);

// ================================================================ 7. El emperador ve la tela (11,6 s)
function escena7() {
    const DA = 4100, DB = 4600, DC = 3200, LLEGA = 2800;
    const tejen = (f, extra = {}) => [...pon(forastero("f1", 0, {inclina: 8, sonrisa: true}, {dur: f, brazos: {d: onda(f, -80, -55, 700), i: onda(f, -60, -40, 700, 350)}, ...extra}), 40),
        ...pon(forastero("f2", 1, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -90, -60, 900), i: onda(f, -70, -50, 900, 450)}}), 320, {espejo: true})];
    const corte = (f, {camina = false, asiente = false, aplaude = false} = {}) => [1, 2, 3].flatMap((k, i) => {
        let c = cortesano(`cor${k}`, k, {sonrisa: true}, {dur: f, ...(camina ? {camina: true, hasta: LLEGA, per: 1000 + i * 120} : {}),
            ...(asiente ? {inclina: onda(f, 0, 10, 900 + i * 150, i * 300)} : {}), ...(aplaude ? {brazos: {d: aplauso(f, i * 90, 300), i: aplauso(f, i * 90 + 160, 300)}} : {})});
        if (camina) c = anda(c, 420 + i * 60, 0, LLEGA, f);
        return pon(c, 600 + i * 95, {espejo: true, e: 1.38}); });
    const emp = (f, opc = {}, camina = false) => { let e = emperador("emp", {dur: f, gala: true, ...(camina ? {hasta: LLEGA} : quieto), ...opc}); if (camina) e = anda(e, 420, 0, LLEGA, f); return pon(e, 480, {espejo: true}); };
    const A = {dur: DA, de: [400, 690, 1.0], a: [420, 690, 1.03], objs: (f) => [...tallerNoche(), ...tejen(f), ...corte(f, {camina: true}), ...emp(f, {}, true)]};
    // primer plano: mira el telar, baja la cabeza, duda; detras la corte asiente
    const B = {dur: DB, de: [440, 730, 1.8], a: [462, 712, 2.25], objs: (f) => [...tallerNoche(), ...tejen(f), ...corte(f, {asiente: true}),
        ...emp(f, {cabeza: tramo([[0, -6], [700, 10], [2000, 10], [2300, 0], [2600, 12], [3400, 12], [4000, -10]])})]};
    const C = {dur: DC, de: [400, 690, 1.04], a: [410, 690, 1.08], objs: (f) => [...tallerNoche(), ...tejen(f), ...corte(f, {aplaude: true}),
        ...emp(f, {cabeza: tramo([[0, -10], [400, -16]]), brazo: tramo([[0, 0], [350, -150], [f, -150]])})]};
    return escena("7. El emperador ve la tela", [A, B, C], [
        ["Al fin fue el emperador\nen persona, con toda su corte.", 200, DA - 100],
        ["Tampoco vio nada.\nPero si todos los demás\nla veían…", DA + 200, DA + DB - 100],
        ["«¡Magnífico!», dijo.", DA + DB + 150, DA + DB + DC - 100]]);
}

// ================================================================ 8. La prueba (11,4 s)
function escena8() {
    const DA = 6900, DB = 5600, LLEGA = 2400;
    const emp = (f) => pon(emperador("emp", {dur: f, ...quieto, brazo: tramo([[0, -30]])}), 400);
    // el alto le acomoda los hombros de una casaca que no existe; el bajo abrocha botones invisibles
    const A = {dur: DA, de: [380, 680, 1.06], a: [400, 680, 1.14], objs: (f) => [...salonRopero(),
        ...pon(forastero("f1", 0, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -88, -102, 900), i: onda(f, -92, -106, 900, 250)}}), 240),
        ...emp(f),
        ...pon(forastero("f2", 1, {sonrisa: true}, {dur: f, brazos: {d: onda(f, -55, -75, 700), i: onda(f, -45, -65, 700, 350)}}), 540, {espejo: true})]};
    // entran los chambelanes y levantan la cola del traje (que no existe)
    const cham = (f, n, x0, fase) => anda(chambelan(n, {dur: f, hasta: LLEGA, fase}), x0, 0, LLEGA, f);
    const B = {dur: DB, de: [330, 680, 1.0], a: [350, 680, 1.06], objs: (f) => [...salonRopero(),
        ...pon(cham(f, "ch2", -300, 300), 140), ...pon(cham(f, "ch1", -300, 0), 260), ...emp(f),
        ...pon(forastero("f1", 0, {sonrisa: true, brazo_d: -20}), 640, {espejo: true}), ...pon(forastero("f2", 1, {sonrisa: true}), 730, {espejo: true})]};
    return escena("8. La prueba", [A, B], [
        ["La víspera del desfile,\nlos tejedores lo vistieron,", 200, 3000],
        ["pieza por pieza,\ncon muchísimo cuidado.", 3800, DA - 100],
        ["Los chambelanes levantaron\nla cola del traje…", DA + 200, DA + 3400],
        ["…o eso parecía.", DA + 3500, DA + DB - 100]]);
}

// ================================================================ 9. El desfile (10,6 s)
function escena9() {
    const DA = 6400, DB = 4200;
    const d1 = desfile({dur: DA});
    const A = {dur: DA, objs: () => recorta(d1.objs, -380, 915), de: [0, 0, 1], a: [0, 0, 1], claves_cam: d1.cam};
    // de cerca: el pueblo aplaude con una sonrisa (nadie quiere parecer tonto)
    const d2 = desfile({dur: DB});
    const B = {dur: DB, objs: () => recorta(d2.objs, 536, 904), de: [700, 700, 2.2], a: [740, 700, 2.4]};
    return escena("9. El desfile", [A, B], [
        ["Y salió a la calle.\nLa gente no veía ningún traje,", 200, 3300],
        ["pero nadie quería parecer tonto.", 3400, DA - 100],
        ["«¡Qué tela! ¡Qué colores!»", DA + 200, DA + DB - 100]]);
}

// ================================================================ 10. El niño (14,8 s)
// la ola: cada persona del publico se inclina hacia el niño, una tras otra segun la distancia; al final saltan (gritan)
const XN = 360;
const ola = (objs, t0, vel, {salta = null, dur} = {}) => objs.map((o) => { const m = /^p(\d+)(_s)?$/.exec(o.nombre); if (!m) return o;
    const x = o.en[0], y = o.en[1], d = t0 + Math.abs(x - XN) * vel, s = x < XN ? 1 : -1;
    const claves = {...(o.claves || {}), rotacion: tramo([[0, 0], [d, 0], [d + 350, s * 7]])};
    if (salta !== null) claves.y = muestras(dur, (t) => (t < salta + (Number(m[1]) % 5) * 60 ? y : y - 14 * Math.abs(Math.sin(Math.PI * (t - salta) / 420))));
    return {...o, claves}; });
function escena10() {
    const DA = 4400, DB = 2800, DC = 5000, DD = 5300;
    const nino = (f, senala) => pon(ninoEnHombros("nino", {dur: f, senala}), XN, {y: 980, e: 1.3});
    const A = {dur: DA, de: [360, 760, 1.3], a: [366, 720, 1.45], objs: (f) => [...recorta(calle({dur: f}), 83, 643), ...nino(f, tramo([[0, 0], [2300, 0], [2700, -100]])), ...frente()]};
    // silencio: nadie aplaude
    const B = {dur: DB, de: [372, 600, 2.3], a: [376, 590, 2.5], objs: (f) => [...recorta(calle({dur: f, hasta: 0}), 216, 532), ...nino(f, 1), ...frente()]};
    const C = {dur: DC, de: [360, 700, 1.5], a: [360, 720, 1.25], objs: (f) => [...ola(recorta(calle({dur: f, hasta: 0}), 72, 648), 1400, 6), ...nino(f, 1), ...frente()]};
    const D = {dur: DD, de: [360, 740, 1.15], a: [360, 760, 1.0], objs: (f) => [...ola(recorta(calle({dur: f, hasta: 0}), 0, 720), 0, 1.5, {salta: 1500, dur: f}), ...nino(f, 1), ...frente()]};
    return escena("10. El niño", [A, B, C, D], [
        ["Hasta que un niño dijo\nen voz alta lo que todos\nestaban viendo:", 200, DA - 100],
        ["«¡Pero si va desnudo!»", DA + 150, DA + DB - 100, {tamano: 52}],
        ["Su padre exclamó:\n«¡Escuchen al niño!\nÉl no sabe mentir».", DA + DB + 200, DA + DB + DC - 100],
        ["Y la verdad corrió\nde boca en boca, hasta que\ntodo el pueblo lo gritó.", DA + DB + DC + 150, DA + DB + DC + DD - 100]]);
}

// ================================================================ 11. El final (17 s)
function escena11() {
    const DA = 4800, DB = 6800, DC = 4400, DD = 2600;
    // se detiene: baja la cabeza, se pone colorado y tiembla un poco
    const d1 = desfile({dur: DA, freeze: 0, emp: {cabeza: tramo([[0, -6], [900, -6], [1800, 14]]), rubor: tramo([[0, 0], [700, 0], [1700, 1]])}});
    const tiembla = (objs) => objs.map((o) => (/^emperador(_s)?$/.test(o.nombre) ? {...o, claves: {...o.claves, x: muestras(DA, (t) => o.claves.x[0][1] + (t > 1600 ? 2.2 * Math.sin(t / 30) : 0))}} : o));
    const xe = d1.xEmp(0);
    const A = {dur: DA, objs: () => tiembla(recorta(d1.objs, -30, 340)), de: [xe + 30, 680, 2.0], a: [xe + 20, 670, 2.3]};
    // levanta la cabeza y sigue, mas orgulloso que nunca
    const d2 = desfile({dur: DB, emp: {cabeza: tramo([[0, 14], [1500, 14], [2400, -20]]), rubor: tramo([[0, 1], [2400, 1], [DB, 0.5]])}});
    const camB = {x: muestras(DB, (t) => d2.xEmp(t) + 30, 100).map(([t, v]) => [t, v, "lineal"]), y: tramo([[0, 700], [DB, 720]]), zoom: tramo([[0, 1.9], [DB, 1.5]])};
    const B = {dur: DB, objs: () => recorta(d2.objs, -80, 903), de: [0, 0, 1], a: [0, 0, 1], claves_cam: camB};
    // los chambelanes siguen sosteniendo la cola que no existe
    const d3 = desfile({dur: DC, emp: {cabeza: tramo([[0, -20]])}});
    const camC = {x: muestras(DC, (t) => d3.xEmp(t) - 110, 100).map(([t, v]) => [t, v, "lineal"]), y: tramo([[0, 720], [DC, 700]]), zoom: tramo([[0, 1.35], [DC, 1.1]])};
    const C = {dur: DC, objs: () => recorta(d3.objs, -307, 724), de: [0, 0, 1], a: [0, 0, 1], claves_cam: camC};
    // la camara se aleja por encima de la ciudad; el cortejo sigue hacia el palacio
    const D = {dur: DD, de: [360, 720, 1.7], a: [360, 660, 1.0], objs: (f) => cortejoSube(ciudadArriba(), f)};
    return escena("11. El final", [A, B, C, D], [
        ["El emperador sintió vergüenza,\nporque sabía que tenían razón.", 200, DA - 100],
        ["Pero el desfile debía seguir.", DA + 150, DA + 2300],
        ["Así que levantó la cabeza\ny caminó más orgulloso\nque nunca,", DA + 2400, DA + DB - 100],
        ["mientras los chambelanes\nsostenían una cola\nque no existía.", DA + DB + 150, DA + DB + DC + DD - 200]]);
}
const cortejoSube = (objs, f) => objs.map((o) => (o.nombre === "cortejo" ? {...o, claves: {y: tramo([[0, 760], [f, 690]], "lineal")}} : o));

// ================================================================ 12. Cierre (9 s)
function escena12() {
    const D = 9000;
    const velo = {nombre: "velo", en: [0, 0], partes: [{nombre: "vl", rect: [-400, -200, 1120, 1500], color: "rgba(24,16,12,0.55)", borde: T0}], claves: {opacidad: tramo([[0, 0], [3600, 0], [4400, 1]])}};
    const A = {dur: D, de: [360, 660, 1.0], a: [360, 640, 1.05], objs: (f) => [...cortejoSube(ciudadArriba(), f), velo]};
    const grande = texto("¿CUÁNTAS VECES\nHEMOS APLAUDIDO\nALGO EN LO QUE\nNO CREEMOS?", 4000, D, 0.4, 62, {fuente: "serif", color: "#fff4dc", sombra: "rgba(0,0,0,0.95)", resplandor: 14, entrada: 600});
    return escena("12. Cierre", [A], [
        ["¿Cuántas veces hemos aplaudido\nalgo en lo que no creemos…", 300, 3900],
        ["…solo para no quedarnos solos?", 4100, D - 100]], [grande]);
}

// aligera las claves (la base guarda hasta 16 MB por escena): quita las repetidas y, en las listas largas, deja una de cada dos
const aligera = (o) => { const r = {...o};
    if (o.claves && !o.bucle) r.claves = Object.fromEntries(Object.entries(o.claves).map(([q, l]) => {
        let m = l.filter((c, i) => i === 0 || i === l.length - 1 || c[1] !== l[i - 1][1] || c[1] !== l[i + 1][1] || c[2] === "mantener");
        if (m.length > 30) m = m.filter((c, i) => i % 2 === 0 || i === m.length - 1 || c[2] === "mantener");
        return [q, m]; }));
    if (o.partes) r.partes = o.partes.map(aligera);
    return r; };
const liviana = (e) => ({...e, objetos: e.objetos.map(aligera)});
const escenas = [["escena_7.json", escena7()], ["escena_8.json", escena8()], ["escena_9.json", liviana(escena9())], ["escena_10.json", liviana(escena10())], ["escena_11.json", liviana(escena11())], ["escena_12.json", escena12()]];
for (const [f, e] of escenas) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms"); }
