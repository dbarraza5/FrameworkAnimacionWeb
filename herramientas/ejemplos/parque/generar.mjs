// Comparación editor vs. HTML + CSS (documento/planeacion_comparacion_parque.md), fase 1:
// "Una tarde en el parque", hecha con el editor. Assets: rueda de la fortuna, carrusel, carrito,
// visitantes y globo; escena de 16 s con cielo que anochece, montaña rusa, luces y fuegos artificiales.
//   node herramientas/ejemplos/parque/generar.mjs   -> asset_NN.json, escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

const DUR = 16000, PISO = 600;
const SIN = "rgba(0,0,0,0)";
const r2 = (v) => Math.round(v * 100) / 100;
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const C = {metal: "#e8e2d4", metal_osc: "#8f8676", rojo: "#e63946", amarillo: "#ffd166", celeste: "#4cc9f0",
    verde: "#06d6a0", rosa: "#ff70a6", morado: "#7b2cbf", madera: "#8d5a3b"};
const VIVOS = [C.rojo, C.amarillo, C.celeste, C.verde, C.rosa, "#ff9f1c"];
// bombilla que parpadea: prendida/apagada con un desfase (periodo 800 ms)
const parpadeo = (k) => ({opacidad: [[0, k % 2 ? 1 : 0.25], [400, k % 2 ? 0.25 : 1], [800, k % 2 ? 1 : 0.25]]});

// ------------------------------------------------------------------ rueda de la fortuna (pies en el suelo)
const R = 210, CENTRO = -300, VUELTA = 16000, N_CAB = 8;
const RUEDA = {
    tipo: "asset", nombre: "Rueda de la fortuna", duracion: VUELTA,
    partes: [{nombre: "rueda_fortuna", partes: [
        {nombre: "pata_izq", poligono: [[-150, 0], [-130, 0], [4, CENTRO], [-8, CENTRO]], color: C.metal_osc, borde: "#5b5347"},
        {nombre: "rueda", en: [0, CENTRO], giro: {desde: 0, hasta: 360, ms: VUELTA, interp: "lineal"}, partes: [
            ...Array.from({length: 12}, (_, k) => ({nombre: `radio_${k}`, rotacion: k * 30, rect: [-2, 0, 2, R], color: C.metal, borde: SIN})),
            // aro: 36 tramos cortos (un circulo relleno taparia los radios)
            ...Array.from({length: 36}, (_, k) => ({nombre: `aro_${k}`, rotacion: k * 10, poligono: [[-19, R - 4], [19, R - 4], [19, R + 4], [-19, R + 4]], color: C.metal, borde: C.metal_osc})),
            ...Array.from({length: 24}, (_, k) => ({nombre: `luz_${k}`, rotacion: k * 15, en: [0, 0], partes: [
                {nombre: `luz_${k}_b`, en: [0, R], circulo: {r: 4, lados: 8}, color: VIVOS[k % VIVOS.length], borde: SIN, claves: parpadeo(k)}]})),
            {nombre: "eje", circulo: 18, color: C.rojo, borde: "#9d0208"},
            // cabinas: van en el aro y giran al reves que la rueda (quedan derechas); la cesta se mece
            ...Array.from({length: N_CAB}, (_, k) => {
                const a = k / N_CAB * 2 * Math.PI;
                return {nombre: `cabina_${k}`, en: [r2(R * Math.cos(a)), r2(R * Math.sin(a))], capa: 50,
                    giro: {desde: 0, hasta: -360, ms: VUELTA, interp: "lineal"}, partes: [
                        {nombre: `cesta_${k}`, claves: {rotacion: [[0, -7, "suave"], [1600, 7, "suave"], [3200, -7]]}, partes: [
                            {nombre: `colgador_${k}`, rect: [-2, 0, 2, 18], color: C.metal_osc, borde: SIN},
                            {nombre: `techo_${k}`, poligono: [[-26, 22], [0, 12], [26, 22]], color: VIVOS[k % VIVOS.length], borde: "#00000055"},
                            {nombre: `caja_${k}`, poligono: [[-24, 22], [24, 22], [20, 56], [-20, 56]], color: VIVOS[(k + 3) % VIVOS.length], borde: "#00000055"},
                            {nombre: `ventana_${k}`, rect: [-16, 27, 16, 40], color: "#fff3c4", borde: SIN}]}]};
            }),
        ]},
        {nombre: "pata_der", poligono: [[130, 0], [150, 0], [8, CENTRO], [-4, CENTRO]], color: C.metal_osc, borde: "#5b5347"},
        {nombre: "base", rect: [-170, -14, 170, 0], color: "#5b5347", borde: SIN},
    ]}],
};

// ------------------------------------------------------------------ carrusel
const SUBE = 2400;   // un caballito sube y baja en 2,4 s
const caballo = (k, x, color) => ({nombre: `caballo_${k}`, en: [x, -150], partes: [
    {nombre: `barra_${k}`, rect: [-2, -40, 2, 70], color: "#f1d37a", borde: SIN},
    {nombre: `jinete_${k}`, partes: [
        {nombre: `cuerpo_${k}`, elipse: [30, 14], en: [0, 30], color, borde: "#00000044"},
        {nombre: `cuello_${k}`, poligono: [[18, 24], [30, 2], [40, 6], [30, 32]], color, borde: "#00000044"},
        {nombre: `cabeza_${k}`, poligono: [[30, 0], [50, 6], [50, 14], [34, 12]], color, borde: "#00000044"},
        {nombre: `crin_${k}`, poligono: [[24, 6], [32, -2], [28, 20]], color: "#3d2b1f", borde: SIN},
        {nombre: `pata_a_${k}`, rect: [14, 38, 20, 62], color, borde: "#00000044"},
        {nombre: `pata_b_${k}`, rect: [-22, 38, -16, 62], color, borde: "#00000044"},
        {nombre: `cola_${k}`, poligono: [[-28, 24], [-44, 30], [-38, 44]], color: "#3d2b1f", borde: SIN},
        {nombre: `silla_${k}`, rect: [-8, 14, 10, 20], color: C.rojo, borde: SIN}]}]});
// la pista de cada caballito sale desfasada: se arma bien con una funcion del tiempo muestreada (cada 100 ms, periodica)
const bote = (k) => Array.from({length: SUBE / 100 + 1}, (_, i) => [i * 100, r2(-12 * Math.cos(2 * Math.PI * (i * 100 + k * 600) / SUBE)), "lineal"]);
const CARRUSEL = {
    tipo: "asset", nombre: "Carrusel", duracion: SUBE * 5,
    partes: [{nombre: "carrusel", partes: [
        {nombre: "fondo_interior", rect: [-150, -210, 150, -20], color: "#5a2a52", borde: SIN},
        {nombre: "poste", rect: [-10, -230, 10, -20], color: "#f1d37a", borde: "#b58b2a"},
        ...[[-105, C.amarillo], [-35, "#ffffff"], [35, C.celeste], [105, "#c9a27e"]].map(([x, c], k) => {
            const h = caballo(k, x, c);
            h.partes[1].claves = {y: bote(k)};
            return h;
        }),
        {nombre: "plataforma", rect: [-160, -24, 160, 0], color: "#b5179e", borde: "#7a0f6b"},
        {nombre: "plataforma_borde", rect: [-160, -24, 160, -18], color: C.amarillo, borde: SIN},
        // techo a rayas: gajos alternados
        ...Array.from({length: 8}, (_, k) => ({nombre: `gajo_${k}`, poligono: [[0, -300], [-160 + k * 40, -230], [-120 + k * 40, -230]],
            color: k % 2 ? C.rojo : "#fff5e6", borde: "#00000033"})),
        {nombre: "alero", rect: [-170, -232, 170, -214], color: C.amarillo, borde: "#b58b2a"},
        ...Array.from({length: 9}, (_, k) => ({nombre: `bombilla_${k}`, en: [-160 + k * 40, -223], circulo: {r: 4, lados: 8}, color: "#fff3b0", borde: SIN, claves: parpadeo(k)})),
        {nombre: "mastil", rect: [-2, -340, 2, -298], color: "#5b5347", borde: SIN},
        {nombre: "bandera", en: [2, -340], pivote: [0, 0], claves: {escala_x: [[0, 1, "suave"], [600, 0.7, "suave"], [1200, 1]]}, partes: [
            {nombre: "bandera_tela", poligono: [[0, 0], [34, 8], [0, 16]], color: C.verde, borde: SIN}]},
    ]}],
};

// ------------------------------------------------------------------ carrito de la montaña rusa (pies = sobre la via)
const CARRITO = {
    tipo: "asset", nombre: "Carrito", duracion: 1000,
    partes: [{nombre: "carrito", partes: [
        ...[[-14, "#ffd166"], [14, "#4cc9f0"]].map(([x, c], k) => ({nombre: `pasajero_${k}`, en: [x, -30], partes: [
            {nombre: `brazos_${k}`, claves: {rotacion: [[0, -8, "suave"], [500, 8, "suave"], [1000, -8]]}, pivote: [0, -8], partes: [
                {nombre: `brazo_i_${k}`, poligono: [[-6, -8], [-3, -8], [-10, -34], [-13, -33]], color: "#f1c27d", borde: SIN},
                {nombre: `brazo_d_${k}`, poligono: [[3, -8], [6, -8], [13, -33], [10, -34]], color: "#f1c27d", borde: SIN}]},
            {nombre: `torso_${k}`, rect: [-6, -14, 6, 0], color: c, borde: SIN},
            {nombre: `cabeza_${k}`, en: [0, -20], circulo: {r: 7, lados: 10}, color: "#f1c27d", borde: SIN}]})),
        {nombre: "caja", poligono: [[-32, -32], [34, -32], [38, -6], [-34, -6]], color: C.rojo, borde: "#9d0208"},
        {nombre: "franja", rect: [-33, -22, 36, -17], color: "#ffffff", borde: SIN},
        {nombre: "rueda_a", en: [-20, -5], circulo: {r: 5, lados: 8}, color: "#333333", borde: SIN},
        {nombre: "rueda_b", en: [22, -5], circulo: {r: 5, lados: 8}, color: "#333333", borde: SIN},
    ]}],
};

// ------------------------------------------------------------------ visitante que camina en el lugar
const balanceo = (a) => ({rotacion: [[0, a, "suave"], [400, -a, "suave"], [800, a]]});
const visitante = (nombre, c) => ({
    tipo: "asset", nombre, duracion: 800,
    partes: [{nombre: "cuerpo", partes: [
        {nombre: "brazo_tras", en: [0, -92], rect: [-3, 0, 3, 38], color: c.piel, borde: SIN, claves: balanceo(24)},
        {nombre: "pierna_tras", en: [0, -46], rect: [-4, 0, 4, 46], color: c.pantalon, borde: SIN, claves: balanceo(-26)},
        {nombre: "torso", poligono: [[-10, -98], [10, -98], [12, -44], [-12, -44]], color: c.ropa, borde: SIN},
        {nombre: "pierna_del", en: [0, -46], rect: [-4, 0, 4, 46], color: c.pantalon, borde: SIN, claves: balanceo(26)},
        {nombre: "cabeza", en: [1, -110], circulo: {r: 12, lados: 12}, color: c.piel, borde: SIN, partes: [
            {nombre: "pelo", poligono: [[-12, -2], [-9, -11], [2, -14], [11, -8], [12, -3]], color: c.pelo, borde: SIN},
            {nombre: "ojo", en: [7, 0], circulo: {r: 1.6, lados: 6}, color: "#111111", borde: SIN}]},
        {nombre: "brazo_del", en: [0, -92], rect: [-3, 0, 3, 38], color: c.piel, borde: SIN, claves: balanceo(-24)},
    ]}],
});
const GLOBO = (nombre, color) => ({tipo: "asset", nombre, duracion: 2000, partes: [{nombre: "globo", partes: [
    {nombre: "hilo", en: [0, -40], pivote: [0, 0], rect: [-0.6, 0, 0.6, 40], color: "#eeeeee", borde: SIN,
        claves: {rotacion: [[0, -6, "suave"], [1000, 6, "suave"], [2000, -6]]}},
    {nombre: "bolsa", en: [0, -62], claves: {rotacion: [[0, 4, "suave"], [1000, -4, "suave"], [2000, 4]]}, partes: [
        {nombre: "tela", elipse: [16, 21], color, borde: "#00000033"},
        {nombre: "brillo", en: [-6, -8], elipse: [4, 6], color: "rgba(255,255,255,0.55)", borde: SIN},
        {nombre: "nudo", en: [0, 21], poligono: [[-3, 3], [3, 3], [0, -1]], color, borde: SIN}]}]}]});

const assets = [RUEDA, CARRUSEL, CARRITO,
    visitante("Visitante A", {piel: "#f1c27d", ropa: "#2e86de", pantalon: "#2c3e66", pelo: "#3b2414"}),
    visitante("Visitante B", {piel: "#c68642", ropa: "#e63946", pantalon: "#5b3a29", pelo: "#111111"}),
    visitante("Visitante C", {piel: "#ffdbac", ropa: "#06d6a0", pantalon: "#264653", pelo: "#e9c46a"}),
    GLOBO("Globo rojo", C.rojo), GLOBO("Globo amarillo", C.amarillo), GLOBO("Globo celeste", C.celeste), GLOBO("Globo rosa", C.rosa)];
assets.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ montaña rusa: la via es una funcion; el carrito la muestrea
// puntos de control (x, y de la via); entre ellos, coseno (sin quiebres)
const CTRL = [[840, 520], [900, 520], [1060, 330], [1200, 535], [1290, 430], [1370, 510], [1460, 480]];
function via(x) {
    for (let i = 0; i < CTRL.length - 1; i++) {
        const [x0, y0] = CTRL[i], [x1, y1] = CTRL[i + 1];
        if (x <= x1) { const u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * u)) / 2; }
    }
    return CTRL[CTRL.length - 1][1];
}
const pendiente = (x) => Math.atan2(via(x + 2) - via(x - 2), 4) * 180 / Math.PI;
const tramos = [], soportes = [];
for (let x = 840; x < 1440; x += 10) {
    const a = [x, via(x)], b = [x + 10, via(x + 10)];
    tramos.push({nombre: `via_${x}`, poligono: [[a[0], r2(a[1])], [b[0], r2(b[1])], [b[0], r2(b[1] + 7)], [a[0], r2(a[1] + 7)]], color: "#d62828", borde: SIN});
    if (x % 40 === 0) soportes.push({nombre: `soporte_${x}`, rect: [x - 2, r2(via(x) + 6), x + 2, PISO], color: "#9a8c7a", borde: SIN});
    if (x % 80 === 0) soportes.push({nombre: `cruce_${x}`, poligono: [[x, r2(via(x) + 20)], [x + 3, r2(via(x) + 20)], [x + 43, PISO - 4], [x + 40, PISO - 4]], color: "#b3a693", borde: SIN});
}
// recorrido del carrito: sube con cadena (lento) hasta la cima y despues va por energia (v^2 = v0^2 + 2 g dh)
const VUELTA_MR = 5400, CIMA = 1060;
function recorrido() {
    const pts = [];
    let x = 860, t = 0;
    while (x < 1460) {
        const y = via(x);
        const v = x < CIMA ? 110 : Math.sqrt(60 * 60 + 2 * 900 * Math.max(0, y - 330));
        const dx = Math.cos(Math.atan2(via(x + 1) - via(x), 1));
        pts.push([t, x, y]);
        x += v * dx * 0.01; t += 10;
    }
    return pts;
}
const REC = recorrido();
const T_REC = REC[REC.length - 1][0];
const cada = (pts, paso) => pts.filter((p, i) => i % paso === 0 || i === pts.length - 1);
const MR = cada(REC, 5);   // una clave cada 50 ms
const carrito = (nombre, atraso) => ({instancia: "Carrito", nombre, en: [860, via(860)], plano: -1, repetir: "repetir",
    claves: {
        x: [...MR.map(([t, x]) => [t + atraso, r2(x), "lineal"]), [VUELTA_MR, 1460, "lineal"]],
        y: [...MR.map(([t, x, y]) => [t + atraso, r2(y), "lineal"]), [VUELTA_MR, via(1460), "lineal"]],
        rotacion: [...MR.map(([t, x]) => [t + atraso, r2(pendiente(x)), "lineal"]), [VUELTA_MR, 0, "lineal"]],
    }});

// ------------------------------------------------------------------ escena
const CIELO_TARDE = lineal([0, -200], [0, PISO], [[0, "#3a2c6b"], [0.5, "#f07167"], [1, "#fed9b7"]]);
const CIELO_NOCHE = lineal([0, -200], [0, PISO], [[0, "#070b24"], [0.5, "#1b1f4b"], [1, "#3d2e5c"]]);
const estrellas = Array.from({length: 40}, (_, k) => ({nombre: `estrella_${k}`, en: [r2((k * 397) % 1500 - 100), r2(((k * 211) % 330) - 60)],
    circulo: {r: k % 5 ? 1.4 : 2.2, lados: 6}, color: "#ffffff", borde: SIN}));
const caminante = (asset, nombre, x0, x1, y, desde, hasta, escala = 1) => ({instancia: asset, nombre, en: [x0, y], escala, espejo: x1 < x0, plano: 1,
    claves: {x: [[desde, x0], [hasta, x1, "lineal"]]}});
const globo = (asset, nombre, x, y, sube, desde) => ({instancia: asset, nombre, en: [x, y], plano: 0, escala: 1,
    claves: {y: [[0, y], [desde, y], [desde + 7000, y - sube, "entrar"]], x: [[desde, x], [desde + 3500, x + 30, "suave"], [desde + 7000, x - 10, "suave"]]}});
// fuego artificial: estela que sube y una explosion de chispas
const fuego = (k, x, y, t, c1, c2) => [
    {tipo: "particulas", nombre: `estela_${k}`, en: [x, PISO - 40], inicio: t - 900, fin: t, tasa: 70, vida: 350, velocidad: 15, angulo: 90, dispersion: 40,
        gravedad: 40, tam_ini: 4, tam_fin: 1, color_ini: "#fff3c4", color_fin: c1, mezcla: "suma",
        claves: {y: [[t - 900, PISO - 40], [t, y, "salir"]]}},
    {tipo: "particulas", nombre: `estallido_${k}`, en: [x, y], inicio: t, fin: t + 140, tasa: 1100, vida: 1600, velocidad: 260, angulo: 0, dispersion: 360,
        gravedad: 110, tam_ini: 7, tam_fin: 2, color_ini: c1, color_fin: c2, mezcla: "suma"},
];

const escena = {
    tipo: "escena", nombre: "Parque de diversiones", duracion: DUR, precision: "decimal",
    camara: {centro: [640, 360], zoom: 1, claves: {zoom: [[0, 1, "suave"], [DUR, 1.08]], x: [[0, 640, "suave"], [DUR, 680]], y: [[0, 360, "suave"], [DUR, 380]]}},
    objetos: [
        {nombre: "cielo", en: [0, 0], plano: -10, rect: [-300, -300, 1600, PISO], degradado: CIELO_TARDE, borde: SIN,
            colores: {noche: {degradado: CIELO_NOCHE}}, claves: {forma: [[0, ""], [3000, ""], [11000, "noche", "suave"]]}},
        {nombre: "estrellas", en: [0, 0], plano: -9, partes: estrellas, claves: {opacidad: [[0, 0], [7000, 0], [11500, 1, "suave"]]}},
        {nombre: "luna", en: [1080, 110], plano: -9, partes: [
            {nombre: "luna_halo", circulo: {r: 60, lados: 24}, degradado: {tipo: "radial", centro: [0, 0], radio: 60, colores: [[0, "rgba(255,248,220,0.5)"], [1, "rgba(255,248,220,0)"]]}, borde: SIN},
            {nombre: "luna_disco", circulo: {r: 28, lados: 24}, color: "#fff8dc", borde: SIN}],
            claves: {opacidad: [[0, 0], [6000, 0], [11000, 1, "suave"]], y: [[0, 260], [6000, 260], [12000, 110, "salir"]]}},
        {nombre: "sol", en: [1120, 300], plano: -9, circulo: {r: 40, lados: 24}, color: "#ffb703", borde: SIN,
            claves: {y: [[0, 300], [8000, 640, "entrar"]], opacidad: [[0, 1], [7000, 1], [8000, 0]]}},
        {nombre: "colinas", en: [0, 0], plano: -8, partes: [
            {nombre: "colina_a", poligono: [[-300, PISO], [-100, 470], [150, 500], [400, 450], [700, 510], [950, 460], [1250, 500], [1600, 470], [1600, PISO]], color: "#5e548e", borde: SIN,
                colores: {noche: "#1f1b3a"}, claves: {forma: [[0, ""], [3000, ""], [11000, "noche", "suave"]]}}]},
        {instancia: "Rueda de la fortuna", nombre: "rueda", en: [300, PISO], plano: -2},
        {nombre: "montana_rusa", en: [0, 0], plano: -2, partes: [...soportes, ...tramos]},
        {nombre: "estacion", en: [860, PISO], plano: -1, capa: 30, partes: [
            {nombre: "estacion_pared", rect: [-60, -110, 30, 0], color: "#264653", borde: SIN},
            {nombre: "estacion_techo", poligono: [[-70, -110], [-15, -150], [40, -110]], color: C.amarillo, borde: SIN},
            {nombre: "estacion_cartel", rect: [-50, -95, 20, -75], color: "#ffffff", borde: SIN}]},
        carrito("carrito_1", 0), carrito("carrito_2", 700),
        {instancia: "Carrusel", nombre: "carrusel", en: [660, PISO], plano: -1},
        // puesto de globos
        {nombre: "puesto", en: [500, PISO], plano: -1, partes: [
            {nombre: "puesto_mostrador", rect: [-40, -60, 40, 0], color: "#ffffff", borde: SIN, partes: [
                ...[0, 1, 2, 3].map((k) => ({nombre: `puesto_raya_${k}`, rect: [-40 + k * 20, -60, -30 + k * 20, 0], color: C.rosa, borde: SIN}))]},
            {nombre: "puesto_toldo", poligono: [[-50, -100], [50, -100], [44, -80], [-44, -80]], color: C.celeste, borde: SIN}]},
        globo("Globo rojo", "globo_1", 470, 520, 640, 1500), globo("Globo amarillo", "globo_2", 495, 515, 680, 4200),
        globo("Globo celeste", "globo_3", 520, 522, 660, 6800), globo("Globo rosa", "globo_4", 485, 518, 700, 8600),
        // suelo del frente
        {nombre: "suelo", en: [0, PISO], plano: 0, rect: [-300, 0, 1600, 200], color: "#7a9a50", borde: SIN,
            colores: {noche: "#2d3b2a"}, claves: {forma: [[0, ""], [3000, ""], [11000, "noche", "suave"]]}},
        {nombre: "camino", en: [0, PISO], plano: 0, rect: [-300, 50, 1600, 120], color: "#d9b98a", borde: SIN,
            colores: {noche: "#55493a"}, claves: {forma: [[0, ""], [3000, ""], [11000, "noche", "suave"]]}},
        caminante("Visitante A", "visitante_1", -60, 1400, 690, 0, 14000, 1.1),
        caminante("Visitante B", "visitante_2", 1400, -80, 710, 2000, 15500, 1.15),
        caminante("Visitante C", "visitante_3", -60, 1400, 700, 5000, 16000, 1.05),
        // velo de noche sobre todo el decorado (las luces y los fuegos van despues)
        {nombre: "velo_noche", en: [0, 0], plano: 2, rect: [-300, -300, 1600, 900], color: "rgba(10,12,40,1)", borde: SIN,
            claves: {opacidad: [[0, 0], [4000, 0], [11000, 0.35, "suave"]]}},
        // guirnalda de luces arriba del frente (las bombillas parpadean desfasadas)
        {nombre: "guirnalda", en: [0, 0], plano: 3, partes: [
            ...Array.from({length: 40}, (_, k) => {
                const x = -40 + k * 35, y = 30 + 18 * Math.sin(Math.PI * ((k % 10) / 10));
                return {nombre: `foco_${k}`, en: [x, r2(y)], circulo: {r: 5, lados: 8}, color: VIVOS[k % VIVOS.length], borde: SIN, claves: parpadeo(k)};
            })]},
    ],
    efectos: [
        ...fuego(1, 420, 120, 11600, "#ff4d6d", "#ffd166"),
        ...fuego(2, 820, 90, 12600, "#4cc9f0", "#ffffff"),
        ...fuego(3, 620, 160, 13500, "#ffd166", "#ff9f1c"),
        ...fuego(4, 1000, 140, 14400, "#06d6a0", "#b9fbc0"),
        ...fuego(5, 300, 80, 15100, "#c77dff", "#ffffff"),
    ],
};
guardar("escena.json", escena);
console.log(`assets: ${assets.length}, recorrido del carrito: ${T_REC} ms`);
