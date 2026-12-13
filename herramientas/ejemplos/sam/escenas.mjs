// Escenas de "Sam, el gato insumergible" (guion_sam.md). Vertical 9:16.
//   node herramientas/ejemplos/sam/escenas.mjs   (despues de generar.mjs) -> escena_1.json ... escena_3.json
// Horizonte de los fondos de mar en y = HOR; los barcos flotan con su linea de flotacion en y. Los tiempos son los del
// guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

const HOR = 760;
const VERT = {tamano: [720, 1280], centro: [360, 640]};
// zona segura de TikTok (arriba el buscador, abajo el texto y la musica, a la derecha los botones)
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const T0 = "rgba(0,0,0,0)";
const fondo = (asset, x, y = HOR) => ({instancia: asset, nombre: `fondo_${asset.split(" ").slice(1).join("_").toLowerCase()}_${x}`, en: [x, y], plano: -10});
const titulo = (texto, desde, hasta, extra = {}) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: "#ffffff",
    fuente: "sans", velocidad: 22, resplandor: 7, ...extra});
const narrador = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "narrador", posicion: "abajo", velocidad: 16});
// el mar por delante de un barco lejano: tapa el casco bajo la linea de flotacion (y lo que se hunde)
const MAR = {gris: [[0, "#5b6a76"], [0.3, "#46555f"], [1, "#24303a"]], dia: [[0, "#3c88c0"], [0.3, "#2c72a8"], [1, "#123c66"]], noche: [[0, "#1c2b4d"], [0.3, "#15213b"], [1, "#070d1c"]]};
const marDelante = (nombre, x, y, tono, plano = -4) => ({nombre, en: [0, 0], plano, rect: [x - 700, y, x + 700, y + 900], borde: T0,
    degradado: {tipo: "lineal", de: [0, y], a: [0, y + 700], colores: MAR[tono]}});
// una opacidad que se prende en t0 y se apaga en t1
const prender = (t0, t1, v = 1) => [[0, 0], [Math.max(1, t0) - 1, 0, "mantener"], [t0, v], [t1 - 1, v, "mantener"], [t1, 0]];
// columna de agua (un proyectil que cae al mar): crece y se desvanece
const columna = (n, x, y, t, alto = 140, plano = -1) => ({nombre: n, en: [x, y], plano, pivote: [0, 0], partes: [
    {nombre: `${n}_agua`, color: "rgba(235,242,248,0.9)", borde: T0, poligono: [[-16, 0], [-12, -alto * 0.6], [-6, -alto * 0.9], [0, -alto], [7, -alto * 0.85], [12, -alto * 0.5], [17, 0]]},
    {nombre: `${n}_base`, en: [0, 0], elipse: [34, 7], color: "rgba(255,255,255,0.8)", borde: T0}],
    claves: {escala_y: [[0, 0.01], [t - 1, 0.01, "mantener"], [t, 0.2], [t + 280, 1, "suave"], [t + 1100, 1.15]], opacidad: [[0, 0], [t - 1, 0, "mantener"], [t, 1], [t + 700, 0.9, "suave"], [t + 1300, 0]]}});
// fogonazo de un impacto (luz naranja que se prende y se apaga)
const fogonazo = (n, x, y, t, r = 60, plano = 0) => ({nombre: n, en: [x, y], plano, mezcla: "suma", circulo: {r, lados: 24}, borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, "rgba(255,240,180,1)"], [0.4, "rgba(255,170,60,0.85)"], [1, "rgba(255,90,20,0)"]]},
    claves: {opacidad: [[0, 0], [t - 1, 0, "mantener"], [t, 1], [t + 160, 0.9], [t + 700, 0]], escala_x: [[t, 0.5], [t + 300, 1.3]], escala_y: [[t, 0.5], [t + 300, 1.3]]}});
const humo = (n, x, y, t0, t1, tam = 1) => ({tipo: "particulas", nombre: n, en: [x, y], inicio: t0, fin: t1, tasa: 9, vida: 3600, velocidad: 38 * tam, angulo: -100, dispersion: 18,
    gravedad: -8, tam_ini: 10 * tam, tam_fin: 46 * tam, color_ini: "#2e2e34", color_fin: "#7c8086", opacidad: 0.55});
const chapuzon = (n, x, y, t, tam = 1) => ({tipo: "particulas", nombre: n, en: [x, y], inicio: t, fin: t + 220, tasa: 90, vida: 900, velocidad: 230 * tam, angulo: -90, dispersion: 55,
    gravedad: 520, tam_ini: 4 * tam, tam_fin: 2 * tam, color_ini: "#ffffff", color_fin: "#a6d4f5", opacidad: 0.9});
// tabla con Sam mojado encima (Sam cuelga del enganche "encima")
const naufrago = (sufijo, x, y, escala, acciones = [[0, "Mojado"]]) => [
    {instancia: "Tabla", nombre: `tabla${sufijo}`, en: [x, y], escala, evento: "Flotar", plano: 4},
    {instancia: "Sam", nombre: `sam${sufijo}`, padre: `tabla${sufijo}`, enganche: "encima", acciones}];
// restos que flotan (tablitas)
const restos = (n, x, y, k, plano = 4) => ({nombre: n, en: [x, y], plano, partes: Array.from({length: k}, (_, i) => ({nombre: `${n}_${i}`, color: i % 2 ? "#6e4a2a" : "#8a5a32", borde: "#4e321a",
    poligono: [[i * 70 - 18 * (i % 3), -3 + (i % 2) * 4], [i * 70 + 22 - 18 * (i % 3), -5 + (i % 2) * 4], [i * 70 + 24 - 18 * (i % 3), 1 + (i % 2) * 4], [i * 70 - 16 * (i % 3), 2 + (i % 2) * 4]]})),
    claves: {y: [[0, y, "suave"], [1200, y + 3, "suave"], [2400, y]]}, bucle: "repetir"});

// ================================================================== 1. EL GANCHO (0 a 7 s)
// primer plano de Sam empapado sobre una tabla; detras, un barco ardiendo se hunde. Texto desde el cuadro 0.
// Gag: se sacude... y una ola lo vuelve a mojar.
const T_SACUDE = 4200, T_OLA = 5300, T_FIN1 = 7600;                     // (los tramos van a la medida de las voces)
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [T_FIN1, 380]], y: [[0, 820, "suave"], [T_FIN1, 800]], zoom: [[0, 2.0, "suave"], [T_FIN1, 1.6]]}},
    objetos: [
        fondo("Fondo mar gris", 360),
        {instancia: "Bismarck", nombre: "barco_lejos", en: [520, HOR + 8], escala: 0.34, plano: -6, evento: "Arder",
            claves: {rotacion: [[0, -7], [T_FIN1, -15]], y: [[0, HOR + 8], [T_FIN1, HOR + 24]]}},
        marDelante("mar_lejos", 360, HOR + 9, "gris", -5),
        restos("restos_1", 220, 930, 3, 3),
        ...naufrago("", 360, 912, 1.6, [[0, "Mojado"], [T_SACUDE, "Sacudirse", false], [T_OLA, "Mojado"]]),
        {instancia: "Olas gris", nombre: "olas", en: [360, 906], plano: 5},
    ],
    efectos: [
        humo("humo_barco", 510, HOR - 40, 0, T_FIN1, 0.6),
        // la ola que lo vuelve a mojar: un golpe de agua que salta sobre la tabla
        chapuzon("ola_salpica", 330, 905, T_OLA - 80, 1.3),
        chapuzon("ola_salpica2", 400, 905, T_OLA - 20, 1),
    ],
    dialogos: [
        {texto: "3 BARCOS HUNDIDOS", desde: 0, hasta: T_FIN1, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -330]}, tamano: 56, color: "#ffffff", fuente: "sans", velocidad: 0, resplandor: 14, entrada: 0},
        {texto: "1 GATO", desde: 0, hasta: T_FIN1, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -245]}, tamano: 58, color: "#ffd84a", fuente: "sans", velocidad: 0, resplandor: 10, entrada: 0},
        narrador("Este gato sobrevivió a tres naufragios. Dicen que los gatos traen suerte. Este… solo para él.", 300, T_FIN1 - 100),
    ],
};

// ================================================================== 2. EL BISMARCK (mayo de 1941)
// A: el acorazado enorme y, al acercarse, Sam durmiendo sobre un canon. B: la batalla, se hunde; en primer plano algo flota.
// (cada lugar de una escena queda a LUGAR = 4000 del anterior: las olas, que se deslizan, alcanzan unos 2.900 a cada lado)
const LUGAR = 4000;
const XA2 = 360, XB2 = XA2 + LUGAR, TB2 = 9900, T_FIN2 = TB2 + 6300;
const BIS = {x: XA2 + 40, y: 900, e: 0.7};                          // el Bismarck de cerca
const SAM_CANON = [BIS.x + 400 * BIS.e, BIS.y - 104 * BIS.e];          // donde duerme Sam (enganche "canon")
const BIS2 = {x: XB2 + 70, y: 820, e: 0.45};                         // el Bismarck en la batalla
const NAUF_B = [XB2 - 450, 1000];                                    // la tabla con Sam: fuera de cuadro hasta que la camara baja
const escena2 = {
    tipo: "escena", nombre: "2. El Bismarck", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, temblor: [{desde: TB2 + 1500, hasta: TB2 + 2100, amplitud: 7}, {desde: TB2 + 2600, hasta: TB2 + 3200, amplitud: 9}],
        claves: {
            // (cada corte lleva la clave de justo antes con "mantener", para que la camara no se deslice hacia el siguiente)
            x: [[0, XA2, "suave"], [7400, XA2 + 10, "suave"], [9000, SAM_CANON[0], "mantener"], [TB2 - 1, SAM_CANON[0], "mantener"], [TB2, XB2 + 60, "mantener"],
                [TB2 + 4700, XB2 + 60, "suave"], [TB2 + 5700, NAUF_B[0]]],
            y: [[0, 800, "suave"], [7400, 810, "suave"], [9000, SAM_CANON[1] - 6, "mantener"], [TB2 - 1, SAM_CANON[1] - 6, "mantener"], [TB2, 760, "mantener"],
                [TB2 + 4700, 760, "suave"], [TB2 + 5700, NAUF_B[1] - 70]],
            zoom: [[0, 0.82, "suave"], [7400, 0.9, "suave"], [9000, 9, "mantener"], [TB2 - 1, 9, "mantener"], [TB2, 1.0, "mantener"], [TB2 + 4700, 1.0, "suave"], [TB2 + 5700, 2.3]]}},
    objetos: [
        // A
        fondo("Fondo mar gris", XA2),
        {instancia: "Bismarck", nombre: "bismarck", en: [BIS.x, BIS.y], escala: BIS.e, plano: -3, evento: "Quieto"},
        {instancia: "Sam", nombre: "sam_canon", padre: "bismarck", enganche: "canon", escala: 0.3, evento: "Dormir", en: [0, 1]},
        {instancia: "Olas gris", nombre: "olas_a", en: [XA2, BIS.y + 6], plano: 5},
        // B (dos fondos: la camara baja hacia la izquierda, a la tabla)
        fondo("Fondo mar gris", XB2), fondo("Fondo mar gris", XB2 - 920),
        {instancia: "Bismarck", nombre: "bismarck_b", en: [BIS2.x, BIS2.y], escala: BIS2.e, plano: -3, acciones: [[0, "Quieto"], [TB2 + 300, "Disparar", false], [TB2 + 1500, "Arder"]],
            claves: {rotacion: [[0, 0], [TB2 + 2600, 0, "suave"], [TB2 + 5400, 17]], y: [[0, BIS2.y], [TB2 + 2600, BIS2.y, "entrar"], [TB2 + 5400, BIS2.y + 150]]}},
        marDelante("mar_b", XB2, BIS2.y + 2, "gris", -2),
        columna("columna_1", XB2 - 170, BIS2.y + 4, TB2 + 900, 150), columna("columna_2", XB2 + 290, BIS2.y + 4, TB2 + 1250, 120),
        columna("columna_3", XB2 - 40, BIS2.y + 4, TB2 + 2300, 170),
        fogonazo("impacto_1", BIS2.x - 40, BIS2.y - 70, TB2 + 1500, 70), fogonazo("impacto_2", BIS2.x + 120, BIS2.y - 50, TB2 + 2600, 80),
        fogonazo("impacto_3", BIS2.x - 140, BIS2.y - 40, TB2 + 3300, 60),
        restos("restos_b", NAUF_B[0] - 230, 1004, 3, 3),
        ...naufrago("_b", NAUF_B[0], NAUF_B[1], 1.3),
        {instancia: "Olas gris", nombre: "olas_b", en: [XB2, 996], plano: 5},
    ],
    efectos: [
        humo("humo_b1", BIS2.x - 30, BIS2.y - 110, TB2 + 1600, T_FIN2, 1),
        humo("humo_b2", BIS2.x + 100, BIS2.y - 60, TB2 + 2700, T_FIN2, 0.8),
    ],
    dialogos: [
        titulo("Mayo de 1941", 200, 4200),
        titulo("Atlántico Norte", 700, 4200, {en: {cuadro: "arriba-centro", desplazar: [0, 54]}, tamano: 28, color: "#d9e4ee"}),
        narrador("Mayo de 1941. El Bismarck, el acorazado más temido de Alemania. Dos mil doscientos tripulantes… y un gato.", 300, TB2 - 100),
        narrador("El Bismarck se hundió. Horas después, unos marineros ingleses vieron algo flotando.", TB2 + 300, T_FIN2 - 200),
    ],
};

// ================================================================== 3. EL COSSACK (octubre de 1941)
// A: lo sacan del agua con un balde. B: en la cubierta, come pescado con gorra. C: de noche, el torpedo parte el barco.
// D: Sam otra vez en una tabla, con la misma cara.
// (tramos a la medida de las voces; el torpedo pega en "…partió")
const XA3 = 360, XB3 = XA3 + LUGAR, XC3 = XA3 + 2 * LUGAR, XD3 = XA3 + 3 * LUGAR, TB3 = 4300, TC3 = TB3 + 5200, T_IMP3 = TC3 + 3200, TD3 = TC3 + 5000, T_FIN3 = TD3 + 1300;
const COS = {x: XA3 + 150, y: 960, e: 1.5};                          // el Cossack de cerca (rescate)
const CUBIERTA = COS.y - 52 * COS.e;                                  // y de la cubierta de proa
const MANO = {x: XA3 + 150, y: CUBIERTA - 98};                       // mas o menos donde tira el marinero (encuadre)
const T_SUBE0 = 200, T_SUBE1 = 2300;
// el balde cuelga de la MANO del marinero (enganche, sin girar) con una soga de largo fijo: medido, en "Sacar" las manos
// suben al mismo ritmo que debe subir el balde (del agua a la cubierta), asi que sigue los tirones solo y la soga
// termina siempre en las manos. Largos en el mundo; el marinero esta a escala 0,9 (0,6 dentro del Cossack a 1,5).
const ESC_MARINERO = 0.6 * COS.e, SOGA = 205, SOGA_FIN = 95;          // la soga se acorta al tirar: el balde termina en alto
const r3 = (v) => Math.round(v * 1000) / 1000;
const B_INI = 975, B_FIN = CUBIERTA - 4;                              // (para el chapuzon: el balde sale del agua)
const COS2 = {x: XC3 + 80, y: 860, e: 0.55};
const escena3 = {
    tipo: "escena", nombre: "3. El Cossack", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, temblor: {desde: T_IMP3, hasta: T_IMP3 + 900, amplitud: 10},
        claves: {
            x: [[0, MANO.x - 10, "suave"], [TB3 - 1, MANO.x - 10, "mantener"], [TB3, XB3, "mantener"], [TC3 - 1, XB3, "mantener"], [TC3, XC3, "mantener"],
                [TD3 - 1, XC3, "mantener"], [TD3, XD3]],
            y: [[0, 860, "suave"], [T_SUBE1, 800, "suave"], [TB3 - 1, 800, "mantener"], [TB3, 850, "mantener"], [TC3 - 1, 850, "mantener"], [TC3, 790, "mantener"],
                [TD3 - 1, 790, "mantener"], [TD3, 820, "suave"], [T_FIN3, 810]],
            zoom: [[0, 2.0, "suave"], [T_SUBE1, 2.1, "suave"], [TB3 - 1, 2.1, "mantener"], [TB3, 1.12, "suave"], [TC3 - 1, 1.2, "mantener"], [TC3, 1.15, "mantener"],
                [TD3 - 1, 1.15, "mantener"], [TD3, 2.0, "suave"], [T_FIN3, 1.8]]}},
    objetos: [
        // A: el rescate
        fondo("Fondo mar día", XA3),
        {instancia: "Cossack", nombre: "cossack", en: [COS.x, COS.y], escala: COS.e, plano: -3, evento: "Quieto"},
        {instancia: "Marinero", nombre: "marinero", padre: "cossack", enganche: "cubierta", escala: 0.6, espejo: true, capa: 50,   // (delante de las chimeneas)
            // (termina "Sacar" con el balde en alto, frente a la cara: asi grita "¡Es un gato!")
            acciones: [[0, "Quieto"], [T_SUBE0, "Sacar", false]]},
        // (un gancho vacio en la mano que no gira: el balde cuelga de el siempre hacia abajo, aunque el antebrazo gire)
        {nombre: "gancho", padre: "marinero", enganche: "mano", girar: false, partes: []},
        {instancia: "Balde", nombre: "balde", padre: "gancho", escala: Math.round(1000 / ESC_MARINERO) / 1000,
            en: [0, r3(SOGA / ESC_MARINERO)], claves: {y: [[0, r3(SOGA / ESC_MARINERO)], [T_SUBE0, r3(SOGA / ESC_MARINERO), "suave"], [T_SUBE1, r3(SOGA_FIN / ESC_MARINERO)]]},
            claves_partes: {balde_soga: {escala_y: [[0, r3(SOGA / 420)], [T_SUBE0, r3(SOGA / 420), "suave"], [T_SUBE1, r3(SOGA_FIN / 420)]]}}},
        {instancia: "Sam", nombre: "sam_balde", padre: "balde", enganche: "dentro", escala: 0.62, evento: "Mojado"},
        {instancia: "Olas día", nombre: "olas_a", en: [XA3, 968], plano: 5},
        // B: en la cubierta, adoptado
        fondo("Fondo cubierta", XB3, 1000),
        {instancia: "Marinero", nombre: "marinero_b", en: [XB3 - 190, 1000], escala: 1.1, evento: "Quieto"},
        {instancia: "Marinero viejo", nombre: "viejo_b", en: [XB3 + 215, 1000], escala: 1.1, espejo: true, evento: "Quieto"},
        {instancia: "Pescado", nombre: "pescado", en: [XB3 + 110, 1004], escala: 1.6},
        {instancia: "Sam", nombre: "sam_b", en: [XB3 - 10, 1000], escala: 1.6, evento: "Comer"},
        {instancia: "Gorra de Sam", nombre: "gorra", padre: "sam_b", enganche: "cabeza_pie"},
        // C: de noche, el torpedo
        fondo("Fondo mar noche", XC3),
        {instancia: "Cossack", nombre: "cossack_c", en: [COS2.x, COS2.y], escala: COS2.e, plano: -3, acciones: [[0, "Quieto"], [T_IMP3, "Partirse", false]],
            claves: {y: [[0, COS2.y], [T_IMP3 + 400, COS2.y, "entrar"], [TD3, COS2.y + 40]]}},
        marDelante("mar_c", XC3, COS2.y + 2, "noche", -2),
        {instancia: "Torpedo", nombre: "torpedo", en: [XC3 - 460, COS2.y + 40], escala: 0.8, plano: -1, evento: "Andar",
            claves: {x: [[0, XC3 - 460], [TC3 + 200, XC3 - 460], [T_IMP3, COS2.x - 40 * COS2.e - 10]], y: [[TC3 + 200, COS2.y + 40], [T_IMP3, COS2.y + 12]],
                opacidad: prender(TC3 + 200, T_IMP3, 0.85)}},
        columna("columna_c", COS2.x - 22, COS2.y + 2, T_IMP3, 220, 0),
        fogonazo("impacto_c", COS2.x - 22, COS2.y - 10, T_IMP3, 110, 1),
        // D: otra vez en una tabla (de noche)
        fondo("Fondo mar noche", XD3),
        restos("restos_d", XD3 - 240, 930, 3, 3),
        ...naufrago("_d", XD3, 912, 1.6),
        {instancia: "Olas noche", nombre: "olas_d", en: [XD3, 906], plano: 5},
    ],
    efectos: [
        chapuzon("goteo_balde", MANO.x - 40, B_INI - 10, T_SUBE0 + 200, 0.5),
        humo("humo_c", COS2.x - 22, COS2.y - 30, T_IMP3 + 100, TD3, 0.7),
    ],
    dialogos: [
        {quien: "marinero", texto: "¡Es un gato!", desde: T_SUBE1 + 200, hasta: TB3 - 200, estilo: "grito"},
        narrador("Lo adoptaron. Era el prisionero de guerra más pequeño del barco.", TB3 + 300, TC3 - 200),
        titulo("Octubre de 1941", TC3 + 100, TC3 + 3200),
        narrador("Cinco meses después, un torpedo partió el Cossack en dos.", TC3 + 300, TD3 - 100),
    ],
};

// ================================================================== 4. EL ARK ROYAL (noviembre de 1941)
// A1: el portaaviones (con el Penon detras). A2: en la cubierta le cuelgan el cartel "SAM, EL INSUMERGIBLE".
// B: "Tres semanas despues…": torpedo, impacto, el barco se escora. C: el bote de rescate llega a la tabla: "¿Otra vez tu?"
// (tramos a la medida de las voces: el cartel baja en "Le pusieron un nombre nuevo")
const XA4 = 360, XA4b = XA4 + LUGAR, XB4 = XA4 + 2 * LUGAR, XC4 = XA4 + 3 * LUGAR, TA4b = 4600, TB4 = 7600, TC4 = TB4 + 2700;
const ARK = {x: XB4 + 40, y: 840, e: 0.5};
const T_IMP4 = TB4 + 1900;
const T_LLEGA = TC4 + 1600, T_FIN4 = T_LLEGA + 2900;                 // el bote llega a la tabla
const escena4 = {
    tipo: "escena", nombre: "4. El Ark Royal", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, temblor: {desde: T_IMP4, hasta: T_IMP4 + 800, amplitud: 9},
        claves: {
            x: [[0, XA4, "suave"], [TA4b - 1, XA4 + 20, "mantener"], [TA4b, XA4b, "mantener"], [TB4 - 1, XA4b, "mantener"], [TB4, XB4, "mantener"],
                [TC4 - 1, XB4, "mantener"], [TC4, XC4 - 140, "suave"], [T_LLEGA, XC4 - 85, "suave"], [T_FIN4, XC4 - 80]],
            y: [[0, 800, "suave"], [TA4b - 1, 790, "mantener"], [TA4b, 860, "mantener"], [TB4 - 1, 860, "mantener"], [TB4, 780, "mantener"],
                [TC4 - 1, 780, "mantener"], [TC4, 830, "suave"], [T_FIN4, 820]],
            zoom: [[0, 0.86, "suave"], [TA4b - 1, 0.95, "mantener"], [TA4b, 1.25, "suave"], [TB4 - 1, 1.35, "mantener"], [TB4, 1.0, "mantener"],
                [TC4 - 1, 1.0, "mantener"], [TC4, 1.5, "suave"], [T_LLEGA, 1.7, "suave"], [T_FIN4, 1.85]]}},
    objetos: [
        // A1: el portaaviones
        fondo("Fondo mar día", XA4),
        {instancia: "Ark Royal", nombre: "ark_a", en: [XA4 + 30, 900], escala: 0.62, plano: -3},
        {instancia: "Olas día", nombre: "olas_a", en: [XA4, 906], plano: 5},
        // A2: el cartel en la cubierta
        fondo("Fondo cubierta", XA4b, 1000),
        {instancia: "Marinero", nombre: "marinero", en: [XA4b - 200, 1000], escala: 1.1, acciones: [[0, "Quieto"], [TA4b + 1500, "Señalar", false]]},
        {instancia: "Cartel", nombre: "cartel", en: [XA4b + 40, 600], escala: 0.95, plano: -1,
            claves: {y: [[0, 560], [TA4b + 300, 560, "salir"], [TA4b + 900, 790]], rotacion: [[TA4b + 900, -9, "suave"], [TA4b + 1300, 6, "suave"], [TA4b + 1700, -3, "suave"], [TA4b + 2100, 0]]}},
        {instancia: "Sam", nombre: "sam_a", en: [XA4b + 60, 1000], escala: 1.6, acciones: [[0, "Sentado"], [TA4b + 1100, "Mirar", false], [TA4b + 2600, "Parpadear"]]},
        {instancia: "Gorra de Sam", nombre: "gorra", padre: "sam_a", enganche: "cabeza"},
        // B: el torpedo
        fondo("Fondo mar día", XB4),
        {instancia: "Ark Royal", nombre: "ark_b", en: [ARK.x, ARK.y], escala: ARK.e, plano: -3,
            claves: {rotacion: [[0, 0], [T_IMP4 + 200, 0, "suave"], [TC4, 7]], y: [[0, ARK.y], [T_IMP4 + 200, ARK.y, "entrar"], [TC4, ARK.y + 40]]}},
        marDelante("mar_b", XB4, ARK.y + 2, "dia", -2),
        {instancia: "Torpedo", nombre: "torpedo", en: [XB4 - 470, ARK.y + 46], escala: 0.8, plano: -1, evento: "Andar",
            claves: {x: [[0, XB4 - 470], [TB4 + 200, XB4 - 470], [T_IMP4, XB4 - 120]], y: [[TB4 + 200, ARK.y + 46], [T_IMP4, ARK.y + 14]], opacidad: prender(TB4 + 200, T_IMP4, 0.85)}},
        columna("columna_b", XB4 - 110, ARK.y + 2, T_IMP4, 200, 0),
        fogonazo("impacto_b", XB4 - 110, ARK.y - 20, T_IMP4, 100, 1),
        // C: el bote de rescate
        fondo("Fondo mar día", XC4),
        {instancia: "Ark Royal", nombre: "ark_c", en: [XC4 - 40, HOR + 12], escala: 0.17, plano: -6, claves: {rotacion: [[0, 9], [T_FIN4, 12]], y: [[0, HOR + 12], [T_FIN4, HOR + 18]]}},
        marDelante("mar_c", XC4, HOR + 13, "dia", -5),
        restos("restos_c", XC4 - 10, 962, 2, 6),
        ...naufrago("_c", XC4 + 45, 940, 1.45),
        {instancia: "Bote", nombre: "bote", en: [XC4 - 520, 948], escala: 1.25, plano: 3, acciones: [[0, "Remar"], [T_LLEGA, "Quieto"]],
            claves: {x: [[0, XC4 - 520], [TC4, XC4 - 520], [T_LLEGA, XC4 - 175, "entrar"]]}},
        {instancia: "Marinero viejo", nombre: "viejo", padre: "bote", enganche: "asiento", escala: 0.85, en: [0, 40], capa: -1, acciones: [[0, "Remar"], [T_LLEGA, "Suspirar", false]]},
        {instancia: "Olas día", nombre: "olas_c", en: [XC4, 950], plano: 5},
    ],
    efectos: [
        humo("humo_b", XB4 - 110, ARK.y - 60, T_IMP4 + 100, TC4, 1),
        humo("humo_c", XC4 - 40, HOR - 20, 0, T_FIN4, 0.45),
    ],
    dialogos: [
        titulo("Noviembre de 1941", 200, TA4b + 1500),
        titulo("Mediterráneo", 700, TA4b + 1500, {en: {cuadro: "arriba-centro", desplazar: [0, 54]}, tamano: 28, color: "#eaf4fb"}),
        narrador("Lo pasaron al Ark Royal, un portaaviones. Le pusieron un nombre nuevo: Sam, el insumergible.", 300, TB4 - 100),
        {quien: "cartel", texto: "SAM, EL INSUMERGIBLE", desde: TA4b + 900, hasta: TB4 - 1, estilo: "texto", en: [0, 22], tamano: 19, color: "#3a2410", fuente: "sans", velocidad: 0, alinear: "centro"},
        titulo("Tres semanas después…", TB4 + 100, TC4 - 100),
        narrador("Tres semanas después…", TB4 + 300, TC4 - 200),
        {quien: "viejo", texto: "¿Otra vez tú?", desde: T_LLEGA + 300, hasta: T_FIN4 - 300},
    ],
};

// ================================================================== 5. TIERRA FIRME (Belfast, hasta 1955)
// Sam duerme al sol en el alfeizar de un hogar para marineros. Al final abre un ojo y mira a camara.
const T_OJO = 9300, T_CIERRA = T_OJO + 5200, T_FIN5 = T_OJO + 6900;     // abre el ojo en "¿Pasó de verdad?" y lo cierra en "…nunca le importó"
const escena5 = {
    tipo: "escena", nombre: "5. Tierra firme", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [T_OJO, 350, "suave"], [T_FIN5, 345]], y: [[0, 700, "suave"], [T_OJO, 900, "suave"], [T_FIN5, 920]],
        zoom: [[0, 0.95, "suave"], [T_OJO, 2.0, "suave"], [T_FIN5, 2.4]]}},
    objetos: [
        fondo("Fondo Belfast", 360, 1000),
        {instancia: "Sam", nombre: "sam", en: [330, 1000], escala: 2.0, acciones: [[0, "Dormir"], [T_OJO, "Abrir ojo", false], [T_CIERRA, "Cerrar ojo", false], [T_CIERRA + 1400, "Dormir"]]},
    ],
    efectos: [
        // polvo que brilla en el rayo de sol
        {tipo: "particulas", nombre: "polvo", en: [300, 600], inicio: 0, fin: T_FIN5, tasa: 3, vida: 6000, velocidad: 12, angulo: 60, dispersion: 120,
            gravedad: 2, tam_ini: 2, tam_fin: 2, color_ini: "#fff3c8", color_fin: "#fff3c8", opacidad: 0.6},
    ],
    dialogos: [
        titulo("Belfast · hasta 1955", 300, 5200),
        narrador("La Marina decidió que lo más seguro para todos… era la tierra firme. Vivió en un hogar para marineros hasta 1955.", 300, T_OJO - 200),
        narrador("¿Pasó de verdad? Los historiadores todavía lo dudan. A Sam… nunca le importó.", T_OJO + 100, T_FIN5 - 200),
        {texto: "¿Historia o leyenda?", desde: T_FIN5 - 3200, hasta: T_FIN5, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -300]}, tamano: 50, color: "#2e2218",
            fuente: "sans", velocidad: 0, resplandor: 0, entrada: 600},
        titulo("Leyenda de 1941", T_FIN5 - 2600, T_FIN5, {en: {cuadro: "centro", desplazar: [0, -240]}, tamano: 30, color: "#7a3a1a", velocidad: 0, resplandor: 0}),
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
// narrador: Damián (ironia seca); marinero joven: Isaak; marinero viejo: Solomon (aspero, lobo de mar). La boca se mueve con la voz.
const BOCA = {parte: "boca", prop: "escala_y", cerrada: 0.6, abierta: 2.6};
const VOCES = {
    narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"},
    marinero: {motor: "elevenlabs", voz: "JIfdwGbJNfJKbPNRYqP2", boca: BOCA},
    viejo: {motor: "elevenlabs", voz: "ZqUOogETML4VGeWGLFLf", boca: BOCA},
};
const ESCENAS = [escena1, escena2, escena3, escena4, escena5];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log("escenas 1 a 5 escritas en", DIR);
