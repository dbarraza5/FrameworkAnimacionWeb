// Escenas de "Tarra y Bella" (guion_tarra.md), papel recortado luminoso, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/tarra/escenas.mjs   (despues de generar.mjs) -> escena_1.json ... escena_5.json
// Tiempos del guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar. Una frase por cuadro de narrador.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, SUELO, LUGAR, ZONA, fondoEn, fig, camaraPlanos, narrador, titulo, plano} from "../comun/papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const L = (k) => 360 + k * LUGAR;
const TARRA = "Tarra (papel)", BELLA = "Bella (papel)", E_T = 1.1, E_B = 1.4;
// sombra de papel un poco mas corrida para los animales grandes
const tarra = (nombre, x, acciones, extra = {}) => fig(TARRA, nombre, x, acciones, extra, {escala: E_T, desplaza: [12, 6]});
const bella = (nombre, x, acciones, extra = {}) => fig(BELLA, nombre, x, acciones, extra, {escala: E_B, desplaza: [6, 4]});
const titulo2 = (texto, desde, hasta, extra = {}) => titulo(texto, desde, hasta, {color: "#6a4a30", ...extra});
// corazones de papel que suben y se desvanecen (desde un punto, en un instante)
const corazones = (n, x, y, t0, k = 4) => Array.from({length: k}, (_, i) => {
    const t = t0 + i * 450, dx = (i % 2 ? 1 : -1) * (18 + i * 8);
    return {nombre: `${n}_${i}`, en: [x + dx, y], plano: 4, color: i % 2 ? "#f28aa0" : "#f6a8b8", borde: T0,
        poligono: [[0, 8], [-10, -2], [-10, -8], [-5, -12], [0, -8], [5, -12], [10, -8], [10, -2]],
        claves: {y: [[0, y], [t, y, "suave"], [t + 1600, y - 140]], opacidad: [[0, 0], [t, 0, "suave"], [t + 300, 1], [t + 1200, 1, "suave"], [t + 1600, 0]],
            escala_x: [[0, 1.4]], escala_y: [[0, 1.4]]}};
});

// ================================================================== 1. EL GANCHO (~7 s)
// primer plano: la pata enorme baja despacio... y le rasca la panza a la perrita; se abre el plano: el titulo
const T_ABRE = 3600, T_FIN1 = 7200;
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, 470, "suave"], [T_ABRE, 470, "suave"], [T_FIN1, 380]], y: [[0, 930, "suave"], [T_ABRE, 930, "suave"], [T_FIN1, 800]],
        zoom: [[0, 2.6, "suave"], [T_ABRE, 2.4, "suave"], [T_FIN1, 1.15]]}},
    objetos: [
        fondoEn("Fondo prado (papel)", 360),
        ...tarra("tarra", 230, [[0, "Bajar la pata", false], [2600, "Rascar"]]),
        ...bella("bella", 410, [[0, "Panza arriba"]]),
        ...corazones("cor1", 430, 900, 3000, 3),
    ],
    dialogos: [
        narrador("Una elefanta gigante… y su mejor amiga: una perrita callejera.", 300, T_FIN1 - 200),
        titulo2("TARRA Y BELLA", T_ABRE + 600, T_FIN1, {tamano: 50}),
    ],
};

// ================================================================== 2. LA AMISTAD (~13 s)
// A (0-4,5 s): Bella llega sola por el prado hasta Tarra. B: montaje de tres planos (uno por palabra): comer, pasear, siesta.
const TB2 = 4500, T_COMER = TB2, T_PASEAR = TB2 + 2600, T_SIESTA = TB2 + 5200, T_FIN2 = TB2 + 8000;
const escena2 = {
    tipo: "escena", nombre: "2. La amistad", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [380, 860, 1.05], a: [370, 860, 1.1]},
        {t: T_COMER, de: [L(1) - 20, 900, 1.3], a: [L(1) - 20, 900, 1.35]},
        {t: T_PASEAR, de: [L(2) - 60, 860, 1.15], a: [L(2) + 120, 860, 1.15]},
        {t: T_SIESTA, de: [L(3), 910, 1.4], a: [L(3), 910, 1.5]}], T_FIN2),
    objetos: [
        // A: el prado; Tarra pasta; Bella llega corriendo desde la derecha
        fondoEn("Fondo prado (papel)", 360),
        ...tarra("tarra", 200, [[0, "Quieto"], [2600, "Trompa arriba", false]]),
        ...bella("bella", 600, [[0, "Caminar"], [2600, "Quieto"]], {espejo: true, claves: {x: [[0, 820], [2600, 470]]}}),
        ...corazones("cor2", 470, 880, 2800, 2),
        // B1: comer (Tarra con su monton de pasto; Bella con su plato)
        fondoEn("Fondo prado (papel)", L(1)),
        {nombre: "pasto_comer", en: [L(1) - 10, SUELO], plano: 1, partes: [{nombre: "pasto_pila", en: [0, -18], elipse: [70, 24], color: "#d8c070", borde: T0},
            {nombre: "pasto_pila2", en: [10, -32], elipse: [46, 16], color: "#e6d080", borde: T0}]},
        ...tarra("tarra_come", L(1) - 230, [[0, "Quieto"]]),
        {nombre: "plato", en: [L(1) + 170, SUELO], plano: 1, partes: [{nombre: "plato_base", en: [0, -6], elipse: [28, 8], color: "#d86a5a", borde: T0}, {nombre: "plato_comida", en: [0, -12], elipse: [20, 5], color: "#8a5a3a", borde: T0}]},
        ...bella("bella_come", L(1) + 120, [[0, "Quieto"]]),
        // B2: pasear (las dos caminan juntas por el prado)
        fondoEn("Fondo prado (papel)", L(2)),
        ...tarra("tarra_pasea", L(2) - 200, [[0, "Caminar"]], {claves: {x: [[0, L(2) - 260], [T_SIESTA - T_PASEAR, L(2) - 40]].map(([t, v]) => [T_PASEAR + t - (t ? T_PASEAR : 0), v])}}),
        ...bella("bella_pasea", L(2) + 100, [[0, "Caminar"]], {claves: {x: [[T_PASEAR, L(2) + 60], [T_SIESTA, L(2) + 280]]}}),
        // B3: la siesta bajo el arbol
        fondoEn("Fondo prado (papel)", L(3)),
        ...tarra("tarra_siesta", L(3) - 120, [[0, "Dormir"]]),
        ...bella("bella_siesta", L(3) + 140, [[0, "Dormir"]], {espejo: true}),
    ],
    dialogos: [
        narrador("Se llamaban Tarra y Bella, y vivían en un santuario de elefantes en Tennessee.", 300, TB2 - 200),
        titulo2("SANTUARIO DE ELEFANTES · TENNESSEE", 600, TB2 - 200, {tamano: 22}),
        narrador("Lo hacían todo juntas: comer, pasear, dormir la siesta.", TB2 + 200, T_FIN2 - 200),
        // las "Z" de la siesta
        ...["z", "Z", "Z"].map((z, i) => ({texto: z, desde: T_SIESTA + 600 + i * 500, hasta: T_FIN2, estilo: "texto", en: [L(3) + 40 + i * 20, 850 - i * 34], tamano: 22 + i * 8,
            color: "#7a5a40", fuente: "serif", velocidad: 0, entrada: 300})),
    ],
};
// (el paseo: claves x de Tarra en tiempo de escena)
escena2.objetos.forEach((o) => { if (/^tarra_pasea/.test(o.nombre)) o.claves = {x: [[T_PASEAR, (o.nombre.endsWith("sombra") ? 12 : 0) + L(2) - 260], [T_SIESTA, (o.nombre.endsWith("sombra") ? 12 : 0) + L(2) - 40]]}; });

// ================================================================== 3. LA PANZA (~7 s)
// Bella se tira panza arriba y Tarra le rasca la barriga con la pata; corazones de papel
const T_FIN3 = 7000;
const escena3 = {
    tipo: "escena", nombre: "3. La panza", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, 420, "suave"], [T_FIN3, 450]], y: [[0, 900, "suave"], [T_FIN3, 910]], zoom: [[0, 1.45, "suave"], [T_FIN3, 1.65]]}},
    objetos: [
        fondoEn("Fondo prado (papel)", 360),
        ...tarra("tarra", 230, [[0, "Quieto"], [1400, "Rascar"]]),
        ...bella("bella", 520, [[0, "Caminar"], [1200, "Panza arriba"]], {espejo: true, claves: {x: [[0, 560], [1200, 420]]}}),
        ...corazones("cor3", 430, 880, 2000, 5),
    ],
    dialogos: [
        narrador("Bella se ponía panza arriba… y Tarra le rascaba la barriga con la pata.", 300, T_FIN3 - 200),
    ],
};

// ================================================================== 4. LA ESPERA (~15 s)
// A: la oficina por dentro; Bella acostada en su camita, la cuidadora la acaricia.
// B: afuera, Tarra junto a la reja mirando la ventana; pasan los dias: sol -> lluvia -> noche con luna -> sol, y Tarra sigue ahi.
const TB4 = 5500, T_LLUVIA = TB4 + 2600, T_NOCHE = TB4 + 5000, T_DIA = TB4 + 7400, T_FIN4 = TB4 + 9800;
const X4 = L(1);
const escena4 = {
    tipo: "escena", nombre: "4. La espera", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [370, 860, 1.3], a: [370, 870, 1.4]},
        {t: TB4, de: [X4 + 40, 780, 1.05], a: [X4 + 40, 790, 1.12]}], T_FIN4),
    objetos: [
        // A: adentro
        fondoEn("Fondo oficina adentro (papel)", 360),
        {instancia: "Camita (papel)", nombre: "camita", en: [310, SUELO], escala: 1.4},
        ...fig(BELLA, "bella_cama", 310, [[0, "Acostada"]], {}, {escala: 1.3, desplaza: [6, 4], y: SUELO - 20}),
        ...fig("Cuidadora (papel)", "cuidadora", 470, [[0, "Acariciar"]], {espejo: true}, {escala: 1.4}),
        // B: afuera; Tarra mira hacia la ventana de la oficina (a su derecha)
        fondoEn("Fondo oficina afuera (papel)", X4),
        ...tarra("tarra_espera", X4 - 150, [[0, "Quieto"]]),
        // la lluvia: cielo gris y gotas
        plano("cielo_gris", X4, "#5a6a80", [[0, 0], [T_LLUVIA - 300, 0, "suave"], [T_LLUVIA, 0.32], [T_NOCHE - 300, 0.32, "suave"], [T_NOCHE, 0]]),
        {instancia: "Lluvia (papel)", nombre: "lluvia", en: [X4 + 40, SUELO], plano: 11,
            claves: {opacidad: [[0, 0], [T_LLUVIA - 300, 0, "suave"], [T_LLUVIA, 1], [T_NOCHE - 300, 1, "suave"], [T_NOCHE, 0]]}},
        // la noche: azul oscuro y la luna
        plano("noche", X4, "#1a2440", [[0, 0], [T_NOCHE - 300, 0, "suave"], [T_NOCHE, 0.55], [T_DIA - 300, 0.55, "suave"], [T_DIA, 0]]),
        {nombre: "luna", en: [X4 - 180, 330], plano: 10, circulo: {r: 34, lados: 24}, color: "#f6f0d0", borde: T0,
            partes: [{nombre: "luna_sombra", en: [14, -8], circulo: {r: 30, lados: 24}, color: "#3a4666", borde: T0}],
            claves: {opacidad: [[0, 0], [T_NOCHE - 200, 0, "suave"], [T_NOCHE + 200, 1], [T_DIA - 300, 1, "suave"], [T_DIA, 0]]}},
        // la ventana se enciende de noche (Bella adentro)
        {nombre: "ventana_luz", en: [X4 + 225, SUELO - 460], plano: 10, rect: [-93, -68, 93, 68], color: "#ffe9a8", borde: T0,
            partes: [{nombre: "ventana_halo", en: [0, 0], elipse: [170, 130], borde: T0, degradado: {tipo: "radial", centro: [0, 0], radio: 170, colores: [[0, "rgba(255,220,140,0.45)"], [1, "rgba(255,220,140,0)"]]}}],
            claves: {opacidad: [[0, 0], [T_NOCHE, 0, "suave"], [T_NOCHE + 400, 1], [T_DIA - 300, 1, "suave"], [T_DIA, 0]]}},
    ],
    dialogos: [
        narrador("Un día, Bella se lastimó la columna y no podía moverse.", 300, TB4 - 200),
        narrador("La cuidaron semanas en una oficina…", TB4 + 200, T_NOCHE - 200),
        narrador("y Tarra esperó junto a la reja. Todos los días.", T_NOCHE, T_FIN4 - 200),
    ],
};

// ================================================================== 5. EL REENCUENTRO (~14 s)
// A: frente a la oficina; Bella sale por la puerta, Tarra levanta la trompa, Bella corre y se tira panza arriba; Tarra le rasca.
// B: el prado al atardecer, las dos juntas; el cierre.
const TB5 = 7600, T_FIN5 = TB5 + 6600;
const escena5 = {
    tipo: "escena", nombre: "5. El reencuentro", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [250, 870, 1.12], a: [230, 900, 1.25]},
        {t: TB5, de: [L(1) + 20, 850, 1.3], a: [L(1) + 20, 820, 1.08]}], T_FIN5),
    objetos: [
        fondoEn("Fondo oficina afuera (papel)", 360),
        ...tarra("tarra", 60, [[0, "Quieto"], [1400, "Trompa arriba", false], [3400, "Rascar"]]),
        // sale despacio por la puerta, corre los ultimos pasos y se tira panza arriba
        ...bella("bella", 435, [[0, "Caminar"], [1800, "Correr"], [2600, "Panza arriba"]], {espejo: true, claves: {x: [[0, 440], [1800, 400], [2600, 255]]}}),
        ...corazones("cor5", 265, 880, 3400, 5),
        // el atardecer
        fondoEn("Fondo prado atardecer (papel)", L(1)),
        ...tarra("tarra_final", L(1) - 210, [[0, "Quieto"]]),
        ...bella("bella_final", L(1) + 130, [[0, "Quieto"]], {espejo: true}),
        plano("calido", L(1), "#f29a50", [[0, 0], [TB5, 0.12]]),
        ...corazones("cor5b", L(1) + 20, 760, TB5 + 3600, 3),
    ],
    dialogos: [
        narrador("Cuando Bella se recuperó, corrió hacia Tarra… y se tiró panza arriba otra vez.", 300, TB5 - 200),
        narrador("Fueron inseparables durante ocho años.", TB5 + 200, TB5 + 3000),
        narrador("Una gigante y una perrita callejera… eligieron lo mismo: estar juntas.", TB5 + 3200, T_FIN5 - 200),
        titulo2("Tarra y Bella · Historia real", TB5 + 3600, T_FIN5, {tamano: 34}),
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};   // Damian, tierno
const ESCENAS = [escena1, escena2, escena3, escena4, escena5];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log("escenas 1 a 5 escritas en", DIR);
