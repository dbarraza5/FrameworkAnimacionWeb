// Cámara 4, fase 5: escenas 1 a 5 (guion_camara4.md). El estilo no cambia dentro de una escena, asi que las que mezclan
// POV y vigilancia van partidas: 4a/4b/4c y 5a/5b/5c (se ven seguidas en el capitulo).
import {r1, T0, K, texto} from "../enfield/base.mjs";
import {monitor, mon5, aula4, gato, figura, ESCA, GIM} from "./escuela.mjs";
import {escribir, vigilancia, pov, por, hora, OSD, proyectar, mano, sigue} from "./tomas.mjs";
const guardar = (n, e) => { const {_ini, ...x} = e; escribir(n, x); };

// tapa negra delante de la pantalla de un monitor: se prende en T con un parpadeo
const tapa = (n, x, y, z, T, {w = 160, h = 118, rot = 0} = {}) => ({nombre: n, en: [x, y], z, ...(rot ? {rot_y: rot} : {}),
    partes: [{nombre: n + "_p", rect: [-w / 2, -h / 2, w / 2, h / 2], color: "#040606", borde: T0}],
    claves: {opacidad: K([0, 1, "mantener"], [T, 0.2, "mantener"], [T + 70, 1, "mantener"], [T + 140, 0, "mantener"])}});
// ================================================================ 1. Llegada (14 s, POV)
{
    const DUR = 14000, INS = 11800;
    const gy = por([[0, 0], [5600, 0], [6900, -33], [8400, -33], [9900, 35], [DUR, 35]]);
    const gx = por([[0, -12], [5600, -12], [6900, 8], [8400, 8], [9900, -9], [DUR, -9]]);
    const cz = por([[0, -20], [8400, -20], [11000, 60], [DUR, 60]]);
    // el termo entra con la mano desde abajo y queda en el escritorio
    const tx = por([[0, -20], [2800, -20], [3900, -120], [DUR, -120]]), ty = por([[0, -120], [2800, -120], [3900, -185], [4300, -160], [DUR, -160]]), tz = por([[0, 100], [2800, 100], [3900, 190], [DUR, 190]]);
    const termo = {nombre: "termo_m", en: [-20, -120], z: 100, solido: {tipo: "cilindro", radio: 14, alto: 90, lados: 12}, color: "#6a2a24",
        claves: {x: K([0, -20, "mantener"], [2800, -20, "suave"], [3900, -120]), y: K([0, -120, "mantener"], [2800, -120, "suave"], [3900, -185, "suave"], [4300, -160]),
            z: K([0, 100, "mantener"], [2800, 100, "suave"], [3900, 190]), opacidad: K([0, 0, "mantener"], [2750, 1, "mantener"])}};
    const cam = (t) => ({gy: gy(t), gx: gx(t), ez: cz(t)});
    // la mano agarra el termo de costado (inclinada) y lo acompana; despues se va
    const P = []; for (let t = 2700; t <= 4500; t += 100) { const u = Math.min(1, Math.max(0, (t - 2800) / 1100)); P.push(sigue([tx(t), ty(t) - 45, tz(t)], cam(t), t, 1 - 0.5 * u, -55)); }
    const ult = P[P.length - 1];
    const manoT = mano("mano", [[0, P[0][1] + 120, 1700, 1, -55], [2500, P[0][1] + 120, 1700, 1, -55], ...P, [4800, ult[1] + 6, ult[2] + 4, ult[3], -55], [5600, ult[1] + 160, 1700, 0.9, -40]], "lineal");
    const objetos = [termo, manoT,
        // los 4 monitores se prenden uno por uno; el 5 queda en "sin señal"
        tapa("tapa1", -88, -346, 296, 900), tapa("tapa2", 88, -346, 296, 1300), tapa("tapa3", -88, -216, 296, 1700), tapa("tapa4", 88, -216, 296, 2100),
        tapa("tapa5", 200, -246, 186, 2600, {w: 140, h: 100, rot: -50}),
        // inserto: la nota de cerca
        {nombre: "ins_fondo", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#0c0d0c", borde: T0, claves: {opacidad: K([0, 0, "mantener"], [INS, 1, "mantener"])}},
        {nombre: "ins_nota", pantalla: true, en: [360, 640], rotacion: -4, partes: [
            {nombre: "ins_np", rect: [-300, -230, 300, 230], color: "#d8cc7a", borde: "#8a7e3a"},
            {nombre: "ins_cinta", rect: [-90, -260, 90, -200], color: "rgba(220,220,210,0.55)", borde: T0},
            {nombre: "ins_sombra", rect: [-300, 200, 300, 230], color: "rgba(120,100,40,0.25)", borde: T0}],
            claves: {opacidad: K([0, 0, "mantener"], [INS, 1, "mantener"]), escala_x: K([INS, 1.06], [DUR, 1]), escala_y: K([INS, 1.06], [DUR, 1])}},
    ];
    const dialogos = [texto("22:58", 600, 2800, 0.12, 40, {fuente: "sans", entrada: 300}),
        texto("Cám. 5 no funciona.", INS + 200, DUR, 0.45, 50, {fuente: "serif", color: "#23233a", sombra: "rgba(0,0,0,0)", resplandor: 0, entrada: 0}),
        texto("No la reporten.", INS + 200, DUR, 0.55, 50, {fuente: "serif", color: "#23233a", sombra: "rgba(0,0,0,0)", resplandor: 0, entrada: 0})];
    guardar("escena_1", pov("1. Llegada", DUR, {gy, gx, cz, objetos, dialogos, quitar: (o) => o.nombre === "termo",
        oscuro: K([0, 1, "mantener"], [700, 1, "suave"], [2800, 0.12])}));
}

// ================================================================ 2. Ronda 1 (24 s): 6 s por camara; todo normal
{
    const h = hora(23, 0, 4);
    guardar("escena_2", vigilancia("2. Ronda 1", [
        {cam: "pasillo", dur: 6000, hora: h}, {cam: "gim", dur: 6000, hora: h + 6}, {cam: "esc", dur: 6000, hora: h + 12}, {cam: "aula", dur: 6000, hora: h + 18}]));
}

// ================================================================ 3. Ronda 2 (20 s): 5 s por camara; la silla girada en el aula 4
{
    const h = hora(1, 0, 2);
    guardar("escena_3", vigilancia("3. Ronda 2", [
        {cam: "pasillo", dur: 5000, hora: h}, {cam: "gim", dur: 5000, hora: h + 5}, {cam: "esc", dur: 5000, hora: h + 10},
        {cam: "aula", dur: 5000, hora: h + 15, lugar: () => aula4({silla: "girada"})}]));
}

// ================================================================ 4. Falsa alarma (10 s): 4a POV, 4b CAM 2, 4c POV
// botones: bot_2 en (-4, -170, 172)
const BOT2 = [-4, -172, 172];
{
    const DUR = 4000;
    const gy = por([[0, 0], [700, 26], [2200, 26], [2900, 0], [DUR, 0]]), gx = por([[0, -12], [700, 25], [2200, 25], [2900, -24], [DUR, -24]]);
    const cz = por([[0, -20], [700, 130], [2200, 130], [2900, -10], [DUR, -10]]);
    // monitor 2 con algo que se mueve abajo, junto a las gradas: dos puntitos que brillan
    const m2 = monitor("mon2", 88, -346, 300, 2);
    m2.partes.push(...[0, 1].map((k) => ({nombre: "mon2_ojo" + k, en: [-56 + k * 3, 30], circulo: {r: 2.2, lados: 6}, color: "#f0f8d0", borde: T0,
        claves: {x: K([0, -56 + k * 3, "mantener"], [900, -56 + k * 3, "lineal"], [DUR, 14 + k * 3]), opacidad: K([0, 0, "mantener"], [500, 1, "mantener"], [650, 0.2, "mantener"], [800, 1, "mantener"])}})));
    const c = {gy: 0, gx: -24, ez: -10}, B = (t, e, dy = 0) => { const k = sigue(BOT2, c, t, e, -8); k[2] += dy; return k; };
    const objetos = [m2, mano("mano", [[0, 470, 1700, 0.9], [2500, 470, 1700, 0.9], B(3200, 0.5), B(3420, 0.5, 8), B(3600, 0.5), B(DUR, 0.5)])];
    // el monitor 2 de la caseta se cambia por el que tiene los ojitos
    guardar("escena_4a", pov("4a. Falsa alarma: el monitor", DUR, {gy, gx, cz, objetos, quitar: (o) => o.nombre === "mon2", oscuro: 0.12}));
}
{
    // 4b: la camara 2 a pantalla completa. Bajo las gradas brillan dos ojos; sale un gato, cruza la cancha y se va por la puerta
    const DUR = 6000;
    const puerta = {nombre: "g_puerta", en: [GIM.an - 3, -350], z: 430, rot_y: 90, partes: [{nombre: "g_pu", rect: [-55, 110, 55, 350], color: "#0a0c0a", borde: "#2a2c28"}]};
    guardar("escena_4b", vigilancia("4b. Falsa alarma: CAM 2", [{cam: "gim", dur: DUR, hora: hora(2, 14, 31), objetos: () => {
        const g = gato("gato", -40, 430, {dur: DUR, mira: [10, 1700], tramos: [[1700, 5000, -40, 470]]});
        g.claves.opacidad = K([0, 1, "mantener"], [5000, 1, "lineal"], [5300, 0, "mantener"]);
        return [puerta, g]; }}]));
}
{
    // 4c: la mano suelta el boton y la mirada vuelve a los monitores
    const DUR = 2500;
    const gy = por([[0, 0], [900, 0], [2000, 0], [DUR, 0]]), gx = por([[0, -24], [900, -24], [2000, -12], [DUR, -12]]), cz = por([[0, -10], [2000, -20], [DUR, -20]]);
    const c = {gy: 0, gx: -24, ez: -10}, B = (t, e, dy = 0) => { const k = sigue(BOT2, c, t, e, -8); k[2] += dy; return k; };
    guardar("escena_4c", pov("4c. Falsa alarma: suelta", DUR, {gy, gx, cz, objetos: [mano("mano", [B(0, 0.5), B(400, 0.5, -14), [1600, 520, 1700, 0.9]])]}));
}

// ================================================================ 5. Ronda 3 (26 s): 5a vigilancia, 5b POV (se acerca al monitor 3), 5c zoom y aula 4
const FIG = () => figura("figura", 96, 1030, {y: ESCA.descanso});
{
    const h = hora(3, 0, 3);
    guardar("escena_5a", vigilancia("5a. Ronda 3", [{cam: "pasillo", dur: 4000, hora: h}, {cam: "gim", dur: 4000, hora: h + 4}, {cam: "esc", dur: 7000, hora: h + 8, objetos: () => [FIG()]}]));
}
{
    const DUR = 3500;
    // se acerca al monitor 3 (abajo a la izquierda); la figura se ve chiquita en el descanso del dibujo
    const gy = por([[0, 0], [300, -10], [DUR, -12]]), gx = por([[0, -12], [300, 2], [DUR, 4]]);
    const cx = por([[0, 0], [1600, -40], [DUR, -46]]), cz = por([[0, -20], [1600, 120], [DUR, 140]]), cy = por([[0, -250], [1600, -232], [DUR, -228]]);
    const m3 = monitor("mon3", -88, -216, 300, 3);
    m3.partes.push({nombre: "mon3_fig", poligono: [[7, -18], [8, -28], [12, -29], [13, -18], [14, -5], [6, -5]], color: "#050706", borde: T0});
    const objetos = [m3, mano("mano", [[0, 470, 1600], [1400, 470, 1600], [1900, 450, 1190], [2050, 450, 1210], [2200, 450, 1190], [2450, 450, 1210], [2600, 450, 1190], [DUR, 450, 1190]])];
    guardar("escena_5b", pov("5b. Ronda 3: el monitor 3", DUR, {gy, gx, cx, cy, cz, objetos, quitar: (o) => o.nombre === "mon3"}));
}
{
    const h = hora(3, 1, 52), SALTO = 2200;
    guardar("escena_5c", vigilancia("5c. Ronda 3: zoom", [
        {cam: "esc", dur: 4500, hora: h, camara: {z: 330, gx: -8, gy: -6, fov: 42}, saltos: [SALTO],
            objetos: (t0) => [{...FIG(), claves: {opacidad: K([0, 1, "mantener"], [t0 + SALTO + 170, 0, "mantener"])}}]},
        {cam: "aula", dur: 5000, hora: h + 18, lugar: () => aula4({silla: "girada"})}],
        {dialogos: [texto("ZOOM ×4", 150, 4500, 0.93, 22, {...OSD})]}));
}
