// Escenas de "¿Que es el dinero?" (guion_dinero.md), infografia plana, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/dinero/escenas.mjs   (despues de generar.mjs) -> escena_1.json ...
// Tiempos del guion; la fase de audio los acomoda con voces.mjs --reubicar. Una frase por cuadro de narrador.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {SUELO, LUGAR, ZONA, camaraPlanos, narrador, titulo, plano, contador, S, C, PI} from "../comun/papel.mjs";
import {estilos} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const E = estilos().plano, SUF = E.sufijo;
const L = (k) => 360 + k * LUGAR, EP = 1.35, MANO = [71, -176];
const fondo = (n, x) => ({instancia: `Fondo ${n} ${SUF}`, nombre: `fondo_${x}`, en: [x, SUELO], plano: -10});
const per = (n, nombre, x, acciones, extra = {}) => ({instancia: `${n} ${SUF}`, nombre, en: [x, SUELO], escala: EP, acciones, ...extra});
const obj = (n, nombre, x, y, escala, extra = {}) => ({instancia: `${n} ${SUF}`, nombre, en: [x, y], escala, plano: 2, ...extra});
// la mano (brazo extendido con "Dar") de una persona en x; sg = 1 si mira a la derecha, -1 si esta en espejo
// (los hilos se quitaron: pedido del usuario; quedan globos de deuda y el "=")
const mano = (x, sg) => [x + sg * MANO[0] * EP, SUELO + MANO[1] * EP];
const rotulo = (texto, desde, hasta, extra = {}) => titulo(texto, desde, hasta, {color: "#2a2a3a", ...extra});
// un objeto que pasa de una mano a otra (x de x0 a x1 entre t0 y t1)
const pasa = (o, t0, t1, x0, x1) => ({...o, claves: {...(o.claves || {}), x: [[0, x0, "mantener"], [t0, x0, "suave"], [t1, x1]]}});

// ================================================================== 1. GANCHO (~22 s)
// A: un papa y su hijo a la mesa de la pizzeria. El papa saca el billete; el nino pregunta "¿que es el dinero?", el papa
//    contesta muy confiado... y ante la segunda pregunta se queda mirando el billete: "...Buena pregunta."
// B: entra el narrador con el primer plano del billete. C: de vuelta a la mesa. D: el velo sepia: "hace miles de anos..."
const TB1 = 8000, TC1 = 15200, TD1 = 18400, T_FIN1 = 22200;
const XP = L(0) - 170, XM = XP + 160, XH = XP + 320;      // papa (mira a la derecha), mesa, hijo (en espejo)
const EH = EP * 0.72;                                      // el hijo, mas chico
const escena1 = {
    tipo: "escena", nombre: "1. Gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [XM, 800, 1.5], a: [XM, 800, 1.6]},
        {t: 6000, de: [XP + 50, 760, 2.1], a: [XP + 50, 760, 2.3]},
        {t: TB1, de: [L(1) + 50, 620, 1.25], a: [L(1) - 30, 605, 2.0]},
        {t: TC1, de: [XM, 810, 1.6], a: [XM, 810, 1.7]},
        {t: TD1, de: [L(0), 790, 1.25], a: [L(0), 790, 1.1]}], T_FIN1),
    objetos: [
        fondo("pizzería", L(0)),
        per("Pizzero", "pizzero", L(0) + 340, [[0, "Quieto"]], {espejo: true}),
        obj("Silla", "silla_papa", XP - 6, SUELO, EP, {plano: 0}),
        obj("Silla", "silla_hijo", XH + 6, SUELO, EH, {plano: 0, espejo: true}),
        per("Cliente pizzería", "papa", XP, [[0, "Sentado"], [700, "Mirar billete"], [2500, "Explicar sentado"], [6000, "Mirar billete"]], {plano: 1}),
        {...per("Hijo", "nino", XH, [[0, "Sentado"], [900, "Preguntar sentado"], [2400, "Sentado"], [4700, "Preguntar sentado"], [6000, "Sentado"]], {plano: 1, espejo: true}), escala: EH},
        obj("Mesa de pizzería", "mesa", XM, SUELO, EP, {plano: 2}),
        obj("Pizza", "pizza", XM, SUELO - 104 * EP, 1.3, {plano: 3}),
        // B: el billete de cerca
        fondo("primer plano", L(1)),
        obj("Mano con billete detallado", "mano_billete", L(1) + 60, 700, 1.15),
        // el velo sepia (al final de la lista: encima de todo)
        {...plano("sepia", L(0), "#b8925a", [[0, 0, "mantener"], [TD1 + 1200, 0, "suave"], [TD1 + 2600, 0.55]]), plano: 9},
    ],
    dialogos: [
        {quien: "nino", texto: "Papá, ¿qué es el dinero?", desde: 900, hasta: 2400},
        {quien: "papa", texto: "¡Fácil! Es… es lo que usas para… comprar cosas.", desde: 2500, hasta: 4600},
        {quien: "nino", texto: "¿Pero qué es?", desde: 4700, hasta: 5900},
        {quien: "papa", texto: "…Buena pregunta.", desde: 6100, hasta: TB1 - 150},
        narrador("Todos creemos saberlo.", TB1 + 200, TB1 + 2000),
        narrador("Hasta que alguien nos pide que lo expliquemos.", TB1 + 2200, TB1 + 4400),
        narrador("Esto es papel, y fabricarlo cuesta mucho menos que una pizza.", TB1 + 4600, TC1 - 200),
        narrador("Entonces… ¿por qué te dan una pizza a cambio?", TC1 + 200, TD1 - 200),
        narrador("Para entenderlo, hay que volver a cuando el dinero no existía.", TD1 + 200, T_FIN1 - 200),
        rotulo("hace miles de años…", TD1 + 2000, T_FIN1, {tamano: 34, color: "#3a2410"}),
    ],
};

// ================================================================== 2. ANTES DEL DINERO (~12 s)
// A: la feria: dos intercambios (papas por lana, gallina por ceramica), los objetos cruzan de mano en mano.
// B: la aldea: una vecina le pasa la canasta a la otra... y nadie da nada a cambio.
const TB2 = 6800, T_FIN2 = 12200;
const XF1 = L(0) - 170, XF2 = L(0) + 170, XV1 = L(1) - 140, XV2 = L(1) + 160;
const escena2 = {
    tipo: "escena", nombre: "2. Antes del dinero", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 860, 1.3], a: [L(0), 860, 1.38]},
        {t: TB2, de: [L(1) + 40, 820, 1.15], a: [L(1) + 40, 830, 1.25]}], T_FIN2),
    objetos: [
        fondo("feria antigua", L(0)),
        per("Feriante 1", "feriante1", XF1, [[0, "Quieto"], [600, "Dar", false]]),
        per("Feriante 2", "feriante2", XF2, [[0, "Quieto"], [700, "Dar", false]], {espejo: true}),
        // primer intercambio: las papas van a la derecha y el ovillo a la izquierda (por encima del suelo, "en las manos")
        pasa(obj("Papas", "papas", XF1 + 60, SUELO - 200, 1.4), 1000, 2200, XF1 + 60, XF2 - 90),
        pasa(obj("Ovillo", "ovillo", XF2 - 60, SUELO - 200, 1.4), 1000, 2200, XF2 - 60, XF1 + 90),
        // segundo: la gallina y la vasija, desde las mantas
        pasa(obj("Gallina", "gallina", XF1 + 20, SUELO + 40, 1.8), 3400, 4600, XF1 + 20, XF2 - 40),
        pasa(obj("Vasija", "vasija", XF2 - 20, SUELO + 40, 1.6), 3400, 4600, XF2 - 20, XF1 + 40),
        fondo("aldea", L(1)),
        per("Vecina 1", "vecina1", XV1, [[0, "Quieto"], [TB2 + 600, "Dar", false], [TB2 + 2600, "Quieto"]]),
        per("Vecina 2", "vecina2", XV2, [[0, "Quieto"], [TB2 + 2000, "Saludar"]], {espejo: true}),
        pasa(obj("Canasta", "canasta", XV1 + 90, SUELO - 200, 1.4), TB2 + 900, TB2 + 2000, XV1 + 90, XV2 - 70),
    ],
    dialogos: [
        rotulo("Antes del dinero", 400, TB2 - 200, {tamano: 40}),
        narrador("La gente intercambiaba cosas: en las ferias, papas por lana, gallinas por cerámica.", 300, TB2 - 200),
        {texto: "⇄", desde: 1200, hasta: TB2 - 300, estilo: "texto", en: [L(0) - 24, SUELO - 300], tamano: 60, color: "#2a2a3a", velocidad: 0, entrada: 300},
        narrador("Pero entre vecinos que se veían a diario había algo más simple: la confianza.", TB2 + 200, T_FIN2 - 200),
    ],
};

// ================================================================== GLOBOS DE DEUDA (reemplazan a los hilos, pedido del usuario)
// sobre la cabeza de la persona en x aparece un globo de pensamiento con el objeto que debe (icono = nombre del asset);
// t1: cuando paga, el globo desaparece. dy: para centrar iconos de distinto alto (su "en" es la base).
const CABEZA = SUELO - 250 * EP;
function globo(n, x, t0, icono, {escala = 0.7, dy = 22, t1 = null, sg = 1, texto = null} = {}) {
    const ge = 1.25, gx = x + sg * 14, cx = gx + sg * 24 * ge, cy = CABEZA - 78 * ge;
    const op = [[0, 0, "mantener"], [t0, 0, "suave"], [t0 + 300, 1], ...(t1 ? [[t1, 1, "suave"], [t1 + 300, 0]] : [])];
    return [
        {instancia: `Globo de deuda ${SUF}`, nombre: `${n}_globo`, en: [gx, CABEZA], escala: ge, plano: 4, ...(sg < 0 ? {espejo: true} : {}), claves: {opacidad: op}},
        ...(icono ? [{instancia: `${icono} ${SUF}`, nombre: `${n}_icono`, en: [cx, cy + dy], escala, plano: 5, claves: {opacidad: op}}] : []),
    ];
}
// textos dentro de un globo (p. ej. "3 siclos"): el texto empieza en "en"
const textoGlobo = (texto, x, t0, t1, sg = 1) => ({texto, desde: t0 + 200, hasta: t1, estilo: "texto", en: [x + sg * 14 + sg * 30 - 42, CABEZA - 92], tamano: 22, color: "#b82a22", fuente: "serif", velocidad: 0, entrada: 150});
const igual = (x, y, desde, hasta, tam = 64, color = "#2a2a3a") => ({texto: "=", desde, hasta, estilo: "texto", en: [x - tam * 0.25, y], tamano: tam, color, velocidad: 0, entrada: 250});

// ================================================================== 3. LA PROMESA (~11 s)
// A: una vecina le da el saco de trigo a otra: sobre la que lo recibe aparece el globo con el saco.
// B: un vecino le pasa una vasija al otro: sobre el que la recibe, el globo con la vasija (la viga se quito: pedido del usuario).
// C: la camara se abre: mas vecinos con globos (gallina, lana): demasiadas deudas para recordarlas todas.
const TB3 = 5200, TC3 = TB3 + 3200, T_FIN3 = TC3 + 3200;
const A1 = L(0) - 360, A2 = L(0) - 60, B1 = L(0) + 190, B2 = L(0) + 440, TECHO = [L(0) + 315, SUELO - 282];
const escena3 = {
    tipo: "escena", nombre: "3. La promesa", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [(A1 + A2) / 2, 800, 1.35], a: [(A1 + A2) / 2, 800, 1.4]},
        {t: TB3, de: [(B1 + B2) / 2, 780, 1.35], a: [(B1 + B2) / 2, 780, 1.4]},
        {t: TC3, de: [L(0) + 40, 790, 0.95], a: [L(0) + 40, 790, 0.85]}], T_FIN3),
    objetos: [
        fondo("aldea", L(0)),
        // A
        per("Vecina 1", "vecina1", A1, [[0, "Quieto"], [500, "Dar", false], [2000, "Quieto"]]),
        per("Vecina 2", "vecina2", A2, [[0, "Quieto"], [1500, "Dar", false], [2300, "Quieto"]], {espejo: true}),
        pasa(obj("Saco", "saco", A1 + 80, SUELO - 210, 1.3), 800, 1600, A1 + 80, A2 - 70),
        // B: un vecino le pasa una vasija al otro
        per("Vecino 1", "vecino1", B1, [[0, "Quieto"], [TB3 + 700, "Dar", false], [TB3 + 1700, "Quieto"]]),
        per("Vecino 2", "vecino2", B2, [[0, "Quieto"], [TB3 + 300, "Dar", false], [TB3 + 1500, "Quieto"]], {espejo: true}),
        pasa(obj("Vasija", "vasija", B2 - 80, SUELO - 210, 1.2, {claves: {y: [[0, SUELO - 210, "mantener"], [TB3 + 1500, SUELO - 210, "suave"], [TB3 + 1900, SUELO + 10]]}}), TB3 + 500, TB3 + 1300, B2 - 80, B1 + 80),
        // C: mas vecinos (aparecen al abrirse el plano)
        per("Feriante 1", "vecina3", L(0) - 210, [[0, "Quieto"]], {claves: {opacidad: [[0, 0, "mantener"], [TC3, 1]]}}),
        per("Feriante 2", "vecino3", L(0) + 70, [[0, "Quieto"]], {espejo: true, claves: {opacidad: [[0, 0, "mantener"], [TC3, 1]]}}),
        ...globo("deuda_trigo", A2, 2100, "Saco", {escala: 0.65, sg: -1}),
        ...globo("deuda_vasija", B1, TB3 + 1600, "Vasija", {escala: 0.75}),
        ...globo("deuda_gallina", L(0) - 210, TC3 + 500, "Gallina", {escala: 0.9}),
        ...globo("deuda_lana", L(0) + 70, TC3 + 900, "Ovillo", {escala: 0.8, sg: -1}),
        ...globo("deuda_canasta", A1, TC3 + 1300, "Canasta", {escala: 0.75}),
    ],
    dialogos: [
        rotulo("\"Te debo una\"", 2300, TC3, {tamano: 42}),
        narrador("Hoy te doy trigo; algún día me devuelves el favor, con lo que sea.", 300, TB3 - 200),
        narrador("Eso, una promesa, es la semilla del dinero.", TB3 + 200, T_FIN3 - 200),
    ],
};

// ================================================================== 4. LA MEDIDA: LA PLATA Y EL SICLO (~33 s)
// A: el templo: el escriba marca la tablilla (justo cuando el narrador nombra las tablillas).
// B: el problema: una oveja = ¿cuantas jarras? (las jarras aparecen de a una). C: la plata y sus cualidades.
// D: el siclo en la balanza y los precios de ejemplo; en la aldea, el globo de "3 siclos" se paga con cebada, lana y aceite.
const TB4 = 4400, TC4 = TB4 + 7400, TD4 = TC4 + 8800, T_PAGA = TD4 + 8200, T_FIN4 = TD4 + 12000;
const P1 = L(4) - 200, P2 = L(4) + 140;
const escena4 = {
    tipo: "escena", nombre: "4. La medida", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) - 140, 860, 1.5], a: [L(0) - 140, 860, 1.6]},
        {t: TB4, de: [L(1) + 10, 860, 1.3], a: [L(1) + 10, 860, 1.35]},
        {t: TC4, de: [L(2), 860, 1.25], a: [L(2), 860, 1.3]},
        {t: TD4, de: [L(3) - 30, 840, 1.25], a: [L(3) - 30, 840, 1.25]},
        {t: TD4 + 6200, de: [(P1 + P2) / 2, 820, 1.25], a: [(P1 + P2) / 2, 820, 1.3]}], T_FIN4),
    objetos: [
        // A: el escriba y la tablilla
        fondo("templo", L(0)),
        per("Escriba", "escriba", L(0) - 300, [[0, "Explicar"]]),
        obj("Tablilla", "tablilla", L(0) - 140, SUELO - 110, 1.9, {acciones: [[0, "Quieta"], [300, "Marcar", false]]}),
        // B: la oveja y las jarras que van apareciendo
        fondo("templo", L(1)),
        obj("Oveja", "oveja", L(1) - 170, SUELO - 110, 1.6, {espejo: true}),
        ...[0, 1, 2, 3].map((k) => obj("Jarra", `jarra${k}`, L(1) + 70 + k * 55, SUELO - 110, 1.3, {claves: {opacidad: [[0, 0, "mantener"], [TB4 + 1500 + k * 700, 1]]}})),
        // C: la plata y sus cualidades
        fondo("templo", L(2)),
        obj("Piedras con plata", "piedras", L(2) - 200, SUELO - 110, 1.4, {claves: {opacidad: [[0, 0, "mantener"], [TC4 + 2400, 1]]}}),
        obj("Manzana y plata", "manzana", L(2) - 60, SUELO - 110, 1.6, {acciones: [[0, "Quieta"], [TC4 + 3600, "Pudrirse", false]], claves: {opacidad: [[0, 0, "mantener"], [TC4 + 3400, 1]]}}),
        obj("Plata partida", "partida", L(2) + 70, SUELO - 110, 2.2, {acciones: [[0, "Entera"], [TC4 + 5200, "Partir", false]], claves: {opacidad: [[0, 0, "mantener"], [TC4 + 4900, 1]]}}),
        per("Sacerdote", "sacerdote", L(2) + 250, [[0, "Quieto"], [TC4 + 6300, "Dar", false]], {espejo: true, claves: {opacidad: [[0, 0, "mantener"], [TC4 + 6200, 1]]}}),
        obj("Plata", "plata_grande", L(2), SUELO - 300, 3, {claves: {opacidad: [[0, 1, "mantener"], [TC4 + 2200, 1, "suave"], [TC4 + 2500, 0]]}}),
        // D: el siclo
        fondo("templo", L(3)),
        obj("Balanza", "balanza", L(3) - 30, SUELO - 110, 1.3, {acciones: [[0, "Quieta"], [TD4 + 900, "Pesar", false]]}),
        obj("Plata", "plata_siclo", L(3) + 53, SUELO - 210, 1.3, {claves: {y: [[0, SUELO - 420, "mantener"], [TD4 + 400, SUELO - 420, "suave"], [TD4 + 900, SUELO - 211]], opacidad: [[0, 0, "mantener"], [TD4 + 400, 1]]}}),
        obj("Oveja", "oveja_precio", L(3) - 215, SUELO - 110, 1.5, {espejo: true}),
        obj("Jarra", "jarra_precio", L(3) + 160, SUELO - 110, 1.5),
        // la deuda de 3 siclos en la aldea: el globo con "3 siclos"; paga con cebada, lana y aceite y el globo desaparece
        fondo("aldea", L(4)),
        per("Vecino 1", "deudor", P1, [[0, "Quieto"], [T_PAGA - 300, "Dar", false]]),
        per("Vecina 2", "acreedora", P2, [[0, "Quieto"]], {espejo: true}),
        ...globo("deuda_siclos", P1, TD4 + 6700, null, {t1: T_PAGA + 1300}),
        ...[["Cebada", 1.3], ["Ovillo", 1.2], ["Jarra", 1.1]].map(([n, e], k) => pasa(obj(n, `pago${k}`, P1 + 40, SUELO + 30, e, {claves: {opacidad: [[0, 0, "mantener"], [T_PAGA - 200 + k * 300, 1]]}}),
            T_PAGA + k * 300, T_PAGA + 700 + k * 300, P1 + 40, P2 - 120 + k * 40)),
    ],
    dialogos: [
        rotulo("Mesopotamia · hace ~5.000 años", 300, TB4 - 200, {tamano: 30}),
        narrador("En Mesopotamia ya anotaban préstamos y deudas en tablillas de arcilla.", 300, TB4 - 200),
        rotulo("1 oveja = ¿? jarras", TB4 + 400, TC4 - 200, {tamano: 36}),
        narrador("Pero si alguien te prestaba una oveja y tú le devolvías aceite… ¿cuántas jarras valía la oveja?", TB4 + 200, TC4 - 2400),
        igual(L(1) - 40, SUELO - 200, TB4 + 900, TC4 - 150),
        {texto: "?", desde: TB4 + 4300, hasta: TC4 - 150, estilo: "texto", en: [L(1) + 140, SUELO - 300], tamano: 64, color: "#c83a2a", velocidad: 0, entrada: 200},
        narrador("Necesitaban una medida común.", TC4 - 2200, TC4 - 200),
        rotulo("Plata", TC4 + 200, TC4 + 2200, {tamano: 44}),
        narrador("Eligieron un metal: la plata.", TC4 + 200, TC4 + 2200),
        narrador("Era escasa, no se pudría, se podía partir en pedazos… y los templos la aceptaban.", TC4 + 2400, TD4 - 200),
        ...[["escasa", -240, 2400, 250], ["no se pudre", -125, 3400, 310], ["se divide", 20, 4900, 250], ["la aceptaban", 100, 6200, 390]].map(([t, dx, d, dy]) => ({texto: t, desde: TC4 + d, hasta: TD4 - 100,
            estilo: "texto", en: [L(2) + dx, SUELO - dy], tamano: 22, color: "#2a2a3a", fuente: "serif", velocidad: 0, entrada: 200})),
        narrador("A una porción fija de plata la llamaron siclo.", TD4 + 200, TD4 + 2600),
        rotulo("1 siclo = una porción fija de plata (~8 g)", TD4 + 1300, TD4 + 6000, {tamano: 24}),
        ...[["1 siclo", L(3), SUELO - 330, 1300], ["2 siclos", L(3) - 270, SUELO - 220, 2900], ["½ siclo", L(3) + 100, SUELO - 220, 4300]].map(([t, x, y, d]) => ({texto: t, desde: TD4 + d, hasta: TD4 + 6000,
            estilo: "texto", en: [x, y], tamano: 30, color: "#2a1a10", fuente: "serif", velocidad: 0, entrada: 200})),
        {texto: "*valores de ejemplo", desde: TD4 + 3000, hasta: TD4 + 6000, estilo: "texto", en: [L(3) - 270, SUELO - 40], tamano: 18, color: "#4a3a2a", fuente: "serif", velocidad: 0},
        narrador("Una oveja, dos siclos.", TD4 + 2800, TD4 + 4200),
        narrador("Una jarra de aceite, medio siclo.", TD4 + 4300, TD4 + 6000),
        narrador("Me debes tres siclos… y me los pagas como puedas.", TD4 + 6300, T_FIN4 - 200),
        textoGlobo("3 siclos", P1, TD4 + 6700, T_PAGA + 1300),
    ],
};

// ================================================================== 5. LA MONEDA: EL VALOR EN LA MANO (~18 s)
// A: el comerciante pesa plata y la fila de clientes se impacienta. B: el taller de Lidia: el martillo deja el sello del
// leon; la moneda gira hacia la camara. C: la moneda se funde y queda un charquito de metal: valia por su metal.
const TB5 = 5200, TC5 = TB5 + 7000, T_FIN5 = TC5 + 6000;
const escena5 = {
    tipo: "escena", nombre: "5. La moneda", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 820, 1.2], a: [L(0) + 40, 820, 1.25]},
        {t: TB5, de: [L(1) - 60, 850, 1.45], a: [L(1) - 20, 850, 1.5]},
        {t: TB5 + 4200, de: [L(1) + 120, 840, 2.4], a: [L(1) + 120, 840, 2.6]},
        {t: TC5, de: [L(1) + 290, 760, 2.2], a: [L(1) + 290, 760, 2.4]}], T_FIN5),
    objetos: [
        fondo("zigurat", L(0)),
        per("Comerciante", "comerciante", L(0) - 260, [[0, "Explicar"]]),
        obj("Balanza", "balanza5", L(0) - 110, SUELO, 1.3, {acciones: [[0, "Quieta"], [600, "Pesar"]]}),
        ...["Cliente 1", "Cliente 2", "Vecino 2", "Feriante 2"].map((n, k) => per(n, `fila${k}`, L(0) + 30 + k * 105, [[0, "Impaciente"]], {espejo: true})),
        fondo("taller de Lidia", L(1)),
        per("Herrero", "herrero", L(1) - 160, [[0, "Golpear"], [TB5 + 4000, "Quieto"]]),
        obj("Yunque", "yunque", L(1) - 30, SUELO, 1.6),
        obj("Moneda de electro", "moneda_yunque", L(1) - 20, SUELO - 64, 1, {claves: {opacidad: [[0, 0, "mantener"], [TB5 + 1400, 1]]}}),
        // la moneda grande que gira (a la derecha, en el aire) y despues se funde sobre la fragua
        obj("Moneda de electro", "moneda_gira", L(1) + 120, SUELO - 150, 3, {acciones: [[0, "Quieta"], [TB5 + 4300, "Girar"]], claves: {opacidad: [[0, 0, "mantener"], [TB5 + 4100, 1, "mantener"], [TC5, 0]]}}),
        obj("Moneda de electro", "moneda_funde", L(1) + 300, SUELO - 262, 2.4, {acciones: [[0, "Quieta"], [TC5 + 1200, "Fundirse", false]], claves: {opacidad: [[0, 0, "mantener"], [TC5, 1]]}}),
    ],
    dialogos: [
        narrador("Pesar metal en cada compra era un lío.", 300, TB5 - 200),
        rotulo("Lidia · hace ~2.600 años", TB5 + 200, TB5 + 4000, {tamano: 30}),
        narrador("Hace más de 2.600 años, en Lidia, empezaron a marcar trocitos de electro, una mezcla de oro y plata, con un sello que garantizaba su peso: nacieron las monedas.", TB5 + 200, TC5 - 200),
        rotulo("Moneda = metal + sello", TB5 + 4300, TC5 - 200, {tamano: 32}),
        narrador("Y esas monedas valían por el metal que tenían: si la fundías, seguías teniendo algo valioso.", TC5 + 200, T_FIN5 - 200),
    ],
};

// ================================================================== 6. EL BILLETE: UN RECIBO (~21 s)
// A: China: el comerciante llega doblado bajo el saco de monedas de hierro, lo deja en la casa de deposito y recibe un
//    papel con sellos rojos; se queda con el papel en alto y un "=" lo une al saco guardado.
// B: Europa: el banquero guarda oro en la boveda y entrega billetes, cada uno con su hilo dorado hacia los lingotes.
// C: de cerca: el billete y su hilo dorado al lingote.
const TB6 = 9600, TC6 = TB6 + 6200, T_FIN6 = TC6 + 5200;
const XCH = L(0) - 60, T_LLEGA = 3200, T_DEJA = 3600, T_PAPEL = 4600;
const escena6 = {
    tipo: "escena", nombre: "6. El billete", duracion: T_FIN6, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 820, 1.15], a: [L(0) + 20, 820, 1.2]},
        {t: TB6, de: [L(1), 800, 1.15], a: [L(1), 800, 1.2]},
        {t: TC6, de: [L(1) + 40, 830, 1.7], a: [L(1) + 40, 830, 1.82]}], T_FIN6),
    objetos: [
        fondo("casa de depósito china", L(0)),
        // llega cargando el saco (sobre la cabeza), lo deja en el mostrador y recibe el recibo
        per("Comerciante chino", "chino", XCH, [[0, "Cargar"], [T_LLEGA, "Quieto"], [T_PAPEL, "Dar", false]], {claves: {x: [[0, L(0) - 380], [T_LLEGA, XCH]]}}),
        obj("Saco de monedas", "saco_hierro", XCH + 35, SUELO - 300, 1.6, {claves: {x: [[0, L(0) - 345], [T_LLEGA, XCH + 35], [T_DEJA, XCH + 35, "suave"], [T_DEJA + 600, L(0) + 200]],
            y: [[0, SUELO - 300, "mantener"], [T_DEJA, SUELO - 300, "suave"], [T_DEJA + 600, SUELO - 150]]}}),
        obj("Recibo con sellos", "recibo", ...mano(XCH, 1).map((v, i) => i ? v + 30 : v), 1, {claves: {opacidad: [[0, 0, "mantener"], [T_PAPEL + 300, 1]]}}),
        // B: la boveda en Europa: el banquero entrega billetes; cada uno con su hilo dorado a los lingotes
        fondo("bóveda detallada", L(1)),
        per("Banquero", "banquero", L(1) - 230, [[0, "Quieto"], [TB6 + 600, "Dar", false]]),
        // la pila de lingotes en una mesita y los tres billetes (de distintos paises) que el banquero entrega
        obj("Pila de lingotes", "lingotes", L(1) + 220, SUELO - 60, 1.3, {plano: 2}),
        ...["A", "B", "C"].map((k, i) => obj(`Billete detallado país ${k}`, `bil_eu${i}`, L(1) - 40 + i * 22, SUELO - 120 - i * 62, 0.48, {plano: 3, claves: {opacidad: [[0, 0, "mantener"], [TB6 + 1000 + i * 600, 1]]}})),
    ],
    dialogos: [
        igual((mano(XCH, 1)[0] + 40 + L(0) + 170) / 2, SUELO - 250, T_PAPEL + 900, TB6 - 150),
        narrador("Pero el metal pesa.", 300, 2400),
        rotulo("China · hace ~1.000 años", 2600, TB6 - 200, {tamano: 30}),
        narrador("En China, hace unos mil años, los comerciantes dejaban sus monedas guardadas y recibían un papel que decía: \"esto vale tantas monedas\".", 2600, TB6 - 200),
        igual(L(1) + 120, SUELO - 190, TB6 + 1600, T_FIN6, 60, "#f4ead2"),
        narrador("Siglos después, en Europa, los bancos hicieron lo mismo con el oro.", TB6 + 200, TC6 - 200),
        rotulo("Billete = \"tu metal está guardado\"", TC6 + 200, T_FIN6, {tamano: 28, color: "#f4ead2"}),
        narrador("El billete era un recibo: una promesa de que el metal estaba guardado.", TC6 + 200, T_FIN6 - 200),
    ],
};

// ================================================================== 7. 1971: SE BORRA EL "=" (~28 s)
// A: los billetes de varios paises = el dolar = el oro. B: el televisor de 1971 (silueta, sin parecido a nadie).
// C: el "=" entre el dolar y el oro se tacha y se borra; los lingotes se alejan y se oscurecen.
// D: el billete no cae: lo sostienen muchas manos (la gente); detras, el banco central.
const TB7 = 8600, TC7 = TB7 + 4600, TD7 = TC7 + 5000, T_FIN7 = TD7 + 9200;
const YF = SUELO - 220;                       // la fila billetes = dolar = oro
const escena7 = {
    tipo: "escena", nombre: "7. 1971", duracion: T_FIN7, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 760, 0.9], a: [L(0), 760, 0.95]},
        {t: TB7, de: [L(1), 860, 1.6], a: [L(1), 860, 1.75]},
        {t: TC7, de: [L(0) + 120, 760, 1.15], a: [L(0) + 140, 760, 1.2]},
        {t: TD7, de: [L(2), 700, 1.3], a: [L(2), 720, 1.0]}], T_FIN7),
    objetos: [
        // A y C: la fila (en el mismo lugar)
        fondo("bóveda detallada", L(0)),
        {...plano("velo7", L(0), "#14161e", [[0, 0.55]]), plano: -9},
        ...["A", "B", "C"].map((k, i) => obj(`Billete detallado país ${k}`, `pais${i}`, L(0) - 245, YF - 40 + i * 70, 0.38, {claves: {opacidad: [[0, 0, "mantener"], [300 + i * 400, 1]]}})),
        obj("Billete detallado", "dolar", L(0) + 10, YF + 40, 0.62, {claves: {opacidad: [[0, 0, "mantener"], [2600, 1]]}}),
        obj("Pila de lingotes", "oro", L(0) + 270, YF + 60, 1.1, {claves: {opacidad: [[0, 0, "mantener"], [4600, 1, "mantener"], [TC7 + 1400, 1, "suave"], [TC7 + 3200, 0.15]],
            y: [[0, YF + 60, "mantener"], [TC7 + 1400, YF + 60, "suave"], [TC7 + 3200, YF + 220]]}}),
        // B: el televisor de 1971
        fondo("pizzería", L(1)),
        {...plano("velo_tv", L(1), "#2a1e16", [[0, 0.6]]), plano: -9},
        obj("Televisor antiguo", "tv", L(1), SUELO - 150, 2.2),
        // D: las manos que sostienen el billete y el banco central detras
        fondo("oscuro", L(2)),
        obj("Banco central", "banco7", L(2), 720, 1.8, {plano: 0, claves: {opacidad: [[0, 0, "mantener"], [TD7 + 3200, 0, "suave"], [TD7 + 4200, 0.55]]}}),
        obj("Billete detallado", "billete_alto", L(2), 520, 0.75, {plano: 3, claves: {y: [[0, 560, "suave"], [TD7, 560, "suave"], [TD7 + 1400, 500, "suave"], [T_FIN7, 495]]}}),
        ...Array.from({length: 9}, (_, k) => { const x = L(2) - 240 + k * 60, y0 = 1200, y1 = 720 + Math.abs(k - 4) * 26, t = TD7 + 300 + (k % 3) * 250 + Math.floor(k / 3) * 120;
            return obj(`Mano alzada ${1 + (k % 4)}`, `mano_alzada${k}`, x, y0, 1.6, {plano: 2, ...(k % 2 ? {espejo: true} : {}), claves: {y: [[0, y0, "mantener"], [t, y0, "suave"], [t + 900, y1]]}}); }),
    ],
    dialogos: [
        narrador("Durante mucho tiempo, los billetes estuvieron atados al oro.", 300, 4400),
        igual(L(0) - 132, YF - 70, 2800, TC7 + 1200, 56, "#f4ead2"), igual(L(0) + 150, YF - 50, 4800, TC7 + 800, 56, "#f4ead2"),
        {texto: "$", desde: 2700, hasta: TD7 - 100, estilo: "texto", en: [L(0) - 6, YF - 160], tamano: 60, color: "#8ad88a", fuente: "serif", velocidad: 0, entrada: 250},
        narrador("Al final, el último lazo era el dólar: otros países podían cambiarlo por oro.", 4600, TB7 - 200),
        rotulo("1971: el dólar deja de cambiarse por oro", TB7 + 200, TC7 - 200, {tamano: 28, color: "#f4ead2"}),
        narrador("En 1971, Estados Unidos cortó ese lazo.", TB7 + 200, TC7 - 200),
        // el "=" del dolar al oro se tacha (una X roja) justo antes de borrarse
        {texto: "✕", desde: TC7 + 300, hasta: TC7 + 900, estilo: "texto", en: [L(0) + 132, YF - 62], tamano: 70, color: "#d83a32", velocidad: 0, entrada: 0},
        narrador("Desde entonces, detrás del billete no hay oro… solo confianza.", TC7 + 200, TD7 - 200),
        rotulo("Antes: confiabas en tu vecino", TD7 + 400, TD7 + 3600, {tamano: 28, color: "#f4ead2"}),
        rotulo("Hoy: confías en el país y sus instituciones", TD7 + 3800, T_FIN7, {tamano: 26, color: "#f4ead2"}),
        narrador("Pero ya no en tu vecino: en el país que lo emite y en su banco central, que promete no imprimir de más.", TD7 + 200, T_FIN7 - 2600),
        narrador("El dinero volvió a ser una promesa.", T_FIN7 - 2400, T_FIN7 - 200),
    ],
};

// ================================================================== 8. LO QUE LA SOCIEDAD TE DEBE (~23 s)
// La panadera reparte pan de madrugada al nino, al taxista y a la enfermera; sobre cada uno aparece un globo de deuda con
// un pan; los globos vuelan a la mano de la panadera y ahi aparece un billete. El billete se vuelve tablilla ("te debemos")
// y vuelve a ser billete.
const XPA = L(0) - 260, XCL = [L(0) - 40, L(0) + 110, L(0) + 260], T_PAN = [1200, 2400, 3600], T_VUELA = 9400, T_BIL = T_VUELA + 1300, T_TAB = T_BIL + 3600, T_FIN8 = T_TAB + 6400;
const manoPan = mano(XPA, 1);
const escena8 = {
    tipo: "escena", nombre: "8. Lo que la sociedad te debe", duracion: T_FIN8, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 800, 1.0], a: [L(0), 800, 1.05]},
        {t: T_BIL - 300, de: [XPA + 80, 760, 1.9], a: [XPA + 80, 760, 2.0]},
        {t: T_TAB + 3200, de: [XPA + 80, 760, 2.0], a: [L(0), 800, 1.1]}], T_FIN8),
    objetos: [
        fondo("panadería", L(0)),
        per("Panadera", "panadera", XPA, [[0, "Quieto"], ...T_PAN.flatMap((t) => [[t - 300, "Dar"], [t + 600, "Quieto"]]), [T_VUELA, "Dar", false]]),
        ...["Niño", "Taxista", "Enfermera"].map((n, k) => per(n, `cliente${k}`, XCL[k], [[0, "Quieto"], [T_PAN[k] + 200, "Saludar"], [T_PAN[k] + 1400, "Quieto"]], {espejo: true, ...(k === 0 ? {escala: EP * 0.75} : {})})),
        // el pan pasa a cada uno
        ...XCL.map((x, k) => pasa(obj("Pan", `pan${k}`, manoPan[0] + 20, manoPan[1] + 20, 1.1, {claves: {opacidad: [[0, 0, "mantener"], [T_PAN[k] - 200, 1, "mantener"], [T_PAN[k] + 1400, 0]]}}),
            T_PAN[k], T_PAN[k] + 700, manoPan[0] + 20, x - 60)),
        // los globos de deuda con un pan sobre cada uno; despues vuelan a la mano de la panadera y se apagan
        ...XCL.flatMap((x, k) => globo(`deuda_pan${k}`, x, T_PAN[k] + 900, "Pan", {escala: 0.9, sg: -1})).map((o) => {
            const k = +o.nombre.match(/deuda_pan(\d)/)[1], [x0, y0] = o.en, dx = manoPan[0] - x0 + 20, dy = manoPan[1] - 60 - y0;
            return {...o, claves: {...o.claves, opacidad: [...o.claves.opacidad, [T_VUELA + k * 200, 1, "suave"], [T_VUELA + 900 + k * 200, 0]],
                x: [[0, x0, "mantener"], [T_VUELA + k * 200, x0, "suave"], [T_VUELA + 900 + k * 200, x0 + dx]], y: [[0, y0, "mantener"], [T_VUELA + k * 200, y0, "suave"], [T_VUELA + 900 + k * 200, y0 + dy]]}};
        }),
        // el billete en la mano de la panadera, que se funde en una tablilla y vuelve
        obj("Billete detallado", "billete_pan", manoPan[0] + 40, manoPan[1] + 26, 0.3, {plano: 6, claves: {opacidad: [[0, 0, "mantener"], [T_BIL, 0, "suave"], [T_BIL + 400, 1, "mantener"], [T_TAB, 1, "suave"], [T_TAB + 500, 0, "mantener"], [T_TAB + 2600, 0, "suave"], [T_TAB + 3100, 1]]}}),
        obj("Tablilla", "tablilla_pan", manoPan[0] + 40, manoPan[1] + 36, 0.9, {plano: 6, claves: {opacidad: [[0, 0, "mantener"], [T_TAB, 0, "suave"], [T_TAB + 500, 1, "mantener"], [T_TAB + 2600, 1, "suave"], [T_TAB + 3100, 0]]}}),
    ],
    dialogos: [
        narrador("Y aquí viene lo más loco.", 300, 2200),
        narrador("Piénsalo así: cuando trabajas, le das algo a los demás: tu tiempo, tu esfuerzo.", 2400, 7400),
        narrador("A cambio te pagan con billetes.", 7600, T_BIL + 1000),
        rotulo("Trabajas → la sociedad te debe", 2600, T_TAB - 200, {tamano: 30}),
        narrador("Ese billete es como la tablilla de Mesopotamia: anota que la sociedad te debe algo.", T_BIL + 1200, T_TAB + 2800),
        {texto: "te debemos", desde: T_TAB + 500, hasta: T_TAB + 2600, estilo: "texto", en: [manoPan[0] + 4, manoPan[1] - 60], tamano: 22, color: "#5a3a20", fuente: "serif", velocidad: 0, entrada: 200},
        rotulo("Tu dinero = lo que el mundo te debe", T_TAB + 3200, T_FIN8, {tamano: 30}),
        narrador("El dinero que tienes… es lo que el resto del mundo te debe a ti.", T_TAB + 3000, T_FIN8 - 200),
    ],
};

// ================================================================== 9. CIERRE: LA RESPUESTA... Y MAS PREGUNTAS (~32 s)
// A: la pizzeria: el papa le da el billete al pizzero. B: las preguntas, rapido, una imagen por pregunta (el precio que sube,
// la imprenta y el dedo que duda, la tarjeta y los puntos que vuelan por la ciudad, la moneda de bloques y el "?").
// C: el boton de suscribirse.
const TA9 = 7600, TB9 = TA9 + 6200, T_Q2 = TB9 + 5200, T_Q3 = T_Q2 + 4600, T_Q4 = T_Q3 + 4800, TC9 = T_Q4 + 6000, T_FIN9 = TC9 + 7600, T_CLIC = TC9 + 4200;
// los objetos del episodio que giran alrededor del boton en el cierre: [asset, escala, ajuste y]
const CIERRE_ORBITA = [["Pizza", 1.0, 0], ["Billete detallado", 0.32, 20], ["Moneda de electro", 1.6, 0], ["Tablilla", 1.1, 10], ["Pila de lingotes", 0.7, 10], ["Globo de deuda", 0.9, 30], ["Saco de monedas", 1.1, 10]];
const XP9 = L(0) - 170, XM9 = XP9 + 160, XZ = XP9 + 330;
const escena9 = {
    tipo: "escena", nombre: "9. Cierre", duracion: T_FIN9, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [XM9 + 40, 800, 1.45], a: [XM9 + 40, 800, 1.55]},
        {t: TA9, de: [XP9 + 40, 760, 1.9], a: [XP9 + 40, 760, 2.05]},
        {t: TB9, de: [L(1), 780, 1.3], a: [L(1), 780, 1.35]},
        {t: T_Q2, de: [L(2), 760, 1.3], a: [L(2), 770, 1.35]},
        {t: T_Q3, de: [L(3), 760, 1.0], a: [L(3), 760, 1.05]},
        {t: T_Q4, de: [L(4), 700, 0.9], a: [L(4), 640, 1.6]},
        {t: TC9, de: [L(5), 690, 1.2], a: [L(5), 690, 1.25]}], T_FIN9),
    objetos: [
        // A: la pizzeria: el papa paga; el billete pasa al pizzero
        fondo("pizzería", L(0)),
        obj("Silla", "silla9", XP9 - 6, SUELO, EP, {plano: 0}),
        per("Cliente pizzería", "papa9", XP9, [[0, "Mirar billete"], [1600, "Sentado"], [TA9 + 400, "Explicar sentado"], [TA9 + 2600, "Sentado"]], {plano: 1}),
        obj("Mesa de pizzería", "mesa9", XM9, SUELO, EP, {plano: 2}),
        obj("Pizza", "pizza9", XM9, SUELO - 104 * EP, 1.3, {plano: 3}),
        per("Pizzero", "pizzero9", XZ, [[0, "Quieto"], [1300, "Dar", false], [3000, "Quieto"]], {espejo: true}),
        pasa(obj("Billete detallado", "billete9", XP9 + 70, SUELO - 250, 0.25, {plano: 6, claves: {opacidad: [[0, 1, "mantener"], [2600, 1, "suave"], [3000, 0]]}}), 1000, 1800, XP9 + 70, XZ - 100),
        // B1: el precio de la pizza que sube mientras pasan los anios (y la pizza sigue igual)
        fondo("oscuro", L(1)),
        obj("Pizza", "pizza_precio", L(1) - 100, SUELO - 120, 2.2),
        obj("Etiqueta de precio", "etiqueta", L(1) + 150, SUELO - 120, 2.4),
        obj("Calendario", "calendario", L(1) + 150, SUELO - 300, 1.6),
        // B2: la imprenta y el dedo que baja hacia el boton... y se detiene, dudando
        fondo("oscuro", L(2)),
        obj("Banco central", "banco9", L(2) + 220, SUELO - 220, 1.0, {plano: 0}),
        obj("Imprenta", "imprenta", L(2) - 40, SUELO + 40, 1.6),
        // el dedo (la punta del indice en su base) baja hasta quedar justo encima del boton... y duda
        obj("Mano que apunta", "dedo", L(2) - 40 - 16 * 1.6, SUELO - 420, 1.6, {plano: 3, claves: {y: [[0, SUELO - 460, "mantener"], [T_Q2 + 600, SUELO - 460, "suave"], [T_Q2 + 1700, SUELO - 205, "suave"], [T_Q2 + 2200, SUELO - 235, "suave"], [T_Q2 + 2800, SUELO - 210, "suave"], [T_Q2 + 3400, SUELO - 230]]}}),
        // B3: la ciudad: la tarjeta entra al lector y puntos de luz salen volando entre los edificios
        fondo("ciudad", L(3)),
        obj("Lector de tarjetas", "lector", L(3) - 40, SUELO - 40, 2.2),
        obj("Tarjeta", "tarjeta", L(3) - 40, SUELO - 260, 1.6, {plano: 3, claves: {x: [[0, L(3) - 260, "mantener"], [T_Q3 + 300, L(3) - 260, "suave"], [T_Q3 + 1200, L(3) - 40]]}}),
        ...Array.from({length: 10}, (_, k) => ({nombre: `punto${k}`, en: [L(3) - 40, SUELO - 200], plano: 4, circulo: {r: 7, lados: 12}, color: "#f8e08a",
            claves: {opacidad: [[0, 0, "mantener"], [T_Q3 + 1300 + k * 150, 1, "suave"], [T_Q3 + 2600 + k * 150, 0]],
                x: [[0, L(3) - 40, "mantener"], [T_Q3 + 1300 + k * 150, L(3) - 40, "suave"], [T_Q3 + 2600 + k * 150, L(3) - 380 + k * 80]],
                y: [[0, SUELO - 200, "mantener"], [T_Q3 + 1300 + k * 150, SUELO - 200, "suave"], [T_Q3 + 2600 + k * 150, SUELO - 500 - (k % 4) * 90]]}})),
        // B4: la moneda de bloques rodeada de pantallitas; en el centro, donde estaria el banco... un "?"
        fondo("oscuro", L(4)),
        ...Array.from({length: 12}, (_, k) => obj("Pantallita", `pantallita${k}`, L(4) + 300 * C(k * PI / 6), 640 + 380 * S(k * PI / 6), 1.8, {claves: {opacidad: [[0, 0, "mantener"], [T_Q4 + 200 + k * 100, 1]]}})),
        obj("Moneda de bloques", "moneda_bloques", L(4), 700, 2.4, {claves: {opacidad: [[0, 1, "mantener"], [T_Q4 + 2600, 1, "suave"], [T_Q4 + 3200, 0.2]]}}),
        // C: el cierre (pedido del usuario: "muy plano, aburrido"). Una luz calida detras del boton; los objetos del episodio
        // entran volando y giran alrededor; monedas que caen como confeti; el papa y el nino saludan abajo; la mano baja y
        // aprieta el boton: se hunde, pasa a "¡Suscrito! ✓" y suelta destellos.
        fondo("oscuro", L(5)),
        {nombre: "cierre_luz", en: [L(5), 570], plano: -5, circulo: {r: 420, lados: 40}, degradado: {tipo: "radial", centro: [0, 0], radio: 420, colores: [[0, "rgba(255,200,110,0.35)"], [1, "rgba(255,200,110,0)"]]},
            claves: {opacidad: [[0, 0, "mantener"], [TC9, 0, "suave"], [TC9 + 800, 1]]}},
        ...CIERRE_ORBITA.map(([n, e, dy], k) => { const a0 = k * 2 * PI / CIERRE_ORBITA.length, R = 250, cx = L(5), cy = 560, ent = TC9 + 200 + k * 120, n9 = 10;
            const pos = (i) => { const a = a0 + i * 0.35; return [cx + R * C(a), cy + 140 * S(a) + dy]; };
            const fuera = [cx + 900 * C(a0), cy + 900 * S(a0)];
            const ts = Array.from({length: n9}, (_, i) => ent + 700 + i * 600);
            return obj(n, `orbita${k}`, ...fuera, e, {plano: 2, ...(/Moneda|Tablilla/.test(n) ? {acciones: [[0, /Moneda/.test(n) ? "Quieta" : "Quieta"]]} : {}), claves: {
                x: [[0, fuera[0], "mantener"], [ent, fuera[0], "suave"], ...ts.map((t, i) => [t, Math.round(pos(i)[0]), "suave"])],
                y: [[0, fuera[1], "mantener"], [ent, fuera[1], "suave"], ...ts.map((t, i) => [t, Math.round(pos(i)[1]), "suave"])],
                opacidad: [[0, 0, "mantener"], [ent, 1]]}}); }),
        // el boton: aparece con un rebote; cuando la mano lo aprieta se hunde un poco
        obj("Botón suscribirse", "boton", L(5), 580, 2.0, {plano: 4, claves: {opacidad: [[0, 0, "mantener"], [TC9 + 300, 0, "suave"], [TC9 + 500, 1]],
            y: [[0, 660, "mantener"], [TC9 + 300, 660, "suave"], [TC9 + 650, 560, "suave"], [TC9 + 850, 590, "suave"], [TC9 + 1000, 580, "mantener"], [T_CLIC, 580, "suave"], [T_CLIC + 120, 592, "suave"], [T_CLIC + 320, 580]]}}),
        // la mano (indice junto al pulgar) baja hasta el boton y aprieta
        obj("Mano que apunta", "mano_clic", L(5) + 60 - 16 * 1.4, 200, 1.4, {plano: 5, claves: {opacidad: [[0, 0, "mantener"], [T_CLIC - 1300, 0, "suave"], [T_CLIC - 1000, 1, "mantener"], [T_CLIC + 1200, 1, "suave"], [T_CLIC + 1600, 0]],
            y: [[0, 200, "mantener"], [T_CLIC - 1300, 200, "suave"], [T_CLIC, 548, "suave"], [T_CLIC + 200, 560, "suave"], [T_CLIC + 900, 420]]}}),
        // destellos al apretar
        ...Array.from({length: 10}, (_, k) => { const a = k * PI / 5, x1 = L(5) + 60 + 150 * C(a), y1 = 550 + 110 * S(a);
            return {nombre: `destello${k}`, en: [L(5) + 60, 550], plano: 6, circulo: {r: 7, lados: 10}, color: k % 2 ? "#ffe08a" : "#ffffff",
                claves: {opacidad: [[0, 0, "mantener"], [T_CLIC + 80, 1, "suave"], [T_CLIC + 700, 0]], x: [[0, L(5) + 60, "mantener"], [T_CLIC + 80, L(5) + 60, "suave"], [T_CLIC + 700, Math.round(x1)]],
                    y: [[0, 550, "mantener"], [T_CLIC + 80, 550, "suave"], [T_CLIC + 700, Math.round(y1)]]}}; }),
        // monedas que caen como confeti
        ...Array.from({length: 12}, (_, k) => { const x = L(5) - 330 + ((k * 137) % 660), t = TC9 + 400 + (k * 290) % 2600;
            return obj("Moneda de electro", `confeti${k}`, x, 120, 0.7, {plano: 1, acciones: [[0, "Quieta"]], claves: {y: [[0, -40, "mantener"], [t, -40], [t + 2600, 1250]], opacidad: [[0, 0, "mantener"], [t, 1]]}}); }),
        // el papa y el nino saludan abajo
        per("Cliente pizzería", "papa_fin", L(5) - 215, [[0, "Saludar"]], {plano: 3, en: [L(5) - 215, 870], escala: EP * 0.85, claves: {opacidad: [[0, 0, "mantener"], [TC9 + 600, 0, "suave"], [TC9 + 1000, 1]]}}),
        {...per("Hijo", "nino_fin", L(5) + 215, [[0, "Saludar"]], {plano: 3, espejo: true, en: [L(5) + 215, 870], claves: {opacidad: [[0, 0, "mantener"], [TC9 + 700, 0, "suave"], [TC9 + 1100, 1]]}}), escala: EP * 0.64},
    ],
    dialogos: [
        narrador("Así que no te dan la pizza por el papel.", 300, 3200),
        narrador("Te la dan porque con ese papel estás cobrando lo que la sociedad te debe.", 3400, TA9 - 200),
        narrador("Ahora te toca a ti.", TA9 + 200, TA9 + 1800),
        narrador("La próxima vez que alguien te pregunte qué es el dinero, ya sabes qué responder.", TA9 + 2000, TB9 - 200),
        rotulo("¿Por qué la pizza cuesta más si es la misma?", TB9 + 200, T_Q2 - 200, {tamano: 26, color: "#f4ead2"}),
        ...contador(1000, 1990, TB9 + 600, TB9 + 3600, {estilo: "texto", en: [L(1) + 75, SUELO - 236], tamano: 38, color: "#2a2a3a", fuente: "serif"}, {paso: 150, fmt: (v) => `$${(Math.round(v / 10) * 10).toLocaleString("es-CL")}`}),
        {texto: "$1.990", desde: TB9 + 3600, hasta: T_Q2 - 150, estilo: "texto", en: [L(1) + 75, SUELO - 236], tamano: 38, color: "#2a2a3a", fuente: "serif", velocidad: 0, entrada: 0},
        ...contador(2015, 2025, TB9 + 600, TB9 + 3600, {estilo: "texto", en: [L(1) + 105, SUELO - 390], tamano: 34, color: "#2a2a3a", fuente: "serif"}, {paso: 300, fmt: (v) => `${Math.round(v)}`}),
        {texto: "2025", desde: TB9 + 3600, hasta: T_Q2 - 150, estilo: "texto", en: [L(1) + 105, SUELO - 390], tamano: 34, color: "#2a2a3a", fuente: "serif", velocidad: 0, entrada: 0},
        narrador("Pero si te pregunta: ¿por qué hace diez años esa misma pizza costaba menos, si la pizza no cambió?", TB9 + 200, T_Q2 - 200),
        rotulo("¿Por qué no imprimen más?", T_Q2 + 200, T_Q3 - 200, {tamano: 30, color: "#f4ead2"}),
        {texto: "IMPRIMIR", desde: T_Q2 + 200, hasta: T_Q3 - 150, estilo: "texto", en: [L(2) + 30, SUELO - 205], tamano: 22, color: "#f4ead2", fuente: "serif", velocidad: 0},
        narrador("Si el banco central puede imprimir billetes, ¿por qué no imprime para todos?", T_Q2 + 200, T_Q3 - 200),
        rotulo("¿Qué se mueve cuando pagas con tarjeta?", T_Q3 + 200, T_Q4 - 200, {tamano: 28, color: "#f4ead2"}),
        narrador("Y cuando pagas con tarjeta, sin tocar un billete… ¿qué es lo que se mueve?", T_Q3 + 200, T_Q4 - 200),
        rotulo("¿Y las criptomonedas? ¿Quién las respalda?", T_Q4 + 200, TC9 - 200, {tamano: 26, color: "#f4ead2"}),
        {texto: "?", desde: T_Q4 + 3200, hasta: TC9 - 150, estilo: "texto", en: [L(4) - 30, 560], tamano: 110, color: "#f8d060", velocidad: 0, entrada: 300},
        narrador("Y si detrás de las criptomonedas no hay ningún país ni ningún banco… ¿en quién está confiando la gente?", T_Q4 + 200, TC9 - 200),
        {texto: "Suscríbete", desde: TC9 + 500, hasta: T_CLIC + 100, estilo: "texto", en: [L(5) - 90, 534], tamano: 36, color: "#ffffff", fuente: "serif", velocidad: 0, entrada: 0, salida: 0},
        {texto: "¡Suscrito! ✓", desde: T_CLIC + 100, hasta: T_FIN9, estilo: "texto", en: [L(5) - 100, 546], tamano: 36, color: "#ffffff", fuente: "serif", velocidad: 0, entrada: 0},
        rotulo("Cosas que crees que entiendes", TC9 + 400, T_FIN9, {tamano: 34, color: "#f8d060"}),
        {texto: "Próximo episodio:", desde: TC9 + 1200, hasta: T_FIN9, estilo: "texto", en: [L(5) - 95, 745], tamano: 22, color: "#f8d060", fuente: "serif", velocidad: 0, entrada: 300},
        {texto: "¿Por qué todo sube de precio?", desde: TC9 + 1400, hasta: T_FIN9, estilo: "texto", en: [L(5) - 165, 777], tamano: 24, color: "#f4ead2", fuente: "serif", velocidad: 0, entrada: 300},
        narrador("…Mejor suscríbete, porque eso viene en los próximos episodios.", TC9 + 200, TC9 + 3400),
        narrador("Esto recién empieza.", TC9 + 3600, T_FIN9 - 200),
    ],
};

// ------------------------------------------------------------------ voces (fase de audio)
// Damian (narrador), Bobby (el nino) y Jose de Jesus (el papa)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}, nino: {motor: "elevenlabs", voz: "AMBVcbDUrtlxvHXHb36e"}, papa: {motor: "elevenlabs", voz: "1PMzENuZ9EgltcPvPcD7"}};
const ESCENAS = [escena1, escena2, escena3, escena4, escena5, escena6, escena7, escena8, escena9];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log(`escenas 1 a ${ESCENAS.length} escritas en`, DIR);
