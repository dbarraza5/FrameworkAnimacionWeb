// "La otra mitad del camino" (Everest 1996), fase 4: escenas 1 a 4 (documento/guion_everest.md).
// Despues de generar.mjs (usa sus assets). Capitulo "La otra mitad del camino".
//   node herramientas/ejemplos/everest/escenas.mjs   -> escena_1.json .. escena_4.json
// Los tiempos de la narracion son estimados (13 caracteres por segundo); la fase de audio los ajusta a la voz real.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, LUGAR, ZONA, camaraPlanos, narrador} from "../comun/papel.mjs";
import {LINEAS, CIMA, PERFIL, AGOTADO, FONDOS, enLinea} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const L = (k) => 360 + k * LUGAR;
const X = (k, x) => L(k) - 360 + x;                         // x del cuadro -> mundo, en el lugar k
// un fondo con su capa lejana detras: paralaje 0,6 (se corre y crece menos con la camara); centro: el centro del
// lugar, donde las dos capas se ven tal como estan dibujadas
const fondo = (nombre, k) => [
    ...(FONDOS.find((f) => f.nombre === nombre).corte ? [{instancia: `${nombre} (lejos)`, nombre: `fondo_${k}_lejos`, en: [L(k) - 360, 0], plano: -11, paralaje: {factor: 0.6, centro: [L(k), 640]}}] : []),
    {instancia: nombre, nombre: `fondo_${k}`, en: [L(k) - 360, 0], plano: -10}];
const piso = (linea, x) => Math.round(enLinea(LINEAS[linea], x));
// alguien que camina por la linea del piso: claves x, y cada 200 ms (x del cuadro, lugar k)
// avance(t) (0..1) cambia el ritmo: caminaAgotado avanza solo en los pasos de la accion "Agotado" (que empieza en t0)
function camina(k, linea, x0, x1, t0, t1, avance = (t) => (t - t0) / (t1 - t0)) {
    const ts = [];
    for (let t = t0; t < t1; t += 100) ts.push(t);
    ts.push(t1);
    const xs = (t) => x0 + (x1 - x0) * avance(t);
    const antes = (v) => t0 > 0 ? [[0, v, "mantener"]] : [];
    return {x: [...antes(X(k, x0)), ...ts.map((t) => [t, Math.round(X(k, xs(t)))])], y: [...antes(piso(linea, x0)), ...ts.map((t) => [t, piso(linea, xs(t))])]};
}
const caminaAgotado = (k, linea, x0, x1, t0, t1) => camina(k, linea, x0, x1, t0, t1, (t) => AGOTADO.avance(t - t0) / AGOTADO.avance(t1 - t0));
const persona = (asset, nombre, k, linea, x, extra = {}) => ({instancia: asset, nombre, en: [X(k, x), piso(linea, x)], ...extra});
// textos pegados a la pantalla
const rotulo = (texto, desde, hasta, fy, tamano = 30, color = "#ffffff", extra = {}) =>
    ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 200, fuente: "sans", sombra: "rgba(6,12,28,0.9)", resplandor: 10, ...extra});
const N = (texto, desde, hasta) => narrador(texto, desde, hasta, 30);
// el reloj en primer plano: fondo oscuro con nieve que pasa; agujas de h0 a h1 (horas, decimales)
function planoReloj(k, t0, t1, h0, h1, nombre = "reloj") {
    const ang = (h) => ({hora: (h % 12) * 30, min: h * 360});
    const a = ang(h0), b = ang(h1);
    return [
        {nombre: `${nombre}_fondo`, en: [L(k), 640], rect: [-560, -900, 560, 900], color: "#1b2a44", borde: T0,
            degradado: {tipo: "lineal", de: [0, -700], a: [0, 700], colores: [[0, "#24395e"], [1, "#0f1a2e"]]}},
        {instancia: "Reloj", nombre, en: [L(k) + 40, 640], escala: 1.05,
            claves_partes: {aguja_hora: {rotacion: [[t0, a.hora], [t1, b.hora]]}, aguja_min: {rotacion: [[t0, a.min], [t1, b.min]]}}},
    ];
}
const nieveReloj = (k, t0, t1) => ({tipo: "particulas", nombre: `Nieve reloj ${k}`, en: [X(k, -160), 500], inicio: t0 - 3000, fin: t1, tasa: 24, vida: 3200,
    velocidad: 340, angulo: 8, dispersion: 30, gravedad: 30, tam_ini: 6, tam_fin: 4, color_ini: "#ffffff", color_fin: "#dbe6f2", opacidad: 0.8, sonido: "no_lleva"});
const penacho = (k, t0, t1) => ({tipo: "particulas", nombre: `Penacho ${k}`, en: [X(k, CIMA[0] + 30), CIMA[1] - 40], inicio: t0 - 3000, fin: t1, tasa: 8, vida: 3200,
    velocidad: 160, angulo: -4, dispersion: 16, gravedad: -6, tam_ini: 16, tam_fin: 120, color_ini: "#ffffff", color_fin: "#dbe6f2", suave: "si", opacidad: 0.45, sonido: "no_lleva"});
const rafaga = (k, x, y, t0, t1) => ({tipo: "particulas", nombre: `Ráfaga ${k}`, en: [X(k, x), y], inicio: t0 - 2000, fin: t1, tasa: 30, vida: 2400, velocidad: 330, angulo: -12,
    dispersion: 14, gravedad: 10, tam_ini: 3, tam_fin: 2, color_ini: "#ffffff", color_fin: "#e2ecf6", opacidad: 0.85, sonido: "no_lleva"});
const base = (nombre, duracion) => ({tipo: "escena", nombre, duracion, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva", estilo: {papel: {intensidad: 0.12, fibras: 0.6, escala: 1}}});

// ================================================================== 1. LA REGLA (gancho)
// A: el reloj marca las 14:00 desde el cuadro 0. B: la fila sigue subiendo por la cresta hacia la cima.
function escena1() {
    const TA = 4500, TF = 12500;
    const fila = [["Sherpa 1", 545], ["Hall", 445], ["Namba", 345], ["Hansen", 245], ["Sherpa 2", 145], ["Weathers", 45]].map(([n, x], i) => {
        const agotado = n === "Hansen", k = (agotado ? caminaAgotado : camina)(1, "cresta", x, x + 55, 0, TF);
        return {instancia: `Alpinista ${n}`, nombre: `fila_${i}`, en: [k.x[0][1], k.y[0][1]], acciones: [agotado ? [0, "Agotado"] : [i * 230, "Subir"]], claves: k};
    });
    return {...base("1. La regla", TF),
        camara: camaraPlanos([{t: 0, de: [L(0), 640, 1.08], a: [L(0), 640, 1.0]}, {t: TA, de: [L(1) + 130, 700, 1.2], a: [L(1) - 30, 660, 1.0]}], TF),
        objetos: [...planoReloj(0, 0, TA, 14, 14.02), ...fondo("Fondo cresta", 1), ...fila],
        efectos: [nieveReloj(0, 0, TA), penacho(1, TA, TF), rafaga(1, -40, 900, TA, TF)],
        dialogos: [
            rotulo("HISTORIA REAL", 0, TF, 0.1, 26, "#ffd166", {entrada: 0}),
            rotulo("EVEREST · 10 DE MAYO DE 1996", 0, TF, 0.145, 30, "#ffffff", {entrada: 0}),
            N("En el Everest hay una regla: si se te hace tarde, das la vuelta, aunque la cima esté ahí.", 200, 7000),
            N("Ese día no la cumplieron.", 7200, 9300),
            N("Ocho personas no volvieron.", 9500, TF),
            rotulo("8 NO VOLVIERON", 9500, TF, 0.7, 54, "#ffffff", {entrada: 300}),
        ],
    };
}

// ================================================================== 2. LOS EQUIPOS
// El campamento base, a cara descubierta: el grupo de Hall (izquierda) y el de Fischer (derecha), con sus nombres
// la primera vez. Cierra con la frase de Hall. El narrador va arriba: abajo estan los nombres.
function escena2() {
    const T1 = 2200, T2 = 4600, T3 = 7000, T4 = 10200, TF = 15500;
    const p = (n, x, extra = {}) => persona(`Alpinista ${n} (campamento)`, n.toLowerCase().replace(/ /g, "_"), 0, "base", x, extra);
    // nombre debajo de los pies (dy: alternado para que no se encimen los vecinos)
    const nombre = (quien, texto, desde, hasta, dy) => ({estilo: "texto", quien, parte: "bota_cerca", en: [0, dy], texto, desde, hasta, tamano: 14, color: "#ffffff",
        alinear: "centro", vertical: "arriba", velocidad: 0, entrada: 250, fuente: "sans", sombra: "rgba(6,12,28,0.95)", resplandor: 8});
    const Na = (texto, desde, hasta) => ({...N(texto, desde, hasta), posicion: "arriba"});
    return {...base("2. Los equipos", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0) - 70, 700, 1.0], a: [L(0) + 70, 720, 1.06]},
            {t: T1, de: [L(0) - 190, 890, 1.6], a: [L(0) - 180, 890, 1.65]},
            {t: T2, de: [L(0) + 130, 890, 1.6], a: [L(0) + 120, 890, 1.65]},
            {t: T3, de: [L(0) - 170, 860, 1.3], a: [L(0) - 170, 870, 1.4]},
            {t: T4, de: [L(0) - 205, 890, 1.9], a: [L(0) - 215, 890, 2.0]}], TF),
        objetos: [
            ...fondo("Fondo campamento base", 0),
            {instancia: "Carpa amarilla", nombre: "carpa_1", en: [X(0, 20), 992], escala: 0.8},
            {instancia: "Carpa naranja", nombre: "carpa_2", en: [X(0, 380), 994], escala: 0.9},
            {instancia: "Carpa azul", nombre: "carpa_3", en: [X(0, 660), 1000], escala: 0.8},
            // grupo de Hall: Hall habla; sus clientes lo escuchan (miran a la izquierda)
            p("Namba", 50, {acciones: [[0, "Quieto"]], escala: 0.8}),
            p("Hall", 130, {acciones: [[0, "Quieto"], [T4, "Hablar"]], escala: 0.85}),
            p("Hansen", 215, {acciones: [[300, "Quieto"]], espejo: true, escala: 0.85}),
            p("Weathers", 295, {acciones: [[700, "Quieto"]], espejo: true, escala: 0.85}),
            // grupo de Fischer
            p("Boukreev", 410, {acciones: [[200, "Quieto"]], escala: 0.85}),
            p("Fischer", 490, {acciones: [[0, "Quieto"]], escala: 0.85}),
            p("Sherpa 2", 570, {acciones: [[500, "Quieto"]], espejo: true, escala: 0.8}),
        ],
        efectos: [],
        dialogos: [
            rotulo("CAMPAMENTO BASE · 5.364 m", 200, T1, 0.3, 28),
            Na("Dos de los mejores guías del mundo, Rob Hall y Scott Fischer, llevan clientes a la cima.", 300, T3 - 100),
            rotulo("ROB HALL · NUEVA ZELANDA", T1 + 100, T2, 0.3, 30, "#ff8a7a"),
            nombre("namba", "Yasuko Namba", T1 + 300, T2, 24), nombre("hall", "Rob Hall\nguía", T1 + 300, T2, 58),
            nombre("hansen", "Doug Hansen", T1 + 300, T2, 24), nombre("weathers", "Beck Weathers", T1 + 300, T2, 58),
            rotulo("SCOTT FISCHER · EE. UU.", T2 + 100, T3, 0.3, 30, "#ffd166"),
            nombre("boukreev", "Anatoli Boukreev\nguía", T2 + 300, T3, 58), nombre("fischer", "Scott Fischer\nguía", T2 + 300, T3, 24),
            Na("Algunos pagaron sesenta y cinco mil dólares.", T3 + 100, T4 - 100),
            rotulo("HASTA USD 65.000 POR PERSONA", T3 + 1300, T4, 0.3, 28, "#ffffff"),
            {quien: "hall", parte: "cara", texto: "Con suficiente terquedad, cualquier tonto sube esta montaña. Lo difícil es bajar vivo.", desde: T4 + 300, hasta: TF - 200, velocidad: 28},
        ],
    };
}

// ---- perfil de la ruta: la fila (un punto grande y otros detras) va del Balcon (espera) al Escalon Hillary
const enRuta = (x) => Math.round(enLinea(PERFIL.ruta, x));
function puntosEnRuta(k, t0, t1, {x0 = 270, x1 = 510, espera = 1300} = {}) {
    const ts = []; for (let t = t0; t <= t1; t += 100) ts.push(t);
    const xs = (t, atras) => Math.max(110, x0 + (x1 - x0) * Math.max(0, Math.min(1, (t - t0 - espera) / (t1 - 500 - t0 - espera))) - atras);
    return Array.from({length: 7}, (_, i) => {
        const atras = i * 13 + (i ? 6 : 0), r = i ? 4.5 : 8;
        return {nombre: `fila_ruta_${i}`, en: [X(k, xs(t0, atras)), enRuta(xs(t0, atras))], plano: 3, partes: [
            {nombre: `fila_ruta_${i}_halo`, circulo: {r: r * 2.4, lados: 14}, color: "rgba(255, 209, 102, 0.3)", borde: T0, mezcla: "suma"},
            {nombre: `fila_ruta_${i}_punto`, circulo: {r, lados: 12}, color: i ? "#ffe2a0" : "#ffd166", borde: T0}],
            claves: {x: ts.map((t) => [t, X(k, xs(t, atras))]), y: ts.map((t) => [t, enRuta(xs(t, atras))])}};
    });
}
// (el primero, en el borde izquierdo, va a la derecha de su marca)
const nombresRuta = (k, t0, t1) => PERFIL.puntos.map((q, i) => ({estilo: "texto", texto: `${q.nombre}\n${q.alto}`, desde: t0, hasta: t1, en: [X(k, q.en[0] + (i ? -22 : 22)), q.en[1] - 8],
    tamano: 22, color: "#ffffff", alinear: i ? "derecha" : "izquierda", velocidad: 0, entrada: 250, fuente: "sans", sombra: "rgba(6,12,28,0.95)", resplandor: 8}));

// ================================================================== 3. EL ASCENSO
// A: de noche, la fila de linternas sube por la arista. B: la cola se detiene en el escalon sin cuerdas.
// C: el reloj corre de las 6 a las 11:30.
function escena3() {
    const TB = 6500, TC = 10500, TF = 15000;
    // linternas lejanas: puntos que suben por la huella de la ladera (y mas arriba, fuera del cuadro)
    const LAD = [[-140, 1180], [200, 1080], [500, 960], [860, 820], [1100, 720]];
    const linternas = Array.from({length: 28}, (_, i) => {
        const x0 = -100 + i * 40 + (i % 3) * 7, x1 = x0 + 46, y = (x) => Math.round(enLinea(LAD, x) - 6);
        return {nombre: `linterna_${i}`, en: [X(0, x0), y(x0)], plano: 2, partes: [
            {nombre: `linterna_${i}_halo`, circulo: {r: 10, lados: 12}, color: "rgba(255, 236, 170, 0.25)", borde: T0, mezcla: "suma"},
            {nombre: `linterna_${i}_luz`, circulo: {r: 2.6, lados: 8}, color: "#fff6c4", borde: T0}],
            claves: {x: [[0, X(0, x0)], [TB, X(0, x1)]], y: [[0, y(x0)], [TB, y(x1)]]}};
    });
    const k1 = camina(0, "ladera", 470, 540, 0, TB), k2 = camina(0, "ladera", 380, 450, 0, TB);
    const cola = [["Hansen", 90], ["Namba", 170], ["Weathers", 250], ["Hall", 330], ["Fischer", 405]].map(([n, x], i) =>
        persona(`Alpinista ${n}`, `cola_${i}`, 1, "escalon", x, {acciones: [[TB + i * 300, "Quieto"]]}));
    return {...base("3. El ascenso", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0) + 60, 700, 1.2], a: [L(0) + 100, 690, 1.25]},
            {t: TB, de: [L(1) - 60, 740, 1.25], a: [L(1) - 30, 730, 1.3]},
            {t: TC, de: [L(2), 640, 1.0], a: [L(2), 640, 1.05]}], TF),
        objetos: [
            ...fondo("Fondo ladera de noche", 0), ...linternas,
            {instancia: "Alpinista Sherpa 1", nombre: "sherpa_noche", en: [k1.x[0][1], k1.y[0][1]], escala: 1.1, acciones: [[0, "Subir"]], claves: k1, claves_partes: {haz: {opacidad: [[0, 1]]}}},
            {instancia: "Alpinista Hall", nombre: "hall_noche", en: [k2.x[0][1], k2.y[0][1]], escala: 1.1, acciones: [[600, "Subir"]], claves: k2, claves_partes: {haz: {opacidad: [[0, 1]]}}},
            ...fondo("Fondo escalón", 1), ...cola,
            // arriba del escalon, un sherpa trabaja con la cuerda
            persona("Alpinista Sherpa 2", "sherpa_cuerda", 1, "escalon", 560, {acciones: [[TB, "Cuerda"]], espejo: true}),
            ...fondo("Fondo perfil de la ruta", 2), ...puntosEnRuta(2, TC, TF),
        ],
        efectos: [],
        dialogos: [
            rotulo("CAMPAMENTO 4 · 7.900 m", 200, TB, 0.3, 28),
            rotulo("00:00", 200, TB, 0.345, 40, "#ffd166"),
            // (en este plano el narrador va arriba: abajo estan los alpinistas)
            {...N("A medianoche salen del último campamento: unos treinta alpinistas en una sola fila.", 300, TB - 100), posicion: "arriba"},
            rotulo("06:00", TB + 100, TC, 0.13, 40, "#ffd166"),
            N("Arriba faltan cuerdas.", TB + 200, TC - 200),
            // el perfil: el narrador arriba (abajo estan los nombres de la ruta); la hora a la izquierda
            ...nombresRuta(2, TC, TF),
            {...N("Pierden horas.", TC + 200, TF - 200), posicion: "arriba"},
            rotulo("06:00", TC + 100, TC + 1500, 0.5, 46, "#ffd166", {en: {cuadro: [0.24, 0.5]}, salida: 0}),
            rotulo("11:30", TF - 1300, TF, 0.5, 46, "#ffd166", {en: {cuadro: [0.24, 0.5]}}),
        ],
    };
}

// ================================================================== 4. TARDE EN LA CIMA
// A: el reloj y la hora de dar la vuelta. B: Fischer llega a la cima, agotado. C: Hall espera a Hansen,
// que sube muy despacio; desde abajo suben las nubes y la luz baja.
function escena4() {
    const TB = 4600, TC = 9600, TF = 16000;
    const LLEGA = TB + Math.round(AGOTADO.dur * 0.8);   // dos pasos con sus pausas: Fischer llega y se dobla
    const kF = caminaAgotado(1, "cresta", 430, 520, TB, LLEGA), kH = caminaAgotado(2, "cresta", 300, 390, TC, TF);
    return {...base("4. Tarde en la cima", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0), 640, 1.0], a: [L(0), 640, 1.06]},
            {t: TB, de: [L(1) + 140, 700, 1.4], a: [L(1) + 160, 690, 1.45]},
            {t: TC, de: [L(2) + 130, 720, 1.25], a: [L(2) + 10, 740, 1.15]}], TF),
        objetos: [
            ...planoReloj(0, 0, TB, 14, 14.05),
            ...fondo("Fondo cresta", 1),
            {instancia: "Alpinista Fischer", nombre: "fischer", en: [kF.x[0][1], kF.y[0][1]], acciones: [[TB, "Agotado"], [LLEGA, "Doblado"]], claves: kF},
            ...fondo("Fondo cresta", 2),
            {instancia: "Nubes de tormenta", nombre: "nubes", en: [X(2, 0), 1300], claves: {y: [[0, 1300, "mantener"], [TC, 1300, "suave"], [TF, 1080]]}},
            persona("Alpinista Hall", "hall_cima", 2, "cresta", 540, {acciones: [[TC, "Quieto"]], espejo: true}),
            {instancia: "Alpinista Hansen", nombre: "hansen", en: [kH.x[0][1], kH.y[0][1]], acciones: [[TC, "Agotado"]], claves: kH},
            // la luz baja: un velo que oscurece todo el lugar
            {nombre: "velo_tarde", en: [L(2), 640], rect: [-600, -900, 600, 900], color: "rgba(20, 30, 58, 1)", borde: T0,
                claves: {opacidad: [[0, 0, "mantener"], [TC, 0, "suave"], [TF, 0.3]]}},
        ],
        efectos: [nieveReloj(0, 0, TB), penacho(1, TB, TC), penacho(2, TC, TF), rafaga(2, -40, 900, TC, TF)],
        dialogos: [
            rotulo("HORA PARA DAR LA VUELTA", 200, TB, 0.12, 28),
            rotulo("13:00 o 14:00", 200, TB, 0.165, 40, "#ffd166"),
            N("Había que dar la vuelta a la una o a las dos.", 300, TB - 100),
            rotulo("SCOTT FISCHER · ~15:40", TB + 100, TC, 0.13, 30, "#ffd166"),
            N("Fischer llegó pasadas las tres y media, agotado.", TB + 200, TC - 100),
            rotulo("DOUG HANSEN · ~16:00", TC + 100, TF, 0.13, 30, "#8ab4ff"),
            N("Doug Hansen, cerca de las cuatro.", TC + 200, TC + 3000),
            N("Rob Hall lo esperó.", TC + 3200, TF - 200),
        ],
    };
}

const ESCENAS = [escena1(), escena2(), escena3(), escena4()];
ESCENAS.forEach((e, i) => guardar(`escena_${i + 1}.json`, e));
console.log(ESCENAS.map((e) => `${e.nombre}: ${(e.duracion / 1000).toFixed(1)} s`).join(" · "), `· total ${(ESCENAS.reduce((s, e) => s + e.duracion, 0) / 1000).toFixed(1)} s`);
