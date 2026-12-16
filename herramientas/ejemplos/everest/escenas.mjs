// "La otra mitad del camino" (Everest 1996), fases 4 y 5: escenas 1 a 9 (documento/guion_everest.md).
// Despues de generar.mjs (usa sus assets). Capitulo "La otra mitad del camino".
//   node herramientas/ejemplos/everest/escenas.mjs   -> escena_1.json .. escena_9.json
// Los tiempos de la narracion son estimados (13 caracteres por segundo); la fase de audio los ajusta a la voz real.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, LUGAR, ZONA, camaraPlanos, narrador} from "../comun/papel.mjs";
import {LINEAS, CIMA, PERFIL, AGOTADO, FONDOS, enLinea, SENTADO_DY} from "./mundo.mjs";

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
    const fila = [["Sherpa 1", 430], ["Hall", 330], ["Namba", 230], ["Hansen", 130], ["Sherpa 2", 30], ["Weathers", -70]].map(([n, x], i) => {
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
            rotulo("8 NO VOLVIERON", 9500, TF, 0.6, 54, "#ffffff", {entrada: 300}),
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
        alinear: "centro", vertical: "arriba", velocidad: 0, entrada: 250, fuente: "sans", sombra: "rgba(6,12,28,0.95)", resplandor: 8, voz: false});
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
    const TB = 6500, TC = 9500, TF = 12500;
    // la fila lejana: siluetas chicas con la linterna en la frente y su haz, que suben por la huella de la ladera
    const LAD = [[-140, 1180], [200, 1080], [500, 960], [860, 820], [1100, 720]];
    const linternas = Array.from({length: 28}, (_, i) => {
        const x0 = -100 + i * 40 + (i % 3) * 7, x1 = x0 + 46, y = (x) => Math.round(enLinea(LAD, x) - 6);
        const sil = "#10182a", pt = (p) => p;
        return {nombre: `linterna_${i}`, en: [X(0, x0), y(x0)], plano: 2, partes: [
            {nombre: `linterna_${i}_haz`, poligono: pt([[6, -30], [46, -46], [48, -26]]), color: "rgba(255, 240, 190, 0.22)", borde: T0, mezcla: "suma"},
            {nombre: `linterna_${i}_cuerpo`, poligono: pt([[-7, 0], [-3, 0], [-1, -9], [1, 0], [5, 0], [4, -12], [5, -22], [0, -25], [-5, -22], [-6, -12]]), color: sil, borde: T0},
            {nombre: `linterna_${i}_mochila`, poligono: pt([[-11, -23], [-4, -24], [-4, -12], [-10, -12]]), color: sil, borde: T0},
            {nombre: `linterna_${i}_cabeza`, en: [1, -29], circulo: {r: 4.5, lados: 10}, color: sil, borde: T0},
            {nombre: `linterna_${i}_halo`, en: [5, -30], circulo: {r: 8, lados: 12}, color: "rgba(255, 236, 170, 0.3)", borde: T0, mezcla: "suma"},
            {nombre: `linterna_${i}_luz`, en: [5, -30], circulo: {r: 2.2, lados: 8}, color: "#fff6c4", borde: T0}],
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
    const TB = 4600, TC = 9600, TF = 15000;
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

// ================================================================== FASE 5: piezas comunes
// ventisca: cuatro chorros de nieve que cruzan el cuadro de izquierda a derecha
const ventisca = (k, t0, t1, fuerza = 1) => [160, 480, 800, 1120].map((y, i) => ({tipo: "particulas", nombre: `Ventisca ${k} ${i}`, en: [X(k, -220), y],
    inicio: t0 - 2600, fin: t1, tasa: Math.round(26 * fuerza), vida: 2600, velocidad: 500, angulo: 8, dispersion: 20, gravedad: 40,
    tam_ini: 4, tam_fin: 3, color_ini: "#ffffff", color_fin: "#dbe6f2", opacidad: 0.75, sonido: "no_lleva"}));
// un velo sobre todo el lugar (oscurece o blanquea); claves de opacidad
const velo = (k, nombre, color, opacidad) => ({nombre, en: [L(k), 640], plano: 6, rect: [-700, -1000, 700, 1000], color, borde: T0, claves: {opacidad}});
// nieve que se junta sobre alguien tendido (pies en x; el cuerpo queda a la derecha de los pies)
const montonNieve = (nombre, k, linea, x, escala, color, opacidad) => {
    const y = piso(linea, x), w = 250 * escala, h = 66 * escala;
    return {nombre, en: [X(k, x), y], plano: 2, poligono: [[-20 * escala, 4], [w * 0.1, -h * 0.7], [w * 0.4, -h], [w * 0.7, -h * 0.85], [w + 10 * escala, -h * 0.3], [w + 26 * escala, 4]],
        color, borde: T0, claves: {opacidad}};
};
// alguien que da vueltas en la nieve: recorre una elipse y se da vuelta (escala_x) cuando cambia de sentido
function vueltas(k, linea, cx, r, t0, t1, periodo, fase0, esc) {
    const x = [], y = [], ex = []; let dir = 0;
    for (let t = t0; t <= t1; t += 100) {
        const a = fase0 + 2 * Math.PI * (t - t0) / periodo, xx = cx + r * Math.cos(a), d = -Math.sin(a) >= 0 ? 1 : -1;
        x.push([t, Math.round(X(k, xx))]); y.push([t, Math.round(piso(linea, xx) + 16 * Math.sin(a))]);
        if (d !== dir) { ex.push([t, d * esc, "mantener"]); dir = d; }
    }
    return {x, y, escala_x: ex};
}
const sentado = (linea, x, esc = 1) => piso(linea, x) + Math.round(SENTADO_DY * esc);
const LUZ = {haz: {opacidad: [[0, 1]]}};
// textos pegados a un punto del mundo (lugar k)
const enMundo = (texto, k, x, y, desde, hasta, tamano = 20, color = "#ffffff") => ({estilo: "texto", texto, desde, hasta, en: [X(k, x), y], tamano, color,
    alinear: "centro", velocidad: 0, entrada: 300, fuente: "sans", sombra: "rgba(6,12,28,0.95)", resplandor: 8});

// ================================================================== 5. LA TORMENTA
// A: en la cresta, la fila baja y las nubes suben desde el valle. B: de noche en el Collado, un grupo con linternas
// da vueltas en la ventisca; a la derecha, lejos y apenas visibles, las carpas con luz.
function escena5() {
    const TB = 6500, TF = 15500;
    const bajan = [["Sherpa 1", 470], ["Harris", 380], ["Namba", 290]].map(([n, x], i) => {
        const k = camina(0, "cresta", x, x - 120, 0, TB);
        return {instancia: `Alpinista ${n}`, nombre: `baja_${i}`, en: [k.x[0][1], k.y[0][1]], espejo: true, acciones: [[i * 200, "Caminar"]], claves: k};
    });
    const grupo = [["Namba", 0], ["Weathers", 1.6], ["Cliente 1", 3.1], ["Cliente 2", 4.4], ["Cliente 3", 5.5]].map(([n, f], i) => {
        const v = vueltas(1, "collado", 150 + i * 45, 70 + (i % 3) * 25, TB, TF, 8000 + i * 900, f, 0.75);
        return {instancia: `Alpinista ${n}`, nombre: `grupo_${i}`, en: [v.x[0][1], v.y[0][1]], escala: 0.75, acciones: [[TB, i % 2 ? "Tambalearse" : "Caminar"]], claves: v, claves_partes: LUZ};
    });
    return {...base("5. La tormenta", TF),
        camara: camaraPlanos([{t: 0, de: [L(0) + 40, 700, 1.15], a: [L(0), 720, 1.1]}, {t: TB, de: [L(1) + 40, 600, 1.12], a: [L(1) + 30, 610, 1.18]}], TF),
        objetos: [
            ...fondo("Fondo cresta", 0), ...bajan,
            {instancia: "Nubes de tormenta", nombre: "nubes_suben", en: [X(0, 0), 1300], plano: 4, claves: {y: [[0, 1350, "suave"], [TB, 820]]}},
            velo(0, "velo_tarde", "rgba(20, 30, 58, 1)", [[0, 0.1, "suave"], [TB, 0.5]]),
            ...fondo("Fondo collado de noche", 1),
            {instancia: "Carpa con luz", nombre: "carpa_lejos_1", en: [X(1, 560), piso("collado", 560)], escala: 0.45},
            {instancia: "Carpa con luz", nombre: "carpa_lejos_2", en: [X(1, 635), piso("collado", 635)], escala: 0.4},
            ...grupo,
            // la ventisca casi no deja ver: un velo blanco que va y viene
            {...velo(1, "velo_ventisca", "rgba(214, 226, 240, 1)", [[TB, 0.18, "suave"], [TB + 2500, 0.32, "suave"], [TB + 5000, 0.2, "suave"], [TB + 7500, 0.34, "suave"], [TF, 0.22]])},
        ],
        efectos: [penacho(0, 0, TB), rafaga(0, -40, 900, 0, TB), ...ventisca(1, TB, TF, 1.3)],
        dialogos: [
            N("Al bajar, una tormenta subió desde el valle.", 300, TB - 200),
            rotulo("VIENTO HURACANADO", TB + 200, TF, 0.3, 32),
            rotulo("−40 °C DE SENSACIÓN", TB + 200, TF, 0.345, 32, "#8ab4ff"),
            enMundo("las carpas", 1, 600, piso("collado", 600) + 40, TB + 2500, TF, 26, "#ffd166"),
            {...N("Se hizo de noche, y un grupo quedó dando vueltas a unos cientos de metros de sus carpas, sin verlas.", TB + 300, TF - 200), posicion: "arriba"},
        ],
    };
}

// ================================================================== 6. RESCATES
// A: Boukreev sale solo de la carpa hacia la ventisca. B: vuelve con tres personas. C: dos quedan en el hielo
// (Namba y Weathers); la nieve los va cubriendo.
function escena6() {
    const TB = 6000, TC = 10000, TF = 16500;
    const ida = camina(0, "collado", 520, 120, 600, TB);
    const vuelta = camina(1, "collado", 60, 430, TB, TC);
    const siguen = [["Cliente 1", 70], ["Cliente 2", 140], ["Cliente 3", 205]].map(([n, atras], i) => {
        const k = camina(1, "collado", 60 - atras, 430 - atras - 40, TB + 200 * i, TC);
        return {instancia: `Alpinista ${n}`, nombre: `rescatado_${i}`, en: [k.x[0][1], k.y[0][1]], escala: 0.85, acciones: [[TB, "Tambalearse"]], claves: k, claves_partes: LUZ};
    });
    const NIEVE = "#aebfd9";
    return {...base("6. Rescates", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0) + 120, 800, 1.35], a: [L(0) - 40, 800, 1.3]},
            {t: TB, de: [L(1) - 170, 800, 1.2], a: [L(1) + 110, 800, 1.2]},
            {t: TC, de: [L(2) + 20, 870, 1.3], a: [L(2) + 10, 880, 1.38]}], TF),
        objetos: [
            ...fondo("Fondo collado de noche", 0),
            {instancia: "Carpa con luz", nombre: "carpa_boukreev", en: [X(0, 580), piso("collado", 580)], escala: 1},
            {instancia: "Alpinista Boukreev", nombre: "boukreev", en: [ida.x[0][1], ida.y[0][1]], espejo: true, escala: 0.9, acciones: [[0, "Quieto"], [600, "Caminar"]], claves: ida, claves_partes: LUZ},
            velo(0, "velo_0", "rgba(214, 226, 240, 1)", [[0, 0.1, "suave"], [TB, 0.28]]),
            ...fondo("Fondo collado de noche", 1),
            {instancia: "Carpa con luz", nombre: "carpa_vuelta", en: [X(1, 640), piso("collado", 640)], escala: 0.9},
            {instancia: "Alpinista Boukreev", nombre: "boukreev_vuelve", en: [vuelta.x[0][1], vuelta.y[0][1]], escala: 0.9, acciones: [[TB, "Caminar"]], claves: vuelta, claves_partes: LUZ},
            ...siguen,
            velo(1, "velo_1", "rgba(214, 226, 240, 1)", [[TB, 0.25]]),
            ...fondo("Fondo collado de noche", 2),
            persona("Alpinista Namba", "namba_hielo", 2, "collado", 110, {escala: 0.9, acciones: [[TC, "Tendido"]]}),
            persona("Alpinista Weathers", "weathers_hielo", 2, "collado", 390, {escala: 0.9, acciones: [[TC, "Tendido"]]}),
            {...montonNieve("nieve_namba", 2, "collado", 110, 0.9, NIEVE, [[TC, 0.15, "suave"], [TF, 0.85]]), plano: 5},
            {...montonNieve("nieve_weathers", 2, "collado", 390, 0.9, NIEVE, [[TC, 0.1, "suave"], [TF, 0.7]]), plano: 5},
            velo(2, "velo_2", "rgba(10, 16, 32, 1)", [[TC, 0.1, "suave"], [TF, 0.35]]),
        ],
        efectos: [...ventisca(0, 0, TB), ...ventisca(1, TB, TC), ...ventisca(2, TC, TF, 0.8)],
        dialogos: [
            rotulo("ANATOLI BOUKREEV", 300, TC, 0.12, 32, "#cfd6e0"),
            rotulo("GUÍA DE FISCHER", 300, TC, 0.165, 26, "#ffd166"),
            N("Anatoli Boukreev salió solo a la tormenta y trajo de vuelta a tres personas.", 400, TC - 200),
            N("Dos quedaron en el hielo.", TC + 200, TC + 2600),
            rotulo("YASUKO NAMBA · 47 AÑOS", TC + 2800, TF, 0.12, 32, "#c9a8ff"),
            rotulo("2.ª MUJER JAPONESA EN LA CIMA", TC + 2800, TF, 0.165, 24),
            N("Yasuko Namba murió esa noche.", TC + 2800, TF - 200),
        ],
    };
}

// ================================================================== 7. ROB HALL
// A: Hall y Hansen sentados en la Cumbre Sur, de noche. B: llega Harris con su linterna y se pierde en la ventisca.
// C: al alba, Hall solo. D: Hall con la radio; corte al campamento base. E: la radio en la nieve se apaga.
function escena7() {
    const TB = 8000, TC = 14000, TD = 19000, TD2 = 23600, TE = 29000, TF = 36000;
    const harris = camina(0, "cumbreSur", -60, 130, TB, TB + 2600);
    const sigue = camina(0, "cumbreSur", 130, 560, TB + 3600, TC - 300);
    const hx = 300, hy = sentado("cumbreSur", hx, 1.1);
    return {...base("7. Rob Hall", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0) + 20, 760, 1.35], a: [L(0), 770, 1.45]},
            {t: TB, de: [L(0) - 20, 760, 1.2], a: [L(0) + 40, 760, 1.2]},
            {t: TC, de: [L(1) - 20, 780, 1.45], a: [L(1) - 30, 790, 1.6]},
            {t: TD, de: [L(1) - 40, 810, 2.0], a: [L(1) - 45, 815, 2.1]},
            {t: TD2, de: [L(2) - 60, 860, 1.7], a: [L(2) - 60, 860, 1.8]},
            {t: TE, de: [L(3), 900, 1.8], a: [L(3), 910, 2.0]}], TF),
        objetos: [
            ...fondo("Fondo cumbre sur de noche", 0),
            {instancia: "Alpinista Hansen", nombre: "hansen_noche", en: [X(0, 170), sentado("cumbreSur", 170, 1.1)], escala: 1.1, acciones: [[0, "Sentado"]]},
            {instancia: "Alpinista Hall", nombre: "hall_noche", en: [X(0, hx), sentado("cumbreSur", hx, 1.1)], escala: 1.1, acciones: [[300, "Sentado"]], claves_partes: LUZ},
            {instancia: "Alpinista Harris", nombre: "harris", en: [harris.x[0][1], harris.y[0][1]], escala: 1.1,
                acciones: [[TB, "Subir"], [TB + 2600, "Quieto"], [TB + 3600, "Caminar"]],
                claves: {x: [...harris.x, ...sigue.x.slice(1)], y: [...harris.y, ...sigue.y.slice(1)], opacidad: [[0, 0, "mantener"], [TB, 1, "mantener"], [TB + 4200, 1, "suave"], [TC - 400, 0]]}, claves_partes: LUZ},
            velo(0, "velo_noche", "rgba(214, 226, 240, 1)", [[0, 0.12, "suave"], [TB, 0.2, "suave"], [TC, 0.34]]),
            ...fondo("Fondo cumbre sur al alba", 1),
            {instancia: "Alpinista Hall", nombre: "hall_alba", en: [X(1, hx), sentado("cumbreSur", hx, 1.1)], escala: 1.1, acciones: [[TC, "Sentado"], [TD, "Radio sentado"]]},
            ...fondo("Fondo campamento base", 2),
            {instancia: "Carpa naranja", nombre: "carpa_radio", en: [X(2, 180), 994], escala: 1},
            persona("Operador de radio", "operador", 2, "base", 330, {acciones: [[TD2, "Radio"]], espejo: true}),
            ...fondo("Fondo cumbre sur al alba", 3),
            {instancia: "Radio en la nieve", nombre: "radio_nieve", en: [X(3, 360), piso("cumbreSur", 360) + 60], escala: 0.9,
                acciones: [[TE, "Encendida"], [TE + 2600, "Apagarse", false], [TE + 4200, "Apagada"]]},
        ],
        efectos: [...ventisca(0, 0, TC, 1.1), ...ventisca(1, TC, TD2, 0.35), ...ventisca(3, TE, TF, 0.3)],
        dialogos: [
            rotulo("CUMBRE SUR · 8.750 m", 200, TB, 0.12, 30),
            N("Rob Hall no dejó solo a Doug Hansen. Pasaron la noche en la Cumbre Sur.", 300, TB - 200),
            rotulo("ANDY HARRIS · GUÍA", TB + 200, TC, 0.12, 32, "#7fd39b"),
            N("Andy Harris subió a ayudarlos y desapareció.", TB + 300, TC - 200),
            N("Al amanecer, Doug ya no estaba.", TC + 400, TD - 200),
            N("Esa tarde, por radio, Hall habló con su esposa, embarazada de siete meses.", TD + 200, TD2 - 100),
            rotulo("AL OTRO LADO: JAN ARNOLD", TD + 300, TD2, 0.12, 30, "#ff8a7a"),
            rotulo("SU ESPOSA · EMBARAZADA DE 7 MESES", TD + 300, TD2, 0.165, 24),
            rotulo("CAMPAMENTO BASE", TD2 + 100, TE, 0.12, 30),
            rotulo("LA LLAMADA PASA POR LA RADIO Y UN TELÉFONO SATELITAL", TD2 + 100, TE, 0.165, 20),
            N("Le dijo que durmiera bien y que no se preocupara demasiado.", TD2 + 200, TE - 200),
            N("Rob Hall murió allí.", TE + 300, TE + 2400),
            N("Su hija nació dos meses después.", TE + 2600, TE + 4800),
            N("Scott Fischer también murió en la bajada.", TE + 5000, TF - 100),
        ],
    };
}

// ================================================================== 8. BECK WEATHERS
// A: la silueta cubierta de nieve en el Collado, de dia. B: se levanta y camina tambaleandose hacia las carpas.
// C: dos dias despues, el helicoptero en el valle.
function escena8() {
    const TB = 7000, TB2 = TB + 2600, TC = 15500, TF = 27500;
    const wx = 200, cam = camina(0, "collado", wx, 470, TB2, TC);
    const hx0 = -500, hx1 = 330, hy = piso("valle", hx1);
    return {...base("8. Beck Weathers", TF),
        camara: camaraPlanos([
            {t: 0, de: [L(0) - 20, 900, 1.9], a: [L(0) - 10, 900, 1.8]},
            {t: TB, de: [L(0) + 10, 860, 1.5], a: [L(0) + 110, 840, 1.4]},
            {t: TC, de: [L(1), 720, 1.0], a: [L(1) + 20, 760, 1.12]}], TF),
        objetos: [
            ...fondo("Fondo collado de día", 0),
            {instancia: "Carpa amarilla", nombre: "carpa_1", en: [X(0, 600), piso("collado", 600)], escala: 0.8},
            {instancia: "Carpa naranja", nombre: "carpa_2", en: [X(0, 720), piso("collado", 720)], escala: 0.8},
            {instancia: "Alpinista Weathers", nombre: "weathers", en: [X(0, wx), piso("collado", wx)],
                acciones: [[0, "Tendido"], [TB, "Levantarse", false], [TB2, "Tambalearse"]], claves: cam},
            montonNieve("nieve_weathers", 0, "collado", wx, 1, "#e9eff7", [[0, 0.92, "mantener"], [TB - 600, 0.92, "suave"], [TB + 300, 0]]),
            ...fondo("Fondo valle", 1),
            {instancia: "Alpinista Weathers", nombre: "weathers_valle", en: [X(1, 520), piso("valle", 520)], espejo: true, escala: 0.8, acciones: [[TC, "Quieto"]]},
            {instancia: "Helicóptero", nombre: "heli", en: [X(1, hx0), 520], escala: 0.9, acciones: [[TC, "Volar"]],
                claves: {x: [[TC, X(1, hx0), "suave"], [TC + 5000, X(1, hx1)]], y: [[TC, 520, "suave"], [TC + 5000, hy - 120, "suave"], [TC + 7000, hy]]}},
        ],
        efectos: [rafaga(0, -40, 820, 0, TC), {tipo: "particulas", nombre: "Polvo heli", en: [X(1, hx1), hy], inicio: TC + 5600, fin: TF, tasa: 30, vida: 1400, velocidad: 220,
            angulo: 0, dispersion: 180, gravedad: 60, tam_ini: 6, tam_fin: 26, color_ini: "#ffffff", color_fin: "#e2ecf6", opacidad: 0.6, sonido: "no_lleva"}],
        dialogos: [
            N("Entonces pasó algo que nadie esperaba.", 300, 3200),
            rotulo("BECK WEATHERS", 3300, TC, 0.12, 32, "#ffa36b"),
            rotulo("DADO POR MUERTO", 3300, TC, 0.165, 26),
            N("Beck Weathers, al que daban por muerto, despertó.", 3400, TB - 100),
            {quien: "weathers", parte: "cara", texto: "Pensé en mi familia. Y me levanté.", desde: TB + 400, hasta: TB + 4200, velocidad: 24},
            N("Casi ciego y congelado, se levantó y caminó solo hasta el campamento.", TB + 4400, TC - 200),
            rotulo("PILOTO: MADAN K. C. · ~6.000 m", TC + 300, TF, 0.12, 28, "#ffd166"),
            N("Dos días después, un helicóptero lo rescató a seis mil metros.", TC + 300, TC + 5600),
            N("Perdió parte de un brazo, los dedos de la otra mano y la nariz.", TC + 5800, TF - 3000),
            N("Pero vivió.", TF - 2800, TF - 200),
        ],
    };
}

// ================================================================== 9. LOS NOMBRES
// La montana en calma al amanecer; los nombres aparecen uno por uno sobre la cumbre. Cierra con la pregunta.
function escena9() {
    const TF = 14000;
    const sur = ["Rob Hall", "Andy Harris", "Doug Hansen", "Yasuko Namba", "Scott Fischer"];
    const norte = ["Tsewang Samanla", "Dorje Morup", "Tsewang Paljor"];
    return {...base("9. Los nombres", TF),
        camara: camaraPlanos([{t: 0, de: [L(0), 640, 1.12], a: [L(0), 600, 1.0]}], TF),
        objetos: [{instancia: "Fondo montaña al amanecer", nombre: "fondo_0", en: [L(0) - 360, 0], plano: -10}],
        efectos: [{tipo: "particulas", nombre: "Penacho cima", en: [X(0, 420), 340], inicio: -3000, fin: TF, tasa: 6, vida: 3600, velocidad: 120, angulo: -4, dispersion: 14,
            gravedad: -4, tam_ini: 14, tam_fin: 90, color_ini: "#fff1ea", color_fin: "#f6dcd2", suave: "si", opacidad: 0.4, sonido: "no_lleva"}],
        dialogos: [
            N("Ese día murieron ocho personas.", 300, 4400),
            ...sur.map((n, i) => rotulo(n.toUpperCase(), 1000 + i * 1300, 1000 + (i + 1) * 1300 - 100, 0.5, 44, "#ffffff", {entrada: 300})),
            ...norte.map((n, i) => rotulo(n.toUpperCase(), 7500, 10800, 0.46 + i * 0.04, 30, "#d9e2f2", {entrada: 300})),
            rotulo("(CARA NORTE)", 7500, 10800, 0.58, 22, "#d9e2f2", {entrada: 300}),
            N("La cima es solo la mitad del camino.", 7600, 10700),
            rotulo("¿TÚ HABRÍAS DADO LA VUELTA?", 11000, TF, 0.5, 40, "#ffd166", {entrada: 400}),
            N("¿Tú habrías dado la vuelta?", 11200, TF - 200),
        ],
    };
}

const ESCENAS = [escena1(), escena2(), escena3(), escena4(), escena5(), escena6(), escena7(), escena8(), escena9()];
// voces (fase 6): Damian narra; Hall (Marco Ruiz, sereno) y Weathers (Darian, agotado) tienen una frase cada uno
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}, hall: {motor: "elevenlabs", voz: "Yzf6MbjAm6T3WgC7SBWE"},
    weathers: {motor: "elevenlabs", voz: "cFHyNjU5sA8lLsQ9uZtZ"}};
ESCENAS.forEach((e) => { e.voces = VOCES; });
ESCENAS.forEach((e, i) => guardar(`escena_${i + 1}.json`, e));
console.log(ESCENAS.map((e) => `${e.nombre}: ${(e.duracion / 1000).toFixed(1)} s`).join(" · "), `· total ${(ESCENAS.reduce((s, e) => s + e.duracion, 0) / 1000).toFixed(1)} s`);
