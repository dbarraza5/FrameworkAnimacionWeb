// Escenas de "La epidemia de baile" (guion_baile.md), en papel recortado SINIESTRO. Vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/baile/escenas.mjs   (despues de generar.mjs y estilos.mjs) -> escena_1.json ... escena_3.json
// Los tiempos son los del guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

const SUELO = 1000, LUGAR = 4000;     // (lugares de una escena bien separados: la niebla mide 1.800 de ancho)
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const T0 = "rgba(0,0,0,0)";
const SIN = "(siniestro)", SOMBRA = "(sombra siniestra)";
const fondo = (nombre, x) => ({instancia: `${nombre} ${SIN}`, nombre: `fondo_${nombre.split(" ").slice(1).join("_")}_${x}`, en: [x, SUELO], plano: -10});
// una persona en papel siniestro con su sombra de papel detras (corrida, translucida); x en el mundo
function fig(persona, nombre, x, acciones, extra = {}, {sombra = true, desplaza = [12, 6]} = {}) {
    const o = [{instancia: `${persona} ${SIN}`, nombre, en: [x, SUELO], escala: 1.4, acciones, ...extra}];
    if (sombra) o.unshift({instancia: `${persona} ${SOMBRA}`, nombre: `${nombre}_sombra`, en: [x + desplaza[0], SUELO + desplaza[1]], escala: extra.escala || 1.4,
        acciones, plano: (extra.plano || 0) - 1, ...(extra.espejo ? {espejo: true} : {}),
        ...(extra.claves && extra.claves.x ? {claves: {...extra.claves, x: extra.claves.x.map(([t, v, i]) => [t, v + desplaza[0], i])}} : {}),
        ...(extra.claves && extra.claves.opacidad ? {claves: {...(extra.claves.x ? {x: extra.claves.x.map(([t, v, i]) => [t, v + desplaza[0], i])} : {}), opacidad: extra.claves.opacidad}} : {})});
    return o;
}
// niebla de papel que se arrastra a ras del suelo (x0: centro del lugar)
const niebla = (n, x0, y, alto, color, ida, plano, dur) => ({nombre: n, en: [x0 - 360, 0], plano, color, borde: T0,
    poligono: [[-500, y], [-300, y - alto * 0.6], [-60, y - alto], [200, y - alto * 0.5], [460, y - alto * 0.9], [760, y - alto * 0.4], [1300, y - alto * 0.8], [1300, y + 80], [-500, y + 80]],
    claves: {x: [[0, x0 - 360, "lineal"], [dur, x0 - 360 + ida]]}});
const nieblas = (x0, dur) => [niebla(`niebla_atras_${x0}`, x0, SUELO - 10, 70, "rgba(150,156,140,0.22)", 160, -2, dur),
    niebla(`niebla_frente_${x0}`, x0, SUELO + 40, 90, "rgba(170,176,160,0.26)", -220, 4, dur)];
const vineta = (x0, y0 = 760) => ({nombre: `vineta_${x0}`, en: [x0, y0], plano: 8, rect: [-900, -1100, 900, 1100], borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: 900, colores: [[0, "rgba(0,0,0,0)"], [0.5, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.85)"]]}});
// cara palida que aparece en una ventana (mirando)
const cara = (n, x, y, t) => ({nombre: n, en: [x, y], plano: -4, partes: [
    {nombre: `${n}_cara`, elipse: [7, 9], color: "#b9b4a4", borde: T0},
    {nombre: `${n}_ojo1`, en: [-2.6, -1.5], elipse: [1.6, 2], color: "#050404", borde: T0}, {nombre: `${n}_ojo2`, en: [2.6, -1.5], elipse: [1.6, 2], color: "#050404", borde: T0}],
    claves: {opacidad: [[0, 0], [t, 0, "suave"], [t + 1000, 1]]}});
// hilos de marioneta colgados de un objeto (la sombra de una persona): de las dos manos y la cabeza, rectos hacia arriba
// (girar: false). Del mismo color y transparencia que la sombra (heredan su opacidad): se adivinan, no se imponen.
const hilos = (padre, color = "rgba(4,4,6,0.6)") => [["mano", [0, 0]], ["mano_tras", [0, 0]], [{parte: "cabeza"}, [6, -228]]].map(([enganche, en], k) => ({
    nombre: `${padre}_hilo${k}`, padre, enganche, en, girar: false, capa: 5, partes: [{nombre: `${padre}_hilo${k}_linea`, rect: [-0.6, -1400, 0.6, 0], color, borde: T0}]}));
const titulo = (texto, desde, hasta, extra = {}) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 38, color: "#cfc9b4",
    fuente: "serif", velocidad: 0, entrada: 600, ...extra});
const narrador = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "narrador", posicion: "abajo", velocidad: 16});
// los seis bailes (cada bailarin, otro): asi la multitud nunca se mueve igual
const BAILES = ["Bailar", "Bailar giro", "Bailar saltos", "Bailar frenético", "Bailar balanceo", "Agotada"];

// ================================================================== 1. EL GANCHO (0 a 6,5 s)
// la calle de noche, vacia; una sola figura baila sin musica y su sombra, gigante, baila en la pared de la casa
const T_FIN1 = 9800;      // (a la medida de la voz: 9,2 s)
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [T_FIN1, 370]], y: [[0, 780, "suave"], [T_FIN1, 820]], zoom: [[0, 1.0, "suave"], [T_FIN1, 1.3]]}},
    objetos: [
        fondo("Fondo calle de noche", 360),
        // la sombra gigante en la pared (detras de la figura, sobre las casas de la derecha)
        {instancia: `Frau Troffea ${SOMBRA}`, nombre: "sombra_pared", en: [520, SUELO - 40], escala: 2.3, plano: -8, acciones: [[0, "Bailar"]], claves: {opacidad: [[0, 0.6]]}},
        ...hilos("sombra_pared"),
        ...fig("Frau Troffea", "troffea", 330, [[0, "Bailar"]], {escala: 1.5}),
        cara("cara_1", 207, 834, 2600), cara("cara_2", 512, 874, 3800),
        ...nieblas(360, T_FIN1), vineta(360),
    ],
    dialogos: [
        {texto: "1518", desde: 0, hasta: T_FIN1, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -330]}, tamano: 96, color: "#cfc9b4", fuente: "serif", velocidad: 0, entrada: 0},
        {texto: "BAILARON HASTA MORIR", desde: 0, hasta: T_FIN1, estilo: "texto", en: {cuadro: "centro", desplazar: [0, -245]}, tamano: 40, color: "#b3121e", fuente: "serif", velocidad: 0, entrada: 0},
        narrador("En 1518, cientos de personas bailaron sin poder parar. Algunos… hasta morir. Y nadie sabe por qué.", 300, T_FIN1 - 200),
    ],
};

// ================================================================== 2. FRAU TROFFEA (julio de 1518)
// la plaza: ella baila sola, los vecinos miran espantados desde las puertas; pasan los dias (noche y dia) y se agota
const T_AGOTA = 8600, T_FIN2 = 12000;
const dias = [2600, 5000, 7400];      // noches que pasan (la luz baja y vuelve)
const escena2 = {
    tipo: "escena", nombre: "2. Frau Troffea", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [T_FIN2, 380]], y: [[0, 760, "suave"], [T_FIN2, 800]], zoom: [[0, 1.05, "suave"], [T_FIN2, 1.3]]}},
    objetos: [
        fondo("Fondo plaza", 360),
        ...fig("Vecina", "vecina", 90, [[0, "Espanto"]]),
        ...fig("Anciana", "anciana", 170, [[400, "Espanto"]], {escala: 1.3}),
        ...fig("Vecino viejo", "viejo", 640, [[0, "Quieto"], [1800, "Señalar", false]], {espejo: true}),
        ...fig("Frau Troffea", "troffea", 370, [[0, "Bailar"], [T_AGOTA, "Agotada"]], {escala: 1.5}),
        cara("cara_1", 95, 902, 1200), cara("cara_2", 637, 892, 2200), cara("cara_3", 165, 902, 4200),
        // los dias que pasan: la luz baja (noche) y vuelve
        {nombre: "noche", en: [360, 760], plano: 7, rect: [-900, -1100, 900, 1100], color: "#05070c", borde: T0,
            claves: {opacidad: [[0, 0], ...dias.flatMap((t) => [[t - 500, 0, "suave"], [t, 0.72, "suave"], [t + 500, 0]])]}},
        ...nieblas(360, T_FIN2), vineta(360),
    ],
    dialogos: [
        titulo("Julio de 1518", 200, 4000),
        titulo("Estrasburgo", 600, 4000, {en: {cuadro: "arriba-centro", desplazar: [0, 52]}, tamano: 26, color: "#a8a28c"}),
        ...dias.map((t, k) => titulo(`Día ${[2, 4, 6][k]}`, t + 300, t + 1900, {en: {cuadro: "arriba-centro", desplazar: [0, 110]}, tamano: 30, color: "#b3121e", entrada: 300})),
        narrador("Julio de 1518. Una mujer llamada Frau Troffea salió a la calle y empezó a bailar. Sin música. Sin sonreír. Bailó durante días.", 300, T_FIN2 - 200),
    ],
};

// ================================================================== 3. EL CONTAGIO
// llegan, de a uno, y se contagian: cada uno con su baile; al fondo, la multitud crece (sin sombra, mas chicos)
const T_FIN3 = 10000;     // (la voz dura 7 s; la multitud termina de llegar a los 9,4)
const llega = (persona, nombre, desde, hasta, t, baile, extra = {}) =>
    fig(persona, nombre, desde, [[0, "Caminar"], [t, baile]], {...extra, claves: {x: [[0, desde], [t, hasta]]}});
const fondoGente = ["Vecina joven", "Mozo", "Vecina", "Vecino", "Anciana", "Vecino viejo", "Mozo", "Vecina joven", "Vecino", "Vecina", "Anciana", "Mozo"];
const escena3 = {
    tipo: "escena", nombre: "3. El contagio", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 380, "suave"], [T_FIN3, 360]], y: [[0, 800, "suave"], [T_FIN3, 740]], zoom: [[0, 1.35, "suave"], [T_FIN3, 0.92]]}},
    objetos: [
        fondo("Fondo plaza", 360),
        // la multitud al fondo: aparece de a poco (cada uno con otro baile y otro momento)
        ...fondoGente.map((p, k) => ({instancia: `${p} ${SIN}`, nombre: `fondo_gente${k}`, en: [30 + k * 60 + (k % 2) * 14, SUELO - 70 - (k % 3) * 18], escala: 0.75 - (k % 3) * 0.06,
            plano: -6, espejo: k % 2 === 1, acciones: [[0, BAILES[k % BAILES.length]], [3000 + k * 400, BAILES[(k + 2) % BAILES.length]]],
            claves: {opacidad: [[0, 0], [5500 + k * 350, 0, "suave"], [6300 + k * 350, 1]]}})),
        ...fig("Frau Troffea", "troffea", 380, [[0, "Agotada"], [2000, "Bailar"]], {escala: 1.5}),
        ...llega("Vecina", "vecina", -100, 230, 1400, "Bailar giro"),
        ...llega("Vecino", "vecino", 860, 540, 2200, "Bailar frenético", {espejo: true}),
        ...llega("Mozo", "mozo", -160, 120, 3600, "Bailar saltos"),
        ...llega("Vecina joven", "joven", 900, 630, 4300, "Bailar balanceo", {espejo: true}),
        ...llega("Vecino viejo", "viejo", -200, 40, 5200, "Bailar", {escala: 1.3}),
        ...llega("Anciana", "anciana", 960, 720, 6000, "Agotada", {espejo: true, escala: 1.3}),
        ...nieblas(360, T_FIN3), vineta(360, 740),
    ],
    dialogos: [
        // el contador (cifras aproximadas)
        {texto: "1", desde: 300, hasta: 3600, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 20]}, tamano: 90, color: "#cfc9b4", fuente: "serif", velocidad: 0, entrada: 200},
        {texto: "~30", desde: 3600, hasta: 7000, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 20]}, tamano: 90, color: "#cfc9b4", fuente: "serif", velocidad: 0, entrada: 200},
        {texto: "~400", desde: 7200, hasta: T_FIN3, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 20]}, tamano: 96, color: "#b3121e", fuente: "serif", velocidad: 0, entrada: 200},
        narrador("Al poco tiempo, otros la siguieron. En una semana eran treinta. En un mes, cientos.", 300, T_FIN3 - 200),
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
// ================================================================== 4. LA CURA
// A: los medicos discuten ("SANGRE CALIENTE"). B: el carpintero martilla el escenario, los musicos tocan arriba y los
// bailarines suben a bailar
const XA4 = 360, XB4 = XA4 + LUGAR, TB4 = 6000, T_FIN4 = 11000;   // (B a la medida de su voz: 4 s)
const tablado = (instancia, nombre, dx, acciones, escala = 0.95) => ({instancia: `${instancia} ${SIN}`, nombre, padre: "escenario", enganche: "tablado", en: [dx, 0], escala, acciones});
const escena4 = {
    tipo: "escena", nombre: "4. La cura", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {
        x: [[0, XA4, "suave"], [TB4 - 1, XA4 + 10, "mantener"], [TB4, XB4, "suave"], [T_FIN4, XB4]],
        y: [[0, 760, "suave"], [TB4 - 1, 780, "mantener"], [TB4, 720, "suave"], [T_FIN4, 700]],
        zoom: [[0, 1.45, "suave"], [TB4 - 1, 1.6, "mantener"], [TB4, 0.95, "suave"], [T_FIN4, 1.05]]}},
    objetos: [
        // A: los medicos
        fondo("Fondo plaza", XA4),
        ...fig("Médico", "medico", XA4 - 90, [[0, "Discutir"]], {escala: 1.5}),
        ...fig("Médico joven", "medico_joven", XA4 + 120, [[300, "Discutir"]], {escala: 1.45, espejo: true}),
        cara("cara_4a", XA4 - 195, 902, 2500), ...nieblas(XA4, T_FIN4), vineta(XA4),
        // B: el escenario frente al mercado
        fondo("Fondo plaza", XB4),
        {instancia: `Escenario ${SIN}`, nombre: "escenario", en: [XB4 - 20, SUELO], escala: 1.15, plano: 0},
        tablado("Tamborilero", "tambor", -150, [[0, "Tambor"]], 0.9), tablado("Flautista", "flauta", -80, [[0, "Flauta"]], 0.9),
        // los bailarines suben de a uno (aparecen en el tablado)
        ...[["Frau Troffea", 20, "Bailar", 1200], ["Vecina", 90, "Bailar giro", 2200], ["Mozo", 160, "Bailar saltos", 3200]].map(([p, dx, b, t], k) => ({
            ...tablado(p, `sube${k}`, dx, [[0, b]]), claves: {opacidad: [[0, 0], [TB4 + t - 1, 0, "mantener"], [TB4 + t, 1]]}})),
        // abajo, en la plaza, tambien bailan (cada uno con otro baile y desfasados)
        ...fig("Vecino", "abajo1", XB4 - 210, [[200, "Bailar giro"]], {escala: 1.35, plano: 1}),
        ...fig("Vecina joven", "abajo2", XB4 + 40, [[600, "Bailar saltos"]], {escala: 1.3, plano: 1, espejo: true}),
        ...fig("Anciana", "abajo3", XB4 + 170, [[0, "Bailar balanceo"]], {escala: 1.3, plano: 1}),
        ...fig("Carpintero", "carpintero", XB4 + 300, [[0, "Martillar"]], {escala: 1.35, espejo: true}),
        ...fig("Vecino viejo", "mira", XB4 - 330, [[0, "Espanto"]], {escala: 1.3}),
        ...nieblas(XB4, T_FIN4), vineta(XB4, 720),
    ],
    dialogos: [
        {texto: "SANGRE CALIENTE", desde: 1600, hasta: TB4 - 100, estilo: "texto", en: [XA4, 640], tamano: 34, color: "#b3121e", fuente: "serif", velocidad: 14, alinear: "centro", entrada: 300},
        narrador("Los médicos dijeron que era sangre caliente. Y recetaron… más baile.", 300, TB4 - 100),
        narrador("La ciudad construyó un escenario y contrató músicos.", TB4 + 300, T_FIN4 - 200),
    ],
};

// ================================================================== 5. EL PRECIO
// A: el frenesi en el escenario, algunos caen y la musica se corta. B: las carretas al camino. C: la gruta de San Vito:
// la figura del santo, velas y los ZAPATOS ROJOS (el primer color fuerte del video)
const XA5 = 360, XB5 = XA5 + LUGAR, XC5 = XA5 + 2 * LUGAR, TB5 = 5200, TC5 = 8800, T_FIN5 = 15000, T_CORTE = 4300;   // (+1,5 s: "Nadie sabe por qué rojos.")
const escena5 = {
    tipo: "escena", nombre: "5. El precio", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, temblor: {desde: 2000, hasta: T_CORTE, amplitud: 3, decae: false},
        claves: {
            x: [[0, XA5, "suave"], [TB5 - 1, XA5, "mantener"], [TB5, XB5 - 40, "suave"], [TC5 - 1, XB5 + 40, "mantener"], [TC5, XC5, "suave"], [T_FIN5, XC5]],
            y: [[0, 720, "suave"], [TB5 - 1, 760, "mantener"], [TB5, 880, "suave"], [TC5 - 1, 880, "mantener"], [TC5, 760, "suave"], [T_FIN5, 860]],
            zoom: [[0, 1.0, "suave"], [TB5 - 1, 1.25, "mantener"], [TB5, 1.0, "suave"], [TC5 - 1, 1.05, "mantener"], [TC5, 1.0, "suave"], [T_FIN5, 2.0]]}},
    objetos: [
        // A: el frenesi
        fondo("Fondo plaza", XA5),
        {instancia: `Escenario ${SIN}`, nombre: "escenario", en: [XA5 - 20, SUELO], escala: 1.15},
        tablado("Tamborilero", "tambor", -160, [[0, "Tambor"], [T_CORTE, "Quieto"]], 0.9), tablado("Flautista", "flauta", -95, [[0, "Flauta"], [T_CORTE, "Quieto"]], 0.9),
        // cada uno cae distinto: como trapo hacia atras, de bruces hacia adelante, o como titere sobre una rodilla
        ...[["Frau Troffea", 0, "Bailar frenético", 3100, "Caer"], ["Vecina", 70, "Bailar giro", 3700, "Caer títere"], ["Mozo", 140, "Bailar saltos", null],
            ["Vecina joven", 200, "Bailar frenético", 2600, "Caer adelante"]].map(([p, dx, b, cae, como], k) =>
            tablado(p, `frenesi${k}`, dx, cae ? [[0, b], [cae, como, false]] : [[0, b], [T_CORTE + 300, "Agotada"]])),
        ...fig("Vecino", "cae_abajo", XA5 + 300, [[0, "Bailar frenético"], [2300, "Caer títere", false]], {escala: 1.35, espejo: true}),
        ...fig("Anciana", "mira_abajo", XA5 - 320, [[0, "Espanto"]], {escala: 1.3}),
        ...nieblas(XA5, T_FIN5), vineta(XA5, 720),
        // B: las carretas hacia los Vosgos
        fondo("Fondo camino", XB5),
        ...[[0, XB5 - 330, 1.15], [600, XB5 - 620, 1.0]].map(([t0, x0, e], k) => [
            {instancia: `Carreta ${SIN}`, nombre: `carreta${k}`, en: [x0, SUELO - k * 30], escala: e, plano: -k, evento: "Andar",
                claves: {x: [[0, x0], [TB5 + t0, x0, "suave"], [TC5 + 600, x0 + 560]]}},
            {instancia: `${k ? "Vecina joven" : "Anciana"} ${SIN}`, nombre: `va${k}`, padre: `carreta${k}`, enganche: "carga", en: [0, 40], escala: 0.9, evento: "Sentado"},
            // (ropa oscura: contra las montanas grises, una ropa gris dejaba la cabeza "flotando")
            {instancia: `${k ? "Vecino viejo" : "Vecina"} ${SIN}`, nombre: `va${k}b`, padre: `carreta${k}`, enganche: "carga", en: [60, 40], escala: 0.85, evento: "Sentado"}]).flat(),
        ...nieblas(XB5, T_FIN5), vineta(XB5),
        // C: la gruta
        fondo("Fondo gruta", XC5),
        {instancia: `Figura de San Vito ${SIN}`, nombre: "santo", en: [XC5, SUELO - 60], escala: 1.4},
        {instancia: `Vela ${SIN}`, nombre: "vela1", en: [XC5 - 70, SUELO - 60], escala: 1.3}, {instancia: `Vela ${SIN}`, nombre: "vela2", en: [XC5 + 70, SUELO - 60], escala: 1.3},
        {instancia: "Vela (siniestro)", nombre: "vela3", en: [XC5 - 130, SUELO], escala: 1.1},
        {instancia: "Zapatos rojos", nombre: "zapatos", en: [XC5, SUELO - 58], escala: 1.6, plano: 6,
            claves: {opacidad: [[0, 0], [TC5 + 2200, 0, "suave"], [TC5 + 3000, 1]]}},
        vineta(XC5, 840),
    ],
    dialogos: [
        narrador("Fue peor. Los cuerpos ya no aguantaban, y empezaron a caer.", 300, TB5 - 100),
        titulo("Santuario de San Vito", TC5 + 300, T_FIN5 - 200),
        narrador("Al final los llevaron al santuario de San Vito, en las montañas, y les dieron zapatos rojos. Nadie sabe por qué rojos.", TB5 + 300, T_FIN5 - 200),
    ],
};

// ================================================================== 6. SIN RESPUESTA
// la calle del principio, vacia; un zapato rojo en el suelo; las preguntas. Al final, un instante: la sombra vuelve a
// bailar en la pared, sin nadie que la proyecte... y se apaga.
const T_SOMBRA = 11200, T_FIN6 = 14000;
const pregunta = (texto, t0, k) => ({texto, desde: t0, hasta: 10600, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 20 + k * 62]}, tamano: 38,
    color: "#cfc9b4", fuente: "serif", velocidad: 0, entrada: 700});
const escena6 = {
    tipo: "escena", nombre: "6. Sin respuesta", duracion: T_FIN6, precision: "decimal", zona_segura: ZONA,
    // (la camara se acerca al zapato y, cuando vuelve la sombra, se abre para mostrarla entera en la pared)
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [T_SOMBRA - 600, 345, "suave"], [T_SOMBRA + 600, 420, "suave"], [T_FIN6, 420]], y: [[0, 800, "suave"], [T_SOMBRA - 600, 880, "suave"], [T_SOMBRA + 600, 780, "suave"], [T_FIN6, 780]],
        zoom: [[0, 1.0, "suave"], [T_SOMBRA - 600, 1.5, "suave"], [T_SOMBRA + 600, 1.1, "suave"], [T_FIN6, 1.1]]}},
    objetos: [
        fondo("Fondo calle de noche", 360),
        {instancia: "Zapato rojo", nombre: "zapato", en: [330, SUELO - 8], escala: 2.4, plano: 6},
        {instancia: `Frau Troffea ${SOMBRA}`, nombre: "sombra_pared", en: [520, SUELO - 40], escala: 2.3, plano: -8, acciones: [[0, "Bailar"]],
            claves: {opacidad: [[0, 0], [T_SOMBRA - 1, 0, "mantener"], [T_SOMBRA, 0.6], [T_SOMBRA + 1500, 0.6, "suave"], [T_SOMBRA + 1700, 0]]}},
        // los hilos de marioneta de la sombra: de las manos y la cabeza suben fuera de cuadro (siguen el baile, no giran)
        ...hilos("sombra_pared"),
        cara("cara_6", 207, 834, 3000),
        ...nieblas(360, T_FIN6), vineta(360),
        // al final, el negro
        {nombre: "fundido", en: [360, 760], plano: 9, rect: [-900, -1100, 900, 1100], color: "#000000", borde: T0,
            claves: {opacidad: [[0, 0], [T_SOMBRA + 1700, 0, "suave"], [T_FIN6 - 300, 1]]}},
    ],
    dialogos: [
        pregunta("¿Histeria colectiva?", 3800, 0), pregunta("¿Hambre y miedo?", 5400, 1), pregunta("¿Una maldición?", 7000, 2),
        {texto: "Historia real · 1518", desde: 8600, hasta: T_SOMBRA, estilo: "texto", en: {cuadro: "centro", desplazar: [0, 120]}, tamano: 30, color: "#b3121e",
            fuente: "serif", velocidad: 0, entrada: 700},
        narrador("Y el baile se detuvo. Quinientos años después… nadie sabe por qué empezó.", 300, 10500),
    ],
};

// ------------------------------------------------------------------ voces (fase 5)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};   // Damián, misterio
const ESCENAS = [escena1, escena2, escena3, escena4, escena5, escena6];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log("escenas 1 a 6 escritas en", DIR);
