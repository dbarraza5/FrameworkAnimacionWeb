// Cámara 4, fase 6: escenas 6 a 9 (guion_camara4.md). Como en la fase 5, la 8 va partida: 8a POV y 8b CAM 5.
import {r1, T0, K, texto, pistaDe} from "../enfield/base.mjs";
import {linterna, manoLinterna} from "../enfield/pantalla.mjs";
import {mon5, aula4, figura, guardia, sillaGuardia, pasillo, anclaEn} from "./escuela.mjs";
import {escribir, vigilancia, pov, por, hora, OSD, proyectar, mano, sigue, vista5} from "./tomas.mjs";
const guardar = (n, e) => { const {_ini, ...x} = e; escribir(n, x); };
const SUB = {fuente: "sans", entrada: 150, color: "#f2efe6"};   // subtitulos de las dos lineas del guardia
const DE_PIE = -330, SENTADO = -250;
// la silla del guardia, vacia, corrida hacia atras (la misma en el POV y en la CAM 5)
const SILLA = [-45, 100];

// ================================================================ 6. El teléfono (POV, 17,5 s)
{
    const DUR = 17500, INS0 = 1500, INS1 = 3100;
    // miradas: telefono -> (inserto) -> plano -> telefono -> radio -> se para y mira los monitores
    const gy = por([[0, 0], [900, -41], [5000, -41], [5300, -33], [6000, -33], [6600, -41], [11300, -41], [12000, -50], [13200, -50], [14200, 0], [DUR, 0]]);
    const gx = por([[0, -12], [900, -15], [5000, -15], [5300, 10], [6000, 10], [6600, -15], [11300, -15], [12000, -6], [13200, -6], [14200, -12], [DUR, -12]]);
    const cy = por([[0, SENTADO], [13200, SENTADO], [14300, DE_PIE], [DUR, DE_PIE]]);
    const cam = (t) => ({gy: gy(t), gx: gx(t), ey: cy(t), ez: -20});
    // el telefono por piezas: el tubo se levanta (sube hacia la oreja, fuera de cuadro) y vuelve
    const TB = [-210, -184, 220], OREJA = [-120, -300, -10];
    const tubo = por([[0, 0], [7000, 0], [7900, 1], [10200, 1], [11000, 0], [DUR, 0]]);
    const tp = (t) => TB.map((v, i) => v + (OREJA[i] - v) * tubo(t));
    const tel = [
        {nombre: "tel_base", en: [-210, -160], z: 220, solido: {tipo: "caja", ancho: 80, alto: 28, fondo: 60}, color: "#1e1e1c"},
        {nombre: "tel_tubo", en: [TB[0], TB[1]], z: TB[2], solido: {tipo: "caja", ancho: 78, alto: 16, fondo: 22}, color: "#2a2a28",
            claves: {x: pistaDe(DUR)((t) => tp(t)[0], 10), y: pistaDe(DUR)((t) => tp(t)[1], 10), z: pistaDe(DUR)((t) => tp(t)[2], 10)}},
        // pantallita verde que parpadea mientras suena
        {nombre: "tel_pan", en: [-210, -178], z: 189, partes: [{nombre: "tel_pan_p", rect: [-22, -6, 22, 6], color: "#5a7a4a", borde: T0},
            {nombre: "tel_pan_l", rect: [-22, -6, 22, 6], color: "#b8f0a0", borde: T0, mezcla: "suma",
                claves: {opacidad: Array.from({length: 18}, (_, k) => [k * 500, k % 2 ? 0.1 : 1, "mantener"]).concat([[9000, 0, "mantener"]])}}]}];
    // la radio de la esquina: la mano la agarra y sube con ella fuera de cuadro
    const RA = [-290, -160, 175], ra = por([[0, 0], [12600, 0], [13300, 1], [DUR, 1]]), rp = (t) => [RA[0] + 150 * ra(t), RA[1] - 60 * ra(t), RA[2] - 150 * ra(t)];
    const radio = [{nombre: "radio_m", en: [RA[0], RA[1]], z: RA[2], solido: {tipo: "caja", ancho: 34, alto: 80, fondo: 20}, color: "#1a1a1a",
        claves: {x: pistaDe(DUR)((t) => rp(t)[0], 10), y: pistaDe(DUR)((t) => rp(t)[1], 10), z: pistaDe(DUR)((t) => rp(t)[2], 10), opacidad: K([0, 1, "mantener"], [13150, 0, "mantener"])}}];
    // mano 1: levanta el tubo y lo devuelve. mano 2: agarra la radio y la sube
    const P1 = []; for (let t = 6800; t <= 7700; t += 100) P1.push(sigue([...tp(t).slice(0, 2).map((v, i) => (i ? v - 10 : v)), tp(t)[2]], cam(t), t, 0.55 + 0.45 * tubo(t), -55));
    const P1b = []; for (let t = 10200; t <= 11100; t += 100) P1b.push(sigue([tp(t)[0], tp(t)[1] - 10, tp(t)[2]], cam(t), t, 0.55 + 0.45 * tubo(t), -55));
    const m1 = mano("mano_t", [[0, 640, 1700, 1, -55], [6300, 640, 1700, 1, -55], ...P1, [8100, 300, 1750, 1, -55], [10100, 300, 1750, 1, -55], ...P1b, [11800, 640, 1700, 1, -55], [DUR, 640, 1700, 1, -55]], "lineal");
    const P2 = []; for (let t = 12100; t <= 13100; t += 100) P2.push(sigue([rp(t)[0], rp(t)[1] - 40, rp(t)[2]], cam(t), t, 0.5 + 0.5 * ra(t), -50));
    const m2 = mano("mano_r", [[0, 700, 1750, 1, -50], [11700, 700, 1750, 1, -50], ...P2, [13600, 300, 1800, 1, -50], [DUR, 300, 1800, 1, -50]], "lineal");
    // la radio en la mano (de pantalla), cuando ya esta de pie y habla
    const walkie = {nombre: "walkie", pantalla: true, en: [560, 1500], pivote: [0, 0], rotacion: -12, partes: [
        {nombre: "wk_c", rect: [-46, -180, 46, 60], color: "#161618", borde: "#060607"}, {nombre: "wk_a", rect: [-34, -270, -22, -180], color: "#101012", borde: T0},
        ...[0, 1, 2, 3, 4].map((k) => ({nombre: "wk_r" + k, rect: [-30, -150 + k * 14, 30, -144 + k * 14], color: "#2a2a2e", borde: T0})),
        {nombre: "wk_led", en: [26, -168], circulo: {r: 4, lados: 8}, color: "#e04a3a", borde: T0}],
        claves: {y: K([0, 1500, "mantener"], [14300, 1500, "suave"], [15000, 1060]), x: K([0, 520], [DUR, 520])}};
    const m3 = mano("mano_w", [[0, 700, 1700, 1, -70], [14300, 700, 1700, 1, -70], [15000, 700, 1330, 1, -70], [DUR, 700, 1330, 1, -70]]);
    // inserto: la pantallita de cerca
    const ins = [{nombre: "ins_fondo", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#0b0c0b", borde: T0, claves: {opacidad: K([0, 0, "mantener"], [INS0, 1, "mantener"], [INS1, 0, "mantener"])}},
        {nombre: "ins_tel", pantalla: true, en: [360, 640], partes: [{nombre: "ins_tc", rect: [-320, -200, 320, 170], color: "#1e1e1c", borde: "#0a0a09"},
            {nombre: "ins_lcd", rect: [-250, -90, 250, 90], color: "#4a6a3a", borde: "#2a3a22"}, {nombre: "ins_lcdl", rect: [-250, -90, 250, 90], color: "#c8f8a8", borde: T0, mezcla: "suma",
                claves: {opacidad: K([0, 0.4, "mantener"], [INS0 + 500, 0.05, "mantener"], [INS0 + 1000, 0.4, "mantener"])}}],
            claves: {opacidad: K([0, 0, "mantener"], [INS0, 1, "mantener"], [INS1, 0, "mantener"])}}];
    const dialogos = [texto("INTERNO", INS0, INS1, 0.385, 30, {fuente: "mono", color: "#9a9a90", sombra: "rgba(0,0,0,0)", resplandor: 0, entrada: 0}),
        texto("AULA 4", INS0, INS1, 0.5, 64, {fuente: "mono", color: "#122008", sombra: "rgba(0,0,0,0)", resplandor: 0, entrada: 0}),
        texto("¿Hola?", 8100, 9400, 0.86, 40, SUB),
        texto("Central, habla la caseta… ¿me copian?", 15100, DUR, 0.86, 36, SUB)];
    guardar("escena_6", pov("6. El teléfono", DUR, {gy, gx, cy, objetos: [...tel, ...radio, m1, m2, walkie, m3, ...ins], dialogos,
        quitar: (o) => ["telefono", "radio", "radio_a", "radio_sombra"].includes(o.nombre)}));
}

// ================================================================ 7. Ronda 4 (16 s): cambia rapido de camara
{
    const h = hora(4, 0, 1);
    // la puerta del aula 4 se abre hacia el pasillo: desde el aula rot 30 (se ve el hueco); desde el pasillo, abierta, rot 140 (con 118 la hoja pasaba detras de la camara y se dibujaba enorme)
    const pasilloPuerta = () => pasillo().filter((o) => o.nombre !== "fondo_negro").map((o) => (o.nombre === "p4" ? {...o, rot_y: 140} : o));
    guardar("escena_7", vigilancia("7. Ronda 4", [
        {cam: "esc", dur: 4000, hora: h}, {cam: "pasillo", dur: 4000, hora: h + 6},
        {cam: "aula", dur: 4000, hora: h + 11, lugar: () => aula4({silla: "corrida", puerta: 30})},
        {cam: "pasillo", dur: 4000, hora: h + 16, lugar: pasilloPuerta}]));
}

// ================================================================ 8. Cámara 5: 8a POV (de pie, el monitor 5 se prende), 8b CAM 5
{
    const DUR = 5000, ON = 2600;
    const gy = por([[0, 0], [1200, 38], [DUR, 38]]), gx = por([[0, -12], [1200, -26], [DUR, -27]]), cz = por([[0, -20], [1200, 40], [DUR, 60]]), cx = por([[0, 0], [1200, 80], [DUR, 100]]);
    // dos monitores 5 en el mismo lugar: "sin señal" y el que se prende (con parpadeo) mostrando la caseta
    const on = {...mon5(6, "mon5_on", 189), claves: {opacidad: K([0, 0, "mantener"], [ON, 1, "mantener"], [ON + 80, 0, "mantener"], [ON + 200, 1, "mantener"], [ON + 260, 0.3, "mantener"], [ON + 340, 1, "mantener"])}};
    guardar("escena_8a", pov("8a. Cámara 5: se prende", DUR, {gy, gx, cx, cy: () => DE_PIE, cz, objetos: [on, sillaGuardia("silla_vacia", ...SILLA)]}));
    // 8b: la camara 5 a pantalla completa: el guardia de pie con la radio y, detras, junto a la puerta, la figura (medio cortada)
    guardar("escena_8b", vigilancia("8b. Cámara 5: CAM 5", [{cam: "caseta", dur: 6000, hora: hora(4, 2, 10), camara: {x: 300, y: -440, z: -290, gy: -35, gx: -30, fov: 74}, objetos: () => [
        sillaGuardia("silla_g", ...SILLA), ...guardia("guardia", 0, -20, {pose: "pie"}), anclaEn(figura("figura_cas", -290, 40), -200), {nombre: "piso_atras", en: [0, 0], z: -420, solido: {tipo: "suelo", ancho: 1600, fondo: 300}, color: "#2a2824"},
        {nombre: "pared_d_atras", en: [350, -240], z: -240, rot_y: 90, partes: [{nombre: "pda", rect: [-90, -240, 90, 240], color: "#33352f", borde: T0}]}]}]));
}

// ================================================================ 9. Final (POV de pie, 18 s): linterna, la puerta, el abrigo, la silla, el monitor 5
// (el final va partido: 9 POV, 9b la CAM 5 a pantalla completa con el guardia que levanta la cabeza, 9c negro y titulo;
//  en el dibujo chico del monitor la cabeza que se levanta se leia como "un rectangulo que sube")
{
    const DUR = 18000;
    // se da vuelta despacio: monitor 5 -> puerta -> abrigo (falso susto) -> la silla vacia -> el monitor 5 (con la silla en cuadro) -> de cerca
    const gy = por([[0, 42], [800, 42], [4800, -82], [6000, -82], [6800, -58], [7800, -58], [9600, -10], [10800, -10], [12000, 22], [15800, 22], [16800, 38], [DUR, 38]]);
    const gx = por([[0, -16], [800, -16], [4800, -6], [6000, -6], [6800, -4], [7800, -4], [9600, -40], [10800, -40], [12000, -24], [15800, -24], [16800, -27], [DUR, -27]]);
    const cx = por([[0, 0], [15800, 0], [16800, 100], [DUR, 110]]);
    const cz = por([[0, -20], [15800, -20], [16800, 60], [DUR, 80]]);
    const pista = pistaDe(DUR);
    // el monitor 5 muestra al guardia sentado; la cabeza (pieza 7 del dibujo) se levanta despacio
    const m5 = mon5(5);
    const luz = (t) => ({x: r1(360 + 14 * Math.sin(t / 900)), y: r1(600 + 10 * Math.sin(t / 1300)), i: t < 500 ? 0 : 1});
    const L = linterna({luz, pista, R: 300, ojos: () => 0.6});
    const objetos = [m5, sillaGuardia("silla_vacia", ...SILLA), ...L.debajo,
        manoLinterna("mano_l", {quien: "guardia", en: [560, 1500], claves: {y: K([0, 1500, "mantener"], [100, 1500, "suave"], [600, 1200])}}), ...L.encima];
    guardar("escena_9", pov("9. Final", DUR, {gy, gx, cx, cy: () => DE_PIE, cz, objetos, oscuro: 0, quitar: (o) => o.nombre === "mon5"}));
}
// 9b: la CAM 5 a pantalla completa (la misma toma de la 8b). El guardia esta sentado en su silla, de espaldas, quieto.
// Levanta la cabeza despacio y empieza a girarla hacia la camara: se asoma la mejilla y el ojo, y corte a negro.
export const CAM5 = {x: 300, y: -440, z: -290, gy: -35, gx: -30, fov: 74};
{
    // la camara se acerca sola (zoom lento) hasta la cabeza del guardia; desde lejos, con el filtro, no se distinguia
    const DUR = 5000, SUBE = 1500, GIRA = 3000, NEGRO = 4400, ZOOM = [200, 4400];
    const u = (tl) => { const x = Math.min(1, Math.max(0, (tl - ZOOM[0]) / (ZOOM[1] - ZOOM[0]))); return x * x * (3 - 2 * x); };
    const [g] = guardia("guardia_s", SILLA[0], SILLA[1] + 6, {pose: "sentado", cabezaClaves: {y: K([0, 9, "mantener"], [SUBE, 9, "suave"], [GIRA, 0])}});
    const cab = g.partes.find((p) => p.nombre === "guardia_s_cabeza"), ca = cab.partes.find((p) => p.nombre === "guardia_s_ca").poligono;
    const ys = ca.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), ym = (y0 + y1) / 2;
    // la cara entra por el lado derecho de la cabeza (crece hacia la izquierda desde el borde): parece que la cabeza gira
    cab.partes.push({nombre: "guardia_s_cara", en: [0, 0], pivote: [22, ym], poligono: [[22, y0 + 10], [10, y0 + 12], [2, ym], [6, y1 - 4], [18, y1], [24, ym + 6]], color: "#8a6a52", borde: T0,
        claves: {escala_x: K([0, 0.02, "mantener"], [GIRA, 0.02, "suave"], [NEGRO, 1]), opacidad: K([0, 0, "mantener"], [GIRA, 1, "mantener"])}});
    cab.partes.push({nombre: "guardia_s_ojo", en: [12, ym - 3], circulo: {r: 2.4, lados: 8}, color: "#e8ece0", borde: T0, claves: {opacidad: K([0, 0, "mantener"], [NEGRO - 300, 0, "lineal"], [NEGRO - 60, 1])}});
    guardar("escena_9b", vigilancia("9b. Final: CAM 5", [{cam: "caseta", dur: DUR, hora: hora(4, 6, 41), camara: CAM5, mov: (tl) => ({gy: -6 * u(tl), gx: 11 * u(tl), fov: 74 - 46 * u(tl)}), objetos: () => [
        sillaGuardia("silla_g", ...SILLA), g, {nombre: "piso_atras", en: [0, 0], z: -420, solido: {tipo: "suelo", ancho: 1600, fondo: 300}, color: "#2a2824"},
        {nombre: "pared_d_atras", en: [350, -240], z: -240, rot_y: 90, partes: [{nombre: "pda", rect: [-90, -240, 90, 240], color: "#33352f", borde: T0}]},
        {nombre: "negro", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#000", borde: T0, claves: {opacidad: K([0, 0, "mantener"], [NEGRO, 1, "mantener"])}}]}]));
}
// 9c: negro. toc... toc-toc (en el audio) y el titulo
{
    const DUR = 6500, TIT = 2000;
    guardar("escena_9c", pov("9c. Final: título", DUR, {gy: () => 0, gx: () => 0, objetos: [], oscuro: 1,
        dialogos: [texto("CÁMARA 4", TIT, DUR, 0.5, 72, {fuente: "sans", color: "#d8dcd0", entrada: 900, sombra: "rgba(0,0,0,0)", resplandor: 0})]}));
}
