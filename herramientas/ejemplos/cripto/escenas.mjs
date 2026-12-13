// Escenas de "¿Que son las criptomonedas?" (guion_cripto.md, narracion recortada), infografia plana, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/cripto/escenas.mjs   (despues de generar.mjs) -> escena_1.json ...
// Tiempos estimados (Damian lee ~13,5 caracteres por segundo); la fase de audio los acomoda con voces.mjs --reubicar.
// Una frase por cuadro de narrador.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {SUELO, LUGAR, ZONA, camaraPlanos, narrador, titulo, plano, rayasVHS, iconoVHS, contador, S, C, PI} from "../comun/papel.mjs";
import {RIEL} from "./riel.mjs";
import {estilos} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const E = estilos().plano, X = E.sufijo;
const L = (k) => 360 + k * LUGAR, EP = 1.35;
const o = (asset, nombre, x, y, escala, acciones, extra = {}) => ({instancia: `${asset} ${X}`, nombre, en: [x, y], escala, ...(acciones ? {acciones} : {}), ...extra});
const fondo = (n, x) => o(n, `fondo_${x}`, x, SUELO, 1, null, {plano: -10});
const rotulo = (texto, desde, hasta, extra = {}) => titulo(texto, desde, hasta, {color: "#2a2a3a", fuente: "sans", tamano: 38, ...extra});
const texto = (t, desde, hasta, en, tamano, color, extra = {}) => ({texto: t, desde, hasta, estilo: "texto", en, tamano, color, fuente: "sans", velocidad: 0, ...extra});
// aparece (opacidad 0 -> v) en t, en dur ms; y se va en t2 (opcional)
const aparece = (t, v = 1, dur = 300, t2 = null) => [[0, 0, "mantener"], [t, 0, "suave"], [t + dur, v], ...(t2 !== null ? [[t2, v, "suave"], [t2 + dur, 0]] : [])];
const pop = (t, e = 1) => ({escala_x: [[0, 0.01, "mantener"], [t, 0.01, "suave"], [t + 220, e * 1.12, "suave"], [t + 360, e]], escala_y: [[0, 0.01, "mantener"], [t, 0.01, "suave"], [t + 220, e * 1.12, "suave"], [t + 360, e]]});
// un objeto que vuela de "de" a "a" entre t0 y t0 + dur; aparece al salir y se apaga al llegar (si apaga)
const vuela = (asset, nombre, [x0, y0], [x1, y1], t0, dur, escala, {apaga = true, plano: pl = 6} = {}) => o(asset, nombre, x0, y0, escala, null, {plano: pl, claves: {
    x: [[0, x0, "mantener"], [t0, x0, "suave"], [t0 + dur, x1]], y: [[0, y0, "mantener"], [t0, y0, "suave"], [t0 + dur, y1]],
    opacidad: [[0, 0, "mantener"], [t0, 1, "mantener"], ...(apaga ? [[t0 + dur, 1, "suave"], [t0 + dur + 200, 0]] : [])]}});
// frases del narrador una tras otra: [[texto, ms], ...] desde t0 (con 100 ms entre cuadros)
function frases(t0, lista) { let t = t0; return lista.map(([x, d]) => { const f = narrador(x, t, t + d); t += d + 100; return f; }); }
// duracion estimada de una frase (13,5 caracteres por segundo + 0,4 s)
const dur = (x) => Math.round(x.length / 13.5 * 1000 + 400);
const F = (x) => [x, dur(x)];

// ================================================================== 1. GANCHO (~13,5 s)
// A: la pantalla futurista con monedas que giran; la camara se acerca a una moneda. B: rebobinado VHS con los anos hacia atras.
// C: aterriza en el pueblo antiguo: "Una idea de hace miles de años".
const N1 = [F("Las criptomonedas parecen lo más moderno que existe."), F("Pero la idea que las hace funcionar tiene miles de años."), F("Para entenderla, hay que viajar al pasado.")];
const TB1 = N1[0][1] + N1[1][1] + 250, TC1 = TB1 + 2600, FIN1 = TC1 + 3400;
const MON = [[-230, 470, 2.2], [40, 330, 2.6], [250, 560, 2.0], [-90, 700, 1.6], [180, 820, 1.4]];
const escena1 = {
    tipo: "escena", nombre: "1. Gancho", duracion: FIN1, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 680, 0.8], a: [L(0) + 40, 400, 1.9]},
        {t: TB1, de: [L(0) + 40, 400, 2.2], a: [L(0) + 40, 400, 3.2]},
        {t: TC1, de: [L(1), 760, 1.1], a: [L(1), 800, 0.78]}], FIN1),
    objetos: [
        fondo("Fondo futurista", L(0)),
        ...MON.map(([x, y, e], k) => o("Moneda bitcoin", `moneda${k}`, L(0) + x, y + 40 * e, e, [[0, "Girar"]], {plano: 2})),
        ...rayasVHS(L(0) + 40, 400, TB1, TC1, {ancho: 800, alto: 1000}),
        iconoVHS("rebobinar", L(0) + 40 - 130, 400 - 230, 34, TB1, TC1),
        // C: el pueblo, con un vecino y el niño
        fondo("Fondo pueblo", L(1)),
        o("Niño del pueblo", "nino", L(1) - 60, SUELO + 40, EP * 0.7, [[0, "Saludar"]], {plano: 3}),
        o("Vecino 1", "vecino", L(1) + 260, SUELO + 60, EP, [[0, "Quieto"]], {plano: 3, espejo: true}),
        // el velo sepia del aterrizaje (se va)
        {...plano("sepia", L(1), "#c8a070", [[0, 0, "mantener"], [TC1, 0.7, "suave"], [TC1 + 1200, 0]]), plano: 9},
    ],
    dialogos: [
        ...frases(150, N1),
        rotulo("¿Dinero del futuro?", 500, TB1 - 200, {color: "#f4f0e4"}),
        // el contador de anos hacia atras (cada uno un momento)
        ...["2026", "1900", "500", "0", "1000 a. C."].map((a, k, l) => texto(a, TB1 + k * 480, k === l.length - 1 ? TC1 : TB1 + (k + 1) * 480, [L(0) + 40 - a.length * 9, 262], 26, "#f4f0e4", {fuente: "mono"})),
        rotulo("Una idea de hace miles de años", TC1 + 500, FIN1 - 100),
    ],
};

// ================================================================== 2. LA CASA DEL ABUELO (~17 s)
// El nino juega frente a la casa; aparecen en transparencia el padre, el abuelo y el bisabuelo; los vecinos en sus casas.
// Llega un forastero, planta el cartel "MIA"; los vecinos se cruzan de brazos y niegan; el forastero se va.
// Sobre cada vecino aparece la burbuja con la casa (la memoria del pueblo): "Con memoria".
const N2 = [F("Antes no existían registros ni notarios."), F("¿Cómo sabías que tu casa era tuya?"), F("Porque todo el pueblo lo sabía."),
    F("Si un extraño decía “esta casa es mía”, los vecinos se reían."), F("No había papeles: había memoria.")];
const T2 = N2.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);     // inicio de cada frase
const FIN2 = T2[5] + 300, CASA = [L(0), SUELO - 170];
const VECINOS = [["Vecino 1", -360, 60, false], ["Vecina 1", -235, 90, false], ["Feriante 2", 240, 80, true], ["Vecino 2", 365, 60, true]];
const T_FOR = T2[3], T_CARTEL = T_FOR + 1300, T_SEVA = T2[4] - 600;
const escena2 = {
    tipo: "escena", nombre: "2. La casa del abuelo", duracion: FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 820, 0.78], a: [L(0), 820, 0.82]},
        {t: T2[1], de: [L(0), 760, 1.05], a: [L(0), 760, 1.12]},
        {t: T2[2], de: [L(0), 880, 0.86], a: [L(0), 880, 0.9]}], FIN2),
    objetos: [
        fondo("Fondo pueblo", L(0)),
        // las generaciones en transparencia sobre la casa (aparecen una tras otra y se van)
        ...[["Padre joven", -150, 0.4], ["Abuelo", -20, 0.33], ["Bisabuelo", 110, 0.26]].map(([n, dx, v], k) =>
            o(n, `gen${k}`, L(0) + dx, SUELO - 110, EP, [[0, "Quieto"]], {plano: 2, claves: {opacidad: aparece(T2[1] + 500 + k * 700, v, 500, T2[2] + 300)}})),
        o("Niño del pueblo", "nino", L(0) - 60, SUELO + 60, EP * 0.7, [[0, "Caminar"], [T2[1], "Saludar"], [T_FOR + 300, "Espanto"], [T_SEVA, "Saludar"]], {plano: 3,
            claves: {x: [[0, L(0) - 200], [T2[1], L(0) - 60, "suave"]]}}),
        // los vecinos frente a sus casas; se cruzan de brazos y niegan cuando llega el forastero
        ...VECINOS.map(([n, dx, dy, esp], k) => o(n, `vecino${k}`, L(0) + dx, SUELO + dy, EP, [[0, "Quieto"], [T_CARTEL + 200 + k * 120, "Brazos cruzados"], [T_CARTEL + 900, "Negar"], [T_SEVA, "Quieto"]],
            {plano: 4, espejo: esp, claves: {opacidad: aparece(T2[2] + k * 200, 1, 300)}})),
        // el forastero entra, planta el cartel y se va
        o("Forastero", "forastero", L(0) + 700, SUELO + 110, EP, [[0, "Caminar"], [T_FOR + 1100, "Señalar"], [T_SEVA, "Caminar"]], {plano: 5, espejo: true,
            claves: {x: [[0, L(0) + 700, "mantener"], [T_FOR, L(0) + 700], [T_FOR + 1100, L(0) + 170, "suave"], [T_SEVA, L(0) + 170, "mantener"], [T_SEVA + 1, L(0) + 170], [T_SEVA + 1800, L(0) + 760]],
                escala_x: [[0, -EP, "mantener"], [T_SEVA, EP, "mantener"]]}}),
        o("Cartel MÍA", "cartel", L(0) + 60, SUELO + 110, 0.9, null, {plano: 4, claves: {...pop(T_CARTEL, 0.9), opacidad: aparece(T_CARTEL, 1, 100, T_SEVA + 400)}}),
        // la memoria del pueblo: sobre cada vecino, la burbuja con la casa
        ...VECINOS.map(([, dx, dy], k) => o("Burbuja de la casa", `memoria${k}`, L(0) + dx + 8, SUELO + dy - 250 * EP, 0.8, null, {plano: 6, claves: pop(T2[4] + 200 + k * 200, 0.8)})),
    ],
    dialogos: [
        ...N2.map(([x, d], k) => narrador(x, T2[k], T2[k] + d)),
        rotulo("Sin papeles", 400, T2[1] - 200),
        texto("MÍA", T_CARTEL + 300, T_SEVA + 400, [L(0) + 60 - 26, SUELO + 110 - 158 * 0.9 - 6], 30, "#b8302a"),
        rotulo("Con memoria", T2[4] + 200, FIN2 - 100, {color: "#b8302a"}),
    ],
};

// ================================================================== 3. LA PUERTA DE LA CIUDAD (~21 s)
// Belen. Booz mira el terreno. Diez ancianos se sientan en el banco junto a la puerta; se junta la gente; el pariente le da la sandalia
// a Booz (el trato hecho). "Testigos somos": todos levantan la mano. Sobre cada anciano aparece la burbuja con la misma escena
// "La verdad, repartida entre todos".
const N3 = [F("En el libro de Rut, Booz quería comprar el terreno de una familia."),
    F("Fue a la puerta de la ciudad, sentó a diez ancianos y cerró el trato delante de todo el pueblo."),
    F("Y la gente respondió: “Testigos somos”."), F("La prueba no estaba en una oficina: estaba en todos los que la vieron.")];
const T3 = N3.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN3 = T3[4] + 400;
const EA = EP * 0.78, YB = SUELO - 40;                 // los ancianos (sentados en el banco) y la linea del banco
const ANC = Array.from({length: 10}, (_, k) => L(0) - 380 + k * 84);
const TERRENO = [L(0) + 330, SUELO + 30];
const T_SIENTA = T3[1] + 300, T_TRATO = T3[1] + 3800, T_SAND = T_TRATO + 600, T_MANOS = T3[2] + 300, T_BURB = T3[3] + 100;
const PUEBLO = [["Vecina 2", -480, 150, false], ["Feriante 1", -380, 170, false], ["Cliente 1", 400, 170, true], ["Cliente 2", 490, 150, true]];
const XBOOZ = L(0) - 120, XPAR = L(0) + 120, YT = SUELO + 140;
const escena3 = {
    tipo: "escena", nombre: "3. La puerta de la ciudad", duracion: FIN3, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) + 150, 860, 0.85], a: [L(0) + 150, 860, 0.9]},
        {t: T3[1], de: [L(0), 880, 0.66], a: [L(0), 880, 0.7]},
        {t: T_TRATO - 300, de: [L(0), 930, 1.2], a: [L(0), 930, 1.3]},
        {t: T3[2], de: [L(0), 870, 0.66], a: [L(0), 870, 0.68]}], FIN3),
    objetos: [
        fondo("Fondo puerta de Belén", L(0)),
        o("Terreno", "terreno", TERRENO[0], TERRENO[1], 0.5, null, {plano: 1}),
        o("Banco de piedra", "banco", L(0) - 2, YB + 2, 1.25, null, {plano: 1, claves: {opacidad: aparece(T3[1] - 300)}}),
        // los diez ancianos: llegan sentados uno tras otro; levantan la mano con "Testigos somos"
        ...ANC.map((x, k) => o(`Anciano ${k % 4 + 1}`, `anciano${k}`, x, YB, EA, [[0, "Sentado"], [T_MANOS + 150 + k * 90, "Sentado mano arriba"]],
            {plano: 2, espejo: k >= 5, claves: {opacidad: aparece(T_SIENTA + k * 180, 1, 250)}})),
        // la gente del pueblo se junta (a los lados, adelante)
        ...PUEBLO.map(([n, dx, dy, esp], k) => o(n, `pueblo${k}`, L(0) + dx, SUELO + dy, EP, [[0, "Quieto"], [T_MANOS + k * 120, "Mano arriba"]],
            {plano: 4, espejo: esp, claves: {opacidad: aparece(T3[1] + 2600 + k * 200)}})),
        // Booz (mira el terreno, luego cierra el trato) y el pariente que le da la sandalia
        o("Booz", "booz", XBOOZ, YT, EP, [[0, "Señalar"], [T3[1], "Quieto"], [T_SAND + 500, "Dar"], [T_MANOS, "Mano arriba"]], {plano: 5,
            claves: {x: [[0, L(0) + 120, "mantener"], [T3[1], L(0) + 120], [T3[1] + 1, XBOOZ]]}}),
        o("Pariente", "pariente", XPAR, YT, EP, [[0, "Quieto"], [T_TRATO, "Dar"], [T_SAND + 700, "Quieto"]], {plano: 5, espejo: true, claves: {opacidad: aparece(T3[1] + 2000)}}),
        // la sandalia pasa de la mano del pariente a la de Booz
        o("Sandalia", "sandalia", XPAR - 71 * EP, YT - 176 * EP, 1.2, null, {plano: 6, claves: {opacidad: aparece(T_TRATO + 200, 1, 200, T3[2] + 400),
            x: [[0, XPAR - 71 * EP, "mantener"], [T_SAND, XPAR - 71 * EP, "suave"], [T_SAND + 600, XBOOZ + 71 * EP]]}}),
        // las burbujas de recuerdo (la misma escena sobre cada testigo)
        ...ANC.map((x, k) => o("Burbuja de recuerdo", `burbuja${k}`, x + 6, YB - 250 * EA, 0.62, null, {plano: 7, claves: pop(T_BURB + k * 110, 0.62)})),
    ],
    dialogos: [
        ...N3.map(([x, d], k) => narrador(x, T3[k], T3[k] + d)),
        rotulo("Belén · Libro de Rut, cap. 4", 300, T3[1] - 200),
        rotulo("“Testigos somos”", T_MANOS, T3[3] - 100, {fuente: "serif", tamano: 46}),
        rotulo("La verdad, repartida entre todos", T_BURB + 1500, FIN3 - 100),
    ],
};

// ================================================================== 4. LA ENTIDAD (~16 s)
// A: el pueblo se vuelve ciudad (fundido) y se llena de gente que no se conoce. B: el edificio de la memoria; cada uno le entrega su tablilla (de muchos a uno).
// C: adentro, el archivero anota en el libro gigante.
const N4 = [F("Pero las ciudades crecieron y ya no podíamos conocer a todos."), F("Así que empezamos a confiar en una entidad que guarda la memoria por todos:"),
    F("el registro anota de quién es tu casa, y el banco, cuánto dinero tienes.")];
const T4 = N4.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN4 = T4[3] + 300, ED = [L(1), SUELO - 30], PUERTA_ED = [L(1), SUELO - 150];
const CIUDAD = [["Taxista", -420, 120], ["Enfermera", -300, 150], ["Banquero", -170, 130], ["Panadera", 170, 140], ["Niño", 300, 160], ["Pizzero", 430, 120]];
const escena4 = {
    tipo: "escena", nombre: "4. La entidad", duracion: FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 840, 0.78], a: [L(0), 800, 0.66]},
        {t: T4[1], de: [L(1), 820, 0.7], a: [L(1), 800, 0.74]},
        {t: T4[2], de: [L(2), 820, 0.8], a: [L(2), 820, 0.86]}], FIN4),
    objetos: [
        // A: el pueblo y, encima, la ciudad que aparece; la gente cruza en las dos direcciones
        fondo("Fondo pueblo", L(0)),
        {...o("Fondo ciudad", "ciudad_a", L(0), SUELO, 1, null, {plano: -9}), claves: {opacidad: aparece(900, 1, 1800)}},
        ...Array.from({length: 8}, (_, k) => { const der = k % 2 === 0, x0 = L(0) + (der ? -620 : 620), x1 = L(0) + (der ? 620 : -620), t0 = 600 + k * 420;
            return o(CIUDAD[k % 6][0], `paseante${k}`, x0, SUELO + 60 + (k % 3) * 50, EP, [[0, "Caminar"]], {plano: 3 + (k % 3), espejo: !der, claves: {x: [[0, x0, "mantener"], [t0, x0], [t0 + 4200, x1]]}}); }),
        // B: la ciudad con el edificio; la gente a los lados le entrega su tablilla
        fondo("Fondo ciudad", L(1)),
        o("Edificio de la memoria", "edificio", ED[0], ED[1], 0.72, null, {plano: 1}),
        ...CIUDAD.map(([n, dx, dy], k) => o(n, `persona${k}`, L(1) + dx, SUELO + dy, EP, [[0, "Quieto"]], {plano: 3, espejo: dx > 0})),
        // cada persona entrega su tablilla (su memoria) al edificio
        ...CIUDAD.map(([, dx, dy], k) => vuela("Tablilla de testigo", `tablilla${k}`, [L(1) + dx, SUELO + dy - 220], PUERTA_ED, T4[1] + 600 + k * 300, 900, 0.7, {plano: 4})),
        // C: el archivo: el archivero anota en el libro gigante
        fondo("Fondo archivo", L(2)),
        o("Archivero", "archivero", L(2) - 170, SUELO + 60, EP, [[0, "Explicar"]], {plano: 3}),
        o("Libro gigante", "libro", L(2) + 90, SUELO - 20, 1.3, [[0, "Quieto"], [T4[2] + 1400, "Anotar", false]], {plano: 3}),
    ],
    dialogos: [
        ...N4.map(([x, d], k) => narrador(x, T4[k], T4[k] + d)),
        rotulo("Ya no podemos conocer a todos", 500, T4[1] - 200, {color: "#f4f0e4"}),
        rotulo("De muchos testigos → a uno solo", T4[1] + 400, T4[2] - 100, {color: "#f4f0e4"}),
        ...["REGISTRO", "NOTARÍA", "BANCO"].map((p, k) => texto(p, T4[1], T4[2], [ED[0] + (k - 1) * 200 * 0.72 - p.length * 5.4, ED[1] - 357 * 0.72], 17, "#f4f0e4")),
    ],
};

// ================================================================== 5. SATOSHI (~11 s)
// En lo oscuro, la figura de signos de pregunta mira dos ventanas: el edificio de la ciudad y la puerta de Belen. Dibuja la idea en un
// papel (testigos alrededor de una moneda), fechado 31/10/2008. Al final la figura se desvanece y nace el primer bloque: 2009.
const N5 = [F("En 2008, alguien que firmaba como Satoshi Nakamoto propuso otra forma:"), F("un dinero digital sin nadie en el centro."), F("Hasta hoy, nadie sabe quién es.")];
const T5 = N5.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN5 = T5[3] + 500, XS = L(0) - 190, DOC = [L(0) + 130, SUELO - 80];
// una ventana flotante (marco) con contenido adentro
const ventana = (n, x, y, t) => ({nombre: n, en: [x, y], plano: 1, partes: [{nombre: `${n}_marco`, rect: [-120, -100, 120, 100], color: "#f4f0e4", borde: "rgba(0,0,0,0)"},
    {nombre: `${n}_vidrio`, rect: [-110, -90, 110, 90], color: "#9cc8e4", borde: "rgba(0,0,0,0)"}], claves: {opacidad: aparece(t, 1, 300, T5[1])}});
const escena5 = {
    tipo: "escena", nombre: "5. Satoshi", duracion: FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([{t: 0, de: [L(0), 780, 0.82], a: [L(0), 780, 0.9]}, {t: T5[2], de: [L(0) + 60, 760, 0.95], a: [L(0) + 60, 760, 1.0]}], FIN5),
    objetos: [
        fondo("Fondo oscuro", L(0)),
        // las dos ventanas: la ciudad (el edificio) y Belen (tres ancianos sentados)
        ventana("ventana_ciudad", L(0) - 40, 380, 300), o("Edificio de la memoria", "mini_edificio", L(0) - 40, 470, 0.3, null, {plano: 2, claves: {opacidad: aparece(300, 1, 300, T5[1])}}),
        ventana("ventana_belen", L(0) + 240, 380, 700),
        ...[0, 1, 2].map((k) => o(`Anciano ${k + 1}`, `mini_anciano${k}`, L(0) + 180 + k * 60, 465, 0.42, [[0, "Sentado"]], {plano: 2, claves: {opacidad: aparece(700, 1, 300, T5[1])}})),
        o("Figura de Satoshi", "satoshi", XS, SUELO + 40, EP * 1.1, [[0, "Pensar"], [T5[1], "Dibujar"], [T5[2], "Quieto"]], {plano: 3, claves: {opacidad: [[0, 1], [T5[2] + 1200, 1, "suave"], [T5[2] + 1600, 0]]}}),
        o("Documento de Satoshi", "documento", DOC[0], DOC[1], 1.3, [[0, "Vacio"], [T5[1] + 100, "Dibujar", false]], {plano: 2, claves: {opacidad: aparece(T5[1] - 300, 1, 300)}}),
        // el primer bloque: aparece con un brillo y se sella
        {nombre: "brillo_bloque", en: [L(0) - 160, 560], plano: 4, circulo: {r: 160, lados: 32}, borde: "rgba(0,0,0,0)",
            degradado: {tipo: "radial", centro: [0, 0], radio: 160, colores: [[0, "rgba(255,230,150,0.8)"], [1, "rgba(255,230,150,0)"]]}, claves: {opacidad: aparece(T5[2] + 1500, 1, 500)}},
        o("Bloque con candado", "bloque", L(0) - 160, 620, 1.3, [[0, "Abierto"], [T5[2] + 2400, "Sellar", false]], {plano: 5, claves: {...pop(T5[2] + 1500, 1.3), opacidad: aparece(T5[2] + 1500, 1, 100)}}),
    ],
    dialogos: [
        ...N5.map(([x, d], k) => narrador(x, T5[k], T5[k] + d)),
        rotulo("Satoshi Nakamoto = ¿?", 400, T5[2] - 100, {color: "#f4f0e4"}),
        texto("31/10/2008", T5[1], T5[2] + 1200, [DOC[0] - 52, DOC[1] - 268 * 1.3 + 10], 18, "#5a6070", {fuente: "mono"}),
        rotulo("2009: nace el bitcoin", T5[2] + 1600, FIN5 - 100, {color: "#f2c230"}),
    ],
};

// ================================================================== 6. DEL TAMANO DEL MUNDO (~25 s)
// A: la puerta de Belen, pero en el banco hay computadores; la camara se aleja: el planeta con el anillo de testigos.
// B: una persona le paga a otra (una moneda pasa de mano en mano); todas las tablillas se escriben a la vez (en la fila y en el anillo).
// C: las paginas se vuelven bloques encadenados con candado. D: uno intenta cambiar su tablilla: queda en rojo y los demas levantan la mano.
const N6 = [F("Su idea: volver a la puerta de la ciudad, pero del tamaño del mundo."), F("Cada compra se anuncia, y miles de computadores la anotan en el mismo libro,"),
    F("con páginas selladas una tras otra: eso es el blockchain."), F("Para mentir, tendrías que convencer a la mayoría de los testigos.")];
const T6 = N6.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN6 = T6[4] + 400, YC = SUELO - 40, PCS = Array.from({length: 10}, (_, k) => L(0) - 378 + k * 84);
const T_PLANETA = T6[0] + 2600, T_PAGO = T6[1] + 300, T_ANOTA = T6[1] + 2000, T_ANILLO = T6[1] + 2900, T_MIENTE = T6[3] + 600;
const PAGA = [L(0) - 150, SUELO + 150], COBRA = [L(0) + 150, SUELO + 150];
const escena6 = {
    tipo: "escena", nombre: "6. Del tamaño del mundo", duracion: FIN6, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 860, 0.8], a: [L(0), 800, 0.6]},
        {t: T_PLANETA, de: [L(1), 560, 0.9], a: [L(1), 560, 0.72]},
        {t: T6[1], de: [L(0), 880, 0.74], a: [L(0), 880, 0.78]},
        {t: T_ANILLO, de: [L(1), 560, 0.75], a: [L(1), 560, 0.8]},
        {t: T6[2], de: [L(2), 660, 0.8], a: [L(2), 660, 0.84]},
        {t: T6[3], de: [L(0), 880, 0.86], a: [L(0), 880, 0.92]}], FIN6),
    objetos: [
        // A y B y D: la puerta con computadores en el banco
        fondo("Fondo puerta de Belén", L(0)),
        o("Banco de piedra", "banco", L(0) - 2, YC + 2, 1.25, null, {plano: 1}),
        ...PCS.map((x, k) => o("Computador testigo", `pc${k}`, x, YC - 10, 1.15, [[0, "Quieto"], [T_ANOTA + k * 40, "Anotar", false],
            ...(k === 6 ? [[T_MIENTE, "Rechazar", false]] : [[T_MIENTE + 600 + k * 60, "Mano arriba"]])], {plano: 2})),
        // la compra: una moneda pasa de quien paga a quien cobra
        o("Cliente 1", "paga", PAGA[0], PAGA[1], EP, [[0, "Quieto"], [T_PAGO, "Dar"], [T_PAGO + 1400, "Quieto"]], {plano: 4}),
        o("Cliente 2", "cobra", COBRA[0], COBRA[1], EP, [[0, "Quieto"], [T_PAGO + 600, "Dar"], [T_PAGO + 1600, "Quieto"]], {plano: 4, espejo: true}),
        o("Moneda bitcoin", "moneda", PAGA[0] + 71 * EP, PAGA[1] - 176 * EP + 30, 0.8, [[0, "Girar"]], {plano: 5, claves: {opacidad: aparece(T_PAGO + 200, 1, 150, T_PAGO + 1700),
            x: [[0, PAGA[0] + 71 * EP, "mantener"], [T_PAGO + 500, PAGA[0] + 71 * EP, "suave"], [T_PAGO + 1300, COBRA[0] - 71 * EP]]}}),
        // el planeta con el anillo de testigos (gira despacio; anota a la vez)
        fondo("Fondo espacio", L(1)),
        o("Anillo de testigos", "anillo", L(1), 560, 1, [[0, "Quieto"], [T_ANILLO + 300, "Anotar", false]], {plano: 1, claves: {rotacion: [[0, 0], [FIN6, 40]]}}),
        // C: la cadena de bloques
        fondo("Fondo oscuro", L(2)),
        ...[0, 1, 2, 3].map((k) => o("Bloque con candado", `bloque${k}`, L(2) - 285 + k * 190, 720, 1.3, [[0, "Abierto"], [T6[2] + 500 + k * 600, "Sellar", false]],
            {plano: 3, claves: {...pop(T6[2] + 100 + k * 600, 1.3), opacidad: aparece(T6[2] + 100 + k * 600, 1, 100)}})),
        ...[0, 1, 2].map((k) => ({nombre: `eslabon${k}`, en: [L(2) - 285 + k * 190 + 95, 650], plano: 2, partes: [{nombre: `eslabon${k}_a`, en: [-14, 0], elipse: [20, 10], color: "#8a8f99", borde: "rgba(0,0,0,0)"},
            {nombre: `eslabon${k}_b`, en: [14, 0], elipse: [20, 10], color: "#a8adb6", borde: "rgba(0,0,0,0)"}], claves: {opacidad: aparece(T6[2] + 500 + k * 600, 1, 200)}})),
    ],
    dialogos: [
        ...N6.map(([x, d], k) => narrador(x, T6[k], T6[k] + d)),
        rotulo("De uno solo → de vuelta a muchos", T_PLANETA + 200, T6[1] - 100, {color: "#f4f0e4", tamano: 32}),
        rotulo("Todos anotan lo mismo", T_ANOTA, T_ANILLO - 50), rotulo("Todos anotan lo mismo", T_ANILLO, T6[2] - 100, {color: "#f4f0e4"}),
        rotulo("Blockchain = cadena de bloques", T6[2] + 400, T6[3] - 100, {color: "#f4f0e4"}),
        rotulo("Para mentir: convencer a la mayoría", T_MIENTE + 300, FIN6 - 100, {tamano: 30}),
    ],
};

// ================================================================== 7. NUNCA MAS DE 21 MILLONES (~10 s)
// La imprenta del banco central (episodio 1) y, al lado, el cofre con el 21.000.000. Una mano intenta abrirlo: el candado no cede.
// "Ni siquiera su creador": la figura de Satoshi tambien prueba, y nada.
const N7 = [F("Y hay una regla en el código: nunca existirán más de 21 millones de bitcoins."), F("Nadie puede imprimir más… ni siquiera su creador.")];
const T7 = N7.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN7 = T7[2] + 500, COF = [L(0) + 130, SUELO - 120], T_MANO = T7[1] + 200, T_SAT7 = T7[1] + 2200;
const escena7 = {
    tipo: "escena", nombre: "7. 21 millones", duracion: FIN7, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([{t: 0, de: [L(0), 760, 0.8], a: [L(0) + 60, 760, 0.9]}, {t: T7[1], de: [L(0) + 110, 770, 1.05], a: [L(0) + 110, 770, 1.12]}], FIN7),
    objetos: [
        fondo("Fondo oscuro", L(0)),
        o("Imprenta", "imprenta", L(0) - 220, SUELO - 120, 1.2, null, {plano: 2}),
        o("Cofre del límite", "cofre", COF[0], COF[1], 1.25, [[0, "Quieto"], [T_MANO + 700, "Forcejear"], [T_MANO + 1800, "Quieto"], [T_SAT7 + 500, "Forcejear"], [T_SAT7 + 1500, "Quieto"]], {plano: 2}),
        // la mano baja al candado y tira
        o("Mano que apunta", "mano", COF[0] - 20, 200, 1.2, null, {plano: 4, claves: {opacidad: aparece(T_MANO, 1, 200, T_MANO + 1900),
            y: [[0, 200, "mantener"], [T_MANO, 200, "suave"], [T_MANO + 600, COF[1] - 330], [T_MANO + 900, COF[1] - 310], [T_MANO + 1100, COF[1] - 330], [T_MANO + 1300, COF[1] - 310]]}}),
        // Satoshi tambien prueba (y se encoge de hombros)
        o("Figura de Satoshi", "satoshi", COF[0] + 190, SUELO + 40, EP, [[0, "Quieto"], [T_SAT7, "Dar"], [T_SAT7 + 1500, "Espanto"]], {plano: 3, espejo: true, claves: {opacidad: aparece(T_SAT7 - 300)}}),
    ],
    dialogos: [
        ...N7.map(([x, d], k) => narrador(x, T7[k], T7[k] + d)),
        texto("21.000.000", 0, FIN7, [COF[0] - 72, COF[1] - 100], 28, "#2a3a5a", {fuente: "mono"}),
        rotulo("Máximo: 21.000.000 de bitcoins", 500, T7[1] - 100, {color: "#f4f0e4", tamano: 32}),
        rotulo("Nadie puede imprimir más", T7[1] + 200, FIN7 - 100, {color: "#f4f0e4"}),
    ],
};

// ================================================================== 8. DE MUCHOS A UNO, Y DE VUELTA A MUCHOS (~19 s)
// A: de muchos a uno y de vuelta a muchos (sin hilos: tablillas que viajan): a la izquierda los vecinos, al centro el edificio, a la derecha los computadores.
// B: la moneda al centro y la gente que ofrece por ella. C: la montana rusa del precio: el carrito recorre el riel; maximo y "hoy".
const N8 = [F("De muchos testigos, a uno solo… y de vuelta a muchos."), F("Pero algo no cambia: un bitcoin vale lo que otros estén dispuestos a dar por él."),
    F("Por eso su precio es una montaña rusa: hoy vale la mitad que en su máximo histórico.")];
const T8 = N8.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN8 = T8[3] + 500, CX8 = L(0), CY8 = 560;
const lado = (sg) => Array.from({length: 9}, (_, k) => { const f = k / 8; return [Math.round(CX8 + sg * (300 - 50 * Math.abs(f - 0.5) * 2)), Math.round(CY8 - 300 + f * 600)]; });
const IZQ = lado(-1), DER = lado(1);
const T8A = T8[0], T8M = T8[0] + Math.round(N8[0][1] * 0.45);
// el riel: los puntos de riel.mjs, puesto en RX, RY; el carrito los recorre (tiempo proporcional al largo de cada tramo)
const RX = L(2) - 330, RY = 860, T_RUSA = T8[2] + 200, DUR_RUSA = N8[2][1] + 300;
const largos = RIEL.slice(1).map((p, i) => Math.hypot(p[0] - RIEL[i][0], p[1] - RIEL[i][1])), TOT = largos.reduce((a, b) => a + b, 0);
const tRiel = RIEL.map((_, i) => Math.round(T_RUSA + DUR_RUSA * largos.slice(0, i).reduce((a, b) => a + b, 0) / TOT));
const angRiel = RIEL.map((p, i) => { const q = RIEL[Math.min(i + 1, RIEL.length - 1)], r0 = RIEL[Math.max(0, i - 1)]; return Math.round(Math.atan2(q[1] - r0[1], q[0] - r0[0]) * 180 / PI); });
const sube = RIEL.slice(1).map((p, i) => p[1] < RIEL[i][1]);
const accRusa = [[0, "Brazos arriba"], ...sube.map((s, i) => [tRiel[i], s ? "Brazos arriba" : "Agarrarse"]).filter((a, i, l) => i === 0 || a[1] !== l[i - 1][1])];
// (la inclinacion se suaviza: el carrito se inclina un poco mas de la mitad y el pasajero apenas, para que no quede acostado)
const recorre = (dy, inc) => ({x: RIEL.map(([x], i) => [tRiel[i], RX + x]), y: RIEL.map(([, y], i) => [tRiel[i], RY + y + dy]), rotacion: RIEL.map((_, i) => [tRiel[i], Math.round(angRiel[i] * inc)])});
const MAXR = RIEL.reduce((m, p) => (p[1] < m[1] ? p : m)), HOY = RIEL[RIEL.length - 1];
const OFRECEN = [["Vecino 1", -330, false], ["Panadera", -200, false], ["Taxista", 200, true], ["Banquero", 330, true]];
const escena8 = {
    tipo: "escena", nombre: "8. De muchos a uno", duracion: FIN8, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [CX8, 600, 0.8], a: [CX8, 600, 0.74]},
        {t: T8[1], de: [L(1), 820, 0.86], a: [L(1), 820, 0.9]},
        {t: T8[2], de: [L(2), 700, 0.84], a: [L(2), 700, 0.88]}], FIN8),
    objetos: [
        fondo("Fondo oscuro", L(0)),
        // A: el reloj de arena acostado: los vecinos (izquierda) -> el edificio (centro) -> los computadores (derecha)
        ...IZQ.map(([x, y], k) => o(["Vecino 1", "Vecina 1", "Vecino 2", "Vecina 2"][k % 4], `vecino${k}`, x, y + 40, 0.36, [[0, "Quieto"]], {plano: 3, espejo: false, claves: {opacidad: aparece(200 + k * 60)}})),
        ...IZQ.map(([x, y], k) => vuela("Tablilla de testigo", `tab_izq${k}`, [x, y - 60], [CX8, CY8 + 10], T8A + 300 + k * 90, 700, 0.4, {plano: 4})),
        o("Edificio de la memoria", "edificio", CX8, CY8 + 70, 0.24, null, {plano: 3, claves: {opacidad: aparece(T8A + 300)}}),
        ...DER.map(([x, y], k) => o("Tablilla de testigo", `tab_der${k}`, x + 30, y - 10, 0.4, null, {plano: 4, claves: pop(T8M + 400 + k * 90, 0.4)})),
        ...DER.map(([x, y], k) => o("Computador testigo", `pc${k}`, x, y + 30, 0.5, [[0, "Quieto"]], {plano: 3, claves: {opacidad: aparece(T8M + 300 + k * 60)}})),
        // B: la moneda al centro; la gente ofrece por ella
        fondo("Fondo ciudad", L(1)),
        o("Moneda bitcoin", "moneda", L(1), 640, 2.6, [[0, "Girar"]], {plano: 3}),
        ...OFRECEN.map(([n, dx, esp], k) => o(n, `ofrece${k}`, L(1) + dx, SUELO + 90 + (k % 2) * 30, EP, [[0, "Quieto"], [T8[1] + 900 + k * 350, "Dar"]], {plano: 4, espejo: esp})),
        // C: la montana rusa del precio
        fondo("Fondo oscuro", L(2)),
        o("Riel del precio", "riel", RX, RY, 1, null, {plano: 1}),
        {nombre: "linea_maximo", en: [RX + MAXR[0], RY + MAXR[1] - 40], plano: 1, rect: [-360, -2, 330, 2], color: "rgba(242,194,48,0.7)", borde: "rgba(0,0,0,0)", claves: {opacidad: aparece(tRiel[RIEL.indexOf(MAXR)])}},
        o("Pasajero", "pasajero", RX + RIEL[0][0], RY + RIEL[0][1] - 26, EP * 0.62, accRusa, {plano: 2, claves: recorre(-26, 0.25)}),
        o("Carrito", "carrito", RX + RIEL[0][0], RY + RIEL[0][1], 0.9, null, {plano: 3, claves: recorre(0, 0.55)}),
    ],
    dialogos: [
        ...N8.map(([x, d], k) => narrador(x, T8[k], T8[k] + d)),
        rotulo("Antes: todo el pueblo", 300, T8A + 1400, {color: "#f4f0e4", tamano: 32}),
        rotulo("Después: una entidad", T8A + 1500, T8M + 200, {color: "#f4f0e4", tamano: 32}),
        rotulo("Bitcoin: de vuelta a todos", T8M + 300, T8[1] - 100, {color: "#f2c230", tamano: 32}),
        rotulo("Vale lo que otros den por él", T8[1] + 300, T8[2] - 100, {color: "#f4f0e4", tamano: 32}),
        texto("MÁXIMO", tRiel[RIEL.indexOf(MAXR)], FIN8, [RX + MAXR[0] + 30, RY + MAXR[1] - 64], 20, "#f2c230"),
        texto("HOY ≈ ½", tRiel[RIEL.length - 1] - 200, FIN8, [RX + HOY[0] - 40, RY + HOY[1] - 80], 20, "#f4f0e4"),
    ],
};

// ================================================================== 9. CIERRE (~30 s)
// A: Florida, 2010: el repartidor entrega dos cajas de pizza; "10.000 BTC". B: el contador de dolares sube como tragamonedas; el repartidor
// queda boquiabierto; detras, una fila de testigos levanta la mano. C: la llave cae por la alcantarilla y el cofre queda encadenado.
// D: Satoshi se da vuelta y desaparece. E: la pizzeria: la vitrina de monedas y el letrero "solo efectivo o tarjeta".
// F: aparece el boton de suscribirse y la mano lo aprieta.
const N9 = [F("En 2010, un programador de Florida pagó dos pizzas con diez mil bitcoins."), F("Hoy valdrían unos 600 millones de dólares, y miles de testigos vieron esa compra."),
    F("Pero… ¿qué pasa si pierdes tu clave?"), F("¿Quién es realmente Satoshi?"), F("¿Y por qué casi nadie paga una pizza con bitcoin?"), F("Si quieres saberlo, suscríbete."), F("Esto recién empieza.")];
const T9 = N9.reduce((a, [, d]) => [...a, a[a.length - 1] + d + 100], [150]);
const FIN9 = T9[7] + 1200;
const XPROG = L(0) - 170, XREP = L(0) + 200, YF = SUELO + 80, T_ENTREGA = T9[0] + 1800, T_CONT = T9[1] + 200;
const XLL = L(1) - 130, T_LLAVE = T9[2] + 400, T_BOTON = T9[5] + 900;
const escena9 = {
    tipo: "escena", nombre: "9. Cierre", duracion: FIN9, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 820, 0.82], a: [L(0), 820, 0.86]},
        {t: T9[1], de: [L(0), 760, 0.74], a: [L(0), 760, 0.78]},
        {t: T9[2], de: [L(1), 860, 0.9], a: [L(1), 860, 0.96]},
        {t: T9[3], de: [L(2), 800, 0.95], a: [L(2), 800, 1.0]},
        {t: T9[4], de: [L(3), 800, 0.8], a: [L(3), 800, 0.84]},
        {t: T9[5], de: [L(4), 640, 1.0], a: [L(4), 640, 1.1]}], FIN9),
    objetos: [
        // A y B: la casa de Florida
        fondo("Fondo casa de Florida", L(0)),
        ...Array.from({length: 7}, (_, k) => o("Computador testigo", `testigo${k}`, L(0) - 360 + k * 120, SUELO - 60, 0.8, [[0, "Quieto"], [T9[1] + 2600 + k * 90, "Mano arriba"]],
            {plano: 1, claves: {opacidad: aparece(T9[1] + 2000 + k * 80)}})),
        o("Programador", "programador", XPROG, YF, EP, [[0, "Quieto"], [T_ENTREGA - 300, "Dar"], [T_ENTREGA + 900, "Comer"]], {plano: 3}),
        o("Repartidor", "repartidor", XREP, YF, EP, [[0, "Dar"], [T_ENTREGA + 300, "Quieto"], [T_CONT + 1800, "Espanto"]], {plano: 3, espejo: true}),
        o("Cajas de pizza", "cajas", XREP - 71 * EP, YF - 176 * EP + 40, 0.8, null, {plano: 4, claves: {x: [[0, XREP - 71 * EP, "mantener"], [T_ENTREGA - 400, XREP - 71 * EP, "suave"], [T_ENTREGA + 300, XPROG + 71 * EP]],
            opacidad: [[0, 1], [T9[2] - 300, 1, "suave"], [T9[2], 0]]}}),
        // C: la llave cae por la alcantarilla; el cofre queda encadenado para siempre
        fondo("Fondo ciudad", L(1)),
        o("Alcantarilla", "alcantarilla", XLL, SUELO + 40, 1.3, null, {plano: 1}),
        o("Llave dorada", "llave", XLL, SUELO - 260, 1.4, null, {plano: 2, claves: {y: [[0, SUELO - 260, "mantener"], [T_LLAVE, SUELO - 260, "entrar"], [T_LLAVE + 500, SUELO + 30]],
            rotacion: [[T_LLAVE, 0], [T_LLAVE + 500, 200]], opacidad: [[0, 1], [T_LLAVE + 500, 1, "mantener"], [T_LLAVE + 520, 0, "mantener"]]}}),
        o("Cofre bitcoin", "cofre_b", L(1) + 170, SUELO + 20, 1.4, [[0, "Abierto"], [T_LLAVE + 700, "Cerrar para siempre", false]], {plano: 2}),
        // D: Satoshi se da vuelta y desaparece
        fondo("Fondo oscuro", L(2)),
        o("Figura de Satoshi", "satoshi", L(2), SUELO + 20, EP * 1.15, [[0, "Quieto"]], {plano: 3, claves: {escala_x: [[0, EP * 1.15, "mantener"], [T9[3] + 700, EP * 1.15, "suave"], [T9[3] + 1100, -EP * 1.15]],
            opacidad: [[0, 1], [T9[3] + 1300, 1, "suave"], [T9[3] + 2000, 0]]}}),
        // E: la pizzeria: vitrina de monedas y el letrero
        fondo("Fondo pizzería", L(3)),
        o("Vitrina de monedas", "vitrina", L(3) - 80, SUELO - 160, 0.9, null, {plano: 1}),
        o("Letrero", "letrero", L(3) + 240, SUELO - 140, 0.95, null, {plano: 2}),
        o("Pizzero", "pizzero", L(3) + 330, SUELO + 80, EP, [[0, "Brazos cruzados"]], {plano: 3, espejo: true}),
        // F: el boton
        fondo("Fondo oscuro", L(4)),
        o("Botón suscribirse", "boton", L(4), 660, 2.2, null, {plano: 4, claves: {...pop(T_BOTON, 2.2), opacidad: aparece(T_BOTON, 1, 100)}}),
        o("Mano que apunta", "mano_clic", L(4) + 70, 300, 1.4, null, {plano: 5, claves: {opacidad: aparece(T_BOTON + 900, 1, 200),
            y: [[0, 360, "mantener"], [T_BOTON + 900, 360, "suave"], [T_BOTON + 1500, 588], [T_BOTON + 1700, 604], [T_BOTON + 1900, 588]]}}),
    ],
    dialogos: [
        ...N9.map(([x, d], k) => narrador(x, T9[k], T9[k] + d)),
        rotulo("2010: 10.000 bitcoins = 2 pizzas", 400, T9[1] - 100, {tamano: 30}),
        texto("10.000 BTC", T_ENTREGA - 200, T_CONT, [L(0) - 100, 300], 38, "#c8861e"),
        ...contador(41, 600000000, T_CONT, T_CONT + 2400, {estilo: "texto", en: [L(0) - 170, 330], tamano: 44, color: "#2a2a3a", fuente: "mono"},
            {paso: 90, curva: (u) => u ** 3, fmt: (v) => "$" + Math.round(v).toLocaleString("es-CL")}),
        rotulo("Hoy: ~600 millones de dólares", T_CONT + 2500, T9[2] - 100, {tamano: 30}),
        rotulo("¿Y si pierdes tu clave?", T9[2] + 100, T9[3] - 100, {color: "#f4f0e4"}),
        rotulo("¿Quién es Satoshi?", T9[3] + 100, T9[4] - 100, {color: "#f4f0e4"}),
        rotulo("¿Por qué casi nadie paga con cripto?", T9[4] + 100, T9[5] - 100, {tamano: 30}),
        texto("SOLO EFECTIVO", T9[4], T9[5], [L(3) + 240 - 72, SUELO - 140 - 156], 17, "#2a2a30"),
        texto("O TARJETA", T9[4], T9[5], [L(3) + 240 - 50, SUELO - 140 - 132], 17, "#2a2a30"),
        // el texto del boton (como en el episodio 1): "Suscríbete" y, con el clic, "¡Suscrito! ✓"
        {texto: "Suscríbete", desde: T_BOTON + 300, hasta: T_BOTON + 1700, estilo: "texto", en: [L(4) - 99, 609], tamano: 40, color: "#ffffff", fuente: "serif", velocidad: 0, entrada: 0, salida: 0},
        {texto: "¡Suscrito! ✓", desde: T_BOTON + 1700, hasta: FIN9, estilo: "texto", en: [L(4) - 110, 622], tamano: 40, color: "#ffffff", fuente: "serif", velocidad: 0, entrada: 0},
    ],
};

// voces (fase de audio): Damian, el narrador (ElevenLabs), como en el episodio 1
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};
const ESCENAS = [escena1, escena2, escena3, escena4, escena5, escena6, escena7, escena8, escena9];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log(`escrito en ${DIR}: ${ESCENAS.map((e, i) => `escena_${i + 1}.json (${(e.duracion / 1000).toFixed(1)} s)`).join(", ")}`);
