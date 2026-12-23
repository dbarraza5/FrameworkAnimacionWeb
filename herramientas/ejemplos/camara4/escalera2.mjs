// Cámara 4: escalera nueva (prueba). Escalera de escuela: escalones parejos con franja antideslizante, zócalo de dos
// colores, baranda de tubo, segundo tramo a la izquierda que se ve subir y un letrero "2° PISO". La luz del descanso
// es una ventana de escuela (luz: "ventana") o un letrero verde de SALIDA (luz: "salida").
// Medidas como escalera(): tramo de 12 escalones (30 de alto, 50 de fondo) de z 200 a 800 hasta y -360; descanso de z 800 a 1100.
import {r1, T0} from "../enfield/base.mjs";
import {caja} from "./escuela.mjs";

export const ESCA2 = {an: 140, descanso: -360};
const A = 140, Y = -360, TECHO = -900, RAD = Math.atan(30 / 50) * 180 / Math.PI;   // pendiente ~31°
const C = {pelda: "#8a8a80", contra: "#5c5c55", franja: "#c8c8b8", baja: "#4e5a52", alta: "#8e8e82", linea: "#2e3430", tubo: "#1c1e1c", techo: "#4a4a44", piso: "#6a6a62"};

// altura del piso en z (para el zocalo y la baranda)
const cajaC = (n, x, y, z, w, h, d, color, caras) => ({nombre: n, en: [r1(x), r1(y)], z: r1(z), solido: {tipo: "caja", ancho: w, alto: h, fondo: d, caras}, color});
const yPiso = (z) => (z <= 200 ? 0 : z >= 800 ? Y : -(z - 200) / 50 * 30);

// una pared lateral (x fijo) en tramos de 50 anclados a media altura, con zocalo oscuro de 120 sobre el piso
function paredX(n, x, z0, z1, {hueco} = {}) {
    const l = [];
    for (let z = z0; z < z1; z += 50) {
        const zc = z + 25, p = yPiso(zc);
        if (hueco && zc > hueco[0] && zc < hueco[1]) {
            // sobre el hueco solo queda el dintel
            l.push({nombre: `${n}${z}`, en: [x, (TECHO + hueco[2]) / 2], z: zc, rot_y: 90, partes: [{nombre: `${n}${z}_a`, rect: [-25, (TECHO - hueco[2]) / 2, 25, -(TECHO - hueco[2]) / 2], color: C.alta, borde: T0}]});
            continue;
        }
        const alto = p - TECHO, cy = (p + TECHO) / 2;
        l.push({nombre: `${n}${z}`, en: [x, r1(cy)], z: zc, rot_y: 90, partes: [
            {nombre: `${n}${z}_a`, rect: [-25, -alto / 2, 25, alto / 2 - 120], color: C.alta, borde: T0},
            {nombre: `${n}${z}_b`, rect: [-25, alto / 2 - 120, 25, alto / 2], color: C.baja, borde: T0},
            {nombre: `${n}${z}_l`, rect: [-25, alto / 2 - 123, 25, alto / 2 - 118], color: C.linea, borde: T0}]});
    }
    return l;
}

// arriba: true -> para la camara del descanso que mira hacia abajo: se quita lo que queda detras de ella (la pared del
// fondo y lo que cuelga ahi), que con la camara inclinada se proyectaria enorme
export function escalera2({luz = "ventana", arriba = false} = {}) {
    const l = cuerpo(luz, arriba);
    return arriba ? l.filter((o) => !/^e_(fondo\d|sombra|letrero|ventana|salida|sub_fondo)/.test(o.nombre) && !(/^e_(der|izq)\d/.test(o.nombre) && o.z > 1030)) : l;
}

function cuerpo(luz, arriba) {
    const l = [];
    // fondos negros que tapan el vacio (alto de sobra: la camara mira hacia abajo); uno atras para la camara de arriba
    l.push({nombre: "e_fondo_negro", en: [0, 3000], z: -4000, partes: [{nombre: "e_fn", rect: [-3000, -14000, 3000, 60000], color: "#050606", borde: T0}]});
    l.push({nombre: "e_fondo_negro2", en: [0, 3000], z: 5000, partes: [{nombre: "e_fn2", rect: [-3000, -14000, 3000, 60000], color: "#050606", borde: T0}]});
    l.push({nombre: "e_piso", en: [0, 0], z: -100, solido: {tipo: "suelo", ancho: A * 2, fondo: 300}, color: C.piso});
    // escalones: una losa por escalon (contrahuella oscura al frente, huella clara arriba) y la franja antideslizante
    for (let k = 0; k < 12; k++) {
        const y = -(k + 1) * 30, z = 200 + k * 50;
        // desde arriba solo asoma el borde de cada escalon: la huella va en dos tonos (borde claro, fondo oscuro)
        l.push(cajaC("e_esc" + k, 0, y + 15, z + 25, A * 2, 30, 50, C.pelda, {frente: C.contra, ...(arriba ? {arriba: k % 2 ? "#a4a498" : "#6a6a62"} : {})}));
        l.push(caja("e_fra" + k, 0, y - 2, z + 6, A * 2 - 16, 4, 12, C.franja));
    }
    // descanso en franjas de 50 (si la camara de arriba queda sobre el, solo se pierde la franja de atras)
    for (let z = 800; z < 1100; z += 50) l.push({nombre: "e_descanso" + z, en: [0, Y], z, solido: {tipo: "suelo", ancho: A * 2, fondo: 50}, color: C.piso});
    // paredes: derecha entera; izquierda con la boca del segundo tramo sobre el descanso (z 820..1100)
    l.push(...paredX("e_der", A, -100, 1100));
    l.push(...paredX("e_izq", -A, -100, 1100, {hueco: [820, 1100, -700]}));
    // segundo tramo: sube hacia la izquierda; se ven los primeros escalones con su franja y su baranda
    for (let k = 0; k < 8; k++) {
        const x = -A - 25 - k * 50, y = Y - (k + 1) * 30;
        l.push(cajaC("e_sub" + k, x, y + 15, 960, 50, 30, 280, C.pelda, {derecha: C.contra}));
        l.push(caja("e_subf" + k, x + 20, y - 1, 960, 8, 2, 260, C.franja));
    }
    l.push({nombre: "e_sub_bar", en: [-A, Y], z: 822, rot_y: 0.01, partes: [{nombre: "e_sb", poligono: [[0, -98], [-400, -338], [-400, -332], [0, -92]], color: C.tubo, borde: T0},
        ...[0, 1, 2, 3].map((i) => ({nombre: "e_sbp" + i, rect: [-i * 100 - 3, -95 - i * 60, -i * 100 + 2, -i * 60], color: C.tubo, borde: T0}))]});
    l.push({nombre: "e_sub_fondo", en: [-A - 230, -650], z: 1100, rot_y: 0.01, partes: [{nombre: "e_sf", rect: [-240, -250, 240, 290], color: C.alta, borde: T0}]});
    l.push({nombre: "e_sub_techo", en: [-A - 230, TECHO], z: 960, rot_x: 90, partes: [{nombre: "e_st", rect: [-240, -150, 240, 150], color: C.techo, borde: T0}]});
    // luz tenue que baja del segundo piso
    l.push({nombre: "e_sub_luz", en: [-A - 80, Y - 200], z: 840, rot_y: 0.01, partes: [{nombre: "e_sl", rect: [-110, -260, 110, 200], color: "#c8d0c0", borde: T0, mezcla: "suma",
        degradado: {tipo: "lineal", de: [0, -260], a: [0, 200], colores: [[0, "rgba(200,208,192,0.22)"], [1, "rgba(200,208,192,0)"]]}}]});
    // pared del fondo del descanso (z 1100), con zocalo
    l.push(...[-1, 0, 1].map((i) => ({nombre: "e_fondo" + i, en: [i * 95, (Y + TECHO) / 2], z: 1100, partes: [
        {nombre: `e_fo${i}_a`, rect: [-47.5, -(Y - TECHO) / 2, 47.5, (Y - TECHO) / 2 - 120], color: C.alta, borde: T0},
        {nombre: `e_fo${i}_b`, rect: [-47.5, (Y - TECHO) / 2 - 120, 47.5, (Y - TECHO) / 2], color: C.baja, borde: T0},
        {nombre: `e_fo${i}_l`, rect: [-47.5, (Y - TECHO) / 2 - 123, 47.5, (Y - TECHO) / 2 - 118], color: C.linea, borde: T0}]})));
    // letrero "2° PISO" con flecha hacia la izquierda y arriba (hacia el segundo tramo)
    l.push({nombre: "e_letrero", en: [-60, Y - 190], z: 1096, rot_y: 0.01, partes: [
        {nombre: "e_le_f", rect: [-44, -26, 44, 26], color: "#d8d8cc", borde: "#2a2c28"},
        {nombre: "e_le_2", poligono: [[-34, -14], [-22, -18], [-16, -12], [-18, -4], [-28, 8], [-16, 8], [-16, 14], [-36, 14], [-34, 8], [-24, -4], [-23, -10], [-30, -9]], color: "#1e201e", borde: T0},
        {nombre: "e_le_fl", poligono: [[34, 12], [8, -12], [8, -2], [-2, -2], [-2, 6], [6, 6], [6, 0], [26, 18]], color: "#1e201e", borde: T0},
        {nombre: "e_le_fl2", poligono: [[2, -16], [14, -16], [14, -4]], color: "#1e201e", borde: T0}]});
    if (luz === "ventana") {
        // ventana de escuela: franja alta y ancha, marco de aluminio, 4 vidrios; noche oscura, poca luz
        const vy = Y - 400;
        l.push({nombre: "e_ventana", en: [35, vy], z: 1096, rot_y: 0.01, partes: [
            {nombre: "e_v_vidrio", rect: [-95, -38, 95, 38], color: "#2a3440", borde: T0, degradado: {tipo: "lineal", de: [0, -38], a: [0, 38], colores: [[0, "#34404c"], [1, "#1c242c"]]}},
            ...[-95, -47.5, 0, 47.5, 95].map((x, i) => ({nombre: "e_v_mv" + i, rect: [x - 3, -38, x + 3, 38], color: "#8a8e8a", borde: T0})),
            {nombre: "e_v_mh", rect: [-95, -3, 95, 3], color: "#8a8e8a", borde: T0},
            {nombre: "e_v_ms", rect: [-98, -41, 98, -36], color: "#8a8e8a", borde: T0}, {nombre: "e_v_mi", rect: [-98, 36, 98, 41], color: "#8a8e8a", borde: T0},
            // reflejo frio en dos vidrios y un halo apenas visible
            {nombre: "e_v_ref", poligono: [[-40, -35], [-30, -35], [-46, -6], [-56, -6]], color: "rgba(150,170,190,0.25)", borde: T0},
            {nombre: "e_v_halo", circulo: {r: 150, lados: 28}, color: "#8aa0b8", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 150, colores: [[0, "rgba(130,150,175,0.12)"], [1, "rgba(130,150,175,0)"]]}}]});
        l.push({nombre: "e_luz_piso", en: [30, Y - 0.5], z: 1000, rot_x: 90, partes: [{nombre: "e_lp", poligono: [[-90, 90], [90, 90], [110, -60], [-110, -60]], color: "#a8b8c8", borde: T0, mezcla: "suma",
            degradado: {tipo: "lineal", de: [0, 90], a: [0, -60], colores: [[0, "rgba(160,176,196,0.16)"], [1, "rgba(160,176,196,0)"]]}}]});
    } else {
        // letrero verde de SALIDA encendido sobre el descanso (flecha hacia abajo: la salida es por abajo)
        const sy = Y - 330;
        l.push(caja("e_salida_caja", 60, sy, 1088, 110, 44, 16, "#1c2a20"));
        l.push({nombre: "e_salida", en: [60, sy], z: 1079, rot_y: 0.01, partes: [
            {nombre: "e_sa_f", rect: [-52, -20, 52, 20], color: "#4ad07a", borde: "#1c2a20"},
            {nombre: "e_sa_t", rect: [-36, -7, 18, 7], color: "#e8fff0", borde: T0},
            {nombre: "e_sa_fl", poligono: [[26, -10], [42, -10], [42, 2], [48, 2], [34, 14], [20, 2], [26, 2]], color: "#e8fff0", borde: T0},
            {nombre: "e_sa_halo", circulo: {r: 230, lados: 32}, color: "#60e090", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 230, colores: [[0, "rgba(90,220,140,0.30)"], [0.4, "rgba(90,220,140,0.10)"], [1, "rgba(90,220,140,0)"]]}}]});
        l.push({nombre: "e_luz_piso", en: [50, Y - 0.5], z: 1010, rot_x: 90, partes: [{nombre: "e_lp", circulo: {r: 150, lados: 28}, color: "#60e090", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, -60], radio: 170, colores: [[0, "rgba(90,220,140,0.22)"], [1, "rgba(90,220,140,0)"]]}}]});
    }
    // baranda de tubo: pasamanos a la derecha a lo largo del tramo (con postes) y baranda del descanso
    const H = 95;
    for (let k = 0; k < 6; k++) {
        const z = 250 + k * 100;
        l.push(caja("e_pas" + k, A - 12, yPiso(z) - H, z, 6, 6, 100 / Math.cos(RAD * Math.PI / 180), C.tubo, {rot_x: -RAD}));
        l.push(caja("e_pos" + k, A - 12, yPiso(z - 50) - H / 2, z - 50, 5, H, 5, C.tubo));
    }
    // abajo: pared con la puerta que da al pasillo del primer piso (la ve la camara de arriba)
    l.push({nombre: "e_abajo", en: [0, TECHO / 2], z: -100, rot_y: 0.01, partes: [
        {nombre: "e_ab_a", rect: [-A, TECHO / 2, A, -TECHO / 2 - 120], color: C.alta, borde: T0},
        {nombre: "e_ab_b", rect: [-A, -TECHO / 2 - 120, A, -TECHO / 2], color: C.baja, borde: T0},
        {nombre: "e_ab_p", rect: [-60, -TECHO / 2 - 260, 60, -TECHO / 2], color: "#3a3c36", borde: "#1e201c"},
        {nombre: "e_ab_pv", rect: [-30, -TECHO / 2 - 230, 30, -TECHO / 2 - 150], color: "#1a1e20", borde: "#1e201c"},
        {nombre: "e_ab_pm", rect: [36, -TECHO / 2 - 130, 48, -TECHO / 2 - 122], color: "#9a9a90", borde: T0}]});
    if (luz === "salida") l.push({nombre: "e_salida_abajo", en: [0, -330], z: -92, rot_y: 0.01, partes: [
        {nombre: "e_sab_f", rect: [-46, -18, 46, 18], color: "#4ad07a", borde: "#1c2a20"}, {nombre: "e_sab_t", rect: [-32, -6, 16, 6], color: "#e8fff0", borde: T0},
        {nombre: "e_sab_halo", circulo: {r: 200, lados: 32}, color: "#60e090", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 200, colores: [[0, "rgba(90,220,140,0.28)"], [1, "rgba(90,220,140,0)"]]}}]});
    l.push(...Array.from({length: 12}, (_, k) => caja("e_techo" + k, 0, TECHO, -50 + k * 100, A * 2 + 20, 10, 100, C.techo)));
    // sombra donde se para la figura (lado derecho del descanso)
    l.push({nombre: "e_sombra", en: [80, Y], z: 1090, partes: [{nombre: "e_so", rect: [-70, -420, 60, 0], color: "rgba(6,7,7,0.7)", borde: T0, degradado: {tipo: "lineal", de: [-70, 0], a: [40, 0], colores: [[0, "rgba(6,7,7,0)"], [1, "rgba(6,7,7,0.75)"]]}}]});
    return l;
}
