// "La fuga de Alcatraz", escenas 6 a 14 (estilo E5). Guion v3: documento/guion_alcatraz.md. Escala 140 u/m.
// Usa las ayudas de escenas.mjs (armar, sub, mano...). Escribe escena_6.json ... escena_14.json (v3: 7 techo, 8 plan, 12 busqueda, 13-14 del viejo 10).
// Reglas 37-39: nada aparece/desaparece de golpe, ninguna pared tapa lo de delante, el bulto bajo la manta, las manos.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto} from "../enfield/base.mjs";
import {armar, sub, SUB, ESTILO, sv, tr, mezcla, muestras, op, mano, aPantalla} from "./escenas.mjs";
import {M, caja, celda, bloque, preso, cabezaFalsa, PRESOS, taller, isla, costa, brillo, remo, IMPER, techo, sol, ENSERES} from "./mundo.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// noche: luz azulada y baja; manana: calida
const NOCHE = {tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.38, ambiente: 0.42, cartones: true, color: "#b8c8ff"}},
    estilo: {pantalla: {...ESTILO.pantalla, vineta: 0.6}}};
const MANANA = {tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.66, ambiente: 0.62, cartones: true, color: "#ffe8cc"}}};
const ORDEN = ["morris", "john", "clarence", "west"], CX = (i) => -345 + i * 230;
const PISO = (n, z0 = -300, fondo = 1400) => ({nombre: n, en: [0, 0], z: z0, solido: {tipo: "suelo", ancho: 1200, fondo, cuadros: 1, colores: ["#86867c", "#86867c"]}, color: "#86867c"});

// ================================================================ escena 6: la balsa (12 s), el taller arriba del bloque
// los impermeables se juntan en la balsa (se "cosen"), la balsa se cierra, aparecen los chalecos y la concertina hace de fuelle
const T6 = 12000;
const obj6 = taller({balsaHecha: 0.45}).map((o) => {
    const k = ["ta_i1", "ta_i2", "ta_i3"].indexOf(o.nombre);
    if (k >= 0) { const t0 = 5800 + k * 700, t1 = t0 + 1300;
        return {...o, claves: {x: op([0, o.en[0]], [t0, o.en[0]], [t1, 60 - 40 + k * 40, "suave"]), z: op([0, o.z], [t0, o.z], [t1, 600, "suave"]), opacidad: op([0, 1], [t1 - 300, 1], [t1, 0])}}; }
    if (o.nombre === "ta_balsa") return {...o, partes: o.partes.map((p) => (p.nombre === "ta_balsa_s" ? {...p, claves: {opacidad: op([0, 1], [8200, 1], [8800, 0, "suave"])}} : p))};
    if (/^ta_ch\d/.test(o.nombre)) return {...o, claves: {opacidad: op([0, 0], [8800, 0], [9400, 1, "suave"])}};
    if (o.nombre === "ta_conc") return {...o, claves: {escala_x: op([0, 1], [9200, 1], ...muestras(9300, T6, (t) => 1 + 0.35 * Math.sin((t - 9300) / 230), 50, 100))}};
    return o;
});
const e6 = armar("6. La balsa", T6, [{desde: 0, hasta: T6, objetos: obj6, cam: (t) => {
    const u = tr(t, 0, 5400), w = tr(t, 5400, 7800);
    return {P: mezcla(mezcla([-260, -1.6 * M, -180], [-160, -1.6 * M, 0], u), [150, -1.45 * M, 130], w), B: mezcla([0, -60, 520], [190, -20, 540], w), fov: 64 - 6 * w}; }}],
    [sub("Arriba de las celdas\nhabía un piso vacío.", 200, 5500), sub("Con más de 50 impermeables\ncosieron una balsa y chalecos.", 5800, 11900)]);

// ================================================================ escena 7: la noche (14 s)
// A (0-6 s) el bloque de noche: las cabezas en las almohadas, la camara pasa frente a las tres celdas
// B (6-14 s) el corte del edificio, como un mapa: tres puntos salen por las rejillas, suben por el pasillo de servicio,
//   salen por el ventilador del techo, cruzan y bajan por el caño hasta el suelo
const T7 = 14000, A7 = 6000;
const noche = (presos, opc = {}) => bloque({presos, lamparas: false, celdas: presos.map((q, i) => (q ? {luz: false} : {cabeza: true, bulto: true, luz: false, ...opc}))});
const obj7a = noche([null, null, null, {quien: "west", vista: "espalda"}]);
const CER = {y: -1.5 * M, z: 160, by: -80};
// camara QUIETA que gira (no travelling): desde x = CX(1) + 52, z = -100 la linea a cada almohada (x + 52) cruza la reja entre los postes (x ± 2, x ± 102);
// con un travelling paralelo el poste doble del centro tapaba la cara de cada uno por turno
const cam7a = (t) => { const x = mezcla([CX(0) + 40], [CX(2) + 64], tr(t, 300, A7 - 300))[0]; return {P: [CX(1) + 52, CER.y, -100], B: [x, -84, 474], fov: 36}; };
// el mapa (un carton de frente; 1 u = 1 u del mundo): suelo y = 0, techo y = -1460
const MAPA = [
    {nombre: "mp_cielo", rect: [-760, -1900, 760, 0], color: "#0c1424"},
    {nombre: "mp_suelo", rect: [-760, 0, 760, 260], color: "#1a1c20"}, {nombre: "mp_agua", rect: [640, -6, 760, 260], color: "#10283c"},
    {nombre: "mp_edif", rect: [-580, -1400, 500, 0], color: "#3a4048"}, {nombre: "mp_techo", rect: [-600, -1460, 520, -1400], color: "#262a30"},
    ...[[-300, 0], [-640, -340], [-980, -680]].flatMap(([y0, y1], k) => [
        {nombre: `mp_ci${k}`, rect: [-540, y0, -160, y1], color: "#5a6470"}, {nombre: `mp_cd${k}`, rect: [100, y0, 460, y1], color: "#5a6470"},
        ...[-500, -440, -380, -320, -260, -200].map((x, j) => ({nombre: `mp_ri${k}_${j}`, rect: [x, y0, x + 4, y1], color: "#2a3038"})),
        ...[140, 200, 260, 320, 380, 440].map((x, j) => ({nombre: `mp_rd${k}_${j}`, rect: [x, y0, x + 4, y1], color: "#2a3038"}))]),
    {nombre: "mp_taller", rect: [-540, -1360, 460, -1020], color: "#2e2a26"},
    {nombre: "mp_pasillo", rect: [-140, -1400, 80, 0], color: "#16191e"},
    {nombre: "mp_c1", rect: [-120, -1400, -112, 0], color: "#6a5a48"}, {nombre: "mp_c2", rect: [56, -1400, 62, 0], color: "#5a5e62"},
    {nombre: "mp_vent", rect: [-90, -1530, 30, -1460], color: "#6a6c68"},
    {nombre: "mp_cano", rect: [536, -1460, 552, 0], color: "#8a8478"},
    {nombre: "mp_rejilla", rect: [-164, -60, -156, -20], color: "#0a0a0a"}];
const mapa = {nombre: "mapa", en: [0, 0], z: 0, partes: MAPA.map((p) => ({...p, borde: T0}))};
// el camino: celda -> rejilla -> pasillo -> sube -> ventilador -> techo -> borde -> caño -> suelo -> agua
const CAMINO = [[-340, -40], [-160, -40], [-20, -40], [-20, -1380], [-30, -1500], [470, -1500], [544, -1480], [544, -18], [660, -18]];
const largo = CAMINO.slice(1).map((p, i) => Math.hypot(p[0] - CAMINO[i][0], p[1] - CAMINO[i][1]));
const LTOT = largo.reduce((a, b) => a + b, 0);
const enCamino = (u) => { let d = u * LTOT; for (let i = 0; i < largo.length; i++) { if (d <= largo[i]) { const f = d / largo[i]; return [CAMINO[i][0] + (CAMINO[i + 1][0] - CAMINO[i][0]) * f, CAMINO[i][1] + (CAMINO[i + 1][1] - CAMINO[i][1]) * f]; } d -= largo[i]; } return CAMINO[CAMINO.length - 1]; };
const puntos = [0, 1, 2].map((k) => { const t0 = A7 + 700 + k * 420, t1 = T7 - 900 + k * 200;
    return {nombre: `punto${k}`, en: [-340 - k * 30, -40 - k * 8], z: -4, partes: [{nombre: `punto${k}_g`, circulo: {r: 42, lados: 16}, color: "rgba(255,180,64,0.3)", borde: T0}, {nombre: `punto${k}_c`, circulo: {r: 20, lados: 14}, color: "#ffb040", borde: "#3a2008"}],
        claves: {x: op([0, -340 - k * 30], [t0, -340 - k * 30], ...muestras(t0 + 100, t1, (t) => enCamino(sv((t - t0) / (t1 - t0)))[0] + (k - 1) * 8, 100, 1)),
            y: op([0, -40 - k * 8], [t0, -40 - k * 8], ...muestras(t0 + 100, t1, (t) => enCamino(sv((t - t0) / (t1 - t0)))[1] - k * 4, 100, 1))}}; });
const MAPA_CAM = {P: [0, -650, -1500], B: [0, -650, 0], fov: 58};
const rot = (s, x, y, t0, extra = {}) => { const [sx, sy] = aPantalla(MAPA_CAM.P, MAPA_CAM.B, MAPA_CAM.fov, [x, y, 0]);
    return texto(s, t0, T7, r1(sy * 1000) / 1000, 28, {fuente: "sans", entrada: 300, color: "#d8dce4", sombra: "rgba(0,0,0,0.9)", resplandor: 4, en: {cuadro: [r1(sx * 1000) / 1000, r1(sy * 1000) / 1000]}, ...extra}); };
const e7 = armar("9. La noche", T7, [
    {desde: 0, hasta: A7, objetos: obj7a, cam: cam7a},
    {desde: A7, hasta: T7, objetos: [mapa, ...puntos], cam: () => MAPA_CAM}],
    [sub("11 de junio de 1962.\nDejaron las cabezas en las camas.", 200, 5800), sub("Salieron por los agujeros,\nsubieron al techo\ny bajaron por un caño.", A7 + 200, T7 - 100),
     rot("CELDAS", -350, -380, A7 + 300), rot("PASILLO", -30, -700, A7 + 300), rot("TECHO", 230, -1560, A7 + 300), rot("CAÑO", 620, -800, A7 + 300)], NOCHE);

// ================================================================ escena 8: West (7 s)
// A (0-3,5 s) la rejilla de West de cerca: una mano tira y no sale (tiembla); B (3,5-7 s) West solo en su celda, de espaldas, y las otras tres camas con las cabezas
const T8 = 7000, A8 = 3500, RX = -53, RY = -36, RZ = 780;
const rej8 = {nombre: "rejilla_w", en: [RX, RY], z: RZ - 4, rot_y: 0.01, claves: {x: muestras(0, A8, (t) => RX + (t > 600 ? 0.9 * Math.sin(t / 23) : 0), 50, 10)},
    partes: [{nombre: "rw_m", rect: [-17, -14, 17, 14], color: "#4a524a", borde: "#1a1e1a"}, ...[0, 1, 2].map((k) => ({nombre: `rw_l${k}`, rect: [-13, -9 + k * 8, 13, -6 + k * 8], color: "#141814", borde: T0}))]};
// la mano de West agarra el borde y tira hacia el (sin avanzar): pequeños tirones
const manoW = mano("mano_w", RX + 14, RY + 2, RZ - 8, 1, [], {claves: {x: muestras(0, A8, (t) => RX + 14 + (t > 600 ? 1.6 * Math.sin(t / 23) - 2 * Math.abs(Math.sin(t / 380)) : 0), 50, 10)}});
const celdaW = [...celda("cw", 0, 400, {rejilla: "nada", techo: false, cama: true, bulto: false, luz: false, enseres: false}), PISO("cw_piso", 0, 900), rej8, manoW];
const obj8b = noche([null, null, null, {quien: "west", vista: "espalda"}]);
const e8 = armar("10. West", T8, [
    {desde: 0, hasta: A8, objetos: celdaW, cam: (t) => ({P: mezcla([RX + 6, RY, 650], [RX + 2, RY, 680], tr(t, 0, A8)), B: [RX, RY, RZ], fov: 46})},
    {desde: A8, hasta: T8, objetos: obj8b, cam: (t) => { const u = tr(t, A8, T8); return {P: mezcla([CX(3) - 60, -1.55 * M, 120], [CX(3) - 220, -1.55 * M, -60], u), B: mezcla([CX(3), -150, 600], [CX(2), -140, 600], u), fov: 56}; }}],
    [sub("Allen West no pudo salir:\nsu rejilla se trabó.", 200, A8 - 100), sub("Los otros tres\nsiguieron sin él.", A8 + 100, T8 - 100)], NOCHE);

// ================================================================ escena 9: el agua (13 s)
// A (0-6,5 s) la costa de noche: la balsa con tres siluetas se aleja hacia la oscuridad, el reflector barre el agua
// B (6,5-9,5 s) la manana: la cabeza en el suelo de la celda (vuelve el gancho); C (9,5-13 s) tres camas vacias y West en la suya
const T9 = 13000, A9 = 6500, B9 = 9500;
const ruta = (t) => ({x: 120 + 380 * tr(t, 0, A9), z: 560 + 2100 * tr(t, 0, A9)});
const balsa9 = costa({balsaEnAgua: true, haz: true}).map((o) => (o.nombre === "co_balsa" ? {...o, claves: {x: muestras(0, A9, (t) => ruta(t).x, 100, 1), z: muestras(0, A9, (t) => ruta(t).z, 100, 1),
    opacidad: op([0, 1], [A9 - 1800, 1], [A9 - 200, 0, "suave"])}} : o));
const remeros = {nombre: "remeros", en: [140, -10], z: 818, partes: [-1, 0, 1].map((k) => ({nombre: `rm${k}`, en: [k * 44, 0], partes: [
        {nombre: `rm${k}_t`, poligono: [[-14, 0], [-12, -34], [12, -34], [14, 0]], color: "#101418", borde: T0}, {nombre: `rm${k}_c`, en: [0, -44], circulo: {r: 10, lados: 12}, color: "#101418", borde: T0}]})),
    claves: {x: muestras(0, A9, (t) => ruta(t).x, 100, 1), z: muestras(0, A9, (t) => ruta(t).z - 2, 100, 1), y: muestras(0, A9, (t) => -10 + 2 * Math.sin(t / 300), 100, 10),
        opacidad: op([0, 1], [A9 - 1800, 1], [A9 - 200, 0, "suave"])}};
// B: la celda de Clarence a la manana (al intentar despertarlo, la cabeza cayo al piso: Wikipedia): la puerta abierta, la manta con el bulto y la cabeza en el suelo
const celdaM = [...celda("cn", 0, 400, {cama: true, bulto: true, abierta: true, luz: true, enseres: ENSERES[2]}), PISO("cn_piso", -300, 1300),
    cabezaFalsa("cn_cab", -40, -12, 470, {rot: 200, pelo: PRESOS.clarence.pelo})];
// C: tres camas vacias (sin bulto ni cabeza) y West en la suya
const obj9c = bloque({presos: [null, null, null, "west"], lamparas: true});
const e9 = armar("11. El agua", T9, [
    {desde: 0, hasta: A9, objetos: [...balsa9, remeros], cam: (t) => ({P: [-40, -1.6 * M, -120], B: mezcla([120, -30, 600], [300, -80, 1700], tr(t, 0, A9)), fov: 60})},
    {desde: A9, hasta: B9, objetos: celdaM, cam: (t) => ({P: mezcla([-200, -1.55 * M, 220], [-170, -1.4 * M, 280], tr(t, A9, B9)), B: [-40, -20, 470], fov: 52})},
    {desde: B9, hasta: T9, objetos: obj9c, cam: (t) => { const x = CX(0) + (CX(3) - CX(0)) * tr(t, B9 + 200, T9 - 400); return {P: [x - 20, -1.5 * M, 160], B: [x + 10, -80, 600], fov: 60}; }}],
    [sub("Cerca de las diez de la noche,\ninflaron la balsa\ny remaron hacia la oscuridad.", 200, A9 - 100), sub("A la mañana,\nla cabeza cayó al suelo.", A9 + 100, T9 - 100)],
    // la luz pasa de noche a manana en el corte
    {...NOCHE, tres_d: {...NOCHE.tres_d, luz: {...NOCHE.tres_d.luz, color: "#f0e8f0", claves: {intensidad: [[0, 0.36], [A9 - 1, 0.36, "mantener"], [A9, 0.66]], ambiente: [[0, 0.4], [A9 - 1, 0.4, "mantener"], [A9, 0.62]]}}}});

// ================================================================ escena 7 (v3): el techo (9 s)
// el ventilador del techo de noche: los remaches de la tapa desaparecen uno a uno; al final la tapa se levanta y queda en el piso
const TT = 9000, VX = -80, VZ = 500;
const remaches = Array.from({length: 12}, (_, i) => { const a = (i / 12) * 2 * Math.PI, t0 = 4400 + i * 250;
    return {...caja(`te_rem${i}`, r1(VX + 44 * Math.cos(a)), -80, r1(VZ + 44 * Math.sin(a)), 5, 3, 5, "#b8bab4"),
        claves: {opacidad: op([0, 1], [t0, 1], [t0 + 220, 0, "suave"])}}; });
const objT = techo().filter((o) => o.nombre !== "te_vtapa2").map((o) => (o.nombre === "te_vtapa" ? {...o, claves: {
    y: op([0, -70], [7600, -70], [8100, -130, "suave"], [8800, 0, "suave"]), z: op([0, VZ], [8000, VZ], [8800, VZ + 150, "suave"])}}
    : o.nombre === "te_haz" ? {...o, claves: {rotacion: op([0, -30], [4500, 30, "suave"], [TT, -30, "suave"])}} : o)).concat(remaches, [{nombre: "te_hueco", en: [VX, -71], z: VZ, solido: {tipo: "cilindro", radio: 46, alto: 1, lados: 14}, color: "#050505", claves: {opacidad: op([0, 0], [7700, 0], [7900, 1])}}]);
const eTecho = armar("7. El techo", TT, [{desde: 0, hasta: TT, objetos: objT, cam: (t) => { const u = tr(t, 0, 4200);
    return {P: mezcla([-300, -1.6 * M, 260], [-190, -1.45 * M, 380], u), B: mezcla([-60, -90, 560], [VX, -75, VZ], u), fov: 58 - 8 * u}; }}],
    [sub("Arriba de todo\nhabía un ventilador.", 200, 4200), sub("Noche tras noche,\nle quitaron los remaches.", 4400, TT - 200)], NOCHE);

// ================================================================ escena 8 (v3): el plan (10 s)
// mapa de la bahia visto desde arriba (norte arriba; 1 km ~ 150 u): Alcatraz, Angel Island a ~3 km, Marin (tierra firme) y San Francisco
const TP = 10000, PCAM = {P: [-40, -170, -900], B: [-40, -170, 0], fov: 58};
const tierra = "#5e6a56", PLAN = [
    {nombre: "pl_agua", rect: [-1600, -2000, 1600, 1800], color: "#1c3a52"},
    {nombre: "pl_marin", poligono: [[-1600, -2000], [1600, -2000], [1600, -800], [420, -760], [200, -700], [60, -650], [-40, -640], [-160, -660], [-300, -620], [-520, -560], [-1600, -560]], color: tierra},
    {nombre: "pl_angel", poligono: [[-170, -470], [-130, -540], [-50, -560], [30, -520], [40, -440], [-10, -380], [-90, -360], [-160, -400]], color: tierra},
    {nombre: "pl_sf", poligono: [[-1600, 360], [-560, 330], [-380, 360], [-200, 320], [0, 300], [200, 330], [460, 290], [1600, 320], [1600, 1800], [-1600, 1800]], color: "#6e6a5e"},
    {nombre: "pl_alca", poligono: [[-14, -6], [-6, -16], [12, -12], [16, 4], [4, 14], [-12, 10]], color: "#c8c0a8"}];
const planMapa = {nombre: "plan", en: [0, 0], z: 0, partes: PLAN.map((p) => ({...p, borde: T0}))};
// dos tramos de ruta (rayas que se dibujan solas) y un punto que los recorre
const RUTA1 = [[0, -14], [-60, -360]], RUTA2 = [[-80, -560], [-100, -660]];
const rayas = (n, [a, b], t0, t1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.floor(L / 24), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    return Array.from({length: k}, (_, i) => { const f = (i + 0.5) / k, ti = r1(t0 + (t1 - t0) * f);
        return {nombre: `${n}${i}`, en: [r1(a[0] + (b[0] - a[0]) * f), r1(a[1] + (b[1] - a[1]) * f)], z: -2, rotacion: r1(ang), partes: [{nombre: `${n}${i}_r`, rect: [-7, -2.5, 7, 2.5], color: "#ffd890", borde: T0}],
            claves: {opacidad: op([0, 0], [ti, 0], [ti + 150, 1])}}; }); };
const R1 = [1200, 3800], R2 = [5600, 7400];
const enRuta = (t) => { if (t < R1[1]) { const u = sv(tr(t, R1[0], R1[1])); return mezcla(RUTA1[0], RUTA1[1], u); }
    if (t < R2[0]) { const u = sv(tr(t, R1[1] + 200, R2[0])); return mezcla(RUTA1[1], RUTA2[0], u); }
    return mezcla(RUTA2[0], RUTA2[1], sv(tr(t, R2[0], R2[1]))); };
const puntoP = {nombre: "pl_punto", en: [0, -14], z: -4, partes: [{nombre: "pl_pg", circulo: {r: 26, lados: 16}, color: "rgba(255,180,64,0.3)", borde: T0}, {nombre: "pl_pc", circulo: {r: 11, lados: 14}, color: "#ffb040", borde: "#3a2008"}],
    claves: {x: muestras(0, TP, (t) => enRuta(t)[0], 100, 1), y: muestras(0, TP, (t) => enRuta(t)[1], 100, 1)}};
// un auto chico en tierra firme al final del camino
const auto = {nombre: "pl_auto", en: [-100, -700], z: -3, partes: [
    {nombre: "pl_au_c", rect: [-22, -9, 22, 5], color: "#c8ccd0", borde: "#1a1c20"}, {nombre: "pl_au_t", rect: [-12, -17, 10, -9], color: "#a8b0b8", borde: "#1a1c20"},
    ...[-13, 13].map((x, k) => ({nombre: `pl_au_r${k}`, en: [x, 6], circulo: {r: 5, lados: 10}, color: "#141414", borde: T0}))],
    claves: {opacidad: op([0, 0], [7500, 0], [8000, 1, "suave"]), x: op([0, -100], [8000, -100], [TP, -40, "suave"])}};
const rotP = (s, x, y, t0, extra = {}) => { const [sx, sy] = aPantalla(PCAM.P, PCAM.B, PCAM.fov, [x, y, 0]);
    return texto(s, t0, TP, r1(sy * 1000) / 1000, 26, {fuente: "sans", entrada: 300, color: "#eef0f4", sombra: "rgba(0,0,0,0.9)", resplandor: 4, en: {cuadro: [r1(sx * 1000) / 1000, r1(sy * 1000) / 1000]}, ...extra}); };
const ePlan = armar("8. El plan", TP, [{desde: 0, hasta: TP, objetos: [planMapa, ...rayas("pl_r1_", RUTA1, ...R1), ...rayas("pl_r2_", RUTA2, ...R2), puntoP, auto], cam: () => PCAM}],
    [sub("Según West, el plan era remar\nhasta Angel Island, a 3 km.", 200, 4800), sub("Después, llegar a tierra firme\ny robar ropa y un auto.", 5000, TP - 200),
     rotP("ALCATRAZ", 100, 14, 300), rotP("SAN FRANCISCO", -40, 200, 300), rotP("ANGEL ISLAND", 170, -470, 600), rotP("TIERRA FIRME", -40, -880, 600),
     rotP("3 km", -110, -190, 2400, {color: "#ffd890"})]);

// ================================================================ la bahia de dia (escenas 12 y 13)
const bahia = (T) => [
    {nombre: "bh_cielo", en: [0, -1500], z: 5000, partes: [{nombre: "bh_c", rect: [-8000, -4000, 8000, 1500], color: "#a8b8c4", borde: T0, degradado: {tipo: "lineal", de: [0, -4000], a: [0, 1500], colores: [[0, "#8aa0b4"], [1, "#d4dcdc"]]}}]},
    {nombre: "bh_costa", en: [0, -10], z: 4800, partes: [{nombre: "bh_cs", poligono: [[-6000, 10], [-6000, -120], [-2000, -200], [800, -160], [3000, -260], [6000, -140], [6000, 10]], color: "#6a7478", borde: T0}]},
    {nombre: "bh_agua", en: [0, 4], z: -400, solido: {tipo: "suelo", ancho: 9000, fondo: 5200, cuadros: 1, colores: ["#4a6a80", "#4a6a80"]}, color: "#4a6a80"},
    ...Array.from({length: 14}, (_, i) => ({nombre: `bh_ola${i}`, en: [r1(-700 + ((i * 263) % 1400)), 2], z: 200 + i * 160, rot_x: 90, partes: [{nombre: `bh_ola${i}_p`, rect: [-50, -2, 50, 2], color: "#7a98aa", borde: T0}],
        claves: {x: op([0, r1(-700 + ((i * 263) % 1400))], [T, r1(-700 + ((i * 263) % 1400) + 60)])}}))];
const camBahia = (T) => (t) => ({P: mezcla([-40, -150, -180], [20, -130, -120], tr(t, 0, T)), B: [40, -20, 500], fov: 58});

// ================================================================ escena 12 (v3): la búsqueda (8 s)
// dos lanchas cruzan la bahia con su estela y un avion pasa por el cielo
const TB = 8000;
const S = 6, lancha = (n, z, x0, x1, dir) => ({nombre: n, en: [x0, 0], z, claves: {x: op([0, x0], [TB, x1]), y: muestras(0, TB, (t) => 6 * Math.sin(t / 350 + z), 100, 10)}, partes: [
    sol(n + "_h", 0, 0, 150 * S, 26 * S, 50 * S, "#e4e6e2"), sol(n + "_f", 0, -26 * S, 152 * S, 4 * S, 52 * S, "#3a4a5a"), sol(n + "_c", -dir * 20 * S, -30 * S, 54 * S, 34 * S, 38 * S, "#d0d4d0"),
    sol(n + "_v", -dir * 20 * S, -54 * S, 50 * S, 8 * S, 34 * S, "#2a3440"), sol(n + "_m", -dir * 34 * S, -64 * S, 3 * S, 40 * S, 3 * S, "#2a2a2a")]});
// la estela: rayas claras detras de cada lancha (se mueven con ella)
const estela = (n, z, x0, x1, dir) => ({nombre: n, en: [x0, 2], z, rot_x: 90, claves: {x: op([0, x0], [TB, x1])}, partes: [
    ...[0, 1, 2, 3].map((k) => ({nombre: `${n}${k}`, rect: [S * (-dir * (80 + k * 50) - 24), S * (-10 - k * 4), S * (-dir * (80 + k * 50) + 24), S * (10 + k * 4)], color: `rgba(236,244,248,${0.7 - k * 0.15})`, borde: T0}))]});
const avion = {nombre: "avion", en: [-1700, -600], z: 2600, claves: {x: op([0, -1700], [TB, 1500])}, partes: [
    {nombre: "av_c", poligono: [[-90, -4], [70, -8], [96, -2], [70, 6], [-90, 6]], color: "#3a4048", borde: T0},
    {nombre: "av_a", poligono: [[-10, -2], [30, -2], [-30, 30], [-50, 30]], color: "#2e343c", borde: T0},
    {nombre: "av_a2", poligono: [[-10, -4], [20, -6], [-34, -26], [-48, -26]], color: "#2e343c", borde: T0},
    {nombre: "av_t", poligono: [[-90, -4], [-72, -4], [-92, -34], [-102, -34]], color: "#2e343c", borde: T0}]};
const eBusq = armar("12. La búsqueda", TB, [{desde: 0, hasta: TB, objetos: [...bahia(TB), estela("es1_", 1900, -2000, 1000, 1), lancha("lancha1", 1900, -2000, 1000, 1),
        estela("es2_", 3300, 2600, -400, -1), lancha("lancha2", 3300, 2600, -400, -1), avion], cam: camBahia(TB)}],
    [sub("Los buscaron durante diez días,", 200, 3800), sub("por aire, mar y tierra.", 4000, TB - 200)]);

// ================================================================ escena 13 (v3): lo que encontraron (15 s)
// A (0-8 s) la bahia: el remo y los chalecos flotan, aparece la billetera envuelta en plastico; B (8-15 s) fondo negro: tres cabezas que se apagan una por una
const TE = 17000, AE = 9800;   // voz (2026-12-21): era 15000/8000; el corte a las cabezas cae en "El FBI concluyó"
const flota = (o, fase, x0, x1, t0 = 0) => ({...o, claves: {...(o.claves || {}), x: t0 ? op([0, x0], [t0, x0], [AE, x1]) : op([0, x0], [AE, x1]), y: muestras(0, AE, (t) => o.en[1] + 3 * Math.sin(t / 420 + fase), 100, 10),
    ...(t0 ? {opacidad: op([0, 0], [t0, 0], [t0 + 500, 1, "suave"])} : {})}});
const billetera = {nombre: "billetera", en: [60, -4], z: 300, escala: 1.6, partes: [
    {nombre: "bi_c", en: [0, 0], solido: {tipo: "caja", ancho: 26, alto: 5, fondo: 18}, color: "#5a3a24"},
    {nombre: "bi_l", en: [0, -5], solido: {tipo: "caja", ancho: 26, alto: 1, fondo: 2}, color: "#3a2416"},
    {nombre: "bi_p", en: [0, -1], solido: {tipo: "caja", ancho: 36, alto: 8, fondo: 28}, color: "rgba(220,236,246,0.35)"}]};
const objE = [...bahia(TE), flota(remo("remo13", -60, -3, 360, 25), 0, -60, -20), flota(caja("chal1", -160, 0, 520, 60, 14, 46, IMPER), 1.3, -160, -120),
    flota(caja("chal2", 220, 0, 640, 60, 14, 46, "#525c46"), 2.1, 220, 250), flota(billetera, 0.7, 90, 60, 2200)];
const cabE = [["john", -80], ["clarence", 0], ["morris", 80]].map(([q, x], i) => ({...cabezaFalsa(`ult_${q}`, x, -40, 0, {pelo: PRESOS[q].pelo, rota: false}), escala: 0.6,
    claves: {opacidad: op([0, 0], [AE + 200, 0], [AE + 800, 1, "suave"], [AE + 2400 + i * 1500, 1], [AE + 3200 + i * 1500, 0, "suave"])}}));
const focoE = {...brillo("foco", 0, -60, 10, 200, 0.18, "255,236,200"), claves: {opacidad: op([0, 0], [AE + 200, 0], [AE + 800, 1], [TE - 1000, 1], [TE - 300, 0, "suave"])}};
const eEnc = armar("13. Lo que encontraron", TE, [
    {desde: 0, hasta: AE, objetos: objE, cam: camBahia(AE)},
    {desde: AE, hasta: TE, objetos: [...cabE, focoE], cam: () => ({P: [0, -60, -330], B: [0, -60, 0], fov: 50})}],
    [sub("Encontraron un remo, chalecos\ny una billetera envuelta\nen plástico, con fotos\nde familiares de los Anglin.", 200, 5200), sub("La balsa nunca apareció.", 5400, AE - 100),
     sub("El FBI concluyó que\nprobablemente se ahogaron.", AE + 100, 11400), sub("Pero nunca encontraron\nsus cuerpos.", 11600, TE - 100)]);

// ================================================================ escena 14 (v3): el final (16 s)
// A (0-8 s) el bloque vacio de noche: las luces de las celdas y las lamparas se apagan una por una
// B (8-16 s) la isla desde arriba, de noche; "¿ESCAPARON?" grande en el centro
const TF = 16000, AF = 8000;
const apaga = (t0) => ({opacidad: op([0, 1], [t0, 1], [t0 + 600, 0, "suave"])});
const ORDEN_LUZ = {c0_luz: 1600, c1_luz: 2400, c2_luz: 3200, c3_luz: 4000, bl_lb0: 4800, bl_lb2: 5400, bl_lb1: 6000};
const objF = bloque({presos: [null, null, null, null], lamparas: true, celdas: [0, 1, 2, 3].map(() => ({bulto: false, luz: true, enseres: false}))})
    .map((o) => (ORDEN_LUZ[o.nombre] ? {...o, claves: apaga(ORDEN_LUZ[o.nombre])} : o));
const eFin = armar("14. El final", TF, [
    {desde: 0, hasta: AF, objetos: objF, cam: (t) => ({P: mezcla([0, -1.6 * M, -200], [0, -1.7 * M, -380], tr(t, 0, AF)), B: [0, -170, 600], fov: 74})},
    {desde: AF, hasta: TF, objetos: isla(), cam: (t) => { const u = tr(t, AF, TF); return {P: mezcla([0, -2600, 1200], [0, -3000, 1600], u), B: [80, -300, 3600], fov: 54}; }}],
    [sub("Nueve meses después,\nAlcatraz cerró: mantenerla\nera demasiado caro.", 300, AF - 200),
     sub("Más de 60 años después,\nnadie sabe qué pasó.", AF + 200, 11800),
     texto("¿ESCAPARON?", 12000, TF, 0.3, 92, {...SUB, vertical: undefined, color: "#ffe2a0", entrada: 500, resplandor: 24})],
    {tres_d: {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.6, ambiente: 0.6, cartones: true, color: "#d8dcff",
        claves: {intensidad: [[0, 0.6], [1600, 0.6], [6600, 0.12, "suave"], [AF - 1, 0.12, "mantener"], [AF, 0.38]], ambiente: [[0, 0.6], [1600, 0.6], [6600, 0.14, "suave"], [AF - 1, 0.14, "mantener"], [AF, 0.42]]}}},
     estilo: {pantalla: {...ESTILO.pantalla, vineta: 0.6}}});

const SALIDA = [["escena_6.json", e6], ["escena_7.json", eTecho], ["escena_8.json", ePlan], ["escena_9.json", e7], ["escena_10.json", e8], ["escena_11.json", e9],
    ["escena_12.json", eBusq], ["escena_13.json", eEnc], ["escena_14.json", eFin]];
let total = 0;
for (const [f, e] of SALIDA) { total += e.duracion;
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.nombre, e.duracion, "ms", Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); }
console.log("total 6-14:", total, "ms");
