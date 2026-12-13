// Everest 1996 en 3D (documento/planeacion_everest.md): piezas comunes de las escenas.
//
// alpinista(nombre, color): un alpinista de CARTON (plano, de perfil, mira a la derecha; pies en
// y = 0, ~235 px de alto = 1,75 m). Traje de pluma acolchado del color dado, capucha con piel,
// gafas, mascara de oxigeno, linterna frontal, mochila con la botella de oxigeno, arnes, botas de
// altura y piolet en la mano de adelante. Acciones: "Subir" (paso lento, inclinado, en bucle) y
// "Quieto" (respira, en bucle) y "Sentado" (acurrucado en la nieve, la cabeza gacha; en la escena, la
// instancia va ~60 px mas abajo para que la cadera quede en el suelo). El haz de la linterna ("haz")
// esta apagado: se enciende en la escena con claves_partes: {haz: {opacidad: [[0, 1]]}}.

const PASO = 50;
const r2 = (v) => Math.round(v * 100) / 100;
const SIN = "rgba(0,0,0,0)";

// aclara (f > 0) u oscurece (f < 0) un color #rrggbb
export function tono(hex, f) {
    const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const v = c.map((x) => Math.round(f >= 0 ? x + (255 - x) * f : x * (1 + f)));
    return "#" + v.map((x) => x.toString(16).padStart(2, "0")).join("");
}
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});

// acciones -> eventos del asset y claves por parte (muestreadas cada 50 ms; como ejemplos/zorro)
function armarAcciones(acciones, partesAnimadas) {
    let t = 0;
    const ventanas = [], K = {};
    for (const a of acciones) {
        const t0 = t;
        for (let tl = 0; tl <= a.dur; tl += PASO) {
            const p = a.pose(Math.min(tl, a.dur));
            for (const parte of partesAnimadas) {
                ((K[parte] ||= {}).rotacion ||= []).push([t0 + Math.min(tl, a.dur), r2(p[parte] || 0), "lineal"]);
            }
        }
        ventanas.push({nombre: a.nombre, t0, t1: t0 + a.dur});
        t = t0 + a.dur + 200;
    }
    const ev = (nombre, padre, ti, tf) => ({nombre, nodo_padre: padre, visible: true, bucle: false, tiempo_bucle: 0,
        tiempo_inicio: ti, tiempo_final: tf, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0, objetos: [], macros: [], script: null});
    return {K, total: t, eventos: [ev("EventoGeneral", "Nodo_Default", 0, t), ...ventanas.map((v) => ev(v.nombre, "EventoGeneral", v.t0, v.t1))]};
}
function ponerClaves(partes, K) {
    for (const p of partes) {
        if (K[p.nombre]) p.claves = {...(p.claves || {}), ...K[p.nombre]};
        if (p.partes) ponerClaves(p.partes, K);
    }
}

// pierna: muslo (cadera) -> pierna (rodilla) -> bota
function pierna(lado, c, cOsc) {
    return {nombre: `muslo_${lado}`, pivote: [0, -110], poligono: [[-15, -116], [13, -116], [12, -64], [-12, -64]], color: c, borde: SIN, partes: [
        {nombre: `rodillera_${lado}`, rect: [-12, -94, 12, -91], color: cOsc, borde: SIN},
        {nombre: `pierna_${lado}`, pivote: [0, -66], poligono: [[-12, -70], [12, -70], [11, -20], [-11, -20]], color: c, borde: SIN, partes: [
            {nombre: `polaina_${lado}`, rect: [-12, -30, 12, -19], color: "#f0c419", borde: SIN},
            {nombre: `bota_${lado}`, poligono: [[-13, -20], [12, -20], [15, -10], [27, -8], [27, -1], [-14, -1]], color: "#2c3038", borde: SIN},
            {nombre: `crampon_${lado}`, poligono: [[-12, -1], [26, -1], [24, 3], [18, 1], [12, 3], [6, 1], [0, 3], [-6, 1], [-11, 3]], color: "#9aa3ad", borde: SIN},
        ]},
    ]};
}
// brazo: hombro -> antebrazo -> guante (y el piolet en el de adelante)
function brazo(lado, c, piolet) {
    return {nombre: `brazo_${lado}`, pivote: [2, -180], poligono: [[-10, -186], [10, -186], [9, -142], [-9, -142]], color: c, borde: SIN, partes: [
        {nombre: `antebrazo_${lado}`, pivote: [1, -144], poligono: [[-9, -148], [9, -148], [8, -110], [-8, -110]], color: c, borde: SIN, partes: [
            {nombre: `guante_${lado}`, en: [1, -104], circulo: {r: 9, lados: 12}, color: "#262a31", borde: SIN},
            ...(piolet ? [{nombre: "piolet", partes: [
                {nombre: "mango", poligono: [[-1, -112], [3, -112], [6, -40], [2, -40]], color: "#6b7079", borde: SIN},
                {nombre: "cabeza_piolet", poligono: [[-14, -114], [18, -118], [20, -113], [-13, -109]], color: "#b9c0c8", borde: SIN},
                {nombre: "pico_piolet", poligono: [[18, -118], [27, -112], [20, -113]], color: "#b9c0c8", borde: SIN},
            ]}] : []),
        ]},
    ]};
}

export function alpinista(nombre, color) {
    const c = color, osc = tono(color, -0.3), claro = tono(color, 0.18), costura = tono(color, -0.18);
    const partes = [
        pierna("lejos", osc, tono(color, -0.45)),
        pierna("cerca", c, costura),
        // el cuerpo se inclina sobre la cadera y lleva los brazos (el de atras, primero)
        {nombre: "cuerpo", pivote: [0, -112], partes: [
            brazo("lejos", osc, false),
            // mochila y botella de oxigeno (detras: a la izquierda)
            {nombre: "botella", poligono: [[-44, -236], [-30, -236], [-30, -196], [-44, -196]], color: "#d08a2c", borde: SIN, partes: [
                {nombre: "valvula", rect: [-41, -244, -33, -236], color: "#8d949c", borde: SIN}]},
            {nombre: "mochila", poligono: [[-52, -200], [-20, -203], [-16, -122], [-48, -118]], color: "#39404d", borde: SIN, partes: [
                {nombre: "bolsillo", poligono: [[-49, -160], [-24, -162], [-23, -132], [-47, -130]], color: "#2c323d", borde: SIN}]},
            // torso acolchado
            {nombre: "torso", poligono: [[-25, -112], [23, -112], [27, -140], [25, -176], [15, -194], [-15, -194], [-27, -178], [-29, -140]], color: c, borde: SIN,
                degradado: lineal([24, -150], [-28, -150], [[0, claro], [1, c]])},
            {nombre: "costura_1", poligono: [[-28, -131], [26, -131], [26, -128], [-28, -128]], color: costura, borde: SIN},
            {nombre: "costura_2", poligono: [[-29, -152], [27, -152], [27, -149], [-29, -149]], color: costura, borde: SIN},
            {nombre: "costura_3", poligono: [[-27, -173], [25, -173], [25, -170], [-27, -170]], color: costura, borde: SIN},
            {nombre: "arnes", poligono: [[-26, -117], [24, -117], [24, -110], [-26, -110]], color: "#1f2329", borde: SIN},
            {nombre: "mosqueton", en: [16, -108], circulo: {r: 4, lados: 8}, color: "#c9ced4", borde: SIN},
            // tubo de la mascara a la mochila
            {nombre: "tubo", poligono: [[20, -200], [24, -198], [-14, -168], [-18, -171]], color: "#2b2f36", borde: SIN},
            {nombre: "cabeza", pivote: [3, -194], partes: [
                {nombre: "capucha", en: [3, -214], circulo: {r: 22, lados: 20}, color: c, borde: SIN},
                {nombre: "piel", en: [12, -213], circulo: {r: 15, lados: 16}, color: "#d8cfbd", borde: SIN},
                {nombre: "cara", en: [15, -213], circulo: {r: 11, lados: 14}, color: "#c99470", borde: SIN},
                {nombre: "gafas", poligono: [[5, -224], [27, -224], [28, -214], [6, -213]], color: "#ffb347", borde: SIN,
                    degradado: lineal([16, -224], [16, -213], [[0, "#ffd27a"], [1, "#c9541c"]])},
                {nombre: "mascara", poligono: [[11, -212], [27, -210], [29, -199], [15, -196]], color: "#2b2f36", borde: SIN},
                {nombre: "linterna", poligono: [[16, -236], [24, -233], [23, -227], [15, -229]], color: "#d9dde2", borde: SIN, partes: [
                    {nombre: "foco", en: [23, -230], circulo: {r: 2.6, lados: 8}, color: "#fff6c4", borde: SIN}]},
                {nombre: "haz", poligono: [[24, -233], [240, -290], [254, -231], [240, -172], [24, -228]], color: "rgba(255, 240, 190, 0.2)", borde: SIN, mezcla: "suma",
                    degradado: lineal([24, -231], [250, -231], [[0, "rgba(255, 240, 190, 0.45)"], [1, "rgba(255, 240, 190, 0)"]]),
                    claves: {opacidad: [[0, 0]]}},
            ]},
            brazo("cerca", c, true),
        ]},
    ];
    // poses (grados; positivo = horario, con y hacia abajo: un muslo positivo lleva el pie hacia atras)
    const subir = (t) => {
        const f = 2 * Math.PI * t / 2000;
        const paso = (fase) => ({muslo: -20 * Math.sin(f + fase) - 6, pierna: 8 + 18 * Math.max(0, Math.sin(f + fase + 1.2))});
        const a = paso(0), b = paso(Math.PI);
        return {cuerpo: 11 + 2 * Math.sin(2 * f), cabeza: -6 + 2 * Math.sin(2 * f + 0.6),
            muslo_cerca: a.muslo, pierna_cerca: a.pierna, muslo_lejos: b.muslo, pierna_lejos: b.pierna,
            brazo_cerca: -18 + 14 * Math.sin(f + Math.PI), antebrazo_cerca: -30, brazo_lejos: 8 + 12 * Math.sin(f), antebrazo_lejos: -22};
    };
    const quieto = (t) => {
        const f = 2 * Math.PI * t / 3200;
        return {cuerpo: 7 + 1.5 * Math.sin(f), cabeza: -3 + 1.5 * Math.sin(f + 0.8), muslo_cerca: -4, pierna_cerca: 6, muslo_lejos: 5, pierna_lejos: 4,
            brazo_cerca: -12 + 2 * Math.sin(f), antebrazo_cerca: -26, brazo_lejos: 6, antebrazo_lejos: -18};
    };
    const sentado = (t) => {
        const f = 2 * Math.PI * t / 3600;
        return {cuerpo: 24 + 2 * Math.sin(f), cabeza: 18 + 2 * Math.sin(f + 0.7), muslo_cerca: -84, pierna_cerca: 92, muslo_lejos: -78, pierna_lejos: 86,
            brazo_cerca: -40, antebrazo_cerca: -70, brazo_lejos: -30, antebrazo_lejos: -64};
    };
    const animadas = ["cuerpo", "cabeza", "muslo_cerca", "pierna_cerca", "muslo_lejos", "pierna_lejos", "brazo_cerca", "antebrazo_cerca", "brazo_lejos", "antebrazo_lejos"];
    const {K, total, eventos} = armarAcciones([{nombre: "Subir", dur: 2000, pose: subir}, {nombre: "Quieto", dur: 3200, pose: quieto}, {nombre: "Sentado", dur: 3600, pose: sentado}], animadas);
    ponerClaves(partes, K);
    return {tipo: "asset", nombre, duracion: total, eventos, marcas: Object.fromEntries(eventos.map((e) => [e.nombre, "no_lleva"])), partes};
}
