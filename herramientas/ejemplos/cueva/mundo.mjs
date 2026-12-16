// "Trece" (cueva Tham Luang, 2018): piezas en papel recortado oscuro. Plan: documento/planeacion_cueva.md
// Los niños NO copian a nadie: son figuras simples, todas con la misma cara de papel y pequeñas variaciones.
import {r2, S, C, PI, T0, pts2} from "../comun/papel.mjs";
import {curva, cinta, tinta, pieza, cel, rot} from "../anime/dibujo.mjs";
export {r2, S, C, PI, T0, pts2, curva, cinta, tinta, pieza, cel, rot};
export const azarDe = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const radial = (centro, radio, colores) => ({tipo: "radial", centro, radio, colores});
export const vertical = (y0, y1, colores) => ({tipo: "lineal", de: [0, y0], a: [0, y1], colores});
export const mezcla = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// borde de roca: linea quebrada e irregular de x0 a x1
export function borde(x0, x1, y, alto, paso, sem) {
    const z = azarDe(sem), r = [];
    for (let x = x0; x <= x1; x += paso * (0.6 + 0.8 * z())) r.push([x, y(x) + (z() - 0.5) * alto]);
    r.push([x1, y(x1)]);
    return curva(r, 3, false);
}
// capa de papel con su sombra: el mismo borde corrido, oscuro y translucido
export const capa = (n, pts, color, extra = {}, [dx, dy] = [0, 10]) => [
    pieza(n + "_s", pts.map(([x, y]) => [x + dx, y + dy]), "rgba(2,4,10,0.45)"), pieza(n, pts, color, extra)];
// estalactita: cuelga de y0
export const estalactita = (n, x, y0, w, h, color, luz) => [
    pieza(n + "_s", curva([[x - w + 8, y0], [x - w * 0.45 + 8, y0 + h * 0.4], [x - 4 + 8, y0 + h, 1], [x + w * 0.5 + 8, y0 + h * 0.36], [x + w + 8, y0]], 4).map(([a, b]) => [a, b + 8]), "rgba(2,4,10,0.4)"),
    pieza(n, curva([[x - w, y0], [x - w * 0.45, y0 + h * 0.4], [x - 4, y0 + h, 1], [x + w * 0.5, y0 + h * 0.36], [x + w, y0]], 4), color),
    pieza(n + "_l", curva([[x - w * 0.1, y0], [x - w * 0.02, y0 + h * 0.45], [x - 4, y0 + h * 0.96, 1], [x + w * 0.4, y0 + h * 0.36], [x + w * 0.8, y0]], 4), luz)];

// ------------------------------------------------------------------ niño sentado, de frente (origen: abajo al centro)
// camiseta estirada sobre las rodillas, como contaron que hacian para el frio. o: {piel, tela, pelo, pose, alto, sem}
// estado: null (dormido hasta que le llega la luz) | "despierto" | "medita" (ojos cerrados, cabeza derecha, piernas cruzadas)
// t: {sube (ms en que lo alcanza la luz), fin, fase}
const PIELES = [["#d79a6c", "#a86b47"], ["#c98a5e", "#98603f"], ["#e0a97c", "#b57a54"]];
export function sentado(pre, {piel = 0, tela = "#b8402f", pelo = 0, pose = "abrazo", e = 1, inclina = 0, entrenador = false, estado = null}, {sube, fin, fase = 0}) {
    const [P, PS] = PIELES[piel], TS = mezcla(tela, "#0c1226", 0.42), TL = mezcla(tela, "#ffe2b0", 0.28), PE = "#1b1520";
    const w = entrenador ? 1.04 : 0.88, h = entrenador ? 1.1 : 1, q = (l) => l.map(([x, y, k]) => k ? [x * w, y * h, k] : [x * w, y * h]);
    const cuerpo = curva(q([[-40, 0, 1], [-49, -26], [-45, -56], [-34, -88], [-13, -103], [13, -103], [34, -88], [45, -56], [49, -26], [40, 0, 1]]), 4);
    const brazo = (n, l, g = 10) => [pieza(n + "o", cinta(curva(q(l), 4, false), (u) => g - 2 * u + 2), TS), pieza(n, cinta(curva(q(l), 4, false), (u) => g - 2 * u), TL)];
    const mano = (n, x, y, r = 9) => ({nombre: n, en: [x * w, y * h], circulo: {r, lados: 12}, color: P, borde: T0});
    const arriba = pose === "sombra" || pose === "saluda";
    const torso = estado === "medita" ? [
        pieza(pre + "cu", curva(q([[-30, -8, 1], [-34, -50], [-38, -84], [-14, -103], [14, -103], [38, -84], [34, -50], [30, -8, 1]]), 4), tela, {degradado: cel([-40, -40], [40, -70], 0.3, TS, tela, TL, 0.8)}),
        pieza(pre + "cue", curva(q([[-13, -103, 1], [0, -90], [13, -103, 1], [0, -98]]), 4), mezcla(tela, "#ffffff", 0.55)),
        pieza(pre + "ps", curva(q([[-20, -26], [-50, -24], [-62, -8], [-44, 4], [30, 2], [34, -8]]), 4), PS), pieza(pre + "pp", curva(q([[20, -26], [50, -24], [62, -8], [44, 4], [-24, 4], [-30, -7]]), 4), P),
        pieza(pre + "sh1", curva(q([[-12, -28], [-44, -27], [-52, -14], [-30, -8], [-6, -16]]), 4), "#26324a"), pieza(pre + "sh2", curva(q([[12, -28], [44, -27], [52, -14], [30, -8], [6, -16]]), 4), "#2f3d58")]
        : [
        ...[-19, 19].map((x, i) => pieza(pre + "pie" + i, curva([[x - 14, 2], [x - 12, -12], [x + 2, -16], [x + 13, -10], [x + 15, 3]], 4), i ? P : PS)),
        pieza(pre + "cu", cuerpo, tela, {degradado: cel([-46, -20], [46, -62], 0.3, TS, tela, TL, 0.8)}),
        // rodillas debajo de la tela y pliegues
        tinta(pre + "r1", [[-36, -50], [-22, -64], [-6, -50]], 4, TS), tinta(pre + "r2", [[6, -50], [22, -64], [37, -50]], 4, TS),
        tinta(pre + "pl", [[0, -44], [-2, -22], [1, -4]], 4, TS),
        pieza(pre + "cue", curva(q([[-13, -103, 1], [0, -90], [13, -103, 1], [0, -98]]), 4), mezcla(tela, "#ffffff", 0.55)),
        // barro
        pieza(pre + "b1", curva([[-38, -4], [-30, -16], [-16, -8], [-20, 0]], 4), "rgba(92,66,44,0.75)"), pieza(pre + "b2", curva([[18, -22], [27, -30], [34, -20], [26, -14]], 4), "rgba(92,66,44,0.6)")];
    const brazos = arriba ? [...brazo(pre + "bi", [[-33, -84], [-44, -52], [-12, -36]]), mano(pre + "mi", -8, -35)]
        : pose === "rodillas" ? [...brazo(pre + "bi", [[-34, -84], [-46, -62], [-24, -56]]), ...brazo(pre + "bd", [[34, -84], [46, -62], [24, -56]]), mano(pre + "mi", -21, -57), mano(pre + "md", 21, -57)]
        : [...brazo(pre + "bi", [[-34, -84], [-47, -50], [-6, -34]]), ...brazo(pre + "bd", [[34, -84], [47, -48], [8, -32]]), mano(pre + "mi", -5, -33), mano(pre + "md", 8, -31)];
    const cabello = [[[-29, -138, 1], [-31, -158], [-14, -175], [14, -175], [31, -158], [29, -138, 1], [22, -152], [6, -157], [-12, -153], [-23, -150]],
        [[-29, -136, 1], [-32, -160], [-12, -178], [18, -174], [32, -156], [29, -138, 1], [25, -154], [8, -150], [-8, -158], [-22, -148]],
        [[-28, -144, 1], [-27, -162], [-10, -172], [12, -172], [27, -162], [28, -144, 1], [20, -158], [0, -162], [-20, -158]]][pelo];
    const ojo = (n, x) => ({nombre: n, en: [x, -137], pivote: [0, 0], elipse: [3.3, 4.3], color: "#1b1520", borde: T0,
        claves: {escala_y: estado === "medita" ? [[0, 0.14]] : (() => { const k = estado ? [[0, 0.8, "mantener"]] : [[0, 0.16, "mantener"], [sube + 260, 0.16, "salir"], [sube + 420, 0.5, "suave"], [sube + 1100, 1, "mantener"]]; for (let t = sube + 2300 + fase * 900; t < fin - 400; t += 2700 + fase * 500) k.push([r2(t), 1, "lineal"], [r2(t + 70), 0.12, "lineal"], [r2(t + 150), 1, "mantener"]); return k; })()}});
    const boca = {nombre: pre + "bo", en: [0, -119], pivote: [0, 0], ...(({poligono}) => ({poligono}))(tinta("x", [[-5, 1.2], [0, 0], [5, 1.4]], 3)), color: "#7a3a34", borde: T0};
    // dormida la cabeza cae; con la luz se levanta, se echa atras un poco y queda
    const cab = {nombre: pre + "ca", pivote: [0, -106 * h], claves: estado ? {y: [[0, -(h - 1) * 100]], rotacion: estado === "medita" ? [[0, inclina * 0.25]] : [[0, inclina, "suave"], [fin * 0.5, inclina + 4, "suave"], [fin, inclina - 2]]} : {
        y: [[0, 15 - (h - 1) * 100, "mantener"], [sube, 15 - (h - 1) * 100, "suave"], [sube + 420, -5 - (h - 1) * 100, "suave"], [sube + 800, -(h - 1) * 100]],
        rotacion: [[0, inclina * 1.8 + 5, "mantener"], [sube, inclina * 1.8 + 5, "suave"], [sube + 500, inclina - 4, "suave"], [sube + 1100, inclina, "suave"], [sube + 3600, inclina + 3, "suave"], [fin, inclina - 2]]}, partes: [
        pieza(pre + "cl", curva([[-10, -116], [10, -116], [13, -96], [-13, -96]], 3), PS),
        pieza(pre + "o1", curva([[-27, -146], [-34, -142], [-32, -128], [-25, -128]], 4), PS), pieza(pre + "o2", curva([[27, -146], [34, -142], [32, -128], [25, -128]], 4), P),
        pieza(pre + "fa", curva([[0, -170], [21, -163], [28, -143], [22, -121], [8, -107], [-8, -107], [-22, -121], [-28, -143], [-21, -163]], 4), P, {degradado: cel([-28, -130], [28, -146], 0.24, PS, P)}),
        pieza(pre + "pe", curva(cabello, 4), PE),
        ojo(pre + "e1", -11), ojo(pre + "e2", 12), tinta(pre + "c1", [[-18, -145], [-11, -149], [-5, -150]], 3, PE), tinta(pre + "c2", [[6, -150], [12, -149], [19, -145]], 3, PE),
        // cansancio: ojeras y mejillas hundidas
        tinta(pre + "u1", [[-16, -130], [-11, -128], [-6, -130]], 2.6, PS), tinta(pre + "u2", [[7, -130], [12, -128], [17, -130]], 2.6, PS), tinta(pre + "h1", [[-22, -127], [-17, -119], [-12, -114]], 3.4, PS), tinta(pre + "h2", [[23, -127], [18, -119], [13, -114]], 3.4, PS),
        tinta(pre + "na", [[1, -134], [4, -127], [-1, -126]], 2.6, PS), boca]};
    const alza = !arriba ? [] : [{nombre: pre + "al", pivote: [33, -84], claves: {rotacion: [[0, 74, "mantener"], [sube + 120, 74, "salir"], [sube + 480, -5, "suave"], [sube + 760, 0],
            ...(pose === "saluda" ? [[sube + 1000, -9, "suave"], [sube + 1280, 8, "suave"], [sube + 1560, -9, "suave"], [sube + 1840, 6, "suave"], [sube + 2300, 0, "suave"]] : [])],
        opacidad: [[0, 0, "mantener"], [sube + 120, 1, "mantener"]]}, partes: pose === "sombra"
        ? [...brazo(pre + "bd", [[33, -84], [60, -98], [44, -134], [22, -152]], 9), pieza(pre + "md", curva([[30, -160], [8, -164], [-8, -157], [-6, -150], [14, -147], [30, -147]], 4), P)]
        : [...brazo(pre + "bd", [[33, -84], [62, -104], [58, -152]], 9), pieza(pre + "md", curva([[50, -150], [47, -172], [53, -184], [64, -184], [69, -170], [66, -150]], 4), P)]}];
    const per = 2600 + fase * 700, resp = []; for (let t = 0; t <= fin + per; t += per) resp.push([Math.round(t), 1, "suave"], [Math.round(t + per / 2), 1.022, "suave"]);
    return {nombre: pre + "n", pivote: [0, 0], escala: [e, e], claves: {escala_y: resp.map(([t, v, i]) => [t, r2(v * e * 1000) / 1000, i])}, partes: [...torso, ...brazos, cab, ...alza]};
}
// sombra sobre la roca: silueta simple del mismo tamaño
export const sombraDe = (n, e) => pieza(n, [...curva([[-46, 0, 1], [-52, -30], [-38, -92], [-22, -112], [-32, -140], [-22, -170], [0, -180], [22, -170], [32, -140], [22, -112], [38, -92], [52, -30], [46, 0, 1]], 4)].map(([x, y]) => [x * e, y * e]), "#04060e");

// ------------------------------------------------------------------ buzo de espaldas (asoma del agua). origen: linea del agua
export function buzo(pre, {luz = "#ffe9b8", borde: B = "#4f86a6"} = {}) {
    const N = "#0b1420", N2 = "#122436";
    const r = (n, pts, c, lado = 1) => [pieza(n + "l", pts, B), pieza(n, pts.map(([x, y]) => [x * 0.975, y + 4]), c)];
    return [
        // tanques a los costados, hombros y arnes
        ...r(pre + "t1", curva([[-128, 60, 1], [-132, -18], [-116, -40], [-96, -34], [-88, 60, 1]], 4), "#16304a"), ...r(pre + "t2", curva([[128, 60, 1], [132, -18], [116, -40], [96, -34], [88, 60, 1]], 4), "#16304a"),
        ...r(pre + "h", curva([[-124, 90, 1], [-116, 4], [-84, -34], [-36, -54], [36, -54], [84, -34], [116, 4], [124, 90, 1]], 5), N),
        tinta(pre + "a1", [[-70, -32], [-52, 20], [-46, 80]], 13, N2), tinta(pre + "a2", [[70, -32], [52, 20], [46, 80]], 13, N2),
        // capucha y casco
        ...r(pre + "c", curva([[-40, -38, 1], [-50, -78], [-52, -110], [0, -134], [52, -110], [50, -78], [40, -38, 1]], 5), N2),
        tinta(pre + "cm", [[-50, -84], [0, -76], [50, -84]], 11, "#1d4058"),
        ...r(pre + "k", curva([[-58, -100, 1], [-56, -136], [-32, -164], [0, -172], [32, -164], [56, -136], [58, -100, 1], [0, -90]], 5), "#a33a22"),
        tinta(pre + "k1", [[-22, -160], [-27, -130], [-24, -98]], 6, "#6f2316"), tinta(pre + "k2", [[22, -160], [27, -130], [24, -98]], 6, "#6f2316"), tinta(pre + "k3", [[0, -170], [0, -130], [0, -94]], 6, "#6f2316"),
        // linternas del casco
        ...[-52, 52].flatMap((x, i) => [pieza(pre + "f" + i, curva([[x - 11, -118, 1], [x - 11, -160, 1], [x + 11, -160, 1], [x + 11, -118, 1]], 2), "#0a0f18"), pieza(pre + "g" + i, curva([[x - 11, -158], [x, -165], [x + 11, -158], [x, -153]], 3), luz)])];
}
