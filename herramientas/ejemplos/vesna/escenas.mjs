// Escenas de "Cayo desde 10.000 metros" (guion_vesna.md), papel recortado anos 70, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/vesna/escenas.mjs   (despues de generar.mjs) -> escena_1.json ... escena_3.json
// Tiempos del guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar. Narracion: una frase por cuadro.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, SUELO, LUGAR, ZONA, fondoEn, fig, camaraPlanos, narrador, titulo, vineta, plano, contador} from "../comun/papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const L = (k) => 360 + k * LUGAR;
// el contador de altura (arriba a la derecha, letra de maquina)
const ALTURA = {estilo: "texto", en: {cuadro: "arriba-derecha", desplazar: [-30, 250]}, tamano: 34, color: "#0d1b33", fuente: "mono", alinear: "derecha"};
const altura = (v0, v1, desde, hasta, curva) => contador(v0, v1, desde, hasta, ALTURA, {curva});

// ================================================================== 1. EL GANCHO (~9 s)
// A: el DC-9 cruza el cielo alto; un destello lo parte en piezas de papel. B: corte al trozo que cae girando entre nubes
// que suben; la altura baja. "1972. A diez mil metros de altura, un avion estalla en el aire. / Veintiocho personas a
// bordo. Solo una sobrevivio."
const T_ESTALLA = 3000, TB1 = 6700, T_FIN1 = 11200;      // (a la medida de las voces: 6,2 s y 3,9 s)
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [360, 640, 1.0], a: [380, 640, 1.05]},
        {t: TB1, de: [L(1), 640, 1.15], a: [L(1), 640, 1.3]}], T_FIN1,
        {temblor: [{desde: T_ESTALLA, hasta: T_ESTALLA + 700, amplitud: 14, decae: true}]}),
    objetos: [
        fondoEn("Fondo cielo alto", 360),
        {instancia: "Avión DC-9", nombre: "avion", en: [300, 600], escala: 1.05, acciones: [[0, "Volar"], [T_ESTALLA, "Estallar", false]],
            claves: {x: [[0, 260], [T_ESTALLA, 380, "lineal"]]}},
        // B: la caida (el trozo queda en cuadro; las nubes del fondo suben)
        fondoEn("Fondo cielo caída", L(1)),
        {instancia: "Trozo de fuselaje", nombre: "trozo", en: [L(1), 600], escala: 1.6, evento: "Caer", claves: {y: [[0, 560], [T_FIN1, 640]]}},
        vineta(L(1), 760, 0.45),
        plano("blanco1", 360, "#ffffff", [[0, 0], [T_ESTALLA - 1, 0, "mantener"], [T_ESTALLA, 0.9], [T_ESTALLA + 400, 0]]),
    ],
    dialogos: [
        titulo("26 DE ENERO DE 1972", 200, TB1 - 200, {tamano: 24, color: "#fff0c8"}),
        narrador("1972. A diez mil metros de altura, un avión estalla en el aire.", 300, TB1 - 100),
        narrador("Veintiocho personas a bordo. Solo una sobrevivió.", TB1 + 100, T_FIN1 - 200),
        ...altura(10160, 7400, TB1, T_FIN1),
        titulo("CAYÓ DESDE", TB1 + 2200, T_FIN1, {tamano: 44, color: "#ffffff", entrada: 300, en: {cuadro: "centro", desplazar: [0, -360]}}),
        titulo("10.000 METROS", TB1 + 2200, T_FIN1, {tamano: 56, color: "#ffffff", entrada: 300, en: {cuadro: "centro", desplazar: [0, -300]}}),
    ],
};

// ================================================================== 2. VESNA (~12 s)
// A (0-5,5 s): la pista; Vesna sube la escalerilla del DC-9, se da vuelta y saluda; su nombre en pantalla.
// B (5,5-12 s): sobre papel, las dos azafatas con su cartel "VESNA"; el boleto del vuelo 367 se va de la otra a ella.
const TB2 = 4200, T_FIN2 = 11200;
const PISTA_AV = [202, 620];                 // el avion grande: su puerta delantera (x 226 del asset) queda arriba de la escalerilla
const escena2 = {
    tipo: "escena", nombre: "2. Vesna", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [520, 830, 1.2], a: [700, 700, 1.3]},
        {t: TB2, de: [L(1), 760, 1.15], a: [L(1), 760, 1.2]}], T_FIN2),
    objetos: [
        fondoEn("Fondo pista", 360), fondoEn("Fondo pista", 1280),   // (dos copias: la camara sigue a Vesna hacia la derecha)
        {instancia: "Avión DC-9", nombre: "avion", en: PISTA_AV, escala: 2.6, evento: "Volar", plano: -2},
        {instancia: "Escalerilla", nombre: "escalerilla", en: [L(0) + 150, SUELO], escala: 1.75, plano: -1},
        // sube la escalerilla (x e y van juntos con los peldanos), arriba se queda y saluda
        ...fig("Vesna", "vesna", L(0) + 150, [[0, "Subir"], [3300, "Saludar"], [4600, "Sonreír"]], {
            claves: {x: [[0, L(0) + 160], [3300, L(0) + 420]], y: [[0, SUELO - 6], [3300, SUELO - 318]]}}, {y: SUELO - 6}),
        vineta(L(0), 760, 0.35),
        // B: sobre papel
        fondoEn("Fondo papel", L(1)),
        ...fig("Otra azafata", "otra", L(1) - 150, [[0, "Quieto"], [2800 + TB2, "Señalar", false]], {escala: 1.6}, {y: SUELO - 40}),
        ...fig("Vesna", "vesna_b", L(1) + 150, [[0, "Quieto"], [3600 + TB2, "Espanto"]], {escala: 1.6, espejo: true}, {y: SUELO - 40}),
        // el boleto (tarjeta con la franja de JAT) pasa de la otra azafata a Vesna
        {nombre: "boleto", en: [L(1) - 150, 460], plano: 3, partes: [
            {nombre: "boleto_tarjeta", rect: [-46, -28, 46, 28], color: "#f8f4e8", borde: T0}, {nombre: "boleto_franja", rect: [-46, -28, 46, -16], color: "#1f3f8a", borde: T0},
            {nombre: "boleto_franja2", rect: [-46, -16, 46, -12], color: "#c4302b", borde: T0}],
            claves: {x: [[0, L(1) - 150], [TB2 + 1800, L(1) - 150, "suave"], [TB2 + 3200, L(1) + 150]], y: [[0, 460], [TB2 + 1800, 460, "suave"], [TB2 + 2500, 400, "suave"], [TB2 + 3200, 460]],
                opacidad: [[0, 0], [TB2 + 600, 0, "suave"], [TB2 + 1000, 1]]}},
    ],
    dialogos: [
        narrador("Vesna Vulović, azafata, 22 años.", 300, TB2 - 300),
        titulo("VESNA VULOVIĆ", 1000, TB2 - 200, {tamano: 42, color: "#2a2018"}),
        titulo("AZAFATA · 22 AÑOS", 1400, TB2 - 200, {tamano: 22, color: "#2a2018", en: {cuadro: "arriba-centro", desplazar: [0, 56]}}),
        narrador("Ni siquiera debía volar ese día: la confundieron con otra azafata… también llamada Vesna.", TB2 + 200, T_FIN2 - 200),
        // los carteles sobre cada una y el texto del boleto
        {texto: "VESNA", desde: TB2 + 300, hasta: T_FIN2, estilo: "texto", en: [L(1) - 150, 540], tamano: 30, color: "#2a2018", fuente: "serif", velocidad: 0, alinear: "centro", entrada: 300},
        {texto: "VESNA", desde: TB2 + 500, hasta: T_FIN2, estilo: "texto", en: [L(1) + 150, 540], tamano: 30, color: "#2a2018", fuente: "serif", velocidad: 0, alinear: "centro", entrada: 300},
        {texto: "VUELO 367", desde: TB2 + 1000, hasta: T_FIN2, estilo: "texto", quien: "boleto", en: [0, 8], tamano: 14, color: "#1f3f8a", fuente: "mono", velocidad: 0, alinear: "centro"},
    ],
};

// ================================================================== 3. LA CAIDA (~14 s)
// A (0-3,8 s): la cabina; Vesna empuja el carrito por el pasillo; destello blanco y la cabina tiembla.
// B (3,8-11 s): el trozo cae girando entre nubes que suben; la altura baja hasta cerca de 0.
// C (11-14 s): la ladera nevada: el trozo entra desde arriba y se clava de costado; rafaga de nieve y blanco.
const T_PARTE = 1500, TB3 = 2900, TC3 = 8800, T_GOLPE = TC3 + 800, T_FIN3 = 11200;
const escena3 = {
    tipo: "escena", nombre: "3. La caída", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [380, 820, 1.2], a: [420, 820, 1.25]},
        {t: TB3, de: [L(1), 640, 1.25], a: [L(1), 640, 1.5]},
        {t: TC3, de: [L(2), 820, 1.0], a: [L(2) + 20, 860, 1.12]}], T_FIN3,
        {temblor: [{desde: T_PARTE, hasta: TB3, amplitud: 18}, {desde: T_GOLPE, hasta: T_GOLPE + 600, amplitud: 22, decae: true}]}),
    objetos: [
        fondoEn("Fondo cabina", 360),
        {instancia: "Carrito", nombre: "carrito", en: [430, SUELO], escala: 1.35, claves: {x: [[0, 380], [T_PARTE, 470, "lineal"]]}},
        ...fig("Vesna", "vesna", 300, [[0, "Empujar"], [T_PARTE, "Espanto"]], {claves: {x: [[0, 300], [T_PARTE, 390, "lineal"]]}}),
        vineta(360, 760, 0.3),
        plano("blanco3", 360, "#ffffff", [[0, 0], [T_PARTE - 1, 0, "mantener"], [T_PARTE, 1], [T_PARTE + 500, 0.2, "suave"], [TB3 - 1, 0.6]]),
        // B
        fondoEn("Fondo cielo caída", L(1)),
        {instancia: "Trozo de fuselaje", nombre: "trozo", en: [L(1), 600], escala: 1.8, evento: "Caer"},
        vineta(L(1), 760, 0.45),
        // C: la ladera; el trozo entra de arriba y se clava
        fondoEn("Fondo ladera nevada", L(2)),
        {instancia: "Trozo de fuselaje", nombre: "trozo_cae", en: [L(2), 980], escala: 1.4, evento: "Quieto", plano: 2,
            claves: {x: [[0, L(2) - 220], [TC3, L(2) - 220, "suave"], [T_GOLPE, L(2) + 10]], y: [[0, -400], [TC3, -400, "suave"], [T_GOLPE, 960]],
                rotacion: [[0, -70], [TC3, -70, "suave"], [T_GOLPE, -22]]}},
        // la rafaga de nieve al golpear (una nube blanca que crece y se disuelve)
        {nombre: "rafaga", en: [L(2) + 10, 960], plano: 3, circulo: {r: 220, lados: 28}, borde: T0, degradado: {tipo: "radial", centro: [0, 0], radio: 220, colores: [[0, "rgba(255,255,255,0.95)"], [1, "rgba(255,255,255,0)"]]},
            claves: {opacidad: [[0, 0], [T_GOLPE - 1, 0, "mantener"], [T_GOLPE, 1], [T_GOLPE + 1400, 0]], escala_x: [[0, 0.3], [T_GOLPE, 0.3, "suave"], [T_GOLPE + 1400, 2.2]], escala_y: [[0, 0.3], [T_GOLPE, 0.3, "suave"], [T_GOLPE + 1400, 1.6]]}},
        vineta(L(2), 760, 0.3),
        plano("blanco_fin", L(2), "#ffffff", [[0, 0], [T_FIN3 - 900, 0, "suave"], [T_FIN3, 1]]),
    ],
    dialogos: [
        narrador("El avión se partió en el aire.", 300, TB3 - 200),
        narrador("Vesna quedó atrapada en un trozo del fuselaje… y cayó diez kilómetros.", TB3 + 200, TC3 - 200),
        ...altura(7400, 120, TB3, TC3 + 800, (u) => u * u * 0.4 + u * 0.6),
        {...ALTURA, texto: "0 m", desde: TC3 + 801, hasta: T_FIN3, velocidad: 0, entrada: 0},
    ],
};

// ================================================================== 4. EL RESCATE (~12 s)
// A: la ladera nevada con el trozo clavado; nieva; Bruno Honke llega caminando y se arrodilla junto al trozo; asoma una mano.
// B: el hospital: la cama con el monitor; el calendario pasa los dias de enero.
const TB4 = 7400, T_FIN4 = 10400;
const MESES = (d) => d <= 31 ? `${d} ENE` : `${d - 31} FEB`;
const escena4 = {
    tipo: "escena", nombre: "4. El rescate", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [360, 860, 1.05], a: [400, 880, 1.25]},
        {t: TB4, de: [L(1) + 40, 820, 1.25], a: [L(1) + 40, 830, 1.35]}], T_FIN4),
    objetos: [
        fondoEn("Fondo ladera nevada", 360),
        {instancia: "Trozo de fuselaje", nombre: "trozo", en: [370, 960], escala: 1.4, rotacion: -22, evento: "Quieto", plano: 1},
        // la mano que asoma del trozo (manga del uniforme y la mano)
        {nombre: "mano_vesna", en: [470, 905], plano: 2, partes: [
            {nombre: "mano_manga", color: "#3a6ea5", borde: T0, poligono: [[-10, -6], [14, -12], [18, 0], [-6, 6]]},
            {nombre: "mano_piel", en: [22, -6], circulo: {r: 7, lados: 10}, color: "#f0d2bc", borde: T0}],
            claves: {opacidad: [[0, 0], [3600, 0, "suave"], [4400, 1]], rotacion: [[0, 0], [4400, 0, "suave"], [5200, -10, "suave"], [6000, 0]]}},
        // Bruno Honke llega por la nieve y se arrodilla junto al trozo
        ...fig("Bruno Honke", "honke", 520, [[0, "Caminar"], [3000, "Arrodillarse", false]], {espejo: true, claves: {x: [[0, 820], [3000, 540]]}}, {y: SUELO + 40}),
        vineta(360, 760, 0.3),
        // B: el hospital
        fondoEn("Fondo hospital", L(1)),
        {instancia: "Cama de hospital", nombre: "cama", en: [L(1) - 20, SUELO], escala: 1.35},
        // el calendario en la pared (la hoja cambia: el contador de fechas)
        {nombre: "calendario", en: [L(1) + 160, 560], plano: 1, partes: [{nombre: "cal_hoja", rect: [-50, -60, 50, 60], color: "#f8f4ec", borde: T0},
            {nombre: "cal_cabeza", rect: [-50, -60, 50, -36], color: "#c4302b", borde: T0}]},
        vineta(L(1), 760, 0.25),
    ],
    dialogos: [
        narrador("Un aldeano la oyó gritar entre la nieve.", 300, 3100),
        narrador("Había sido médico en la guerra… y la mantuvo con vida.", 3300, TB4 - 200),
        narrador("Despertó días después.", TB4 + 300, T_FIN4 - 200),
        ...contador(27, 54, TB4 + 200, T_FIN4 - 600, {estilo: "texto", en: [L(1) + 160, 578], tamano: 24, color: "#2a2018", fuente: "serif", alinear: "centro"},
            {paso: 110, fmt: (v) => MESES(Math.round(v))}),
        {texto: "1972", desde: TB4 + 200, hasta: T_FIN4, estilo: "texto", en: [L(1) + 160, 512], tamano: 14, color: "#ffffff", fuente: "serif", velocidad: 0, alinear: "centro"},
    ],
};

// ================================================================== 5. EL RECORD (~11 s)
// A: el hospital: Vesna camina con muletas. B: sobre papel, el libro de records abierto (10160) y, al final, la medalla.
const TB5 = 3500, T_MEDALLA = 6800, T_FIN5 = 10800;
const escena5 = {
    tipo: "escena", nombre: "5. El récord", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [360, 820, 1.25], a: [420, 820, 1.3]},
        {t: TB5, de: [L(1), 760, 1.0], a: [L(1), 740, 1.08]}], T_FIN5),
    objetos: [
        fondoEn("Fondo hospital", 360),
        ...fig("Vesna con muletas", "vesna", 220, [[0, "Muletas"]], {claves: {x: [[0, 200], [TB5, 460]]}}),
        vineta(360, 760, 0.25),
        fondoEn("Fondo papel", L(1)),
        {instancia: "Libro de récords", nombre: "libro", en: [L(1), 1000], escala: 1.6,
            claves: {escala_y: [[0, 0.05], [TB5 + 200, 0.05, "suave"], [TB5 + 900, 1]], opacidad: [[0, 0], [TB5 + 200, 0, "suave"], [TB5 + 500, 1]]}},
        // la medalla baja y se balancea
        {instancia: "Medalla", nombre: "medalla", en: [L(1) + 190, 520], escala: 1.6, plano: 2,
            claves: {y: [[0, -200], [T_MEDALLA, -200, "suave"], [T_MEDALLA + 700, 520]], rotacion: [[0, 0], [T_MEDALLA + 700, 0, "suave"], [T_MEDALLA + 1200, 8, "suave"], [T_MEDALLA + 1800, -5, "suave"], [T_MEDALLA + 2400, 0]]}},
    ],
    dialogos: [
        narrador("Volvió a caminar. Y entró al Guinness: la caída más alta sobrevivida sin paracaídas.", 300, T_MEDALLA - 200),
        {texto: "LA CAÍDA MÁS ALTA SOBREVIVIDA SIN PARACAÍDAS", desde: TB5 + 900, hasta: T_FIN5, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 40]}, ancho: 560, tamano: 30,
            color: "#2a2018", fuente: "serif", velocidad: 0, entrada: 400},
        {texto: "10.160 m", desde: TB5 + 1300, hasta: T_FIN5, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 150]}, tamano: 64, color: "#a8282a", fuente: "serif", velocidad: 0, entrada: 400},
        narrador("La medalla se la dio… Paul McCartney.", T_MEDALLA, T_FIN5 - 200),
        {texto: "1985 · PAUL McCARTNEY", desde: T_MEDALLA + 900, hasta: T_FIN5, estilo: "texto", en: [L(1) - 120, 520], tamano: 18, color: "#2a2018", fuente: "mono", velocidad: 0, alinear: "centro", entrada: 300},
    ],
};

// ================================================================== 6. EL GIRO (~18 s)
// A: sobre papel, dos carteles enfrentados: VERSION OFICIAL (la maleta, 10.160 m) y 2009 (el caza, 800 m).
// B: el sello de Guinness cae sobre el cartel oficial ("RECORD VIGENTE"). C: Vesna mayor mira el cielo nevado; el nombre.
const T_CARTEL2 = 4400, TB6 = 12200, TC6 = 16300, T_NOMBRE6 = 22000, T_FIN6 = 23800;
const cartel = (n, x, color, aparece) => ({nombre: n, en: [x, 620], plano: 1, partes: [
    {nombre: `${n}_sombra`, rect: [-152, -232, 160, 240], color: "rgba(60,40,20,0.25)", borde: T0},
    {nombre: `${n}_papel`, rect: [-160, -240, 152, 232], color: "#fbf6ea", borde: T0},
    {nombre: `${n}_franja`, rect: [-160, -240, 152, -184], color, borde: T0}],
    claves: {opacidad: [[0, 0], [aparece, 0, "suave"], [aparece + 400, 1]], rotacion: [[0, n === "cartel_a" ? -3 : 3]]}});
const escena6 = {
    tipo: "escena", nombre: "6. El giro", duracion: T_FIN6, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 720, 1.0], a: [L(0), 720, 1.04]},
        {t: TC6, de: [L(1) - 40, 820, 1.2], a: [L(1) - 20, 780, 1.05]}], T_FIN6),
    objetos: [
        fondoEn("Fondo papel", L(0)),
        cartel("cartel_a", L(0) - 170, "#1f3f8a", 300), cartel("cartel_b", L(0) + 170, "#a8282a", T_CARTEL2),
        {instancia: "Maleta", nombre: "maleta", en: [L(0) - 170, 700], escala: 1.3, plano: 2, claves: {opacidad: [[0, 0], [700, 0, "suave"], [1100, 1]]}},
        {instancia: "Avión de combate", nombre: "caza", en: [L(0) + 170, 640], escala: 1.1, plano: 2,
            claves: {opacidad: [[0, 0], [T_CARTEL2 + 400, 0, "suave"], [T_CARTEL2 + 800, 1]], x: [[0, L(0) + 120], [T_CARTEL2 + 400, L(0) + 120, "suave"], [T_CARTEL2 + 1400, L(0) + 175]]}},
        // el sello de Guinness que cae sobre el cartel oficial
        {nombre: "sello", en: [L(0) - 170, 800], plano: 3, partes: [
            {nombre: "sello_aro", circulo: {r: 64, lados: 28}, color: "#d9b44a", borde: T0},
            {nombre: "sello_centro", circulo: {r: 50, lados: 24}, color: "#b8932e", borde: T0}],
            claves: {opacidad: [[0, 0], [TB6 + 300, 0, "mantener"], [TB6 + 301, 1]], escala_x: [[0, 2.2], [TB6 + 300, 2.2, "suave"], [TB6 + 600, 1]], escala_y: [[0, 2.2], [TB6 + 300, 2.2, "suave"], [TB6 + 600, 1]], rotacion: [[0, -12]]}},
        // C: Vesna mayor mira el cielo nevado
        fondoEn("Fondo ladera nevada", L(1)),
        ...fig("Vesna mayor", "vesna_mayor", L(1) - 100, [[0, "Quieto"], [TC6 + 900, "Mirar arriba"]], {escala: 1.6}, {y: SUELO - 30}),
        vineta(L(1), 760, 0.35),
        plano("blanco6", L(1), "#ffffff", [[0, 0], [T_FIN6 - 900, 0, "suave"], [T_FIN6, 1]]),
    ],
    dialogos: [
        narrador("La versión oficial: una bomba, a diez mil metros.", 300, T_CARTEL2 - 200),
        narrador("Pero en 2009, unos periodistas aseguraron que fue derribado por error… a solo 800 metros.", T_CARTEL2, TB6 - 200),
        narrador("Las autoridades lo negaron y Guinness mantuvo el récord.", TB6, TC6 - 200),
        narrador("Y la única testigo no podía aclararlo: Vesna nunca recordó la caída.", TC6 + 200, T_NOMBRE6),
        // textos de los carteles
        ...[["VERSIÓN OFICIAL", L(0) - 175, 410, 300, "#ffffff", 20], ["UNA BOMBA", L(0) - 170, 520, 700, "#2a2018", 26], ["10.160 m", L(0) - 170, 800, 900, "#1f3f8a", 40],
            ["2009", L(0) + 165, 410, T_CARTEL2, "#ffffff", 20], ["¿DERRIBADO?", L(0) + 170, 520, T_CARTEL2 + 500, "#2a2018", 26], ["800 m", L(0) + 170, 800, T_CARTEL2 + 1500, "#a8282a", 40]]
            .map(([texto, x, y, desde, color, tamano]) => ({texto, desde, hasta: TC6, estilo: "texto", en: [x, y], tamano, color, fuente: "serif", velocidad: 0, alinear: "centro", entrada: 300})),
        {texto: "RÉCORD VIGENTE", desde: TB6 + 600, hasta: TC6, estilo: "texto", en: [L(0) - 170, 900], tamano: 20, color: "#6a4a10", fuente: "mono", velocidad: 0, alinear: "centro"},
        {texto: "Vesna Vulović", desde: T_NOMBRE6, hasta: T_FIN6, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -300]}, tamano: 44, color: "#1a2a40", fuente: "serif", velocidad: 0, entrada: 500},
        {texto: "1950 – 2016", desde: T_NOMBRE6 + 300, hasta: T_FIN6, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -250]}, tamano: 24, color: "#3a4a60", fuente: "serif", velocidad: 0, entrada: 500},
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};   // Damian
const ESCENAS = [escena1, escena2, escena3, escena4, escena5, escena6];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log("escenas 1 a 6 escritas en", DIR);
