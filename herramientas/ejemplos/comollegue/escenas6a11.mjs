// "¿Cómo llegué aquí?", fase 5: escenas 6 a 11 del guion v3 (0:35–1:37), acabado E1, con las piezas de mundo.mjs.
// Plan: documento/planeacion_como_llegue.md · guion: documento/guion_como_llegue.md (versión 3) · fase 4: escenas1a5.mjs.
//   6a (35–43,5 s)   [rojo] el camion trabado: el obrero rompe el asfalto, la grua, los ingenieros
//   6b (43,5–49 s)   [blanco y negro] todo congelado; la chica tranquila camina, marca cuanto se encajo (5 cm) y señala las ruedas
//   6c (49–53 s)     vuelve el color: «Desinflen las llantas»; las ruedas bajan, el camion baja y pasa
//   7a (53–55,5 s)   antes del desfile: el chico enrolla el estandarte y lo da vuelta sin darse cuenta
//   7b (55,5–62 s)   el desfile: lo desenrolla en camara lenta… ¡puf! el reves, con el escudo espejado y apagado
//   8 (62–69 s)      [rojo] los compañeros se rien, lo señalan y vienen corriendo con destornilladores
//   9 (69–84 s)      [blanco y negro] todos congelados; el chico se cruza de brazos; rebobinado chico del estandarte; el foco
//   10 (84–89 s)     vuelve el color: media vuelta al asta; el escudo queda al frente
//   11a-c (89–90,5)  tres cortes rapidos (el editor no tiene pantalla partida): el niño sale, el camion pasa, el estandarte gira
//   11d (90,5–97 s)  la misma imagen de la escena 1 (el niño entre los barrotes) y el titulo: empalma con el principio
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import * as W from "./mundo.mjs";
import * as A from "./escenas1a5.mjs";
const {fijo, tr, lerp, mezclaV, rad, pista, r1, T0, pieza, curva, rect, circ} = W;
const DIR = path.dirname(fileURLToPath(import.meta.url));
const lin = (T, a, b) => Math.max(0, Math.min(1, (T - a) / (b - a)));
const SUB = A.SUB;
const subs = (V0, l) => l.map(([tx, a, b, tam = 40]) => texto(tx, a - V0, b - V0, 0.87, tam, SUB));
const escena = A.escena;

// ================================================================ momentos (ms del video)
const F5 = 35000, B6 = 43500, C6 = 49000, F6 = 53000;
const CAMINA0 = 43800, CAMINA1 = 45200, MARCA = 45400, RUEDAS = 47800, DESINFLA0 = 49400, DESINFLA1 = 50800, AVANZA0 = 51000;
const ENROLLA0 = 53600, ENROLLA1 = 54700, DAVUELTA0 = 54800, DAVUELTA1 = 55300, D7 = 55500, ABRE0 = 56500, PUF = 59200, F7 = 62000;
const RIE1 = 65200, SACAN = 65000, CORREN0 = 65400, CORREN1 = 66600, F8 = 69000;
const PLANTA0 = 69800, PLANTA1 = 70300, REB0 = 80500, REB1 = 81500, ADE0 = 81800, ADE1 = 82700, FOCO = 83000, F9 = 84000;
const TOMA0 = 84200, TOMA1 = 84600, GIRA0 = 84900, GIRA1 = 87600, APLAUDE2 = 87900, F10 = 89000, F11 = 97000;

// ================================================================ 6. la calle bajo el puente
const X_CAMION = W.PUENTE.x0 + 110;
const baja = (T) => tr(T, DESINFLA0, DESINFLA1);
const avanza = (T) => 640 * tr(T, AVANZA0, AVANZA0 + 2600) + (T < C6 ? 1.6 * Math.sin(T / 70) : 0);
const caos6 = (T) => (T < B6 ? 1 : 0);   // el obrero martilla, las piedras saltan, los ingenieros gesticulan
// el obrero con el martillo neumatico (vertical: el giro contrarresta el del brazo); vibra mientras rompe
const vib = (T, a) => caos6(T) * a * Math.sin(T / 23);
const manoObrero = (T) => [22 + vib(T, 1), -98 + vib(T, 1.4)];
const obrero = () => W.deCostado("obrero", {x: -700, z: -300, alto: 1.75, c: W.ROPA.obrero, cabeza: W.cascoObra("ob_casco", "#f2c230"), cuerpo: W.chaleco("ob_ch"),
    mano1: manoObrero, mano2: (T) => [14 + vib(T, 1), -96 + vib(T, 1.4)],
    extraMano: [{nombre: "ob_mt", en: [0, 45], claves: {rotacion: pista((T) => -W.anguloMano([2, -192], 46, 42, -1, manoObrero)(T))}, partes: W.martillo("ob_mt")}],
    mov: {y: (T) => vib(T, 1.2)}});
// las piedras del asfalto que saltan donde pega el martillo, y los pedazos rotos en el piso
function piedras() {
    const N = 14, VIDA = 420, partes = [];
    for (let i = 0; i < N; i++) {
        const fase = (i * 97) % VIDA, dir = (i % 2 ? 1 : -1) * (0.4 + (i * 13 % 7) / 10), alto = 50 + (i * 31) % 40;
        const u = (T) => ((T + fase) % VIDA) / VIDA;
        partes.push({nombre: "pi" + i, en: [0, 0], claves: {x: pista((T) => caos6(T) * dir * 46 * u(T)), y: pista((T) => caos6(T) * (-alto * u(T) + 90 * u(T) * u(T))), opacidad: pista((T) => caos6(T) * (1 - u(T) * 0.6), 100)},
            poligono: [[-2.4, -1.6], [2, -2.4], [2.6, 1.4], [-1.2, 2.4]], color: "#3a3c40", borde: T0});
    }
    return {nombre: "piedras", en: [-674, -2], z: -296, partes};
}
const rotos = () => [[-690, -300, 46, 30], [-650, -286, 30, 22], [-724, -312, 26, 18]].map(([x, z, w, d], i) => W.caja("roto" + i, x, 0, z, w, 1.2, d, "#2a2c30"));
const tabla = (n) => [{nombre: n, en: [0, 45], rotacion: -20, partes: [rect(n + "_t", -9, -12, 9, 12, "#c8a878", {borde: "#5a4020"}), rect(n + "_h", -7, -8, 7, 8, "#f4f0e4")]}];
// los ingenieros discuten y señalan el puente
const ingeniero = () => W.deCostado("ingeniero", {x: 420, z: -330, s: -1, alto: 1.78, c: W.ROPA.ingeniero, cabeza: W.cascoObra("in_casco", "#f4f4f0"), cuerpo: W.chaleco("in_ch"),
    mano1: fijo([22, -150]), extraMano: tabla("in_tb"), mano2: (T) => (caos6(T) && Math.sin(T / 260) > 0 ? [44, -266] : [10, -112])});
const ingeniero2 = () => W.deCostado("ingeniero2", {x: 560, z: -400, s: -1, alto: 1.72, c: {...W.ROPA.ingeniero, ropa: "#6a5a4a", ropa_s: "#5a4a3a", pelo: "#1a1410"},
    cabeza: W.cascoObra("in2_casco", "#f2c230"), mano1: (T) => (caos6(T) && Math.sin(T / 310 + 1) > 0 ? [60, -230] : [20, -120]), mano2: fijo([-4, -110])});
// la chica tranquila: mira; en la pausa camina hasta el camion, señala arriba (donde se encajo) y despues las ruedas
const NINA_X0 = 190, NINA_X1 = 10;   // se para junto a la cabina: arriba a su izquierda, la esquina; abajo, la rueda de adelante
const ninaX = (T) => lerp(NINA_X0, NINA_X1, tr(T, CAMINA0, CAMINA1));
const ninaMano = (T) => {
    const arriba = [30, -168], ruedas = [36, -104], reposo = [26, -176];
    if (T < CAMINA0) return reposo;
    if (T < MARCA) return [6, -98];
    if (T < RUEDAS) return mezclaV([6, -98], arriba, tr(T, MARCA, MARCA + 400));
    return mezclaV(arriba, ruedas, tr(T, RUEDAS, RUEDAS + 400));
};
const nina = () => W.chicoPerfil("nina", {x: NINA_X0, z: -300, s: -1, alto: 1.35, pelo: "cola", mochila: true,
    manos: (T) => [[-6, -96], ninaMano(T)], andar: (T) => (T > CAMINA0 && T < CAMINA1 ? 1 : 0), boca: fijo("seria"), mov: {x: ninaX}});
// la marca de lo que se encajo: donde la caja toca el borde del puente (x0, a la altura del galibo): 7 u = 5 cm
const ESQUINA = [W.PUENTE.x0, -W.PUENTE.galibo, W.CAMION.z - W.CAMION.ancho / 2 - 4];
const anillo = (n, r, g, color) => ({nombre: n, poligono: [...Array.from({length: 33}, (_, i) => { const a = i / 32 * Math.PI * 2; return [r1(r * Math.cos(a)), r1(r * Math.sin(a))]; }),
    ...Array.from({length: 33}, (_, i) => { const a = (32 - i) / 32 * Math.PI * 2; return [r1((r - g) * Math.cos(a)), r1((r - g) * Math.sin(a))]; })], color, borde: T0});
const marca = () => W.plano("marca", ESQUINA[0], ESQUINA[1], ESQUINA[2], [
    anillo("marca_a", 46, 6, "#f4d03f"), rect("marca_r", -14, -7, 0, 0, "#e04030"),
    rect("marca_s", -20, -0.8, 20, 0.8, "#f4d03f"), rect("marca_i", -20, -7.8, 20, -6.2, "#f4d03f")],
    {claves: {opacidad: pista((T) => tr(T, MARCA + 300, MARCA + 600) * (1 - tr(T, C6 - 1, C6)), 100)}});
// el aire que sale de las ruedas (pssss): nubecitas junto a cada rueda
function aire() {
    const C = W.CAMION, zl = C.z - C.ancho / 2 - 10;
    return [-C.largo + 110, -C.largo + 260, C.cabina - 70].map((dx, k) => ({nombre: "aire" + k, en: [X_CAMION + dx, -8], z: zl, partes: [0, 1, 2].map((i) => {
        const u = (T) => ((T - DESINFLA0 + i * 230 + k * 90) % 700) / 700, on = (T) => (T > DESINFLA0 && T < DESINFLA1 ? 1 : 0);
        return {nombre: `aire${k}_${i}`, en: [0, 0], claves: {x: pista((T) => on(T) * (-10 - 40 * u(T))), y: pista((T) => on(T) * -18 * u(T)), escala_x: pista((T) => 0.4 + 1.4 * u(T), 100), escala_y: pista((T) => 0.4 + 1.4 * u(T), 100),
            opacidad: pista((T) => on(T) * 0.7 * (1 - u(T)), 100)}, circulo: {r: 9, lados: 14}, color: "#f4f4f0", borde: T0};
    })}));
}
const calle6 = () => [...W.puente(), ...rotos(), ...W.camion("camion", {x: X_CAMION, baja, avanza}), W.grua("grua", -1560, -60),
    obrero(), piedras(), ingeniero(), ingeniero2(), nina(), marca(), ...aire()];

// ================================================================ 7 a 10. el desfile
const PUBLICO = [
    {ropa: "#8a4a6a", ropa_s: "#74405a", pantalon: "#3a3a4a", pantalon_s: "#30303e", zapato: "#2a2228", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#4a2e1a"},
    {ropa: "#4a7a9a", ropa_s: "#3e6a88", pantalon: "#5a4a3a", pantalon_s: "#4a3c2e", zapato: "#1a1a1a", piel: "#a8704a", piel_s: "#885836", pelo: "#1a1410"},
    {ropa: "#c89a3a", ropa_s: "#aa8230", pantalon: "#2e3a4e", pantalon_s: "#263040", zapato: "#3a2a1a", piel: "#e0b088", piel_s: "#c09068", pelo: "#8a6a40"},
    {ropa: "#6a8a5a", ropa_s: "#5a7a4a", pantalon: "#4a4a4a", pantalon_s: "#3a3a3a", zapato: "#1a1a1a", piel: "#c68e62", piel_s: "#a67248", pelo: "#c8c8c0"}];
const PEINADO_LARGO = [[-13, -230], [-14, -250], [0, -257], [14, -250], [14, -212], [9, -214], [9, -244], [-9, -244], [-9, -214], [-14, -212]];
// el publico: no esta antes del desfile; aplaude mientras desenrolla, se calla con el ¡puf! y aplaude al final
const publico = () => Array.from({length: 18}, (_, i) => W.deFrente("pub" + i, {x: -1000 + i * 115 + (i % 3) * 14, z: 520 + (i % 2) * 40, alto: 1.6 + (i * 7 % 5) * 0.05,
    c: {...PUBLICO[i % 4], ...(i % 3 === 1 ? {peinado: PEINADO_LARGO} : {})},
    aplaude: (T) => ((T > D7 && T < PUF + 150) || T > APLAUDE2 ? 1 : 0),
    boca: (T) => (T < PUF ? "sonrisa" : T < F9 ? (i % 3 === 0 ? "abierta" : "seria") : "sonrisa"),
    mov: {opacidad: (T) => (T < D7 ? 0 : 1)}}));
// el estandarte: abierto de frente → se enrolla → se da vuelta enrollado → (desfile) se desenrolla: queda el reves.
// En la pausa, el rebobinado lo enrolla, lo vuelve a girar y lo abre de frente; despues adelanta y vuelve al reves.
const abre = (T) => {
    if (T < ENROLLA0) return 1;
    if (T < ENROLLA1) return 1 - tr(T, ENROLLA0, ENROLLA1);
    if (T < ABRE0) return 0;
    if (T < PUF) return W.tr(T, ABRE0, PUF);
    if (T < REB0) return 1;
    if (T < REB0 + 500) return 1 - lin(T, REB0, REB0 + 500);
    if (T < REB1) return 0;
    if (T < REB1 + 300) return lin(T, REB1, REB1 + 300);
    if (T < ADE0) return 1;
    if (T < ADE0 + 200) return 1 - lin(T, ADE0, ADE0 + 200);
    if (T < ADE0 + 650) return 0;
    if (T < ADE1) return lin(T, ADE0 + 650, ADE1);
    return 1;
};
const giro = (T) => {
    if (T < DAVUELTA0) return 0;
    if (T < DAVUELTA1) return 180 * tr(T, DAVUELTA0, DAVUELTA1);
    if (T < REB0 + 500) return 180;
    if (T < REB1) return 180 * (1 - lin(T, REB0 + 500, REB1));
    if (T < ADE0 + 400) return 180 * lin(T, ADE0 + 200, ADE0 + 400);
    if (T < GIRA0) return 180;
    return 180 + 180 * tr(T, GIRA0, GIRA1);
};
const planta = (T) => tr(T, PLANTA0, PLANTA1) * (1 - tr(T, TOMA0, TOMA1));   // en la pausa apoya el asta en el piso y suelta las manos
const AB = {x: 0, z: 120, alto: 1.6};
const manosAb = (T) => { const s = planta(T), agarra = [[18, -110], [27, -138]], cruza = [[16, -150], [-16, -156]];
    return [mezclaV(agarra[0], cruza[0], s), mezclaV(agarra[1], cruza[1], s)]; };
const bocaAb = (T) => (T < D7 ? "seria" : T < PUF ? "sonrisa" : T < F7 ? "abierta" : T < GIRA1 ? "seria" : "sonrisa");
const abanderado = () => {
    const est = W.estandarte("est", {x: AB.x + 30 * AB.alto / 1.7, y: -30, z: AB.z - 6, giro, abre});
    est.claves.y = pista((T) => -30 + 30 * planta(T));
    return [W.deFrente("ab", {x: AB.x, z: AB.z, alto: AB.alto, c: W.ROPA.estudiante, boca: bocaAb, manos: manosAb}), est];
};
// el ¡puf!: unas nubecitas alrededor de la tela cuando termina de abrirse
const puf = () => ({nombre: "puf", en: [AB.x + 28, -30 - W.ESTANDARTE.alto + 80], z: AB.z - 14, partes: Array.from({length: 7}, (_, i) => {
    const a = i / 7 * Math.PI * 2, u = (T) => lin(T, PUF, PUF + 450);
    return {nombre: "puf" + i, en: [0, 0], claves: {x: pista((T) => Math.cos(a) * (40 + 40 * u(T))), y: pista((T) => Math.sin(a) * (50 + 40 * u(T))), opacidad: pista((T) => (T > PUF && T < PUF + 450 ? 0.85 * (1 - u(T)) : 0), 100)},
        circulo: {r: 10, lados: 14}, color: "#f4f2ea", borde: T0};
})});
// los compañeros: miran; despues se rien y lo señalan; sacan destornilladores y vienen corriendo; quedan con los destornilladores en alto
const COMP = [{x0: -330, x1: -165, z: 40}, {x0: -270, x1: -118, z: 72}, {x0: -210, x1: -76, z: 100}];
const compX = (k) => (T) => lerp(COMP[k].x0, COMP[k].x1, tr(T, CORREN0 + k * 80, CORREN1 + k * 80));
const ri = (T) => (T > F7 && T < RIE1 ? 1 : 0);
const manoComp = (k) => (T) => {
    if (T < F7) return [10, -110];
    if (T < SACAN) return [58 + 4 * Math.sin(T / 110 + k), -206];          // señala
    if (T < CORREN1) return [30, -150];                                    // corre con el destornillador
    return [48 + k * 2, -172];                                             // apuntando con el destornillador (sin taparse la cara)
};
const companeros = () => COMP.map((c, k) => W.deCostado("comp" + k, {x: c.x0, z: c.z, alto: 1.58 + k * 0.03,
    c: {...W.ROPA.estudiante, ...(k === 1 ? {peinado: [[-14, -212], [-16, -234], [-6, -244], [8, -244], [15, -234], [10, -232], [3, -236], [-3, -233], [-5, -222], [-8, -206], [-16, -196], [-20, -204]], falda: "#23305a"} : {}), pelo: ["#2a1a10", "#6a3a22", "#1a1410"][k]},
    boca: "abierta", mano1: manoComp(k), mano2: (T) => (ri(T) ? [8, -150] : [-6, -110]),
    andar: (T) => (T > CORREN0 && T < CORREN1 + 200 ? 1 : 0),
    extraMano: [{nombre: `comp${k}_dg`, claves: {opacidad: pista((T) => (T >= SACAN ? 1 : 0), 100)}, partes: W.destornillador("comp" + k + "_d", ["#d23a2e", "#f2c230", "#2a8a4a"][k])}],
    mov: {x: compX(k), y: (T) => -3 * ri(T) * Math.abs(Math.sin(T / 95 + k))}}));
// el foco que se enciende sobre la cabeza
const foco = () => ({nombre: "foco", en: [AB.x - 44, -296], z: AB.z - 10, claves: {opacidad: pista((T) => (T >= FOCO && T < F9 + 600 ? 1 : 0), 100),
    escala_x: pista((T) => 0.4 + 0.6 * W.tr(T, FOCO, FOCO + 180), 100), escala_y: pista((T) => 0.4 + 0.6 * W.tr(T, FOCO, FOCO + 180), 100)}, partes: [
    circ("foco_l", 0, 0, 30, "#fff4b0", {mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 30, colores: [[0, "rgba(255,244,170,0.8)"], [1, "rgba(255,244,170,0)"]]}}),
    circ("foco_v", 0, 0, 10, "#f8e070", {borde: "#8a7020"}), rect("foco_b", -5, 9, 5, 16, "#8a8e94", {borde: "#4a4e54"}),
    ...Array.from({length: 8}, (_, i) => ({nombre: "foco_r" + i, en: [0, 0], rotacion: i * 45, partes: [rect(`foco_r${i}_t`, -1, -24, 1, -15, "#f8e070")]}))]});
// el rebobinado chico del estandarte: rayas y ◀◀ / ▶▶ en pantalla
function cinta(a0, a1, b0, b1) {
    const reb = (T) => (T >= a0 && T < a1 ? 1 : 0), ade = (T) => (T >= b0 && T < b1 ? 1 : 0), algo = (T) => Math.max(reb(T), ade(T));
    const tri = (n, x0, dir) => ({nombre: n, poligono: dir < 0 ? [[x0 + 26, -18], [x0 + 26, 18], [x0, 0]] : [[x0, -18], [x0, 18], [x0 + 26, 0]], color: "#ffffff", borde: "#111111"});
    return [...[0, 1, 2, 3].map((i) => ({nombre: "cinta_r" + i, pantalla: true, en: [0, 0], rect: [-20, -5, 740, 5], color: "#ffffff", borde: T0, mezcla: "suma",
        claves: {y: pista((T) => ((T * (reb(T) ? -0.9 : 0.9) + i * 320) % 1280 + 1280) % 1280, 10, 40), opacidad: pista((T) => 0.28 * algo(T), 100)}})),
        {nombre: "cinta_reb", pantalla: true, en: [70, 120], claves: {opacidad: pista(reb, 100)}, partes: [tri("cinta_reb1", 0, -1), tri("cinta_reb2", 26, -1)]},
        {nombre: "cinta_ade", pantalla: true, en: [70, 120], claves: {opacidad: pista(ade, 100)}, partes: [tri("cinta_ade1", 0, 1), tri("cinta_ade2", 26, 1)]}];
}
const desfile = () => [...W.calleDesfile(), ...publico(), ...companeros(), ...abanderado(), puf(), foco()];
const destello = (V0) => ({nombre: "destello", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#ffffff", borde: T0, claves: {opacidad: pista((T) => 0.7 * (1 - lin(T, V0, V0 + 140)), 100)}});

// ================================================================ escenas
const salida = {};
const temblor = (a, b) => (T) => (T >= a && T < b ? 1 : 0);
salida.escena_06a = escena("Escena 6a: el camión trabado", F5, B6, () => [...calle6(), W.VELO_ROJO((T) => 0.55 * tr(T, F5, F5 + 150))], {
    camara: () => W.camaraRuta([{t: F5, E: [-610, -170, -640], M: [-690, -130, -300]}, {t: 38600, desde: 37400, E: [-900, -320, -1150], M: [-1250, -260, -60]},
        {t: 41600, desde: 40200, E: [700, -230, -1150], M: [380, -220, -330]}, {t: B6, desde: 42400, E: [1000, -200, -1500], M: [-300, -280, -60]}], {temblor: temblor(F5, B6)}),
    dialogos: subs(F5, [["Dicen que a un camión atascado\nbajo un puente…", 35300, 39300], ["querían sacarlo\nrompiendo el asfalto…", 39400, 43300]])});
salida.escena_06b = escena("Escena 6b: ¿por cuánto se trabó?", B6, C6, calle6, {estilo: W.ESTILO_BN,
    camara: () => W.camaraRuta([{t: B6, E: [1000, -200, -1500], M: [-300, -280, -60]}, {t: CAMINA1, desde: CAMINA0, E: [300, -260, -1100], M: [-60, -300, -235]},
        {t: MARCA + 500, desde: MARCA, E: [-150, -280, -950], M: [-160, -330, -235]}, {t: RUEDAS + 500, desde: RUEDAS, E: [-150, -170, -760], M: [-30, -120, -240]}]),
    dialogos: [...subs(B6, [["hasta que alguien preguntó:", 45000, 46300], ["¿por cuánto se trabó?", 46300, 47600, 48], ["Por unos centímetros.", 47700, 48900]]),
        texto("5 cm", MARCA + 600 - B6, RUEDAS - B6, 0, 34, {...SUB, vertical: "centro", color: "#f4d03f", en: {cuadro: [0.36, 0.33]}})]});
salida.escena_06c = escena("Escena 6c: desinflen las llantas", C6, F6, calle6, {
    camara: () => W.camaraRuta([{t: C6, E: [300, -260, -1450], M: [-250, -280, -100]}, {t: F6, desde: AVANZA0, E: [520, -260, -1450], M: [120, -280, -100]}]),
    dialogos: subs(C6, [["«Desinflen las llantas».", 49100, 51500]])});
salida.escena_07a = escena("Escena 7a: enrolla el estandarte", F6, D7, desfile, {
    camara: () => W.camaraRuta([{t: F6, E: [14, -250, -170], M: [14, -250, 600]}, {t: D7, desde: F6, E: [14, -250, -150], M: [14, -250, 600]}])});
salida.escena_07b = escena("Escena 7b: el escudo miraba hacia atrás", D7, F7, desfile, {
    camara: () => W.camaraRuta([{t: D7, E: [-40, -150, -420], M: [-10, -260, 600]}, {t: PUF, desde: ABRE0, E: [-10, -170, -250], M: [10, -280, 600]}, {t: F7, desde: PUF + 300, E: [-20, -200, -280], M: [0, -250, 600]}]),
    dialogos: subs(D7, [["En un desfile, un chico desenrolló\nel estandarte frente a todos…", 55600, 59100], ["y el escudo miraba hacia atrás.", 59400, 61900]])});
salida.escena_08 = escena("Escena 8: los destornilladores", F7, F8, () => [...desfile(), W.VELO_ROJO((T) => 0.55 * tr(T, F7, F7 + 150))], {
    camara: () => W.camaraRuta([{t: F7, E: [-270, -200, -230], M: [-250, -200, 600]}, {t: CORREN1, desde: CORREN0, E: [-80, -220, -270], M: [-60, -220, 600]}], {temblor: temblor(F7, F8)}),
    dialogos: subs(F7, [["Sus compañeros se rieron…", 62100, 65200], ["y sacaron destornilladores\npara desarmarlo.", 65300, 68900]])});
salida.escena_09 = escena("Escena 9: ¿cómo quedó esto así?", F8, F9, () => [...desfile(), ...cinta(REB0, REB1, ADE0, ADE1)], {estilo: W.ESTILO_BN,
    camara: () => W.camaraRuta([{t: F8, E: [-80, -220, -270], M: [-60, -220, 600]}, {t: 70800, desde: 69600, E: [-40, -235, -240], M: [-30, -235, 600]},
        {t: REB0, desde: 79800, E: [10, -300, -150], M: [20, -300, 600]}, {t: F9, desde: ADE1, E: [-30, -250, -220], M: [-20, -250, 600]}]),
    dialogos: subs(F8, [["Pero él frenó y pensó:", 70500, 72500], ["«A ver… no soy tan tonto.", 72600, 75000], ["¿Cómo quedó esto así?", 75100, 77300],
        ["Tiene que haber\nuna explicación sencilla».", 77400, 80300], ["Lo había desenrollado al revés.", 80500, 83900]])});
const E10 = [230, -350, -150], M10 = [28, -340, 110];
salida.escena_10 = escena("Escena 10: media vuelta al palo", F9, F10, desfile, {
    // a tres cuartos y a la altura de la tela: se ve el palo pasar de delante a detras mientras gira
    camara: () => W.camaraRuta([{t: F9, E: [-30, -250, -220], M: [-20, -250, 600]}, {t: GIRA0, desde: TOMA0, E: E10, M: M10},
        {t: F10, desde: GIRA1 + 200, E: [-20, -260, -300], M: [0, -260, 600]}]),
    dialogos: subs(F9, [["No había que desarmar nada.", 84100, 86300], ["Solo darle media vuelta al palo.", 86400, 88900]])});
// 11: tres cortes rapidos (cada uno es un trozo de su escena original) y el bucle
salida.escena_11a = escena("Escena 11a: el niño sale", 31200, 31700, () => [...A.parque4(), destello(31200)], {camara: () => W.camaraRuta([{t: 31200, E: A.E4b, M: A.M4b}])});
salida.escena_11b = escena("Escena 11b: el camión pasa", 51900, 52400, () => [...calle6(), destello(51900)], {camara: () => W.camaraRuta([{t: 51900, E: [520, -260, -1450], M: [120, -280, -100]}])});
salida.escena_11c = escena("Escena 11c: el estandarte gira", 86800, 87300, () => [...desfile(), destello(86800)], {camara: () => W.camaraRuta([{t: 86800, E: E10, M: M10}])});
// el bucle: la imagen del principio (el niño trabado, sin los adultos todavia); la camara termina exactamente donde empieza la escena 1
const E0lejos = [A.E0[0] + 10, A.E0[1] - 4, A.E0[2] - 70];
salida.escena_11d = escena("Escena 11d: ¿cómo llegué aquí?", 0, F11 - 90500, () => [...A.parque(), destello(0)], {
    camara: () => W.camaraRuta([{t: 0, E: E0lejos, M: A.M0}, {t: F11 - 90500, desde: 300, E: A.E0, M: A.M0}]),
    dialogos: [...subs(0, [["Antes de cortar los fierros,", 200, 2300], ["pregúntate:", 2400, 3400]]),
        texto("¿CÓMO LLEGUÉ AQUÍ?", 3500, 6500, 0.16, 62, {...SUB, vertical: "centro", color: "#ffffff", resplandor: 14, entrada: 120})]});

for (const [k, e] of Object.entries(salida)) {
    const f = k + ".json";
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos,", e.duracion, "ms");
}
