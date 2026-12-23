// Enfield: la casa y la calle en 3D (piezas y lugares). Piso en y = 0 (y hacia abajo), z hacia adentro. 1 m = 200 px.
// Reglas del 3D (ver planeacion_enfield.md, fase 1): las paredes se anclan en su CENTRO y van en tramos de ~100;
// un fondo oscuro muy lejos tapa los huecos. `niebla(x, z)` (opcional) da las claves de opacidad de la capa negra
// que oscurece lo lejano.
import {r1, r2, T0, P2, curva, azar} from "./base.mjs";
export const ALTO = 480, NEGRO = "#040507";

// ---------------------------------------------------------------- papeles tapiz (partes en coordenadas de un plano [x0..x1] x [-ALTO..0])
export const TAPICES = {
    pasillo: {base: "#7a5e30", raya: "#8d6e38", rombo: "#5f4824", punto: "#a3864c", moldura: "#4b3720", zocalo: "#3d2a1d", bisel: "#5a4330"},
    sala: {base: "#6a4a30", franja: "#77553a", ovalo: "#8a6644", tallo: "#5c3e26", moldura: "#3e2a1a", zocalo: "#33231a", bisel: "#4e3826"},
    ninas: {base: "#7a8494", flor: "#8e98a8", centro: "#a88c6c", moldura: "#4c4a4a", zocalo: "#4a4646", bisel: "#625e5a"},
};
function tapiz(n, x0, x1, tipo) {
    const c = TAPICES[tipo], p = [{nombre: n + "_f", rect: [x0, -ALTO, x1, 0], color: c.base, borde: T0}], dentro = (x, m = 1) => x > x0 + m && x < x1 - m;
    if (tipo === "pasillo") {
        const w = x1 - x0;
        for (let u = 0; u < w; u += 50) for (const du of [3, 9]) { const x = x0 + u + du; if (dentro(x)) p.push({nombre: `${n}_r${p.length}`, rect: [x, -ALTO + 36, x + 2, -46], color: c.raya, borde: T0}); }
        for (let u = 25, k = 0; u < w; u += 50, k++) { const x = x0 + u; if (!dentro(x, 7)) continue;
            for (let y = -420 + (k % 2 ? 30 : 0); y < -70; y += 60) {
                p.push({nombre: `${n}_d${p.length}`, poligono: [[x, y - 12], [x + 7, y], [x, y + 12], [x - 7, y]], color: c.rombo, borde: T0});
                p.push({nombre: `${n}_o${p.length}`, en: [x, y], circulo: {r: 2, lados: 8}, color: c.punto, borde: T0}); } }
    } else if (tipo === "sala") {
        // franjas anchas con ovalos (flores grandes estilizadas) y un tallo
        for (let x = x0 + 30; x < x1 - 20; x += 90) {
            p.push({nombre: `${n}_fr${p.length}`, rect: [x, -ALTO + 36, x + 34, -46], color: c.franja, borde: T0});
            p.push({nombre: `${n}_ta${p.length}`, rect: [x + 16, -ALTO + 40, x + 18, -50], color: c.tallo, borde: T0});
            for (let y = -400; y < -80; y += 64) p.push({nombre: `${n}_ov${p.length}`, poligono: P2(curva([[x + 17, y - 16], [x + 29, y], [x + 17, y + 16], [x + 5, y]], 3)), color: c.ovalo, borde: T0});
        }
    } else {
        for (let x = x0 + 25, f = 0; x < x1 - 6; x += 50, f++) for (let y = -ALTO + 60 + (f % 2) * 23; y < -60; y += 46) {
            p.push({nombre: `${n}_fl${p.length}`, en: [x, y], circulo: {r: 4.5, lados: 8}, color: c.flor, borde: T0}, {nombre: `${n}_fc${p.length + 1}`, en: [x, y], circulo: {r: 1.6, lados: 6}, color: c.centro, borde: T0}); }
    }
    p.push({nombre: n + "_m", rect: [x0, -ALTO + 28, x1, -ALTO + 36], color: c.moldura, borde: T0},
        {nombre: n + "_z", rect: [x0, -46, x1, 0], color: c.zocalo, borde: T0}, {nombre: n + "_b", rect: [x0, -48, x1, -43], color: c.bisel, borde: T0});
    return p;
}

// ---------------------------------------------------------------- piezas
// tramo de pared lateral (carton girado 90: se extiende hacia +z), anclado en su centro
export function pared(n, x, z0, largo, {tipo = "pasillo", niebla = null, extra = []} = {}) {
    const h = largo / 2, p = [...tapiz(n, -h, h, tipo), ...extra];
    if (niebla) p.push({nombre: n + "_n", rect: [-h, -ALTO, h, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z0 + h)}});
    return {nombre: n, en: [r1(x), 0], z: r1(z0 + h), rot_y: 90, partes: p};
}
export const tramos = (n, x, z0, z1, o = {}, paso = 100) => { const l = []; for (let z = z0; z < z1; z += paso) l.push(pared(`${n}${l.length}`, x, z, Math.min(paso, z1 - z), o)); return l; };
// pared de frente (mira a la camara), anclada en su centro x
export function frente(n, x, z, ancho, {tipo = "pasillo", niebla = null, extra = []} = {}) {
    const h = ancho / 2, p = [...tapiz(n, -h, h, tipo), ...extra];
    if (niebla) p.push({nombre: n + "_n", rect: [-h, -ALTO, h, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z)}});
    return {nombre: n, en: [r1(x), 0], z: r1(z), partes: p};
}
export const caja = (nombre, x, y, z, ancho, alto, fondo, color, extra = {}) => ({nombre, en: [r1(x), r1(y)], z: r1(z), solido: {tipo: "caja", ancho, alto, fondo}, color, ...extra});
export const techo = (n, x, z0, z1, ancho, color = "#5e594f") => Array.from({length: Math.ceil((z1 - z0) / 100)}, (_, i) => { const f = Math.min(100, z1 - z0 - i * 100); return caja(n + i, x, -ALTO, z0 + i * 100 + f / 2, ancho, 12, f, color); });
export const fondoNegro = (n = "negro", x = 0) => ({nombre: n, en: [x, 3000], z: 4000, partes: [{nombre: n + "_f", rect: [-9000, -12000, 9000, 6000], color: "#07080b", borde: T0}]});

// hoja de puerta con bisagra en el ancla; rot_y 90 = cerrada (a lo largo de la pared hacia +z). Tableros en relieve y vetas
export function puerta(n, x, z, claves, {ancho = 160, alto = 400, niebla = null, C = {hoja: "#b9a986", sombra: "#8a7b5c", luz: "#d3c4a2", veta: "#a49372"}} = {}) {
    const p = [{nombre: n + "_h", rect: [0, -alto, ancho, 0], color: C.hoja, borde: "#4e3f28"}];
    const tablero = (i, x0, y0, x1, y1) => {
        p.push({nombre: `${n}_t${i}a`, rect: [x0, y0, x1, y1], color: C.sombra, borde: T0}, {nombre: `${n}_t${i}b`, rect: [x0 + 5, y0 + 5, x1 - 5, y1 - 5], color: C.hoja, borde: T0},
            {nombre: `${n}_t${i}c`, rect: [x0, y0, x1, y0 + 3], color: C.luz, borde: T0}, {nombre: `${n}_t${i}d`, rect: [x0, y0, x0 + 3, y1], color: C.luz, borde: T0});
        for (let k = 0; k < 3; k++) { const vx = x0 + 14 + k * (x1 - x0 - 28) / 2; p.push({nombre: `${n}_t${i}v${k}`, poligono: P2([[vx, y0 + 12], [vx + 1.6, y0 + 12], [vx + 4, (y0 + y1) / 2], [vx + 1.4, y1 - 12], [vx - 0.2, y1 - 12], [vx + 2.4, (y0 + y1) / 2]]), color: C.veta, borde: T0}); }
    };
    tablero(1, 18, -alto + 20, ancho - 18, -alto + 170); tablero(2, 18, -alto + 195, ancho - 18, -30);
    p.push({nombre: n + "_pl", rect: [ancho - 30, -214, ancho - 14, -166], color: "#8f7434", borde: "#4a3a18"},
        {nombre: n + "_p", en: [ancho - 22, -194], circulo: {r: 8, lados: 14}, color: "#c9a24a", borde: "#5a4418"},
        {nombre: n + "_pb", en: [ancho - 24, -197], circulo: {r: 3, lados: 8}, color: "#f0d690", borde: T0},
        {nombre: n + "_cl", rect: [ancho - 23.5, -180, ancho - 20.5, -172], color: "#1a1408", borde: T0});
    if (niebla) p.push({nombre: n + "_n", rect: [0, -alto, ancho, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z + ancho / 2)}});
    return {nombre: n, en: [r1(x), 0], z: r1(z), rot_y: claves.rot_y[0][1], claves, partes: p};
}
// marco de puerta con moldura, en una pared lateral (rot 90) o de frente (rot 0)
export const marco = (n, x, z, {ancho = 160, alto = 400, rot = 90, niebla = null} = {}) => ({nombre: n, en: [r1(x), 0], z: r1(rot ? z + ancho / 2 : z), ...(rot ? {rot_y: rot} : {}), partes: [
    {nombre: n + "_m1", rect: [-ancho / 2 - 16, -alto - 18, -ancho / 2, 0], color: "#5a4630", borde: T0}, {nombre: n + "_m2", rect: [ancho / 2, -alto - 18, ancho / 2 + 16, 0], color: "#5a4630", borde: T0},
    {nombre: n + "_m3", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, -alto], color: "#5a4630", borde: T0},
    {nombre: n + "_m4", rect: [-ancho / 2 - 16, -alto - 18, -ancho / 2 - 12, 0], color: "#77603f", borde: T0}, {nombre: n + "_m5", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, -alto - 14], color: "#77603f", borde: T0},
    ...(niebla ? [{nombre: n + "_n", rect: [-ancho / 2 - 16, -alto - 18, ancho / 2 + 16, 0], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z + ancho / 2)}}] : [])]});

// silla de cocina de madera (la que se mueve)
export function silla(n, x, z, claves = {}, {rot = 0} = {}) {
    const P = "#6e4a2c", pata = (i, dx, dz) => ({nombre: `${n}_p${i}`, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 10, alto: 92, fondo: 10}, color: P});
    return {nombre: n, en: [r1(x), 0], z: r1(z), ...(rot ? {rot_y: rot} : {}), claves, partes: [
        pata(1, -36, -36), pata(2, 36, -36), pata(3, -36, 36), pata(4, 36, 36),
        {nombre: n + "_tr", en: [0, -30], z: -36, solido: {tipo: "caja", ancho: 72, alto: 5, fondo: 5}, color: P},
        {nombre: n + "_a", en: [0, -92], solido: {tipo: "caja", ancho: 86, alto: 10, fondo: 86}, color: "#86603e"},
        {nombre: n + "_e1", en: [-36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_e2", en: [36, -102], z: 38, solido: {tipo: "caja", ancho: 10, alto: 100, fondo: 10}, color: P},
        {nombre: n + "_r", en: [0, -170], z: 38, solido: {tipo: "caja", ancho: 82, alto: 30, fondo: 8}, color: "#86603e"},
        {nombre: n + "_r2", en: [0, -130], z: 38, solido: {tipo: "caja", ancho: 72, alto: 8, fondo: 6}, color: P}]};
}
// cuadro colgado en una pared lateral (rot 90)
export const cuadro = (n, x, y, z, {w = 90, h = 120, claves, niebla = null, pivote} = {}) => ({nombre: n, en: [r1(x), y], z: r1(z), rot_y: 90, ...(pivote ? {pivote} : {}), ...(claves ? {claves} : {}), partes: [
    {nombre: n + "_m", rect: [0, -h / 2, w, h / 2], color: "#3a2a1a", borde: T0}, {nombre: n + "_ml", rect: [0, -h / 2, w, -h / 2 + 4], color: "#6a5232", borde: T0},
    {nombre: n + "_f", rect: [8, -h / 2 + 8, w - 8, h / 2 - 8], color: "#4f6a5a", borde: T0}, {nombre: n + "_s", rect: [8, -h / 2 + 8, w - 8, 10], color: "#6c8478", borde: T0},
    {nombre: n + "_c", poligono: [[8, h / 2 - 8], [w * 0.33, 10], [w * 0.55, 30], [w - 8, -10], [w - 8, h / 2 - 8]], color: "#2e3e36", borde: T0},
    ...(niebla ? [{nombre: n + "_n", rect: [0, -h / 2, w, h / 2], color: NEGRO, borde: T0, claves: {opacidad: niebla(x, z + w / 2)}}] : [])]});
// ventana (partes de un plano): vidrio de noche, cruz, cortinas
export const ventana = (n, cx, y0, y1, w, {cortina = "#6b2f26", luna = false, lit = null} = {}) => [
    {nombre: n + "_v", rect: [cx - w / 2, y0, cx + w / 2, y1], color: "#1d2a44", borde: "#3a2a1a", degradado: {tipo: "lineal", de: [0, y0], a: [0, y1], colores: lit ? [[0, lit[0]], [1, lit[1]]] : [[0, "#2c3e62"], [1, "#141c30"]]}},
    ...(luna ? [{nombre: n + "_lu", en: [cx + w * 0.2, y0 + 34], circulo: {r: 9, lados: 16}, color: "#e8eef8", borde: T0, mezcla: "suma"}] : []),
    {nombre: n + "_vx", rect: [cx - 3, y0, cx + 3, y1], color: "#2e2216", borde: T0}, {nombre: n + "_vy", rect: [cx - w / 2, (y0 + y1) / 2 - 3, cx + w / 2, (y0 + y1) / 2 + 3], color: "#2e2216", borde: T0},
    {nombre: n + "_c1", poligono: P2([[cx - w / 2 - 20, y0 - 15], [cx - w / 2 + 18, y0 - 15], [cx - w / 2 + 8, (y0 + y1) / 2], [cx - w / 2 + 16, y1 + 15], [cx - w / 2 - 22, y1 + 15]]), color: cortina, borde: T0},
    {nombre: n + "_c2", poligono: P2([[cx + w / 2 + 20, y0 - 15], [cx + w / 2 - 18, y0 - 15], [cx + w / 2 - 8, (y0 + y1) / 2], [cx + w / 2 - 16, y1 + 15], [cx + w / 2 + 22, y1 + 15]]), color: cortina, borde: T0},
    {nombre: n + "_cr", rect: [cx - w / 2 - 28, y0 - 22, cx + w / 2 + 28, y0 - 15], color: "#3a2a1a", borde: T0}];
// polvo: motas 3D chiquitas que titilan (regla 13); `cerca(x, z, t)` 0..1 las apaga junto a la camara
export function nube(n, x0, x1, za, zb, cuantas, {pista, cerca = null, sem = 19}) {
    const z2 = azar(sem), partes = [];
    for (let i = 0; i < cuantas; i++) {
        const x = x0 + z2() * (x1 - x0), y = -60 - z2() * 400, zz = za + z2() * (zb - za), r = 0.5 + z2() * 0.45, per = 1800 + z2() * 2600, fase = z2() * 6.28, dx = (z2() - 0.5) * 30, dy = 8 + z2() * 20;
        partes.push({nombre: `${n}_${i}`, en: [r1(x), r1(y)], z: r1(zz - (za + zb) / 2), circulo: {r: r2(r), lados: 6}, color: "#f6f1e6", borde: T0, mezcla: "suma",
            claves: {x: [[0, r1(x), "suave"], [per, r1(x + dx), "suave"], [per * 2, r1(x), "suave"], [per * 3, r1(x + dx * 0.6)]], y: [[0, r1(y), "lineal"], [60000, r1(y + dy * 3)]],
                opacidad: pista((t) => (cerca ? cerca(x, zz, t) : 1) * (0.04 + 0.26 * Math.max(0, Math.sin(t / per * 6.28 + fase)) ** 2), 100, 200)}});
    }
    return {nombre: n, en: [r1((x0 + x1) / 2), 0], z: r1((za + zb) / 2), partes};
}

// ================================================================ LUGARES (cada uno con su origen ox en x)
// ---------------------------------------------------------------- pasillo: de z -300 a 1000; puerta del cuarto a la derecha (z 420..580), otra a la izquierda (z 700..860)
export const PASILLO = {ancho: 120, PD: {z: 420, an: 160}, PI: {z: 700, an: 160}};
export function pasillo({ox = 0, niebla = null, cuadroClaves} = {}) {
    const A = PASILLO.ancho, {PD, PI} = PASILLO, o = {niebla};
    return [
        {nombre: "alfombra", en: [ox, 0], z: -300, solido: {tipo: "suelo", ancho: A * 2, fondo: 1300, cuadros: 26, colores: ["#4e3222", "#563726"]}, color: "#523424"},
        ...techo("techo", ox, -300, 1000, A * 2 + 20),
        ...tramos("pi", ox - A, -300, PI.z, o), ...tramos("pi_b", ox - A, PI.z + PI.an, 1000, o),
        ...tramos("pd", ox + A, -300, PD.z, o), ...tramos("pd_b", ox + A, PD.z + PD.an, 1000, o),
        frente("fondo", ox, 1000, A * 2, {niebla, extra: ventana("fondo_w", 0, -370, -210, 104, {luna: true})}),
        {nombre: "fondo_brillo", en: [ox, -290], z: 990, partes: [{nombre: "fondo_br", circulo: {r: 120, lados: 30}, color: "#8aa6d8", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, 0], radio: 120, colores: [[0, "rgba(120,150,210,0.22)"], [1, "rgba(80,110,180,0)"]]}}]},
        marco("marco_d", ox + A - 1, PD.z, {niebla}), marco("marco_i", ox - A + 1, PI.z, {niebla}),
        // cuarto de la izquierda (a oscuras)
        {nombre: "i_piso", en: [ox - 370, 0], z: 600, solido: {tipo: "suelo", ancho: 500, fondo: 400}, color: "#2a221c"},
        ...techo("i_techo", ox - 370, 600, 1000, 500, "#24221f"),
        {nombre: "i_izq", en: [ox - 620, 0], z: 800, rot_y: 90, partes: [{nombre: "i_izq_f", rect: [-200, -ALTO, 200, 0], color: "#1e1a16", borde: T0}]},
        {nombre: "i_fondo", en: [ox - 370, 0], z: 1000, partes: [{nombre: "i_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#1a1714", borde: T0}]},
        // mesita con telefono de disco
        {nombre: "mesita", en: [ox - A + 30, 0], z: 120, partes: [
            {nombre: "me_t", en: [0, -142], solido: {tipo: "caja", ancho: 56, alto: 8, fondo: 76}, color: "#6a4a30"},
            ...[[-22, -30], [22, -30], [-22, 30], [22, 30]].map(([dx, dz], i) => ({nombre: "me_p" + i, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 6, alto: 142, fondo: 6}, color: "#553a24"})),
            {nombre: "me_c", en: [0, -100], solido: {tipo: "caja", ancho: 50, alto: 22, fondo: 70}, color: "#5e4129"}]},
        {nombre: "telefono", en: [ox - A + 30, -150], z: 140, partes: [
            {nombre: "tel_b", poligono: [[-20, 0], [20, 0], [16, -22], [-16, -22]], color: "#2a2422", borde: T0},
            {nombre: "tel_d", en: [0, -12], circulo: {r: 9, lados: 14}, color: "#d8d0c0", borde: T0}, {nombre: "tel_dc", en: [0, -12], circulo: {r: 3, lados: 8}, color: "#2a2422", borde: T0},
            {nombre: "tel_a", poligono: [[-24, -24], [24, -24], [22, -32], [-22, -32]], color: "#2a2422", borde: T0}]},
        {nombre: "radiador", en: [ox - A + 12, -24], z: 400, partes: [
            ...Array.from({length: 9}, (_, i) => ({nombre: "ra" + i, en: [0, 0], z: -48 + i * 12, solido: {tipo: "caja", ancho: 14, alto: 104, fondo: 7}, color: "#b4ab98"})),
            {nombre: "ra_t", en: [0, -100], solido: {tipo: "caja", ancho: 10, alto: 6, fondo: 104}, color: "#a29a88"}]},
        lampara("lampara", ox, 300),
        {nombre: "interruptor", en: [ox + A - 1.5, -250], z: 395, rot_y: 90, partes: [{nombre: "int_p", rect: [-11, -18, 11, 18], color: "#d6ccb4", borde: "#6a5e48"}, {nombre: "int_t", rect: [-3, -8, 3, 4], color: "#8a7e66", borde: T0}]},
        cuadro("cuadro", ox + A - 2, -300, 240, {niebla, pivote: [45, 0], claves: cuadroClaves ? {rotacion: cuadroClaves} : undefined}),
        {nombre: "cuadro2", en: [ox - A + 2, -310], z: 20, rot_y: 90, partes: [
            {nombre: "cu2_m", rect: [-40, -50, 40, 50], color: "#2e2418", borde: T0}, {nombre: "cu2_f", rect: [-33, -43, 33, 43], color: "#a89c84", borde: T0},
            {nombre: "cu2_o", en: [0, -6], circulo: {r: 20, lados: 16}, color: "#5a4a3a", borde: T0}, {nombre: "cu2_h", rect: [-20, 14, 20, 40], color: "#5a4a3a", borde: T0},
            ...(niebla ? [{nombre: "cu2_n", rect: [-40, -50, 40, 50], color: NEGRO, borde: T0, claves: {opacidad: niebla(ox - A, 20)}}] : [])]},
    ];
}
export const lampara = (n, x, z, y = -400) => ({nombre: n, en: [r1(x), y], z, partes: [
    {nombre: n + "_c", en: [0, -26], solido: {tipo: "caja", ancho: 3, alto: 54, fondo: 3}, color: "#2a2622"},
    {nombre: n + "_p", en: [0, 0], solido: {tipo: "cilindro", radio: 34, alto: 26, lados: 14}, color: "#a58a5c"},
    {nombre: n + "_f", en: [0, 4], solido: {tipo: "esfera", radio: 9, divisiones: 8}, color: "#d8d2c0"}]});

// ---------------------------------------------------------------- cuarto chico (el de la prueba): a la derecha del pasillo, x 120..620, z 380..780
export function cuartoChico({ox = 0} = {}) {
    const flores = (n, w) => tapiz(n, -w / 2, w / 2, "ninas").slice(1, -3);
    return [
        {nombre: "c_piso", en: [ox + 370, 0], z: 380, solido: {tipo: "suelo", ancho: 500, fondo: 400, cuadros: 14, colores: ["#5a4a3a", "#544536"]}, color: "#574738"},
        {nombre: "c_fondo", en: [ox + 370, 0], z: 780, partes: [{nombre: "c_fondo_f", rect: [-250, -ALTO, 250, 0], color: "#333840", borde: T0}, ...flores("c_fo", 500),
            {nombre: "c_fondo_z", rect: [-250, -40, 250, 0], color: "#3c3a3a", borde: T0}]},
        ...techo("c_techo", ox + 370, 380, 780, 500, "#4c5058"),
        {nombre: "c_der", en: [ox + 620, 0], z: 580, rot_y: 90, partes: [{nombre: "c_der_f", rect: [-200, -ALTO, 200, 0], color: "#30353e", borde: T0}, ...flores("c_de", 400),
            {nombre: "c_ven", rect: [-90, -380, 90, -170], color: "#9fb4d6", borde: "#2c2a2a", mezcla: "pantalla"},
            {nombre: "c_ven_x", rect: [-4, -380, 4, -170], color: "#2c2a2a", borde: T0}, {nombre: "c_ven_y", rect: [-90, -279, 90, -271], color: "#2c2a2a", borde: T0},
            {nombre: "c_cort1", poligono: [[-112, -392], [-80, -392], [-88, -280], [-80, -160], [-116, -160]], color: "#5c6a5a", borde: T0},
            {nombre: "c_cort2", poligono: [[112, -392], [80, -392], [88, -280], [80, -160], [116, -160]], color: "#5c6a5a", borde: T0},
            {nombre: "c_der_z", rect: [-200, -40, 200, 0], color: "#3c3a3a", borde: T0}]},
        {nombre: "c_luna", en: [ox + 560, -300], z: 600, rot_y: 90, partes: [{nombre: "c_luna_h", poligono: [[-120, -60], [120, -60], [200, 300], [-200, 300]], color: "#9fb4d6", borde: T0, mezcla: "suma",
            degradado: {tipo: "lineal", de: [0, -60], a: [0, 300], colores: [[0, "rgba(150,175,220,0.16)"], [1, "rgba(150,175,220,0)"]]}}]},
        cama("cama", ox + 530, 470, {rot: 0}),
        {nombre: "comoda", en: [ox + 200, 0], z: 740, partes: [{nombre: "co_c", solido: {tipo: "caja", ancho: 120, alto: 150, fondo: 50}, color: "#5e4632"},
            ...[0, 1, 2].map((i) => ({nombre: "co_j" + i, en: [0, -20 - i * 46], z: -26, solido: {tipo: "caja", ancho: 108, alto: 36, fondo: 2}, color: "#6a5038"}))]},
    ];
}
// cama individual (cabecera hacia -z si rot 0), con colcha y almohada
export const cama = (n, x, z, {rot = 0, colcha = "#7c6a8c"} = {}) => ({nombre: n, en: [r1(x), 0], z: r1(z), ...(rot ? {rot_y: rot} : {}), partes: [
    {nombre: n + "_b", solido: {tipo: "caja", ancho: 110, alto: 50, fondo: 200}, color: "#5a4a3a"},
    {nombre: n + "_c", en: [0, -50], z: 12, solido: {tipo: "caja", ancho: 118, alto: 16, fondo: 176}, color: colcha},
    {nombre: n + "_cd", en: [0, -48], z: 12, solido: {tipo: "caja", ancho: 122, alto: 30, fondo: 170}, color: colcha},
    {nombre: n + "_a", en: [0, -50], z: -78, solido: {tipo: "caja", ancho: 84, alto: 18, fondo: 36}, color: "#d0c8b8"},
    {nombre: n + "_k", en: [0, 0], z: -104, solido: {tipo: "caja", ancho: 116, alto: 130, fondo: 10}, color: "#4e3e2e"}]});

// ---------------------------------------------------------------- sala: x -300..300, z 0..520 (la camara entra por z < 0)
export function sala({ox = 0, niebla = null, sillaClaves = {}, sillaEn = [-40, 300]} = {}) {
    const W = 300, Z = 520, o = {tipo: "sala", niebla};
    // puerta al fondo a la izquierda, iluminada desde el pasillo (ahi se para la madre en penumbra)
    const puertaLuz = [{nombre: "sf_pm", rect: [-226, -418, -134, 0], color: "#4a3520", borde: T0},
        {nombre: "sf_pl", rect: [-216, -408, -144, 0], color: "#c4955a", borde: T0, degradado: {tipo: "lineal", de: [0, -408], a: [0, 0], colores: [[0, "#8c6438"], [0.5, "#c4955a"], [1, "#6e4c2a"]]}}];
    // chimenea: marco, boca negra, repisa con reloj y adornos, espejo
    const chim = [{nombre: "sf_ch", rect: [-110, -150, 110, 0], color: "#7a6a58", borde: "#3e3428"}, {nombre: "sf_cb", rect: [-62, -100, 62, 0], color: "#0e0b09", borde: "#2a2018"},
        {nombre: "sf_cr", rect: [-50, -40, 50, -8], color: "#2a1c14", borde: T0}, {nombre: "sf_ca", rect: [-36, -36, 36, -12], color: "#5a2a14", borde: T0},
        {nombre: "sf_ce", rect: [-80, -330, 80, -190], color: "#3c4248", borde: "#6a5232", degradado: {tipo: "lineal", de: [-80, -330], a: [80, -190], colores: [[0, "#58606a"], [0.5, "#30363c"], [1, "#4a525a"]]}}];
    return [
        {nombre: "s_piso", en: [ox, 0], z: 0, solido: {tipo: "suelo", ancho: W * 2, fondo: Z, cuadros: 20, colores: ["#3e2c1e", "#43301f"]}, color: "#402e1f"},
        {nombre: "s_alfombra", en: [ox + 20, -1], z: 160, solido: {tipo: "suelo", ancho: 340, fondo: 250, cuadros: 8, colores: ["#6a2e22", "#5e2a20"]}, color: "#642c21"},
        ...techo("s_techo", ox, 0, Z, W * 2 + 20, "#5a5248"),
        frente("s_fondo_i", ox - 200, Z, 200, {...o, extra: puertaLuz.map((p) => ({...p, ...(p.rect ? {rect: [p.rect[0] + 200, p.rect[1], p.rect[2] + 200, p.rect[3]]} : {})}))}),
        frente("s_fondo_c", ox + 50, Z, 300, {...o, extra: chim}),
        frente("s_fondo_d", ox + 250, Z, 100, o),
        ...tramos("s_izq", ox - W, 0, Z, o), ...tramos("s_der", ox + W, 0, Z, {...o, extra: []}),
        {nombre: "s_vent", en: [ox + W - 1, 0], z: 300, rot_y: 90, partes: ventana("s_ve", 0, -380, -170, 150, {cortina: "#8a4a1e"})},
        // repisa de la chimenea con reloj y dos adornos
        caja("s_repisa", ox + 50, -150, Z - 26, 250, 10, 44, "#5c4632"),
        {nombre: "s_reloj", en: [ox + 50, -160], z: Z - 30, partes: [{nombre: "s_rel_c", poligono: P2(curva([[-26, 0], [-26, -40], [0, -58], [26, -40], [26, 0]], 4)), color: "#4a3220", borde: "#2a1a10"},
            {nombre: "s_rel_e", en: [0, -32], circulo: {r: 14, lados: 18}, color: "#e0d6c0", borde: "#2a1a10"}, {nombre: "s_rel_a", rect: [-1, -42, 1, -32], color: "#1a1410", borde: T0}, {nombre: "s_rel_b", poligono: [[0, -33], [9, -30], [9, -29], [0, -31]], color: "#1a1410", borde: T0}]},
        {nombre: "s_adorno1", en: [ox - 30, -160], z: Z - 30, solido: {tipo: "cilindro", radio: 8, alto: 30, lados: 10}, color: "#2e5a6a"},
        {nombre: "s_adorno2", en: [ox + 140, -160], z: Z - 30, solido: {tipo: "cilindro", radio: 9, alto: 22, lados: 10}, color: "#8a6a3a"},
        // sofa contra la pared izquierda, mirando a +x
        {nombre: "s_sofa", en: [ox - 240, 0], z: 260, partes: [
            {nombre: "so_b", solido: {tipo: "caja", ancho: 100, alto: 42, fondo: 250}, color: "#7a4a22"},
            {nombre: "so_c1", en: [8, -42], z: -60, solido: {tipo: "caja", ancho: 84, alto: 16, fondo: 118}, color: "#9a6030"},
            {nombre: "so_c2", en: [8, -42], z: 60, solido: {tipo: "caja", ancho: 84, alto: 16, fondo: 118}, color: "#9a6030"},
            {nombre: "so_r", en: [-40, -42], solido: {tipo: "caja", ancho: 24, alto: 74, fondo: 250}, color: "#86522a"},
            {nombre: "so_a1", en: [0, -42], z: -116, solido: {tipo: "caja", ancho: 100, alto: 34, fondo: 22}, color: "#86522a"},
            {nombre: "so_a2", en: [0, -42], z: 116, solido: {tipo: "caja", ancho: 100, alto: 34, fondo: 22}, color: "#86522a"},
            {nombre: "so_k", en: [10, -58], z: -30, solido: {tipo: "caja", ancho: 40, alto: 40, fondo: 14}, color: "#c08a3a"}]},
        // sillon junto a la ventana, mirando a -x
        {nombre: "s_sillon", en: [ox + 220, 0], z: 150, partes: [
            {nombre: "si_b", solido: {tipo: "caja", ancho: 100, alto: 42, fondo: 110}, color: "#5a4a36"},
            {nombre: "si_c", en: [-6, -42], solido: {tipo: "caja", ancho: 84, alto: 16, fondo: 90}, color: "#6a5840"},
            {nombre: "si_r", en: [40, -42], solido: {tipo: "caja", ancho: 22, alto: 80, fondo: 110}, color: "#5e4e38"},
            {nombre: "si_a1", en: [0, -42], z: -48, solido: {tipo: "caja", ancho: 100, alto: 30, fondo: 16}, color: "#5e4e38"},
            {nombre: "si_a2", en: [0, -42], z: 48, solido: {tipo: "caja", ancho: 100, alto: 30, fondo: 16}, color: "#5e4e38"}]},
        // mesa de centro
        {nombre: "s_mesa", en: [ox + 30, 0], z: 270, partes: [
            {nombre: "sm_t", en: [0, -42], solido: {tipo: "caja", ancho: 150, alto: 6, fondo: 76}, color: "#5a3a22"},
            ...[[-66, -30], [66, -30], [-66, 30], [66, 30]].map(([dx, dz], i) => ({nombre: "sm_p" + i, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 6, alto: 42, fondo: 6}, color: "#4a2e1a"})),
            {nombre: "sm_c", en: [-30, -48], z: -6, solido: {tipo: "cilindro", radio: 7, alto: 9, lados: 10}, color: "#d8d0c0"}]},
        // televisor de mueble en la esquina del fondo a la derecha
        {nombre: "s_tv", en: [ox + 200, 0], z: 450, partes: [
            {nombre: "tv_m", solido: {tipo: "caja", ancho: 120, alto: 96, fondo: 62}, color: "#5a3c24"},
            ...[[-52, -24], [52, -24]].map(([dx, dz], i) => ({nombre: "tv_p" + i, en: [dx, 0], z: dz, solido: {tipo: "caja", ancho: 6, alto: 6, fondo: 6}, color: "#2a1a10"})),
            {nombre: "tv_a1", en: [-14, -96], solido: {tipo: "caja", ancho: 2, alto: 70, fondo: 2}, color: "#9a9a98", rotacion: -24},
            {nombre: "tv_a2", en: [14, -96], solido: {tipo: "caja", ancho: 2, alto: 70, fondo: 2}, color: "#9a9a98", rotacion: 24}]},
        {nombre: "s_tv_p", en: [ox + 186, -50], z: 418.5, partes: [{nombre: "tv_s", rect: [-38, -34, 38, 30], color: "#2a3430", borde: "#1a1410", degradado: {tipo: "radial", centro: [-10, -12], radio: 60, colores: [[0, "#4a5650"], [1, "#1e2624"]]}},
            {nombre: "tv_b1", en: [50, -18], circulo: {r: 5, lados: 10}, color: "#c8b890", borde: T0}, {nombre: "tv_b2", en: [50, 2], circulo: {r: 5, lados: 10}, color: "#c8b890", borde: T0}]},
        // lampara de pie en la esquina del fondo a la izquierda
        {nombre: "s_lpie", en: [ox - 250, 0], z: 470, partes: [{nombre: "lp_b", solido: {tipo: "cilindro", radio: 18, alto: 6, lados: 12}, color: "#3a3028"},
            {nombre: "lp_p", solido: {tipo: "caja", ancho: 4, alto: 300, fondo: 4}, color: "#8a7a5a"},
            {nombre: "lp_s", en: [0, -300], solido: {tipo: "cilindro", radio: 34, alto: 44, lados: 14}, color: "#c8a870"}]},
        lampara("s_lamp", ox, 260),
        silla("silla", ox + sillaEn[0], sillaEn[1], sillaClaves, {rot: 20}),
    ];
}

// ---------------------------------------------------------------- cuarto de las ninas: x -280..280, z 0..480 (la camara entra por z < 0)
export function cuartoNinas({ox = 0, niebla = null, juguetes = true} = {}) {
    const W = 280, Z = 480, o = {tipo: "ninas", niebla}, z3 = azar(5), J = [];
    if (juguetes) {
        const colores = ["#b8322a", "#2a5aa8", "#e0b828", "#2e8a44", "#e8e2d6"];
        for (let i = 0; i < 14; i++) { const x = (z3() - 0.5) * 300, z = 120 + z3() * 260, c = colores[i % 5], g = Math.round(z3() * 90);
            J.push({nombre: "lego" + i, en: [r1(ox + x), 0], z: r1(z), rot_y: g, partes: [{nombre: `lego${i}_b`, solido: {tipo: "caja", ancho: 16, alto: 10, fondo: 8}, color: c},
                {nombre: `lego${i}_s1`, en: [-4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}, {nombre: `lego${i}_s2`, en: [4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}]}); }
        for (let i = 0; i < 7; i++) J.push({nombre: "canica" + i, en: [r1(ox + (z3() - 0.5) * 280), 0], z: r1(100 + z3() * 280), solido: {tipo: "esfera", radio: 4, divisiones: 6}, color: ["#5a9ab8", "#c84a3a", "#4aa86a", "#d8c44a"][i % 4]});
    }
    return [
        {nombre: "n_piso", en: [ox, 0], z: 0, solido: {tipo: "suelo", ancho: W * 2, fondo: Z, cuadros: 16, colores: ["#5c5048", "#564a42"]}, color: "#595048"},
        {nombre: "n_alfombra", en: [ox, -1], z: 140, solido: {tipo: "suelo", ancho: 180, fondo: 220}, color: "#6a7a5a"},
        ...techo("n_techo", ox, 0, Z, W * 2 + 20, "#5e626a"),
        frente("n_fondo", ox, Z, W * 2, {...o, extra: ventana("n_ve", 0, -390, -180, 160, {cortina: "#a8a070", luna: true})}),
        ...tramos("n_izq", ox - W, 0, Z, o), ...tramos("n_der", ox + W, 0, Z, o),
        {nombre: "n_luna", en: [ox, -280], z: Z - 10, partes: [{nombre: "n_lu_h", poligono: [[-90, -100], [90, -100], [190, 280], [-190, 280]], color: "#9fb4d6", borde: T0, mezcla: "suma",
            degradado: {tipo: "lineal", de: [0, -100], a: [0, 280], colores: [[0, "rgba(150,175,220,0.14)"], [1, "rgba(150,175,220,0)"]]}}]},
        cama("n_cama1", ox - 190, 360, {rot: 180, colcha: "#8a5a7a"}), cama("n_cama2", ox + 190, 360, {rot: 180, colcha: "#5a7a8a"}),
        {nombre: "n_mesita", en: [ox, 0], z: 440, partes: [{nombre: "nm_c", solido: {tipo: "caja", ancho: 60, alto: 70, fondo: 44}, color: "#6a5038"},
            {nombre: "nm_l", en: [0, -70], solido: {tipo: "cilindro", radio: 9, alto: 30, lados: 10}, color: "#c8b890"}, {nombre: "nm_s", en: [0, -100], solido: {tipo: "cilindro", radio: 20, alto: 22, lados: 12}, color: "#e0c890"}]},
        {nombre: "n_ropero", en: [ox - W + 32, 0], z: 90, partes: [{nombre: "nr_c", solido: {tipo: "caja", ancho: 60, alto: 330, fondo: 140}, color: "#5a4230"}]},
        {nombre: "n_ropero_f", en: [ox - W + 63, 0], z: 90, rot_y: 90, partes: [{nombre: "nr_p1", rect: [-66, -320, -3, -10], color: "#664a36", borde: "#3e2c1e"}, {nombre: "nr_p2", rect: [3, -320, 66, -10], color: "#664a36", borde: "#3e2c1e"},
            {nombre: "nr_t1", en: [-8, -170], circulo: {r: 3, lados: 8}, color: "#c9a24a", borde: T0}, {nombre: "nr_t2", en: [8, -170], circulo: {r: 3, lados: 8}, color: "#c9a24a", borde: T0}]},
        lampara("n_lamp", ox, 220),
        ...J,
    ];
}
// escoba apoyada (o en la mano de una sombra): palo + cepillo
export const escoba = (n, x, z, {y = 0, rot = 0, claves} = {}) => ({nombre: n, en: [r1(x), y], z, ...(rot ? {rotacion: rot} : {}), ...(claves ? {claves} : {}), pivote: [0, 0], partes: [
    {nombre: n + "_p", rect: [-3, -300, 3, -40], color: "#8a6a40", borde: "#4a3a20"},
    {nombre: n + "_c", poligono: [[-8, -42], [8, -42], [22, 0], [-22, 0]], color: "#b89a5a", borde: "#5a4a2a"},
    {nombre: n + "_a", rect: [-9, -50, 9, -38], color: "#7a2a22", borde: T0},
    ...Array.from({length: 6}, (_, i) => ({nombre: `${n}_f${i}`, poligono: [[-6 + i * 2.4, -38], [-5 + i * 2.4, -38], [-18 + i * 7, 0], [-19.5 + i * 7, 0]], color: "#8a7040", borde: T0}))]});

// ---------------------------------------------------------------- calle de noche: vereda en x -60..60 a lo largo de z; casas a la derecha (fachada en x 200)
export const CALLE = {fachada: 200, ancho: 280, casas: 8, objetivo: 5};
export function calle({ox = 0, niebla = null} = {}) {
    const {fachada: FX, ancho: W, casas: N, objetivo: OB} = CALLE, L = [];
    const LAD = {base: "#5a3a2e", junta: "#4a2e24", claro: "#6a4636", piedra: "#8a8070"};
    L.push({nombre: "cielo", en: [ox, 2000], z: 5000, partes: [{nombre: "cielo_f", rect: [-9000, -14000, 9000, 4000], color: "#0c1220", borde: T0, degradado: {tipo: "lineal", de: [0, -9000], a: [0, 0], colores: [[0, "#05070e"], [1, "#1a2236"]]}},
        {nombre: "cielo_l", en: [-1400, -3600], circulo: {r: 90, lados: 24}, color: "#d8e0ec", borde: T0}, {nombre: "cielo_lh", en: [-1400, -3600], circulo: {r: 300, lados: 30}, color: "#8ea0c0", borde: T0, mezcla: "suma",
            degradado: {tipo: "radial", centro: [0, 0], radio: 300, colores: [[0, "rgba(150,170,210,0.25)"], [1, "rgba(150,170,210,0)"]]}}]});
    L.push({nombre: "vereda", en: [ox + 30, 0], z: -200, solido: {tipo: "suelo", ancho: 180, fondo: N * W + 400, cuadros: 30, colores: ["#3a3a3c", "#343436"]}, color: "#383839"},
        {nombre: "jardin", en: [ox + 160, 0], z: -200, solido: {tipo: "suelo", ancho: 80, fondo: N * W + 400}, color: "#1e2a1c"},
        {nombre: "calzada", en: [ox - 340, 0], z: -200, solido: {tipo: "suelo", ancho: 560, fondo: N * W + 400}, color: "#1c1d20"},
        ...Array.from({length: Math.ceil((N * W + 400) / 200)}, (_, i) => caja("cordon" + i, ox - 62, 0, -100 + i * 200, 8, 8, 200, "#5a5a58")));
    // murito y reja de cada jardin, junto a la vereda
    for (let i = 0; i < N; i++) L.push(caja("murito" + i, ox + 124, 0, i * W + (W - 50) / 2, 12, 40, W - 50, "#5a3a2e"), caja("pilar" + i, ox + 124, 0, i * W + W - 40, 16, 56, 16, "#6a4636"));
    // fachadas (una por casa): ladrillo, ventana salediza abajo, dos ventanas arriba, puerta con montante, alero, techo
    for (let i = 0; i < N; i++) {
        const n = "casa" + i, prende = i === OB, p = [{nombre: n + "_f", rect: [-W / 2, -520, W / 2, 0], color: LAD.base, borde: T0}];
        for (let y = -500, k = 0; y < 0; y += 22, k++) p.push({nombre: `${n}_j${k}`, rect: [-W / 2, y, W / 2, y + 2], color: LAD.junta, borde: T0});
        for (let k = 0; k < 10; k++) { const x = -W / 2 + ((k * 53) % (W - 30)), y = -480 + ((k * 97) % 440); p.push({nombre: `${n}_lc${k}`, rect: [x, y, x + 28, y + 20], color: LAD.claro, borde: T0}); }
        const vent = (m, cx, y0, y1, w, lit) => [{nombre: `${n}_${m}m`, rect: [cx - w / 2 - 8, y0 - 8, cx + w / 2 + 8, y1 + 10], color: LAD.piedra, borde: T0},
            {nombre: `${n}_${m}v`, rect: [cx - w / 2, y0, cx + w / 2, y1], color: lit ? "#d8a24a" : "#101624", borde: T0, ...(lit ? {degradado: {tipo: "radial", centro: [cx, (y0 + y1) / 2], radio: w, colores: [[0, "#f0c070"], [1, "#a8702a"]]}} : {})},
            {nombre: `${n}_${m}x`, rect: [cx - 2, y0, cx + 2, y1], color: "#2a2420", borde: T0}, {nombre: `${n}_${m}y`, rect: [cx - w / 2, (y0 + y1) / 2 - 2, cx + w / 2, (y0 + y1) / 2 + 2], color: "#2a2420", borde: T0}];
        p.push(...vent("a1", -60, -440, -330, 70, false), ...vent("a2", 60, -440, -330, 70, prende));
        // puerta (mirando desde la vereda, a la derecha de cada fachada)
        p.push({nombre: n + "_pm", rect: [56, -250, 124, 0], color: LAD.piedra, borde: T0}, {nombre: n + "_pp", rect: [64, -220, 116, 0], color: ["#2a3a5a", "#5a2420", "#2a4a34", "#3a2a20"][i % 4], borde: "#1a1410"},
            {nombre: n + "_pt", rect: [64, -244, 116, -226], color: prende ? "#c8904a" : "#18202e", borde: T0}, {nombre: n + "_pk", en: [74, -110], circulo: {r: 3, lados: 8}, color: "#c9a24a", borde: T0},
            {nombre: n + "_pn", rect: [84, -150, 96, -140], color: "#c9a24a", borde: T0});
        p.push({nombre: n + "_al", rect: [-W / 2, -530, W / 2, -514], color: "#2a2422", borde: T0});
        L.push({nombre: n, en: [ox + FX, 0], z: i * W + W / 2, rot_y: 90, partes: p});
        // techo inclinado y chimenea, en silueta contra el cielo
        L.push({nombre: n + "_te", en: [ox + FX + 150, -520], z: i * W + W / 2, rot_y: 90, partes: [{nombre: n + "_tep", poligono: [[-W / 2, 0], [W / 2, 0], [W / 2, -150], [-W / 2, -150]], color: "#1c1a1e", borde: T0}]});
        if (i % 2 === 0) L.push(caja(n + "_ch", ox + FX + 120, -640, i * W, 40, 70, 60, "#3a2620"));
        // ventana salediza de la planta baja (caja) con sus vidrios hacia la vereda
        L.push(caja(n + "_bay", ox + FX - 30, 0, i * W + W / 2 - 50, 60, 210, 130, "#6a4a3a"));
        L.push({nombre: n + "_bv", en: [ox + FX - 61.5, 0], z: i * W + W / 2 - 50, rot_y: 90, partes: [
            {nombre: n + "_bvf", rect: [-58, -190, 58, -60], color: "#101624", borde: "#8a8070"}, {nombre: n + "_bvx", rect: [-2, -190, 2, -60], color: "#8a8070", borde: T0},
            {nombre: n + "_bvc", poligono: [[-58, -190], [-30, -190], [-40, -120], [-58, -60]], color: "#3a2a22", borde: T0}]});
    }
    // casas de enfrente (silueta) y faroles
    for (let i = 0; i < N; i++) L.push({nombre: "enfrente" + i, en: [ox - 680, 0], z: i * W + W / 2, rot_y: 90, partes: [{nombre: `enf${i}_f`, rect: [-W / 2, -540, W / 2, 0], color: "#1a1418", borde: T0},
        {nombre: `enf${i}_t`, poligono: [[-W / 2, -540], [W / 2, -540], [W / 2, -660], [-W / 2, -660]], color: "#121016", borde: T0},
        ...(i % 3 === 1 ? [{nombre: `enf${i}_v`, rect: [-30, -430, 30, -350], color: "#c08a3a", borde: T0, mezcla: "suma"}] : [])]});
    for (let z = 200; z < N * W; z += 700) L.push(farol("farol" + z, ox - 50, z));
    return L;
}
export const farol = (n, x, z) => ({nombre: n, en: [r1(x), 0], z, partes: [
    {nombre: n + "_p", solido: {tipo: "caja", ancho: 8, alto: 440, fondo: 8}, color: "#2a2a2c"},
    {nombre: n + "_b", en: [14, -440], solido: {tipo: "caja", ancho: 40, alto: 6, fondo: 6}, color: "#2a2a2c"},
    {nombre: n + "_c", en: [30, -402], solido: {tipo: "caja", ancho: 16, alto: 26, fondo: 16}, color: "#b8863e"},
    {nombre: n + "_ct", en: [30, -428], solido: {tipo: "caja", ancho: 22, alto: 5, fondo: 22}, color: "#2a2a2c"},
    {nombre: n + "_h", en: [30, -384], circulo: {r: 120, lados: 30}, color: "#ffc870", borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 120, colores: [[0, "rgba(255,210,130,0.55)"], [0.25, "rgba(255,185,95,0.2)"], [1, "rgba(255,170,80,0)"]]}},
    {nombre: n + "_pi", en: [30, 0], circulo: {r: 200, lados: 30}, color: "#ffc870", borde: T0, mezcla: "suma", escala: [1, 0.25], degradado: {tipo: "radial", centro: [0, 0], radio: 200, colores: [[0, "rgba(255,190,100,0.16)"], [1, "rgba(255,170,80,0)"]]}}]});
