// Escenas de "Mike, el pollo sin cabeza" (guion_mike.md), papel recortado, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/mike/escenas.mjs   (despues de generar.mjs) -> escena_1.json ...
// Tiempos del guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar. Una frase por cuadro de narrador.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, SUELO, LUGAR, ZONA, fondoEn, fig, camaraPlanos, narrador, titulo, plano, rect} from "../comun/papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const L = (k) => 360 + k * LUGAR;
const EM = 2.3, EO = 1.35;     // escala de los pollos y de las personas
const mike = (nombre, x, acciones, extra = {}, y = SUELO) => fig("Mike (papel)", nombre, x, acciones, extra, {escala: extra.escala || EM, desplaza: [6, 4], y});
const mikeC = (nombre, x, acciones, extra = {}) => fig("Mike con cabeza (papel)", nombre, x, acciones, extra, {escala: EM, desplaza: [6, 4]});
const gallina = (nombre, x, acciones, extra = {}, y = SUELO) => fig("Gallina (papel)", nombre, x, acciones, extra, {escala: extra.escala || EM, desplaza: [6, 4], y});
const olsen = (nombre, x, acciones, extra = {}) => fig("Olsen (papel)", nombre, x, acciones, extra, {escala: EO, desplaza: [6, 4]});
const rotulo = (texto, desde, hasta, extra = {}) => titulo(texto, desde, hasta, {color: "#5a3020", ...extra});
// sombra de una figura con claves x (fig solo copia x/y/opacidad): igual que la figura, corrida
const conX = (lista, k) => lista.map((o) => ({...o, claves: {...(o.claves || {}), x: k.map(([t, v, i]) => [t, v + (o.nombre.endsWith("_sombra") ? 6 : 0), ...(i ? [i] : [])])}}));

// ================================================================== 1. EL GANCHO (~6 s)
// Mike camina muy campante por el corral, sin cabeza; las gallinas se espantan cuando pasa. Al final, el titulo.
const T_FIN1 = 6200;
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, 300, "suave"], [T_FIN1, 430]], y: [[0, 880, "suave"], [T_FIN1, 860]], zoom: [[0, 1.45, "suave"], [T_FIN1, 1.3]]}},
    objetos: [
        fondoEn("Fondo corral (papel)", 360),
        ...gallina("gallina1", 470, [[0, "Picotear"], [1700, "Espanto", false], [2600, "Quieto"]], {espejo: true}, SUELO + 30),
        ...gallina("gallina2", 600, [[0, "Quieto"], [2600, "Espanto", false], [3500, "Picotear"]], {espejo: true}, SUELO - 20),
        ...conX(mike("mike", 120, [[0, "Caminar"]], {}, SUELO + 10), [[0, 120], [T_FIN1, 560]]),
    ],
    dialogos: [
        narrador("En 1945, a un pollo le cortaron la cabeza… y vivió 18 meses más.", 300, T_FIN1 - 200),
        rotulo("MIKE, EL POLLO SIN CABEZA", 3600, T_FIN1, {tamano: 40}),
    ],
};

// ================================================================== 2. LA CENA (~8 s)
// A: la granja al atardecer, Mike (con cabeza) picotea; Olsen se acerca. B: Olsen levanta el hacha... hachazo y negro: "¡TOC!".
const TB2 = 3600, T_HACHA = TB2 + 300, T_GOLPE = TB2 + 3800, T_FIN2 = T_GOLPE + 1400;
const escena2 = {
    tipo: "escena", nombre: "2. La cena", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [360, 820, 1.1], a: [360, 830, 1.15]},
        {t: TB2, de: [L(1) + 20, 870, 1.5], a: [L(1) + 20, 880, 1.75]}], T_FIN2),
    objetos: [
        // A: plano abierto; Olsen camina hacia el gallo
        fondoEn("Fondo granja atardecer (papel)", 360),
        ...mikeC("mike_a", 470, [[0, "Picotear"]], {espejo: true}),
        ...conX(olsen("olsen_a", 120, [[0, "Caminar"], [2600, "Quieto"]]), [[0, 60], [2600, 260]]),
        // B: mas cerca; el hacha sube despacio... y baja
        fondoEn("Fondo granja atardecer (papel)", L(1)),
        ...mikeC("mike_b", L(1) + 120, [[0, "Quieto"]], {espejo: true}),
        ...olsen("olsen_b", L(1) - 60, [[0, "Quieto"], [T_HACHA, "Levantar hacha", false], [T_GOLPE, "Hachazo", false]]),
        // el corte a negro justo cuando cae el hacha
        {...plano("negro2", L(1), "#000000", [[0, 0, "mantener"], [T_GOLPE + 170, 1, "mantener"], [T_FIN2, 1]]), plano: 20},
    ],
    dialogos: [
        narrador("Era septiembre, en Fruita, Colorado.", 300, TB2 - 200),
        rotulo("FRUITA, COLORADO · SEPTIEMBRE DE 1945", 500, TB2 - 200, {tamano: 24}),
        narrador("El granjero Lloyd Olsen iba a cocinarlo para la cena.", TB2 + 200, T_GOLPE),
        {texto: "¡TOC!", desde: T_GOLPE + 170, hasta: T_FIN2 - 100, estilo: "texto", en: {cuadro: "centro"}, tamano: 90, color: "#f4ecd8", fuente: "serif", velocidad: 0, entrada: 0},
    ],
};

// ================================================================== 3. EL ERROR (~9 s)
// A: el esquema: la linea del corte, la parte de arriba se va; quedan el tronco encefalico y una oreja.
// B: el corral al atardecer: Olsen con el hacha abajo; Mike se sacude, se levanta... y se va caminando. Olsen suelta el hacha.
const TB3 = 4800, T_SACUDE = TB3 + 300, T_CAMINA = TB3 + 1500, T_SUELTA = TB3 + 1700, T_FIN3 = TB3 + 4600;
const escena3 = {
    tipo: "escena", nombre: "3. El error", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [360, 470, 1.0], a: [360, 470, 1.05]},
        {t: TB3, de: [L(1) + 60, 860, 1.4], a: [L(1) + 120, 860, 1.3]}], T_FIN3),
    objetos: [
        {instancia: "Esquema del corte (papel)", nombre: "esquema", en: [360, SUELO], acciones: [[0, "Quieto"], [400, "Corte", false]], plano: -5},
        // (aparece desde el negro de la escena anterior)
        {...plano("desde_negro", 360, "#000000", [[0, 1, "suave"], [450, 0]]), plano: 20},
        fondoEn("Fondo granja atardecer (papel)", L(1)),
        ...olsen("olsen", L(1) - 120, [[0, "Hachazo", false], [T_SUELTA - TB3 + TB3, "Espanto"]].map(([t, a, f]) => [t, a, ...(f === false ? [false] : [])])),
        {instancia: "Hacha en el suelo (papel)", nombre: "hacha_suelo", en: [L(1) - 60, SUELO + 30], escala: 1.6, plano: 1,
            claves: {opacidad: [[0, 0, "mantener"], [T_SUELTA, 1]], y: [[0, SUELO - 40, "mantener"], [T_SUELTA, SUELO - 40], [T_SUELTA + 220, SUELO + 30]]}},
        ...conX(mike("mike", L(1) + 70, [[0, "Quieto"], [T_SACUDE, "Sacudirse"], [T_CAMINA, "Caminar"]]), [[0, L(1) + 70, "mantener"], [T_CAMINA, L(1) + 70], [T_FIN3, L(1) + 330]]),
    ],
    dialogos: [
        narrador("Pero el hacha dejó intacta parte del tronco encefálico… y una oreja.", 300, TB3 - 200),
        {texto: "tronco encefálico", desde: 2350, hasta: TB3 - 100, estilo: "texto", en: [360 + 70, SUELO - 420], tamano: 28, color: "#3a2c22", fuente: "serif", velocidad: 0, entrada: 250},
        {texto: "oreja", desde: 2550, hasta: TB3 - 100, estilo: "texto", en: [360 - 260, SUELO - 440], tamano: 28, color: "#3a2c22", fuente: "serif", velocidad: 0, entrada: 250},
        narrador("Y Mike… se levantó y siguió caminando.", TB3 + 200, T_FIN3 - 200),
    ],
};

// ================================================================== 4. LA FAMA (~16 s)
// A: la cocina; Olsen le da leche con el gotero. B: la revista se arma sobre la mesa, con fogonazos de flash.
// C: la feria; la gente hace fila y paga 25 centavos para ver a "Mike el Milagroso"; las monedas caen.
const TB4 = 4600, TC4 = 8200, T_FIN4 = 15600;
const flash = (nombre, x, ts) => ({...plano(nombre, x, "#ffffff", [[0, 0, "mantener"], ...ts.flatMap((t) => [[t - 1, 0], [t, 0.85], [t + 260, 0]])]), plano: 20});
const moneda = (n, x, t) => ({instancia: "Moneda (papel)", nombre: n, en: [x, SUELO - 98], escala: 1.6, plano: 2,
    claves: {opacidad: [[0, 0, "mantener"], [t, 1]], y: [[0, SUELO - 260, "mantener"], [t, SUELO - 260], [t + 280, SUELO - 98], [t + 380, SUELO - 112], [t + 460, SUELO - 98]]}});
const escena4 = {
    tipo: "escena", nombre: "4. La fama", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) - 60, 770, 1.5], a: [L(0) - 60, 770, 1.62]},
        {t: TB4, de: [L(1) + 60, 790, 2.1], a: [L(1) + 60, 790, 2.3]},
        {t: TC4, de: [L(2), 820, 1.15], a: [L(2) + 30, 830, 1.22]}], T_FIN4),
    objetos: [
        // A: la cocina
        fondoEn("Fondo cocina (papel)", L(0)),
        // Mike primero y Olsen despues: la mano y el gotero quedan DELANTE del cuello (entre objetos manda el orden)
        ...mike("mike_mesa", L(0) - 40, [[0, "Comer"]], {escala: 1.2, espejo: true}, SUELO - 150),
        ...olsen("olsen", L(0) - 150, [[0, "Gotero"]]),
        // B: la revista sobre la mesa, con la foto de Mike; los flashes
        fondoEn("Fondo cocina (papel)", L(1)),
        {instancia: "Revista (papel)", nombre: "revista", en: [L(1) + 60, SUELO - 150], escala: 0.6, plano: 1,
            claves: {opacidad: [[0, 0, "mantener"], [TB4 + 100, 0, "suave"], [TB4 + 500, 1]], y: [[0, SUELO - 260, "mantener"], [TB4 + 100, SUELO - 260, "suave"], [TB4 + 600, SUELO - 150]]}},
        {instancia: "Mike (papel)", nombre: "mike_foto", en: [L(1) + 55, SUELO - 192], escala: 1.3, acciones: [[0, "Quieto"]], plano: 2,
            claves: {opacidad: [[0, 0, "mantener"], [TB4 + 100, 0, "suave"], [TB4 + 500, 1]], y: [[0, SUELO - 302, "mantener"], [TB4 + 100, SUELO - 302, "suave"], [TB4 + 600, SUELO - 192]]}},
        flash("flash4", L(1), [TB4 + 1100, TB4 + 1900, TB4 + 2500]),
        // C: la feria; tres personas en fila: llegan caminando y pagan; Mike sobre una caja, a la entrada
        fondoEn("Fondo feria (papel)", L(2)),
        {instancia: "Revista (papel)", nombre: "caja_mike", en: [L(2) + 190, SUELO + 30], escala: 0, plano: -1},
        ...mike("mike_feria", L(2) + 190, [[0, "Quieto"], [TC4 + 2500, "Sacudirse"], [TC4 + 3200, "Quieto"]], {espejo: true}, SUELO + 30),
        ...conX(fig("Hombre de feria (papel)", "pub1", L(2) - 60, [[0, "Caminar"], [TC4 + 1300, "Pagar"]], {}, {escala: EO, desplaza: [6, 4], y: SUELO + 40}),
            [[0, L(2) - 330, "mantener"], [TC4, L(2) - 330], [TC4 + 1300, L(2) + 40]]),
        ...conX(fig("Mujer de feria (papel)", "pub2", L(2) - 160, [[0, "Caminar"], [TC4 + 1600, "Pagar"]], {}, {escala: EO, desplaza: [6, 4], y: SUELO + 50}),
            [[0, L(2) - 430, "mantener"], [TC4, L(2) - 430], [TC4 + 1600, L(2) - 70]]),
        ...conX(fig("Niño de feria (papel)", "pub3", L(2) - 240, [[0, "Caminar"], [TC4 + 1900, "Pagar"]], {}, {escala: EO * 0.75, desplaza: [5, 3], y: SUELO + 60}),
            [[0, L(2) - 500, "mantener"], [TC4, L(2) - 500], [TC4 + 1900, L(2) - 160]]),
        // la mesita de las monedas (junto a Mike) y las monedas que caen
        {nombre: "mesa_monedas", en: [L(2) + 110, SUELO + 40], plano: 1, partes: [rect("mm_tapa", -40, -100, 40, -90, "#7a5434"), rect("mm_pata", -6, -90, 6, 0, "#5a3e26")]},
        moneda("moneda1", L(2) + 95, TC4 + 1500), moneda("moneda2", L(2) + 115, TC4 + 1800), moneda("moneda3", L(2) + 105, TC4 + 2100),
        moneda("moneda4", L(2) + 125, TC4 + 3400), moneda("moneda5", L(2) + 90, TC4 + 4300),
    ],
    dialogos: [
        narrador("Olsen lo alimentaba con un gotero, directo por el esófago.", 300, TB4 - 200),
        narrador("Salió en la revista Life, y la gente pagaba 25 centavos por ver a “Mike el Milagroso”.", TB4 + 200, T_FIN4 - 200),
        {texto: "MIKE EL MILAGROSO", desde: TC4, hasta: T_FIN4, estilo: "texto", en: [L(2) - 172, SUELO - 400], tamano: 30, color: "#a83424", fuente: "serif", velocidad: 0, entrada: 0, salida: 0},
        {texto: "25¢", desde: TC4, hasta: T_FIN4, estilo: "texto", en: [L(2) + 2, SUELO - 362], tamano: 28, color: "#2a1a14", fuente: "serif", velocidad: 0, entrada: 0, salida: 0},
    ],
};
// (la "caja" de Mike en la feria: no hace falta otro asset; se usa una tapa de madera simple)
escena4.objetos = escena4.objetos.map((o) => o.nombre === "caja_mike" ? {nombre: "caja_mike", en: [L(2) + 190, SUELO + 30], plano: -1, partes: [rect("cm_caja", -60, -40, 60, 0, "#a8784a"), rect("cm_tabla", -60, -24, 60, -19, "#8a5e36")]} : o);
escena4.objetos = escena4.objetos.map((o) => /^mike_feria/.test(o.nombre) ? {...o, en: [o.en[0], SUELO - 10 + (o.nombre.endsWith("_sombra") ? 4 : 0)]} : o);

// ================================================================== 5. EL FINAL (~18 s)
// A: el motel de Phoenix de noche. B: la habitacion: Mike se atraganta; Olsen busca la jeringa.
// C: la feria vacia: la jeringa olvidada sobre la mesa; fundido a negro.
// D: Fruita hoy: la fiesta, la estatua de Mike y la gente disfrazada de pollo; el cierre.
const TB5 = 3800, TC5 = TB5 + 4200, TD5 = TC5 + 5400, T_FIN5 = TD5 + 6800;
const escena5 = {
    tipo: "escena", nombre: "5. El final", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) - 40, 760, 1.05], a: [L(0) + 40, 820, 1.25]},
        {t: TB5, de: [L(1) - 20, 840, 1.35], a: [L(1) - 20, 850, 1.45]},
        {t: TC5, de: [L(2) - 190, 860, 1.6], a: [L(2) - 190, 870, 2.2]},
        {t: TD5, de: [L(3), 820, 1.1], a: [L(3), 800, 1.05]}], T_FIN5),
    objetos: [
        fondoEn("Fondo motel (papel)", L(0)),
        fondoEn("Fondo habitación del motel (papel)", L(1)),
        ...olsen("olsen", L(1) - 200, [[0, "Buscar"]]),
        ...mike("mike", L(1) + 140, [[0, "Atragantarse"]], {espejo: true, escala: 1.7}, SUELO - 90),
        fondoEn("Fondo feria vacía (papel)", L(2)),
        {instancia: "Jeringa (papel)", nombre: "jeringa", en: [L(2) - 190, SUELO - 110], escala: 1.6, plano: 1},
        // fundido a negro al final de la feria vacia, y vuelve la luz en Fruita
        {...plano("negro5", L(2), "#000000", [[0, 0, "mantener"], [TD5 - 2200, 0, "suave"], [TD5 - 600, 1]]), plano: 20},
        fondoEn("Fondo fiesta de Fruita (papel)", L(3)),
        {instancia: "Estatua de Mike (papel)", nombre: "estatua", en: [L(3) + 20, SUELO - 40], escala: 3.2},
        ...fig("Disfrazado de pollo (papel)", "disfraz1", L(3) - 220, [[0, "Bailar pollo"]], {}, {escala: EO, desplaza: [6, 4], y: SUELO + 40}),
        ...fig("Disfrazado de pollo (papel)", "disfraz2", L(3) + 230, [[0, "Bailar pollo"]], {espejo: true}, {escala: EO, desplaza: [6, 4], y: SUELO + 50}),
        ...fig("Niño de feria (papel)", "nino5", L(3) - 110, [[0, "Saludar"]], {}, {escala: EO * 0.75, desplaza: [5, 3], y: SUELO + 70}),
        {...plano("desde_negro5", L(3), "#000000", [[0, 1, "mantener"], [TD5, 1, "suave"], [TD5 + 600, 0]]), plano: 20},
    ],
    dialogos: [
        {texto: "PHOENIX, ARIZONA · 1947", desde: 300, hasta: TB5 - 200, estilo: "texto", en: [L(0) - 60, SUELO - 420], tamano: 22, color: "#f0e6c0", fuente: "serif", velocidad: 0, entrada: 500},
        narrador("En 1947, en un motel de Phoenix, Mike se atragantó.", 300, TB5 + 1400),
        narrador("Olsen buscó la jeringa para destaparle la garganta… pero la había dejado en la feria.", TB5 + 1600, TD5 - 2400),
        // que quede claro (pedido del usuario): lo dice el narrador mientras la pantalla se funde a negro
        narrador("Esa noche, Mike murió.", TD5 - 2200, TD5 - 100),
        rotulo("FRUITA, HOY", TD5 + 300, TD5 + 3000, {tamano: 30}),
        narrador("Hoy, Fruita le hace una fiesta cada año. Al pollo que se negó a morir.", TD5 + 300, T_FIN5 - 200),
        rotulo("Mike, el pollo sin cabeza · Historia real", TD5 + 3600, T_FIN5, {tamano: 26}),
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};   // Damian
const ESCENAS = [escena1, escena2, escena3, escena4, escena5];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log(`escenas 1 a ${ESCENAS.length} escritas en`, DIR);
