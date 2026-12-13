// "La ballena explosiva" en 3D (documento/planeacion_ballena_3d.md): piezas de la playa de Florence.
// Vertical 9:16; la arena en y = PISO. Escala: una persona (asset plano, escala 1) mide ~240 px = 1,7 m,
// asi que 1 m ~ 140 px y el cachalote de 14 m mide ~1960 px.
// Los cartones son los assets planos de la version 2D (asset_NN.json de esta carpeta).

export const PISO = 1100, CX = 360;
export const D0 = 360 / Math.tan(22.5 * Math.PI / 180);       // distancia focal del vertical (720 de ancho, fov 45)
export const camZ = (zMundo) => Math.round(zMundo + D0);       // z de la camara = su posicion + D0

export const C = {cielo: ["#7cc4ec", "#d8f0fa"], mar: "#2f86c4", arena: "#f2d398", duna: "#e6bf7c", ballena: "#9fb0c8", lomo: "#7b8ba5",
    vientre: "#c9d2de", camioneta: "#f0a33a", cabina: "#f5f1e6", auto: "#2ba59a", vidrio: "#bfe3f2", rueda: "#2b2b33",
    piel: "#8d9cb4", grasa: "#e7a3a3", grasa2: "#d9c2b0", humo: "#ece6dc", fuego: "#ffb347", linea: "#f2d23a"};

export const LUZ = {direccion: [0.6, 0.9, 0.8], color: "#fff4e0", intensidad: 0.7, ambiente: 0.45, cartones: true};

const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const lleno = (color) => ({color, borde: color});

// instancia de un asset plano (carton) de la version 2D
export const o = (asset, nombre, x, z, extra = {}) => ({instancia: `${asset} (plano)`, nombre, en: [x, PISO], z, sombra3d: {opacidad: 0.3}, ...extra});

// rueda de un vehiculo que mira hacia +x (de costado a la camara): el eje va a lo largo de z, asi que el cilindro
// (de eje vertical) se acuesta con rot_x 90 sobre su centro. (Antes giraba con rotacion 2D, sobre z: el eje quedaba
// a lo largo de x y desde el costado la rueda se veia de canto, como un rectangulo.) La tapa de afuera es la taza.
export const rueda = (nombre, x, z, r = 30, taza = "#c9ced6") => {
    const h = r * 0.7, afuera = z < 0;
    return {nombre, en: [x, -r + h / 2], z, rot_x: 90, pivote: [0, -h / 2],
        solido: {tipo: "cilindro", radio: r, alto: h, lados: 18, caras: afuera ? {abajo: taza} : {arriba: taza}}, color: C.rueda};
};

export function playa() {
    return [
        {nombre: "cielo", en: [CX, PISO], z: 30000, rect: [-60000, -80000, 60000, 3000], degradado: lineal([0, -40000], [0, 0], [[0, C.cielo[0]], [1, C.cielo[1]]])},
        {nombre: "sol", en: [CX - 9000, PISO - 21000], z: 28000, circulo: {r: 1800, lados: 40}, ...lleno("#fff1b8")},
        {nombre: "mar", en: [CX, PISO + 2], z: 3400, solido: {tipo: "suelo", ancho: 40000, fondo: 22000}, color: C.mar},
        {nombre: "arena", en: [CX, PISO], z: -2400, solido: {tipo: "suelo", ancho: 12000, fondo: 6000}, color: C.arena},
        {nombre: "dunas", en: [CX - 1500, PISO], z: 2000, rot_y: 70, sombra3d: {opacidad: 0.25},
            solido: {tipo: "extruir", forma: [[-1600, 0], [-1100, -200], [-650, -120], [-150, -320], [300, -170], [800, -280], [1600, 0]], fondo: 520}, color: C.duna},
    ];
}

// el cachalote: perfil de costado (cabeza cuadrada adelante, en +x local) con grosor; ojo, boca y vientre de carton
export const BALLENA = {x: CX + 80, z: 1700, rot_y: -30};
const PERFIL = [[-980, -10], [-1130, -120], [-1070, -20], [-1120, 30], [-960, 0], [-700, 0], [-200, 0], [500, 0], [940, 0],
    [985, -60], [990, -230], [960, -330], [700, -370], [200, -340], [-300, -260], [-700, -130]];
export function ballena(extra = {}) {
    return {nombre: "ballena", en: [BALLENA.x, PISO], z: BALLENA.z, rot_y: BALLENA.rot_y, sombra3d: {opacidad: 0.3}, ...extra, partes: [
        {nombre: "cuerpo", solido: {tipo: "extruir", forma: PERFIL, fondo: 360, caras: {costado: C.lomo}}, color: C.ballena},
        {nombre: "ojo", en: [800, -150], z: -182, circulo: {r: 16, lados: 14}, ...lleno("#1f2633")},
        {nombre: "boca", en: [620, -36], z: -182, rect: [-260, -5, 340, 5], ...lleno(C.lomo)},
        {nombre: "vientre", en: [300, -14], z: -181, poligono: [[-900, 14], [600, 14], [640, -40], [-700, -30]], ...lleno(C.vientre)},
    ]};
}
// un punto del lomo de la ballena en el mundo: u de 0 (cola) a 1 (cabeza)
export function lomo(u, alto = 0) {
    const xl = -700 + u * 1600, yl = -(130 + u * 230) - alto;
    const a = BALLENA.rot_y * Math.PI / 180;
    return {x: BALLENA.x + xl * Math.cos(a), y: PISO + yl, z: BALLENA.z + xl * Math.sin(a)};
}

export function camioneta(nombre, x, z, extra = {}) {
    return {nombre, en: [x, PISO], z, sombra3d: {opacidad: 0.35}, ...extra, partes: [
        {nombre: `${nombre}_caja`, en: [-60, -30], solido: {tipo: "caja", ancho: 230, alto: 80, fondo: 150}, color: C.camioneta},
        {nombre: `${nombre}_cabina`, en: [115, -30], solido: {tipo: "caja", ancho: 120, alto: 140, fondo: 150, caras: {derecha: C.vidrio}}, color: C.cabina},
        {nombre: `${nombre}_escudo`, en: [115, -100], z: -76, circulo: {r: 22, lados: 16}, ...lleno("#2f6fb0")},
        rueda(`${nombre}_r1`, -110, -60), rueda(`${nombre}_r2`, 120, -60), rueda(`${nombre}_r3`, -110, 60), rueda(`${nombre}_r4`, 120, 60),
    ]};
}

// sedan de los 70 recien comprado: perfil propio extruido (paragolpes, capo, parabrisas, techo, luneta y baul),
// ventanillas y franja cromada de carton en los dos costados, paragolpes de cromo, faros, luces traseras, tazas y antena
const PERFIL_SEDAN = [[-180, -22], [180, -22], [190, -34], [188, -60], [150, -68], [60, -72], [22, -114], [-72, -116], [-122, -76],
    [-176, -68], [-190, -58], [-188, -30]];
export function sedan(nombre, x, z, extra = {}, color = C.auto) {
    const F = 150, cromo = "#dfe3e8", oscuro = "#1d3f3a";
    const lados = [-1, 1].flatMap((s) => {
        const zl = s * (F / 2 + 1), n = s < 0 ? "i" : "d";
        return [
            {nombre: `${nombre}_ventanilla_${n}`, z: zl, poligono: [[18, -108], [-68, -110], [-114, -78], [52, -76]], ...lleno(C.vidrio)},
            {nombre: `${nombre}_parante_${n}`, z: zl * 1.002, rect: [-26, -110, -18, -76], ...lleno(oscuro)},
            {nombre: `${nombre}_cromo_${n}`, z: zl * 1.002, rect: [-182, -50, 184, -45], ...lleno(cromo)},
            {nombre: `${nombre}_puerta_${n}`, z: zl * 1.003, rect: [-24, -74, -21, -26], ...lleno(oscuro)},
            {nombre: `${nombre}_manija_${n}`, z: zl * 1.003, rect: [-10, -62, 8, -58], ...lleno(cromo)},
        ];
    });
    return {nombre, en: [x, PISO], z, sombra3d: {opacidad: 0.4}, ...extra, partes: [
        {nombre: `${nombre}_carroceria`, solido: {tipo: "extruir", forma: PERFIL_SEDAN, fondo: F, caras: {costado: "#23917f"}}, color},
        ...lados,
        {nombre: `${nombre}_paragolpes_d`, en: [194, -24], solido: {tipo: "caja", ancho: 12, alto: 14, fondo: F + 8}, color: cromo},
        {nombre: `${nombre}_paragolpes_t`, en: [-194, -24], solido: {tipo: "caja", ancho: 12, alto: 14, fondo: F + 8}, color: cromo},
        ...[-1, 1].flatMap((s) => [
            {nombre: `${nombre}_faro_${s}`, en: [189, -46], z: s * 50, rotacion: 90, pivote: [0, -3], solido: {tipo: "cilindro", radio: 11, alto: 6, lados: 12}, color: "#fff4c8"},
            {nombre: `${nombre}_luz_trasera_${s}`, en: [-191, -50], z: s * 52, solido: {tipo: "caja", ancho: 6, alto: 12, fondo: 26}, color: "#d8342c"},
        ]),
        {nombre: `${nombre}_antena`, en: [-150, -68], z: 60, solido: {tipo: "caja", ancho: 2, alto: 70, fondo: 2}, color: "#3a3a40"},
        rueda(`${nombre}_r1`, -112, -62, 28), rueda(`${nombre}_r2`, 118, -62, 28), rueda(`${nombre}_r3`, -112, 62, 28), rueda(`${nombre}_r4`, 118, 62, 28),
    ]};
}

export function auto(nombre, x, z, extra = {}) {
    return {nombre, en: [x, PISO], z, sombra3d: {opacidad: 0.35}, ...extra, partes: [
        {nombre: `${nombre}_carroceria`, en: [0, -24], solido: {tipo: "caja", ancho: 320, alto: 56, fondo: 150}, color: C.auto},
        {nombre: `${nombre}_techo`, en: [-20, -80], solido: {tipo: "caja", ancho: 170, alto: 50, fondo: 130, caras: {izquierda: C.vidrio, derecha: C.vidrio}}, color: C.auto},
        rueda(`${nombre}_r1`, -105, -58, 26), rueda(`${nombre}_r2`, 105, -58, 26), rueda(`${nombre}_r3`, -105, 58, 26), rueda(`${nombre}_r4`, 105, 58, 26),
    ]};
}

// ---------------- la explosion ----------------
// trozos caricaturescos (sin gore): esferas y cajitas de piel gris y grasa rosada, con trayectorias 3D.
// Cada trozo sale de un punto del lomo con velocidad (vx, vy, vz) en px/ms y cae con gravedad G.
const G = 0.0025;
let semilla = 1970;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
export const TROZOS = Array.from({length: 26}, (_, k) => {
    const u = 0.08 + 0.84 * azar(), p = lomo(u, 10);
    return {k, p, vx: (azar() - 0.5) * 2.4, vy: -1.2 - azar() * 1.4, vz: (azar() - 0.6) * 2.0,
        r: 18 + azar() * 40, caja: k % 4 === 3, color: [C.piel, C.grasa, C.grasa2][k % 3], giro: (azar() - 0.5) * 1.6};
});
export const posTrozo = (q, tv) => ({x: q.p.x + q.vx * tv, y: Math.min(PISO - q.r * 0.6, q.p.y + q.vy * tv + 0.5 * G * tv * tv), z: q.p.z + q.vz * tv});

// un trozo caricaturesco (sin gore): un pedazo irregular con grosor (no una bola): piel gris en las caras grandes
// y grasa rosada en el borde. Centrado en su origen; k elige la forma (siempre la misma para el mismo k).
export function trozoSolido(k, r, lados = 0) {
    let s = 7919 * (k + 3);
    const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = lados || 6 + (k % 4), forma = [];
    for (let i = 0; i < n; i++) {
        const a = 2 * Math.PI * (i + (az() - 0.5) * 0.5) / n, q = r * (0.62 + 0.5 * az());
        forma.push([Math.round(q * Math.cos(a)), Math.round(q * Math.sin(a) * 0.8)]);
    }
    return {solido: {tipo: "extruir", forma, fondo: Math.round(r * (0.7 + 0.4 * az())), caras: {costado: k % 3 === 2 ? C.grasa2 : C.grasa}},
        color: k % 3 === 1 ? C.grasa2 : C.piel};
}

// claves de un trozo: tiempos [t de la escena, t de vuelo]; vuelo(tv) -> posicion (el centro del trozo). Da tumbos en 3D.
export function trozos(prefijo, tiempos, extra = () => ({})) {
    return TROZOS.map((q) => {
        const ks = {x: [], y: [], z: [], rot_x: [], rot_y: [], rotacion: []};
        for (const [ts, tv] of tiempos) {
            const P = posTrozo(q, tv);
            ks.x.push([ts, Math.round(P.x)]); ks.y.push([ts, Math.round(P.y)]); ks.z.push([ts, Math.round(P.z)]);
            ks.rot_x.push([ts, Math.round(q.giro * tv * 0.5)]); ks.rot_y.push([ts, Math.round(q.giro * tv * 0.6)]); ks.rotacion.push([ts, Math.round(q.giro * tv * 0.4)]);
        }
        return {nombre: `${prefijo}${q.k}`, en: [ks.x[0][1], ks.y[0][1]], z: ks.z[0][1], ...trozoSolido(q.k, q.r), ...extra(q), claves: {...ks, ...((extra(q) || {}).claves || {})}};
    });
}

// la nube: esferas que crecen desde el lomo (escala desde los pies: la columna sube) y una bola de fuego breve
// (un cumulo: tamanos y alturas variados alrededor del centro del lomo, no una fila)
export const NUBE = [[0.5, 0, 230, 1.25], [0.36, 40, 170, 1.1], [0.64, 30, 190, 1.15], [0.45, 220, 200, 1.2], [0.58, 300, 160, 1.3], [0.28, 0, 130, 0.95],
    [0.74, 10, 140, 1.0], [0.52, 470, 150, 1.25], [0.4, 380, 120, 1.1], [0.66, 200, 130, 1.05]].map(([u, alto, r, max]) => ({u, p: lomo(u, alto - 40), r, max}));
export function nube(prefijo, escalaEn, opacidadEn) {
    return [
        ...NUBE.map((n, k) => ({nombre: `${prefijo}${k}`, en: [Math.round(n.p.x), Math.round(n.p.y)], z: Math.round(n.p.z), solido: {tipo: "esfera", radio: n.r, divisiones: 8},
            color: k % 3 === 1 ? "#e6d8bc" : C.humo, claves: {escala_x: escalaEn(n), escala_y: escalaEn(n), opacidad: opacidadEn(n)}})),
    ];
}

// humo suave y arena de la explosion (particulas a la profundidad del lomo). reloj: el de las particulas
// (Fisica.tiempoDeEfecto): [[t, t]] las congela desde t; [[0, a], [d, b]] las rebobina de a hasta b.
export function particulasExplosion(tBum, reloj) {
    const centro = lomo(0.5, 40);
    const humo = {tipo: "particulas", nombre: "humo_explosion", en: [Math.round(centro.x), Math.round(centro.y)], z: Math.round(centro.z), inicio: tBum, fin: tBum + 820,
        tasa: 70, vida: 1500, velocidad: 420, angulo: -90, dispersion: 80, gravedad: -60, tam_ini: 140, tam_fin: 460,
        color_ini: "#f4efe6", color_fin: "#d9d2c4", suave: "si", opacidad: 0.7, reloj, sonido: "no_lleva"};
    const arena = [0.3, 0.5, 0.7].map((u, k) => {
        const p = lomo(u, -60);
        return {tipo: "particulas", nombre: `arena_explosion_${k}`, en: [Math.round(p.x), Math.round(p.y)], z: Math.round(p.z), inicio: tBum, fin: tBum + 200,
            tasa: 140, vida: 1600, velocidad: 700, angulo: -90 + (k - 1) * 25, dispersion: 85, gravedad: 700, tam_ini: 26, tam_fin: 34,
            color_ini: "#e8c88e", color_fin: "#cfae74", opacidad: 0.95, reloj, sonido: "no_lleva"};
    });
    return [humo, ...arena];
}
