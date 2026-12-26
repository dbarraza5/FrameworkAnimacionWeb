// Estilo "vector con luz" (elegido por el usuario el 2026-12-23, prueba en ejemplos/estilos): piezas comunes.
// Formas planas con degradados, resplandor (mezcla suma), rayos de sol, capas con profundidad (corren y crecen a distinto
// ritmo, mas borrosas cuanto mas lejos o mas cerca), rayas de velocidad, vineta y luz de borde (contraluz).
// Coordenadas del cuadro vertical 720 x 1280; los tiempos (ms) son del plano (montar() los corre a su lugar).
import {R, C, P, G, lin, rad2, pista, r1} from "../vuelo143/mundo.mjs";

export const azar = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const k3 = (v) => r1(v * 1000) / 1000;

// capa con profundidad: corre vx/vy px/s y crece z (fraccion) en el plano, alrededor del centro del cuadro.
// Lejos: vx chico, z chico, desenfoque; cerca: vx grande, z grande, desenfoque.
export const capa = (n, partes, d, {vx = 0, vy = 0, z = 0, centro = [360, 640], extra = {}} = {}) => G(n, centro, [G(n + "_i", [-centro[0], -centro[1]], partes)],
    {pivote: [0, 0], ...extra, claves: {x: pista(d, (t) => centro[0] + vx * t / 1000), y: pista(d, (t) => centro[1] + vy * t / 1000),
        escala_x: pista(d, (t) => k3(1 + z * t / d)), escala_y: pista(d, (t) => k3(1 + z * t / d))}});

// cielo en degradado vertical: colores [[pos, color]...] entre y0 e y1
export const cielo = (n, colores, y0 = -100, y1 = 1150) => R(n, -400, -400, 1120, 1700, colores[Math.floor(colores.length / 2)][1], {degradado: lin([0, y0], [0, y1], colores)});
// resplandor: circulo con degradado radial que SUMA luz. color "r,g,b"
export const resplandor = (n, x, y, r, color, a = 0.55, extra = {}) => C(n, x, y, r, `rgb(${color})`, 40, {mezcla: "suma",
    degradado: rad2(r, [[0, `rgba(${color},${a})`], [0.35, `rgba(${color},${r1(a * 0.4 * 100) / 100})`], [1, `rgba(${color},0)`]]), ...extra});
// sol con halo: devuelve [halo, disco]
export const sol = (n, x, y, r, {luz = "255,190,130", color = "#ffe7b0", borde = "#ffb070", halo = 6, a = 0.6} = {}) => [resplandor(n + "_halo", x, y, r * halo, luz, a),
    C(n, x, y, r, color, 48, {degradado: rad2(r, [[0, "#ffffff"], [0.6, color], [1, borde]])})];
// rayos de sol que salen de (x, y) y laten despacio (mezcla pantalla)
export const rayos = (n, x, y, d, color, {k = 5, desde = -150, paso = 28} = {}) => Array.from({length: k}, (_, i) => {
    const a = desde + i * paso + azar(i) * 8, L = 1500, w = 7 + azar(i + 3) * 6, rad = (g) => g * Math.PI / 180;
    return P(`${n}${i}`, [[x, y], [x + L * Math.cos(rad(a - w / 2)), y + L * Math.sin(rad(a - w / 2))], [x + L * Math.cos(rad(a + w / 2)), y + L * Math.sin(rad(a + w / 2))]], `rgb(${color})`,
        {mezcla: "pantalla", degradado: {tipo: "radial", centro: [x, y], radio: L, colores: [[0, `rgba(${color},0.35)`], [1, `rgba(${color},0)`]]},
            claves: {opacidad: pista(d, (t) => r1((0.55 + 0.45 * Math.sin(t / 900 + i * 1.7)) * 100) / 100, 100)}});
});
// nube suave: bolas con luz arriba y sombra abajo, sobre una base plana
export const nube = (n, x, y, w, arriba, abajo, extra = {}) => {
    const k = Math.max(3, Math.round(w / 70)), partes = [];
    for (let i = 0; i < k; i++) { const u = i / (k - 1), r = w * (0.16 + 0.1 * Math.sin(u * Math.PI) + 0.04 * azar(i + x));
        partes.push(C(`${n}_${i}`, -w / 2 + u * w, -r * 0.5 * Math.sin(u * Math.PI), r, abajo, 28, {degradado: rad2(r, [[0, arriba], [0.75, arriba], [1, abajo]])})); }
    partes.push(R(n + "_base", -w / 2, 0, w / 2, w * 0.14, abajo, {degradado: lin([0, 0], [0, w * 0.14], [[0, arriba], [1, abajo]])}));
    return G(n, [x, y], partes, extra);
};
// rayas de velocidad: lineas finas que cruzan hacia la derecha (lo que se mueve va a la izquierda)
export const rayas = (n, d, color, k = 14, y0 = 200, y1 = 1100) => Array.from({length: k}, (_, i) => {
    const y = y0 + (y1 - y0) * azar(i + 20), L = 120 + 260 * azar(i + 40), v = 1600 + 1400 * azar(i + 60), f = azar(i + 80) * 1000;
    return R(`${n}${i}`, -L, -1.5, 0, 1.5, color, {en: [0, r1(y)], claves: {x: pista(d, (t) => -200 + ((v * (t + f) / 1000) % 1400)),
        opacidad: pista(d, (t) => r1(0.6 * Math.sin(Math.PI * (((v * (t + f) / 1000) % 1400) / 1400)) * 100) / 100)}});
});
// vineta: oscurece los bordes del cuadro
export const vineta = (n, fuerza = 0.5, centro = [360, 640]) => R(n, -400, -400, 1120, 1700, "rgba(0,0,0,0)",
    {degradado: {tipo: "radial", centro, radio: 900, colores: [[0, "rgba(0,0,0,0)"], [0.6, "rgba(0,0,0,0.08)"], [1, `rgba(0,0,0,${fuerza})`]]}});

// luz de borde (contraluz): una copia de la pieza, toda de un color claro, corrida hacia la luz y DETRAS del original;
// solo asoma un filo encendido por el lado de la luz. Sigue las mismas claves (se mueve igual).
export const recolorear = (o, color, pre = "_rim") => ({...o, nombre: o.nombre + pre,
    ...(o.color !== undefined ? {color, degradado: undefined} : {}),
    ...(o.partes ? {partes: o.partes.map((p) => recolorear(p, color, pre))} : {})});
export const bordeLuz = (o, color, [dx, dy], {desenfoque = 1.5, opacidad = 0.95} = {}) =>
    G(o.nombre + "_borde", [0, 0], [{...recolorear(o, color), en: [(o.en || [0, 0])[0] + dx, (o.en || [0, 0])[1] + dy]}], {mezcla: "suma", desenfoque, opacidad});
// sombra suave en el piso (elipse borrosa); dx la corre hacia el lado contrario a la luz
export const sombraPiso = (n, x, y, ancho, {dx = 0, opacidad = 0.45, color = "#120a1e", desenfoque = 6} = {}) =>
    C(n, x + dx, y, ancho / 2, color, 32, {escala: [1, 0.16], opacidad, desenfoque, degradado: rad2(ancho / 2, [[0, color], [1, "rgba(0,0,0,0)"]])});

// turbulencia: suma de ondas lentas de distinto periodo (-1..1 aprox.; no se nota el ciclo, como el aire de verdad)
export const turb = (t, s = 0) => 0.5 * Math.sin(t / 430 + s) + 0.35 * Math.sin(t / 1130 + 2 * s) + 0.15 * Math.sin(t / 2710 + 3 * s);
// barrido de nube: una nube enorme y borrosa pasa pegada a la camara y tapa el corte entre planos.
// modo "entra": cruza de derecha a izquierda y tapa justo al final del plano; "sale": destapa en los primeros 320 ms.
// colores: [claro, base] de la nube. Va en el cuadro 0..720 (centro x 360, y 640).
export const barrido = (n, d, modo, [claro, base]) => { const ms = 320,
    x = (t) => (modo === "entra" ? 2300 - 1940 * Math.min(1, Math.max(0, (t - (d - ms)) / ms)) ** 1.6 : 360 - 2000 * Math.min(1, Math.max(0, t / ms)) ** 0.7);
    return G(n, [0, 0], [R(n + "_f", -650, -800, 650, 800, base), ...[-700, -300, 100, 500].flatMap((yy, i) => [nube(`${n}_i${i}`, -650, yy + 300, 520, claro, base), nube(`${n}_d${i}`, 650, yy + 300, 520, claro, base)])],
        {desenfoque: 16, claves: {x: pista(d, (t) => r1(x(t))), y: [[0, 640]]}}); };
