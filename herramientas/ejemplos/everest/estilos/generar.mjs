// "La otra mitad del camino" (Everest 1996): documento/planeacion_everest.md y guion_everest.md.
// Fase 2 (2D): PRUEBA DE TRES ESTILOS con la misma escena corta (9,6 s, vertical, tres planos):
//   A (0-3,4 s): la cresta de la cumbre a las 14:00; Hall (rojo) y Hansen (azul) suben; banderas y penacho.
//   B (3,4-6,6 s): el Collado Sur de noche, en la tormenta; tres alpinistas con linterna se alejan de las
//                  carpas sin verlas; ventisca.
//   C (6,6-9,6 s): la Cumbre Sur al amanecer; Hall acurrucado, botellas de oxigeno vacias, nieve que lo cubre.
// Todo se dibuja UNA vez y se viste con cada estilo:
//   papel   -> comun/estilos.mjs "papel" + sombra de papel en las capas + escena.estilo.papel (grano)
//   acuarela-> comun/estilos.mjs "acuarela" + escena.estilo.acuarela (bordes que respiran)
//   duotono -> los colores base + escena.estilo con paleta de 3 tonos frios y tramado de Bayer
//   node herramientas/ejemplos/everest/estilos/generar.mjs   -> asset_NN.json + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, pts2, LUGAR, ZONA, camaraPlanos, narrador} from "../../comun/papel.mjs";
import {estilos} from "../../comun/estilos.mjs";
import {alpinista} from "../../tres_d/everest/mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const poli = (nombre, puntos, color, extra = {}) => ({nombre, poligono: pts2(puntos), color, borde: T0, ...extra});
// interpolacion de una linea quebrada [[x, y]...] en x
const enLinea = (L, x) => {
    for (let i = 0; i < L.length - 1; i++) if (x <= L[i + 1][0]) { const [a, b] = [L[i], L[i + 1]], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * Math.max(0, u); }
    return L[L.length - 1][1];
};
// borde ondulado (nubes, nieve): de x0 a x1 alrededor de y, con amplitud a
const ondas = (x0, x1, y, a, n, fase = 0) => Array.from({length: n + 1}, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, y + a * Math.sin(i * 1.7 + fase) + a * 0.5 * Math.sin(i * 3.1 + fase)]; });

const COL = {
    cieloAlto: "#16294a", cieloMedio: "#3b5f8e", horizonte: "#b7cde3", nube: "#eef3f9", nubeSombra: "#d3deeb",
    lejos: "#9fb3cc", lejosNieve: "#dbe5f0", nieve: "#e6edf6", nieveSombra: "#c6d3e3", nieveNorte: "#a9b9cf", roca: "#3a4558", rocaClara: "#56637a",
    noche1: "#060b17", noche2: "#16223a", nieveNoche: "#4e6283", nieveNocheOsc: "#33445f", carpa: "#d9822b", carpaOsc: "#a45c1c",
    alba1: "#0d1832", alba2: "#2e4772", alba3: "#c98a6a", nieveAlba: "#b8c6dc", nieveAlbaOsc: "#8597b4", botella: "#d08a2c",
    hall: "#d8312b", hansen: "#2d6fd1", amarillo: "#e0a82e", naranja: "#e0662b", morado: "#7d55c2",
};
// las capas grandes (sin contorno ni mancha de acuarela)
const FONDOS = /^(a_cielo|a_nubes.*|b_cielo|b_suelo|c_cielo|c_suelo|.*_sombra_papel)$/;

// ================================================================== FONDOS (coordenadas del cuadro: x 0..720, y 0..1280, con margen)
// A: la cresta de la cumbre. La linea de la cresta (por donde caminan) sube hasta la cima en (560, 610).
const CRESTA = [[-120, 940], [150, 822], [330, 742], [470, 664], [560, 610], [660, 648], [860, 716]];
const CIMA = [560, 610];
function fondoCresta() {
    const pie = (x) => [x, enLinea(CRESTA, x)];
    return [
        poli("a_cielo", [[-120, -60], [860, -60], [860, 1000], [-120, 1000]], COL.cieloMedio,
            {degradado: lineal([0, 0], [0, 900], [[0, COL.cieloAlto], [0.6, COL.cieloMedio], [1, COL.horizonte]])}),
        // picos lejanos (mas bajos que la cumbre: asoman sobre las nubes)
        poli("a_lejos_1", [[-120, 880], [-40, 812], [40, 846], [130, 790], [230, 850], [300, 880]], COL.lejos),
        poli("a_lejos_1_nieve", [[100, 812], [130, 790], [162, 815], [140, 808], [120, 820]], COL.lejosNieve),
        poli("a_lejos_2", [[440, 900], [560, 820], [620, 846], [700, 798], [800, 860], [860, 900]], COL.lejos),
        poli("a_lejos_2_nieve", [[672, 818], [700, 798], [730, 820], [708, 812], [690, 826]], COL.lejosNieve),
        // mar de nubes (dos capas)
        poli("a_nubes_atras", [...ondas(-120, 860, 868, 10, 14), [860, 1400], [-120, 1400]], COL.nubeSombra),
        poli("a_nubes", [...ondas(-120, 860, 900, 14, 12, 1), [860, 1400], [-120, 1400]], COL.nube),
        // la cresta: la cara norte (en sombra) asoma a la derecha de la cima; la cara sur, iluminada
        poli("a_cara_norte", [[560, 610], [860, 668], [860, 716], [660, 648]], COL.nieveNorte),
        poli("a_cresta", [...CRESTA, [860, 1400], [-120, 1400]], COL.nieve,
            {degradado: lineal([0, 640], [0, 1300], [[0, COL.nieve], [1, COL.nieveSombra]])}),
        // costillas de roca que bajan de la cresta y sombras en la nieve
        // vetas de roca que nacen en el filo de la cresta y bajan afinandose (pegadas al filo, sin hueco)
        ...[[-30, 170, 1], [120, 230, 0], [270, 200, 1], [420, 150, 0], [640, 120, 1]].map(([x, h, k2], k) => {
            const y0 = enLinea(CRESTA, x - 10), y1 = enLinea(CRESTA, x + 26);
            return poli(`a_roca_${k}`, [[x - 10, y0 + 2], [x + 26, y1 + 2], [x + 20, y1 + h * 0.4], [x + 6, y0 + h], [x - 4, y0 + h * 0.45]], k2 ? COL.rocaClara : COL.roca);
        }),
        poli("a_sombra_1", [[60, 990], [260, 900], [420, 860], [300, 1060], [90, 1180]], COL.nieveSombra),
        poli("a_sombra_2", [[480, 760], [620, 720], [760, 780], [700, 960], [560, 900]], COL.nieveSombra),
        // banderas de oracion en la cima, entre dos postes
        poli("a_poste_1", [[CIMA[0] - 70, CIMA[1] + 4], [CIMA[0] - 66, CIMA[1] + 4], [CIMA[0] - 66, CIMA[1] - 96], [CIMA[0] - 70, CIMA[1] - 96]], "#5b4a3a"),
        poli("a_poste_2", [[CIMA[0] + 70, CIMA[1] + 10], [CIMA[0] + 74, CIMA[1] + 10], [CIMA[0] + 74, CIMA[1] - 66], [CIMA[0] + 70, CIMA[1] - 66]], "#5b4a3a"),
        poli("a_cuerda", [[CIMA[0] - 68, CIMA[1] - 94], [CIMA[0], CIMA[1] - 74], [CIMA[0] + 72, CIMA[1] - 64], [CIMA[0] + 72, CIMA[1] - 62], [CIMA[0], CIMA[1] - 72], [CIMA[0] - 68, CIMA[1] - 92]], "#2b2b2b"),
        ...Array.from({length: 7}, (_, k) => {
            const x = CIMA[0] - 56 + k * 19, y = CIMA[1] - 92 + (k < 4 ? k * 6 : 18 + (k - 3) * 2);
            return {...poli(`a_bandera_${k}`, [[-6, 0], [6, 0], [7, 14], [-5, 15]], ["#2f6fd6", "#f2f2ee", "#d6332b", "#2f9a4e", "#f2c230"][k % 5]), en: [x, y], pivote: [0, 0],
                bucle: "repetir", claves: {rotacion: [[0, -8, "suave"], [500 + k * 27, 8, "suave"], [1200, -8]]}};
        }),
    ];
}
// B: el Collado Sur de noche, en la tormenta. Suelo en y ~ 900; las carpas a la derecha, lejos.
const SUELO_B = [[-120, 930], [200, 905], [420, 890], [620, 880], [860, 872]];
function fondoCollado() {
    const carpa = (k, x, y, s) => [
        poli(`b_carpa_${k}`, [[x - 34 * s, y], [x, y - 34 * s], [x + 34 * s, y]], COL.carpa),
        poli(`b_carpa_${k}_lado`, [[x, y - 34 * s], [x + 34 * s, y], [x + 46 * s, y - 4 * s], [x + 12 * s, y - 36 * s]], COL.carpaOsc),
        {nombre: `b_carpa_${k}_luz`, en: [x, y - 12 * s], circulo: {r: 46 * s, lados: 20}, color: "rgba(255, 190, 110, 0.22)", borde: T0, mezcla: "suma"},
    ];
    return [
        poli("b_cielo", [[-120, -60], [860, -60], [860, 1000], [-120, 1000]], COL.noche2, {degradado: lineal([0, 0], [0, 900], [[0, COL.noche1], [1, COL.noche2]])}),
        poli("b_lomas", [[-120, 860], [80, 820], [260, 850], [480, 810], [700, 846], [860, 830], [860, 960], [-120, 960]], COL.nieveNocheOsc),
        ...carpa(1, 640, 878, 1), ...carpa(2, 718, 874, 0.8), ...carpa(3, 580, 884, 0.7),
        poli("b_suelo", [...SUELO_B, [860, 1400], [-120, 1400]], COL.nieveNoche, {degradado: lineal([0, 880], [0, 1350], [[0, COL.nieveNoche], [1, COL.nieveNocheOsc]])}),
        poli("b_rocas", [[40, 1000], [120, 960], [170, 1010], [110, 1040]], COL.roca),
        poli("b_rocas_2", [[460, 1080], [540, 1050], [600, 1100], [500, 1120]], COL.roca),
        poli("b_ventisquero", [...ondas(-120, 860, 1180, 18, 10, 2), [860, 1400], [-120, 1400]], COL.nieveNocheOsc),
    ];
}
// C: la Cumbre Sur al amanecer. Hall acurrucado contra un monticulo de nieve; botellas vacias.
function fondoCumbreSur() {
    // botella de oxigeno vacia, tirada en la nieve (inclinada: los puntos ya girados)
    const botella = (k, x, y, giro) => {
        const g = giro * Math.PI / 180, R = ([a, b]) => [a * Math.cos(g) - b * Math.sin(g), a * Math.sin(g) + b * Math.cos(g)];
        return {...poli(`c_botella_${k}`, [[-30, -7], [30, -7], [30, 7], [-30, 7]].map(R), COL.botella), en: [x, y],
            partes: [poli(`c_valvula_${k}`, [[30, -4], [38, -4], [38, 4], [30, 4]].map(R), "#8d949c")]};
    };
    const _no = () => ({
    });
    return [
        poli("c_cielo", [[-120, -60], [860, -60], [860, 1000], [-120, 1000]], COL.alba2, {degradado: lineal([0, 0], [0, 880], [[0, COL.alba1], [0.75, COL.alba2], [1, COL.alba3]])}),
        poli("c_nubes", [...ondas(-120, 860, 880, 8, 14, 3), [860, 1000], [-120, 1000]], "#8a96b4"),
        poli("c_lejos", [[-120, 880], [60, 836], [160, 860], [300, 820], [430, 870], [860, 880]], "#56688c"),
        // el monticulo de la Cumbre Sur y la cresta que sigue hacia la cima (a la derecha, arriba)
        poli("c_cresta_cima", [[380, 900], [620, 640], [700, 600], [860, 620], [860, 1000], [380, 1000]], COL.nieveAlbaOsc),
        poli("c_suelo", [[-120, 860], [120, 800], [260, 830], [430, 890], [600, 940], [860, 960], [860, 1400], [-120, 1400]], COL.nieveAlba,
            {degradado: lineal([0, 820], [0, 1300], [[0, COL.nieveAlba], [1, COL.nieveAlbaOsc]])}),
        poli("c_roca", [[110, 840], [170, 806], [210, 850], [160, 880]], COL.roca),
        botella(1, 470, 990, 12), botella(2, 540, 1010, -20),
    ];
}

// ================================================================== LOS ESTILOS
const E = estilos({fondo: FONDOS});
const ESTILOS = {
    papel: {sufijo: "(papel)", titulo: "Papel recortado frío", partes: (ps) => E.papel.partes(sombraPapel(ps)), estilo: {papel: {intensidad: 0.12, fibras: 0.6, escala: 1}}},
    acuarela: {sufijo: "(acuarela)", titulo: "Acuarela fría", partes: E.acuarela.partes, estilo: {acuarela: {desplazar: 3, escala: 18, velocidad: 0.3, lavado: 1.5, borde: 0.5, transparencia: 0.12}}},
    duotono: {sufijo: "(duotono)", titulo: "Duotono con tramado", partes: (ps) => ps, estilo: {paleta: ["#0a1430", "#5a7fb0", "#eef4fb"], tramado: "bayer4", pixel: 3, contraste: 1.1}},
};
// papel recortado: cada capa de un fondo lleva debajo su sombra (la misma forma, corrida y oscura)
function sombraPapel(partes) {
    return partes.flatMap((p) => !p.poligono || /cielo/.test(p.nombre) || p.en ? [p] : [
        {nombre: `${p.nombre}_sombra_papel`, poligono: p.poligono.map(([x, y]) => [x + 5, y + 7]), color: "rgba(8, 16, 34, 0.28)", borde: T0}, p]);
}

const ALPINISTAS = [["Hall", COL.hall], ["Hansen", COL.hansen], ["Amarillo", COL.amarillo], ["Naranja", COL.naranja], ["Morado", COL.morado]];
const ASSETS = [];
for (const [clave, S] of Object.entries(ESTILOS)) {
    const X = S.sufijo;
    for (const [n, c] of ALPINISTAS) {
        const a = alpinista(`Alpinista ${n} ${X}`, c);
        // el alpinista no lleva sombra de papel (la llevan las capas del fondo)
        ASSETS.push({...a, partes: clave === "papel" ? E.papel.partes(a.partes) : S.partes(a.partes)});
    }
    ASSETS.push({tipo: "asset", nombre: `Fondo cresta ${X}`, partes: [{nombre: `cresta_${clave}`, partes: S.partes(fondoCresta())}]});
    ASSETS.push({tipo: "asset", nombre: `Fondo collado ${X}`, partes: [{nombre: `collado_${clave}`, partes: S.partes(fondoCollado())}]});
    ASSETS.push({tipo: "asset", nombre: `Fondo cumbre sur ${X}`, partes: [{nombre: `csur_${clave}`, partes: S.partes(fondoCumbreSur())}]});
}
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ================================================================== ESCENAS DE PRUEBA (una por estilo)
const L = (k) => 360 + k * LUGAR;            // centro de cada lugar; los fondos van con su origen en L(k) - 360
const TB = 3400, TC = 6600, TF = 9600;
// claves x, y de alguien que camina sobre una linea del fondo (k: lugar)
const caminar = (k, linea, x0, x1, t0, t1, dy = 0) => {
    const ts = Array.from({length: Math.ceil((t1 - t0) / 200) + 1}, (_, i) => Math.min(t1, t0 + i * 200));
    const X = (t) => x0 + (x1 - x0) * (t - t0) / (t1 - t0);
    return {x: ts.map((t) => [t, Math.round(L(k) - 360 + X(t))]), y: ts.map((t) => [t, Math.round(enLinea(linea, X(t)) + dy)])};
};
const rotulo = (texto, desde, hasta, fy, tamano, color, entrada = 200) =>
    ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada, fuente: "sans"});

function prueba(clave) {
    const S = ESTILOS[clave], i = (n) => `${n} ${S.sufijo}`;
    const enA = (x) => L(0) - 360 + x, enB = (x) => L(1) - 360 + x, enC = (x) => L(2) - 360 + x;
    const hall = caminar(0, CRESTA, 330, 380, 0, TB), hansen = caminar(0, CRESTA, 150, 185, 0, TB);
    const perdidos = [["Amarillo", 330, 0], ["Naranja", 410, 120], ["Morado", 250, 240]].map(([n, x, d]) => {
        const k = caminar(1, SUELO_B, x, x - 70, TB, TC);
        return {instancia: i(`Alpinista ${n}`), nombre: `perdido_${n.toLowerCase()}`, en: [k.x[0][1], k.y[0][1]], espejo: true, escala: 0.9,
            acciones: [[0, "Subir"], [TB + d, "Subir"]], claves: k, claves_partes: {haz: {opacidad: [[0, 1]]}}};
    });
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${S.titulo}`, duracion: TF, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
        estilo: S.estilo,
        camara: camaraPlanos([
            {t: 0, de: [L(0), 650, 1], a: [L(0) + 20, 640, 1.05]},
            {t: TB, de: [L(1), 660, 1.02], a: [L(1) - 20, 660, 1.06]},
            {t: TC, de: [L(2), 690, 1], a: [L(2), 720, 1.08]}], TF),
        objetos: [
            {instancia: i("Fondo cresta"), nombre: "fondo_cresta", en: [L(0) - 360, 0], plano: -10},
            {instancia: i("Alpinista Hansen"), nombre: "hansen", en: [hansen.x[0][1], hansen.y[0][1]], acciones: [[0, "Subir"]], claves: hansen},
            {instancia: i("Alpinista Hall"), nombre: "hall", en: [hall.x[0][1], hall.y[0][1]], acciones: [[0, "Subir"]], claves: hall},
            {instancia: i("Fondo collado"), nombre: "fondo_collado", en: [L(1) - 360, 0], plano: -10},
            ...perdidos,
            // la ventisca vela todo (encima de los alpinistas)
            {nombre: "velo_ventisca", en: [L(1), 640], rect: [-500, -760, 500, 760], color: "rgba(190, 205, 228, 0.16)", borde: T0},
            {instancia: i("Fondo cumbre sur"), nombre: "fondo_csur", en: [L(2) - 360, 0], plano: -10},
            {instancia: i("Alpinista Hall"), nombre: "hall_csur", en: [enC(300), 911], acciones: [[0, "Sentado"]]},
            // la nieve lo va cubriendo
            {nombre: "nieve_encima", en: [enC(300), 850], poligono: pts2([[-36, 2], [-20, -26], [16, -40], [54, -30], [78, 2]]), color: COL.nieveAlba, borde: T0,
                claves: {opacidad: [[0, 0, "mantener"], [TC, 0, "suave"], [TF, 0.9]]}},
        ],
        efectos: [
            // A: el penacho de la cumbre y rafagas a ras de la cresta
            {tipo: "particulas", nombre: "Penacho", en: [enA(CIMA[0] + 30), CIMA[1] - 40], inicio: -2500, fin: TB, tasa: 8, vida: 3200, velocidad: 160, angulo: -4, dispersion: 16,
                gravedad: -6, tam_ini: 16, tam_fin: 120, color_ini: "#ffffff", color_fin: "#dbe6f2", suave: "si", opacidad: 0.45, sonido: "no_lleva"},
            {tipo: "particulas", nombre: "Ráfaga cresta", en: [enA(0), 900], inicio: -2000, fin: TB, tasa: 30, vida: 2400, velocidad: 330, angulo: -12, dispersion: 14,
                gravedad: 10, tam_ini: 3, tam_fin: 2, color_ini: "#ffffff", color_fin: "#e2ecf6", opacidad: 0.85, sonido: "no_lleva"},
            // B: ventisca horizontal
            ...[220, 560, 900, 1180].map((y, k) => ({tipo: "particulas", nombre: `Ventisca ${k + 1}`, en: [enB(-140), y], inicio: TB - 1800, fin: TC, tasa: 70, vida: 1500,
                velocidad: 640 + 60 * k, angulo: 6, dispersion: 22, gravedad: 40, tam_ini: 4, tam_fin: 3, color_ini: "#ffffff", color_fin: "#cfdcee", opacidad: 0.8, sonido: "no_lleva"})),
            // C: nieve que cae despacio
            ...[80, 360, 640].map((x, k) => ({tipo: "particulas", nombre: `Nieve ${k + 1}`, en: [enC(x), 40], inicio: TC - 6000, fin: TF, tasa: 14, vida: 9000,
                velocidad: 90, angulo: 98, dispersion: 40, gravedad: 0, tam_ini: 4, tam_fin: 3, color_ini: "#ffffff", color_fin: "#e8eef6", opacidad: 0.85, sonido: "no_lleva"})),
        ],
        dialogos: [
            rotulo("EVEREST · 10 DE MAYO DE 1996", 0, TB - 100, 0.115, 30, "#ffffff", 0),
            rotulo("8.849 m · 14:00", 0, TB - 100, 0.16, 40, "#ffd166", 0),
            narrador("Había que dar la vuelta a la una o a las dos. Rob Hall esperó.", 150, TB - 150, 45),
            rotulo("COLLADO SUR · 7.900 m", TB + 100, TC - 100, 0.13, 32, "#ffffff"),
            narrador("Al bajar, una tormenta subió desde el valle.", TB + 150, TC - 150),
            rotulo("CUMBRE SUR · 8.750 m", TC + 100, TF, 0.13, 32, "#ffffff"),
            narrador("Rob Hall no dejó solo a Doug Hansen.", TC + 150, TF - 100),
        ],
    };
}
for (const c of Object.keys(ESTILOS)) guardar(`estilo_${c}.json`, prueba(c));
console.log(`${ASSETS.length} assets; escenas: ${Object.keys(ESTILOS).map((c) => `estilo_${c}.json`).join(", ")}`);
