// "¿Cómo llegué aquí?", fase 4: escenas 1 a 5 del guion v3 (0:00–0:35), acabado E1, con las piezas de mundo.mjs.
// Plan: documento/planeacion_como_llegue.md · guion: documento/guion_como_llegue.md (versión 3) · prueba aprobada: gancho3d.mjs (E1).
//   1 (0–7 s)     el niño con la cabeza entre los barrotes; la cámara se aleja y se ve el cuerpo del otro lado
//   2 (7–16 s)    [rojo] el caos: aceite, el que tira de los pies, el bombero que corta un barrote lejos
//   3 (16–24 s)   [blanco y negro] todo congelado; la regla: cabeza 17 cm, hueco 12 cm: no entra
//   4a (24–30,4 s) [blanco y negro] rebobinado: los adultos salen hacia atrás; el niño entró pasando el cuerpo de costado
//                  y la cabeza quedó afuera. De vuelta al presente: se agacha, gira, desliza el cuerpo y sale
//   4b (30,4–32 s) vuelve el color: el niño afuera, entero, sonriendo
//   5 (32–35 s)   giro rápido de cámara: el puente con el camión trabado
// Todo se maneja con el tiempo absoluto T (ms del video); cada escena arma su tramo con W.ventana.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import * as W from "./mundo.mjs";
const {FZ, DF, FOV, fijo, tr, lerp, mezclaV, rad, pista, r1, T0, pieza, curva, rect, circ} = W;
const DIR = path.dirname(fileURLToPath(import.meta.url));
const lin = (T, a, b) => Math.max(0, Math.min(1, (T - a) / (b - a)));

// ================================================================ momentos (ms)
const ALEJA = 3500, ROJO = 7000, MUJER = 7000, VIERTE = 8100, HOMBRE = 9300, BOMBERO = 11800, CHISPA = 13000, PAUSA = 16000;
const MIDE1 = 18800, MIDE2 = 20200, SUBE = 21400, F3 = 24000;
// escena 4: rebobinado de los adultos, rebobinado del niño, el pasado hacia adelante, adelanto al presente y la salida
const RA0 = 24000, RA1 = 24700, RN1 = 25300, PA0 = 25500, PA1 = 27900, AD1 = 28400;
const AGACHA = 28800, GIRA = 29100, DES0 = 29200, DES1 = 29900, COLOR = 30400, F4 = 32000, F5 = 35000;
// el tiempo de los adultos: en la escena 4 se rebobina (salen hacia atras) y despues vuelve rapido al presente congelado
const tv = (T) => T < RA0 ? T : T < RA1 ? lerp(PAUSA, MUJER - 400, lin(T, RA0, RA1)) : T < PA1 ? MUJER - 400 : T < AD1 ? lerp(MUJER - 400, PAUSA, lin(T, PA1, AD1)) : PAUSA;
const relaja = (T) => tr(T, COLOR, COLOR + 600);   // con el color, los adultos bajan los brazos
const HY = W.INCLINA.cabeza;                       // la cabeza del niño trabado (inclinado hacia la reja)

// ================================================================ el niño
const NI = W.NINO;
const manoNino = (s) => (T) => {
    const A = tv(T), base = [s * 30, -158];
    const u = tr(A, ROJO, ROJO + 300) * (1 - tr(A, PAUSA - 1, PAUSA)), w = (A - ROJO) / 1000 * Math.PI * 2;
    return [base[0] + u * s * (14 + 10 * Math.sin(w * 2.1 + s)), base[1] - u * (18 + 14 * Math.sin(w * 2.7 + 1.3 * s))];
};
const tironEn = (T) => tr(T, HOMBRE + 600, HOMBRE + 800) * (0.5 + 0.5 * Math.sin((T - HOMBRE) / 1000 * Math.PI * 2 * 2.4));
// el tiron de las piernas; en el presente de la escena 4 se suelta (el niño se acomoda para salir)
const tiron = (T) => tironEn(Math.min(tv(T), PAUSA)) * (T >= RA0 ? 1 - tr(T, AD1, AD1 + 300) : 1);
// el pasado (u de 0 a 1): llega caminando de perfil, se para, pasa el cuerpo de costado y la cabeza queda afuera; despues gira (trabado)
function pasado(u) {
    const zf = FZ - 30;
    if (u < 0.4) return {modo: "perfil", x: lerp(-190, 0, u / 0.4), zb: zf, zh: zf - 2, andar: 1, boca: "sonrisa"};
    if (u < 0.48) return {modo: "perfil", x: 0, zb: zf, zh: zf - 2, andar: 0, boca: "sonrisa"};
    if (u < 0.9) { const s = W.tr(u, 0.48, 0.82), zb = lerp(zf, FZ + 8, s);
        return {modo: "perfil", x: 0, zb, zh: Math.min(zb - 2, FZ - 18), andar: 0, boca: "seria"}; }
    return {modo: "trabado"};
}
// el estado del niño en cada momento
function nino(T) {
    const agacha = 6 * tr(T, AGACHA, GIRA) * (1 - tr(T, DES1, DES1 + 300));
    if (T < RA1) return {modo: "trabado", agacha: 0};
    if (T < RN1) return {...pasado(1 - lin(T, RA1, RN1)), agacha: 0};
    if (T < PA0) return {...pasado(0), x: -400, agacha: 0};
    if (T < PA1) return {...pasado(lin(T, PA0, PA1)), agacha: 0};
    if (T < GIRA) return {modo: "trabado", agacha};
    if (T < COLOR) {
        // la salida: el cuerpo vuelve de costado; la cabeza espera hasta que el cuerpo la alcanza; despues camina hacia adelante
        const s = tr(T, DES0, DES1), zb = lerp(FZ + 8, FZ - 30, s), sale = tr(T, DES1, COLOR);
        return {modo: "perfil", x: lerp(0, 40, sale), zb: lerp(zb, FZ - 70, sale), zh: lerp(Math.min(zb - 2, FZ - 18), FZ - 72, sale), andar: sale > 0 && sale < 1 ? 1 : 0, boca: "seria", agacha};
    }
    return {modo: "afuera"};
}
const es = (m) => (T) => (nino(T).modo === m ? 1 : 0);
const caraTrabado = {
    boca: (T) => (T < PAUSA || (T >= RA0 && T < AD1) ? "panico" : "seria"),
    cejas: (T) => (T < PAUSA || (T >= RA0 && T < AD1) ? 16 : 2),
    sudor: (T) => (T < PAUSA || (T >= RA0 && T < AD1) ? 1 : 0),
    mira: (T) => {
        const A = tv(T);
        if (T >= RA0 && T < RA1 && A >= ROJO) { const k = Math.floor((A - ROJO) / 420); return [[-1.4, -0.6], [1.4, -0.8], [-1.2, 0.2], [1.3, -0.2]][k % 4]; }
        if (T >= PAUSA) return [0, 0];
        if (T >= ROJO) { const k = Math.floor((T - ROJO) / 420); return [[-1.4, -0.6], [1.4, -0.8], [-1.2, 0.2], [1.3, -0.2]][k % 4]; }
        return [Math.sin(T / 340) * 1.3, -0.4];
    }};
const ninoTrabado = () => W.ninoFrente("nino", {x: 0, z: FZ + 8, cabezaAparte: true, manos: (T) => [manoNino(-1)(T), manoNino(1)(T)], cara: caraTrabado,
    mov: {x: (T) => 1.5 * tiron(T), z: (T) => FZ + 8 + 5 * tiron(T), y: (T) => nino(T).agacha || 0, opacidad: es("trabado")},
    movCabeza: {x: (T) => 0.6 * tiron(T), y: (T) => HY + (nino(T).agacha || 0), opacidad: es("trabado")}});
// de perfil (mirando a +x): asi pasa el cuerpo entre los barrotes, de costado
const ninoPerfil = () => W.chicoPerfil("nino_p", {x: 0, z: FZ - 30, p: NI, pelo: "corto", cabezaAparte: true, zCabeza: FZ - 32,
    manos: fijo([[-4, -96], [6, -98]]), andar: (T) => nino(T).andar || 0, boca: (T) => nino(T).boca || "seria",
    mov: {x: (T) => nino(T).x ?? 0, z: (T) => nino(T).zb ?? FZ - 30, y: (T) => nino(T).agacha || 0, opacidad: es("perfil")},
    movCabeza: {x: (T) => nino(T).x ?? 0, z: (T) => nino(T).zh ?? FZ - 32, y: (T) => -146 + (nino(T).agacha || 0), opacidad: es("perfil")}});
// afuera, entero: levanta los brazos y sonrie
const ninoAfuera = () => W.ninoFrente("nino_a", {x: 40, z: FZ - 70, cara: {boca: fijo("sonrisa"), cejas: fijo(4)},
    manos: (T) => { const u = tr(T, COLOR + 100, COLOR + 500); return [[lerp(-24, -34, u), lerp(-100, -196, u)], [lerp(24, 34, u), lerp(-100, -196, u)]]; },
    mov: {opacidad: es("afuera")}});
// el brillo del aceite en el pelo
const aceitePelo = () => ({nombre: "aceite_pelo", en: [0, HY], z: FZ - 19.5, claves: {x: pista((T) => 0.6 * tiron(T)), y: pista((T) => HY + (nino(T).agacha || 0)),
    opacidad: pista((T) => (nino(T).modo === "trabado" ? 0.55 * tr(tv(T), VIERTE + 200, VIERTE + 900) : 0), 100)}, partes: [
    pieza("ac_b", curva([[-9, -26], [-3, -31], [5, -30.5], [9, -26], [4, -28], [-3, -28.5]], 3), "#fff6d0", {mezcla: "suma"})]});

// ================================================================ los adultos (de perfil)
// la mujer del aceite: llega corriendo, levanta la botella y la vuelca; el brazo casi estirado, el codo abajo (regla 46)
const MX0 = -330, MX = -78, ME = 1.62 / 1.7, MANO_ALTA = [66, -224], MANO_BAJA = [14, -110];
const mujerX = (A) => lerp(MX0, MX, tr(A, MUJER, MUJER + 650));
const manoMujer = (T) => { const A = tv(T), u = tr(A, MUJER + 650, MUJER + 1000);
    const tiembla = A > VIERTE && A < PAUSA ? Math.sin(A / 55) * 1.2 : 0;
    const m = [lerp(MANO_BAJA[0], MANO_ALTA[0], u), lerp(MANO_BAJA[1], MANO_ALTA[1], u) + tiembla];
    return mezclaV(m, MANO_BAJA, relaja(T)); };
const botInc = (T) => lerp(lerp(0, 125, tr(tv(T), VIERTE - 200, VIERTE + 150)), 0, relaja(T));
const mujer = () => W.deCostado("mujer", {x: MX, z: FZ - 34, alto: 1.62, c: W.ROPA.mujer, dobla1: 1, mano1: manoMujer, mano2: fijo([-4, -108]),
    andar: (T) => { const A = tv(T); return A > MUJER && A < MUJER + 650 ? 1 : 0; },
    extraMano: W.enPuno("mu_bot", W.botella("mu_bot"), {dobla: 1, objetivo: manoMujer, angulo: botInc, piel: W.ROPA.mujer.piel}),
    mov: {x: (T) => mujerX(tv(T))}});
// el chorro: de la boca de la botella al pelo
function chorro() {
    const mano = MANO_ALTA, a = 125 * rad, boca = [mano[0] + 28 * Math.sin(a), mano[1] - 28 * Math.cos(a)];
    const B = [MX + boca[0] * ME, boca[1] * ME], C = [0, HY - 33];
    const op = (T) => { const A = tv(T); return tr(A, VIERTE, VIERTE + 120) * (1 - tr(A, PAUSA - 900, PAUSA - 600)); };
    return {nombre: "chorro", en: [0, 0], z: FZ - 22, claves: {opacidad: pista(op, 100)}, partes: [
        pieza("ch_1", curva([[B[0], B[1]], [B[0] + 1.6, B[1] + 2], [(B[0] + C[0]) / 2 + 1, (B[1] + C[1]) / 2], [C[0] + 1.4, C[1] + 2], [C[0] - 1, C[1] + 2], [(B[0] + C[0]) / 2 - 0.6, (B[1] + C[1]) / 2]], 3), "#e8b630", {opacidad: 0.85}),
        ...[0, 1, 2].map((i) => ({nombre: "ch_g" + i, en: [C[0] + (i - 1) * 6, C[1] + 4], claves: {y: pista((T) => C[1] + 4 + ((tv(T) + i * 230) % 700) / 700 * 16), opacidad: pista((T) => 1 - ((tv(T) + i * 230) % 700) / 700, 100)},
            circulo: {r: 1.2, lados: 8}, color: "#f0c040", borde: T0}))]};
}
// el hombre: llega deslizandose y, sentado en el piso del lado del cuerpo, tira de las piernas
const HX0 = 330, HX = 44;
const hombreX = (A) => lerp(HX0, HX, tr(A, HOMBRE, HOMBRE + 450));
const hombre = () => {
    const aMarco = (wx, wy) => (T) => { const A = tv(T), x = hombreX(A); return [-(wx + 1.5 * tiron(T) - x), wy]; };
    const suelta = (f, quieta) => (T) => mezclaV(f(T), quieta, relaja(T));
    const lejos = (T) => tv(T) < HOMBRE + 420 ? [30, -60] : aMarco(4, -30)(T), cerca = (T) => tv(T) < HOMBRE + 420 ? [36, -50] : aMarco(9, -26)(T);
    return W.sentadoTira("hombre", {x: HX, z: FZ + 4, s: -1, c: W.ROPA.hombre,
        inclina: (T) => { const A = tv(T); return lerp(lerp(-30, -14, tr(A, HOMBRE + 400, HOMBRE + 600)) - 14 * tironEn(Math.min(A, PAUSA)), -6, relaja(T)); },
        mano1: suelta(cerca, [30, -44]), mano2: suelta(lejos, [26, -48]), mov: {x: (T) => hombreX(tv(T))}});
};
// el bombero con la amoladora, en un barrote lejos de la cabeza
const BX0 = -440, BX = -168, BE = 1.8 / 1.7, CORTE = [-110, -118];
const bomberoX = (A) => lerp(BX0, BX, tr(A, BOMBERO, BOMBERO + 700));
const amoladora = (n) => [
    pieza(n + "_c", curva([[-5, -4], [5, -4], [6, 16], [-6, 16]], 3), "#2a5aa8"), rect(n + "_g", -4, 16, 4, 19, "#4a4a4a"),
    {nombre: n + "_p", en: [-3, 21], elipse: [4, 11], color: "#3a3a3a", borde: T0}, {nombre: n + "_d", en: [0, 23], elipse: [2.2, 10], color: "#9a9ea2", borde: T0}];
const manosBombero = (k) => (T) => { const A = tv(T), u = tr(A, BOMBERO + 700, BOMBERO + 1000);
    const obj = [(CORTE[0] - 24 * BE - BX) / BE - k * 8, CORTE[1] / BE + k * 4], reposo = [10 + k * 4, -112];
    const vib = A > CHISPA && A < PAUSA ? Math.sin(A / 22) * 0.8 : 0;
    return mezclaV([lerp(reposo[0], obj[0], u) + vib, lerp(reposo[1], obj[1], u) + vib], reposo, relaja(T)); };
const bombero = () => W.deCostado("bombero", {x: BX, z: FZ - 26, alto: 1.8, c: W.ROPA.bombero, cabeza: W.casco("bo_casco", "#c8281e"), cuerpo: W.bandas("bo_ban"),
    mano1: manosBombero(0), mano2: manosBombero(1), andar: (T) => { const A = tv(T); return A > BOMBERO && A < BOMBERO + 700 ? 1 : 0; },
    extraMano: W.enPuno("bo_am", amoladora("bo_am"), {objetivo: manosBombero(0), angulo: fijo(-90), piel: W.ROPA.bombero.piel}),
    mov: {x: (T) => bomberoX(tv(T))}});
// las chispas: saltan del barrote; en la pausa quedan congeladas; con el color se apagan
function chispas() {
    const N = 22, VIDA = 360, partes = [];
    for (let i = 0; i < N; i++) {
        const fase = (i * 137) % VIDA, an = (200 + (i * 47) % 110) * rad, vel = 70 + (i * 29) % 60;
        const pos = (T) => ((Math.min(tv(T), PAUSA) - CHISPA + fase + VIDA * 100) % VIDA) / VIDA;
        const on = (T) => (tv(T) >= CHISPA ? 1 : 0);
        partes.push({nombre: "chi" + i, en: [0, 0], rotacion: r1(an / rad + 90),
            claves: {x: pista((T) => on(T) * Math.cos(an) * vel * pos(T) * -1), y: pista((T) => on(T) * (Math.sin(-an) * vel * pos(T) * -1 + 40 * pos(T) * pos(T))), opacidad: pista((T) => on(T) * (1 - pos(T)), 100)},
            rect: [-0.5, -4.5, 0.5, 4.5], color: "#ffd860", borde: T0, mezcla: "suma"});
    }
    partes.push({nombre: "chi_luz", circulo: {r: 26, lados: 20}, color: "#ffffff", borde: T0, mezcla: "suma",
        claves: {opacidad: pista((T) => (tv(T) >= CHISPA ? 0.7 + (tv(T) < PAUSA ? 0.3 * Math.sin(T / 30) : 0) : 0), 100)},
        degradado: {tipo: "radial", centro: [0, 0], radio: 26, colores: [[0, "rgba(255,226,140,0.9)"], [1, "rgba(255,226,140,0)"]]}});
    return {nombre: "chispas", en: CORTE, z: FZ - 8, claves: {opacidad: pista((T) => (T >= COLOR ? 0 : 1), 100)}, partes};
}

// ================================================================ la camara de las escenas 1 a 3 (la de la prueba E1, con la cabeza mas baja)
const E0 = [34, HY - 4, 300], M0 = [2, HY - 6, 400];   // de tres cuartos: se ven los barrotes junto a la cara
const E1 = [55, -150, -50], M1 = [0, -108, 400];
const E2 = [-18, -150, 130], M2 = [-14, -112, 400];
const E3 = [-62, -152, 40], M3 = [-58, -112, 400];
const EF = [0, HY + 6, 280], MF = [0, HY + 6, 1400];   // la pausa: de frente, sin giro (para medir en pantalla)
function camEn(T) {
    const u1 = tr(T, ALEJA, ALEJA + 3000), u2 = tr(T, ROJO - 80, ROJO + 320), u3 = tr(T, BOMBERO - 100, BOMBERO + 700), u4 = tr(T, 17000, 18600);
    let E = mezclaV(mezclaV(mezclaV(mezclaV(E0, E1, u1), E2, u2), E3, u3), EF, u4);
    const M = mezclaV(mezclaV(mezclaV(mezclaV(M0, M1, u1), M2, u2), M3, u3), MF, u4);
    const k = T >= ROJO && T < PAUSA ? 1 : 0;   // camara en mano en el caos
    E = [E[0] + k * 1.6 * Math.sin(T / 47), E[1] + k * 1.2 * Math.sin(T / 61 + 1), E[2]];
    if (T < ALEJA) E = [E[0] + Math.sin(T / 900) * 2, E[1], E[2] - T / ALEJA * 8];
    const dx = M[0] - E[0], dy = M[1] - E[1], dz = M[2] - E[2];
    return {x: E[0], y: E[1], z: E[2], gy: Math.atan2(dx, dz) / rad, gx: -Math.atan2(dy, Math.hypot(dx, dz)) / rad};
}
const camaraGancho = (V0) => { const c0 = camEn(V0); return {tamano: [720, 1280], centro: [r1(c0.x), r1(c0.y)], fov: FOV, claves: {
    x: pista((T) => camEn(T).x, 10, 40), y: pista((T) => camEn(T).y, 10, 40), z: pista((T) => camEn(T).z + DF, 10, 40),
    giro_y: pista((T) => camEn(T).gy, 100, 40), giro_x: pista((T) => camEn(T).gx, 100, 40)}}; };
const proy = ([x, y, z]) => { const d = z - EF[2]; return [360 + (x - EF[0]) * DF / d, 640 + (y - EF[1]) * DF / d]; };

// ================================================================ textos
const SUB = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 160, vertical: "abajo", color: "#ffffff"};
// subtitulos con tiempos absolutos (se pasan a la escena restando su comienzo)
const subs = (V0, l) => l.map(([tx, a, b, tam = 40]) => texto(tx, a - V0, b - V0, 0.87, tam, SUB));

// la regla de la pausa (en pantalla): mide la cabeza y despues el hueco; la de la cabeza baja hasta el hueco y no entra
function regla(V0) {
    const zc = FZ - 18, A = proy([-12, HY - 16, zc]), B = proy([12, HY - 16, zc]);
    const yh = proy([0, HY - 38, zc])[1], baja = proy([0, HY - 15, zc])[1] - yh, G0 = proy([-8.6, -108, FZ]), G1 = proy([8.6, -108, FZ]);
    const anchoC = B[0] - A[0], anchoG = G1[0] - G0[0];
    const marca = (n, w, y, color, claves, b = 16) => ({nombre: n, pantalla: true, en: [360, r1(y)], claves, partes: [
        {nombre: n + "_r", rect: [-w / 2, -4, w / 2, 4], color, borde: "#111111"},
        {nombre: n + "_i", rect: [-w / 2 - 2, -16, -w / 2 + 2, b], color, borde: "#111111"},
        {nombre: n + "_d", rect: [w / 2 - 2, -16, w / 2 + 2, b], color, borde: "#111111"},
        ...Array.from({length: 9}, (_, i) => ({nombre: `${n}_t${i}`, rect: [-w / 2 + (i + 1) * w / 10 - 0.6, -8, -w / 2 + (i + 1) * w / 10 + 0.6, 0], color: "#1a1a1a", borde: T0}))]});
    const cab = marca("regla_cab", anchoC, yh, "#ffffff", {opacidad: pista((T) => tr(T, MIDE1, MIDE1 + 250)), escala_x: pista((T) => tr(T, MIDE1, MIDE1 + 450), 100),
        y: pista((T) => lerp(yh, G0[1] - 34, tr(T, SUBE, SUBE + 700)))}, baja);
    const hue = marca("regla_hueco", anchoG, G0[1], "#ffffff", {opacidad: pista((T) => tr(T, MIDE2, MIDE2 + 250)), escala_x: pista((T) => tr(T, MIDE2, MIDE2 + 450), 100)});
    const fy = (y) => r1(y / 1280 * 1000) / 1000;
    const lado = (x, y, c) => ({...SUB, vertical: "centro", color: c, en: {cuadro: [r1(x / 720 * 1000) / 1000, fy(y)]}});
    return {objetos: [cab, hue], textos: [
        texto("17 cm", MIDE1 + 300 - V0, SUBE + 100 - V0, 0, 30, lado(B[0] + 70, yh, "#f4d03f")),
        texto("12 cm", MIDE2 + 300 - V0, F3 - V0, 0, 30, lado(G0[0] - 70, G0[1], "#ffffff")),
        texto("17 cm", SUBE + 700 - V0, F3 - V0, 0, 30, lado(B[0] + 70, G0[1] - 34, "#f4d03f"))]};
}
// el rebobinado: rayas que corren por la pantalla y el simbolo (◀◀ al rebobinar, ▶▶ al adelantar)
function cinta() {
    const rebobina = (T) => (T >= RA0 && T < RN1 ? 1 : 0), adelanta = (T) => (T >= PA1 && T < AD1 ? 1 : 0), algo = (T) => Math.max(rebobina(T), adelanta(T));
    const rayas = [0, 1, 2, 3].map((i) => ({nombre: "cinta_r" + i, pantalla: true, en: [0, 0], rect: [-20, -5, 740, 5], color: "#ffffff", borde: T0, mezcla: "suma",
        claves: {y: pista((T) => ((T * (rebobina(T) ? -0.9 : 0.9) + i * 320) % 1280 + 1280) % 1280, 10, 40), opacidad: pista((T) => 0.28 * algo(T), 100)}}));
    const tri = (n, x0, dir) => ({nombre: n, poligono: dir < 0 ? [[x0 + 26, -18], [x0 + 26, 18], [x0, 0]] : [[x0, -18], [x0, 18], [x0 + 26, 0]], color: "#ffffff", borde: "#111111"});
    return [...rayas,
        {nombre: "cinta_reb", pantalla: true, en: [70, 120], claves: {opacidad: pista(rebobina, 100)}, partes: [tri("cinta_reb1", 0, -1), tri("cinta_reb2", 26, -1)]},
        {nombre: "cinta_ade", pantalla: true, en: [70, 120], claves: {opacidad: pista(adelanta, 100)}, partes: [tri("cinta_ade1", 0, 1), tri("cinta_ade2", 26, 1)]},
        // un destello al cortar del rebobinado al pasado
        {nombre: "cinta_flash", pantalla: true, en: [0, 0], rect: [-100, -100, 820, 1380], color: "#ffffff", borde: T0, claves: {opacidad: pista((T) => (T >= RN1 && T < PA0 + 150 ? 0.85 * (1 - lin(T, RN1, PA0 + 150)) : 0), 100)}}];
}

// ================================================================ escenas
const escena = (nombre, V0, V1, objetos, {camara, estilo = W.ESTILO, dialogos = []}) => {
    W.ventana(V0, V1);
    return {tipo: "escena", nombre, duracion: V1 - V0, precision: "decimal", profundidad: false, sonido: "no_lleva",
        objetos: objetos(), efectos: [], tres_d: W.TRES_D, estilo, camara: camara(), dialogos};
};
const parque = () => [...W.parque(), hombre(), ...ninoTrabado(), aceitePelo(), mujer(), chorro(), bombero(), chispas()];
const E4 = [170, -118, FZ - 290], M4 = [-216, -100, FZ + 300], E4b = [160, -124, FZ - 270], M4b = [-182, -108, FZ + 300];   // de tres cuartos: el paso del cuerpo hacia adentro se ve de costado
const parque4 = () => [...W.parque(), hombre(), ...ninoTrabado(), ...ninoPerfil(), ...ninoAfuera(), aceitePelo(), mujer(), chorro(), bombero(), chispas()];
// para la fase 5 (el cierre en bucle repite el parque): se exportan las piezas; las escenas se escriben solo al correr este archivo
export {parque, parque4, camaraGancho, escena, E0, M0, E4b, M4b, SUB, COLOR, F4};
if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1] || "")) {
const salida = {};
salida.escena_01 = escena("Escena 1: la cabeza entre los barrotes", 0, ROJO, parque, {camara: () => camaraGancho(0),
    dialogos: subs(0, [["Todos intentaron\nsacarle la cabeza.", 200, 3300], ["Nadie preguntó\ncómo la metió.", 3500, 6900]])});
salida.escena_02 = escena("Escena 2: el caos", ROJO, PAUSA, () => [...parque(), W.VELO_ROJO((T) => 0.55 * tr(T, ROJO, ROJO + 150))], {camara: () => camaraGancho(ROJO),
    dialogos: subs(ROJO, [["Le echaron aceite,", 7100, 9200], ["lo jalaron de los pies…", 9300, 11700], ["y llamaron a los bomberos\npara cortar los fierros.", 11800, 15900]])});
{
    W.ventana(PAUSA, F3); const r = regla(PAUSA);
    salida.escena_03 = escena("Escena 3: la pregunta", PAUSA, F3, () => [...parque(), ...r.objetos], {camara: () => camaraGancho(PAUSA), estilo: W.ESTILO_BN,
        dialogos: [...subs(PAUSA, [["Si la cabeza no cabe\nentre los barrotes…", 18000, 21800], ["¿cómo entró?", 21900, 23900, 48]]), ...r.textos]});
}
// escena 4: de frente, plano medio (se ve el niño entero y los adultos congelados)
salida.escena_04a = escena("Escena 4a: metió el cuerpo", F3, COLOR, () => [...parque4(), ...cinta()], {estilo: W.ESTILO_BN,
    camara: () => W.camaraRuta([{t: F3, E: E4, M: M4}, {t: COLOR, desde: AD1, E: mezclaV(E4, E4b, 0.4), M: mezclaV(M4, M4b, 0.4)}]),
    dialogos: subs(F3, [["Nunca metió la cabeza.", 24200, 25900], ["Metió el cuerpo.", 26000, 28100], ["Solo tenía que salir\npor donde entró.", 28300, 30400]])});
salida.escena_04b = escena("Escena 4b: sale entero", COLOR, F4, parque4, {
    camara: () => W.camaraRuta([{t: COLOR, E: mezclaV(E4, E4b, 0.4), M: mezclaV(M4, M4b, 0.4)}, {t: F4, desde: COLOR, E: E4b, M: M4b}]),
    dialogos: subs(COLOR, [["Solo tenía que salir\npor donde entró.", 30400, 31900]])});
// escena 5: la camara gira de golpe y aparece el puente con el camion trabado (que forcejea)
const X_CAMION = W.PUENTE.x0 + 110;
salida.escena_05 = escena("Escena 5: no es el único caso", F4, F5, () => [...W.puente(), ...W.camion("camion", {x: X_CAMION, avanza: (T) => 1.6 * Math.sin(T / 70) * tr(T, F4 + 700, F4 + 900)})], {
    camara: () => W.camaraRuta([{t: F4, E: [700, -180, -1450], M: [1900, -260, -500]}, {t: F4 + 550, desde: F4, E: [1000, -200, -1500], M: [-300, -280, -60]},
        {t: F5, desde: F4 + 550, E: [820, -230, -1280], M: [-260, -320, -60]}]),
    dialogos: subs(F4, [["Y no es el único caso.", 32300, 34900]])});

for (const [k, e] of Object.entries(salida)) {
    const f = k + ".json";
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos,", e.duracion, "ms");
}
}
