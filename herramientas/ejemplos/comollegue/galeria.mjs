// "¿Cómo llegué aquí?", fase 3: galería del mundo (acabado E1). Una escena por lugar; la cámara para en cada cosa con un rótulo.
// Escribe galeria_parque.json, galeria_puente.json y galeria_desfile.json.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import * as W from "./mundo.mjs";
const {FZ, fijo, ventana, camaraRuta, rect, circ, pieza} = W;
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.9)", resplandor: 10, entrada: 200, color: "#ffffff", vertical: "centro"};
const rotulos = (l) => l.map(([tx, a, b]) => texto(tx, a, b, 0.1, 34, ROT));
const escena = (nombre, dur, objetos, paradas, textos) => { ventana(0, dur);
    return {tipo: "escena", nombre, duracion: dur, precision: "decimal", profundidad: false, sonido: "no_lleva", objetos: objetos(), efectos: [],
        tres_d: W.TRES_D, estilo: W.ESTILO, camara: camaraRuta(paradas), dialogos: rotulos(textos)}; };
// una parada que se queda quieta desde la anterior hasta `desde` y llega a `t`
const P = (t, E, M, mover = 700) => ({t, desde: t - mover, E, M});

// ================================================================ 1. el parque
const amoladora = (n) => [{nombre: n, en: [0, 45], rotacion: -150, partes: [
    pieza(n + "_c", [[-5, -4], [5, -4], [6, 16], [-6, 16]], "#2a5aa8"), rect(n + "_g", -4, 16, 4, 19, "#4a4a4a"),
    {nombre: n + "_p", en: [-3, 21], elipse: [4, 11], color: "#3a3a3a", borde: W.T0}, {nombre: n + "_d", en: [0, 23], elipse: [2.2, 10], color: "#9a9ea2", borde: W.T0}]}];
const botella = (n) => [{nombre: n, en: [0, 45], rotacion: 160, partes: [
    pieza(n + "_c", [[-5, 4], [5, 4], [5.5, -14], [3, -19], [2, -26], [-2, -26], [-3, -19], [-5.5, -14]], "#e8c44a"), rect(n + "_t", -2.4, -29, 2.4, -25.5, "#c0392b"), rect(n + "_e", -4, -12, 4, -4, "#f4f0e0")]}];
const parque = escena("Galería 1: el parque", 15000, () => [
    ...W.parque(),
    // el niño trabado: el cuerpo adentro, la cabeza afuera, las manos en los barrotes
    ...W.ninoFrente("nino", {x: 0, z: FZ + 8, manos: fijo([[-30, -158], [30, -158]]), cabezaAparte: true, cara: {boca: fijo("panico"), cejas: fijo(16), mira: fijo([0, -0.4]), sudor: fijo(1)}}),
    // el mismo niño ya afuera, sonriendo, y de perfil (como pasa entre los barrotes: de costado)
    ...W.ninoFrente("nino_afuera", {x: 300, z: FZ - 70, cara: {boca: fijo("sonrisa"), cejas: fijo(4)}}),
    W.chicoPerfil("nino_perfil", {x: 200, z: FZ - 3, p: W.NINO, pelo: "corto", manos: fijo([[-2, -118], [14, -122]])}),
    // el brazo casi estirado hacia la cabeza del niño, el codo hacia abajo; la botella inclinada para volcar
    W.deCostado("mujer", {x: -78, z: FZ - 34, alto: 1.62, c: W.ROPA.mujer, dobla1: 1, mano1: fijo([66, -226]),
        extraMano: W.enPuno("mu_bot", W.botella("mu_bot"), {dobla: 1, objetivo: fijo([66, -226]), angulo: fijo(125), piel: W.ROPA.mujer.piel})}),
    W.sentadoTira("hombre", {x: 44, z: FZ + 4, s: -1, c: W.ROPA.hombre, inclina: fijo(-16), mano1: fijo([35, -26]), mano2: fijo([40, -30])}),
    W.deCostado("bombero", {x: -230, z: FZ - 26, alto: 1.8, c: W.ROPA.bombero, cabeza: W.casco("bo_casco", "#c8281e"), cuerpo: W.bandas("bo_ban"), mano1: fijo([40, -120]), mano2: fijo([32, -116]), extraMano: amoladora("bo_am")})],
    [{t: 0, E: [60, -150, -260], M: [20, -110, 400]},
     P(3500, [34, -150, 300], [2, -152, 400], 900),
     P(6500, [-40, -150, 120], [-30, -150, 400], 900),
     P(9500, [140, -140, 140], [200, -110, 400], 900),
     P(12500, [-150, -160, 100], [-160, -130, 400], 900),
     P(15000, [60, -150, -260], [20, -110, 400], 900)],
    [["El parque: reja de 1,5 m,\nbarrotes cada 14 cm", 300, 2700], ["El niño: la cabeza afuera,\nel cuerpo adentro", 3600, 5700],
     ["La mujer del aceite\ny el que tira de las piernas", 6600, 8700], ["El niño afuera (sonrisa) y de costado,\ncomo pasa entre los barrotes", 9600, 11700],
     ["El bombero con la amoladora", 12600, 14800]]);

// ================================================================ 2. la calle bajo el puente
const X_CAMION = W.PUENTE.x0 + 110;   // el frente de la caja quedo 110 u (80 cm) debajo del puente
const tabla = (n) => [{nombre: n, en: [0, 45], rotacion: -20, partes: [rect(n + "_t", -9, -12, 9, 12, "#c8a878", {borde: "#5a4020"}), rect(n + "_h", -7, -8, 7, 8, "#f4f0e4")]}];
const puente = escena("Galería 2: la calle bajo el puente", 15000, () => [
    ...W.puente(),
    ...W.camion("camion", {x: X_CAMION}),
    W.grua("grua", -1350, -60),
    W.deCostado("obrero", {x: -700, z: -300, alto: 1.75, c: W.ROPA.obrero, cabeza: W.cascoObra("ob_casco", "#f2c230"), cuerpo: W.chaleco("ob_ch"),
        // el martillo queda vertical: su giro contrarresta el del brazo
        mano1: fijo([22, -98]), mano2: fijo([14, -96]), extraMano: [{nombre: "ob_mt", en: [0, 45], claves: {rotacion: W.pista((T) => -W.anguloMano([2, -192], 46, 42, -1, fijo([22, -98]))(T))}, partes: W.martillo("ob_mt")}]}),
    W.deCostado("ingeniero", {x: 420, z: -330, s: -1, alto: 1.78, c: W.ROPA.ingeniero, cabeza: W.cascoObra("in_casco", "#f4f4f0"), cuerpo: W.chaleco("in_ch"), mano1: fijo([22, -150]), extraMano: tabla("in_tb")}),
    W.chicoPerfil("nina", {x: 190, z: -330, s: -1, alto: 1.35, pelo: "cola", mochila: true, manos: fijo([[-6, -96], [26, -176]])})],
    [{t: 0, E: [1000, -200, -1500], M: [-300, -280, -60]},
     P(3500, [120, -360, -1000], [-180, -500, -235], 900),
     P(6500, [-600, -130, -820], [-700, -100, -300], 900),
     P(9500, [60, -160, -820], [300, -140, -330], 900),
     P(12500, [-900, -260, -1000], [-1200, -250, -60], 900),
     P(15000, [1000, -200, -1500], [-300, -280, -60], 900)],
    [["La calle: puente de\n3,60 m de altura libre", 300, 2700], ["Se encajó unos centímetros", 3600, 5700],
     ["El obrero con el martillo neumático", 6600, 8700], ["El ingeniero y la chica tranquila", 9600, 11700], ["La grúa", 12600, 14800]]);

// ================================================================ 3. el desfile
const PUBLICO = [
    {ropa: "#8a4a6a", ropa_s: "#74405a", pantalon: "#3a3a4a", pantalon_s: "#30303e", zapato: "#2a2228", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#4a2e1a"},
    {ropa: "#4a7a9a", ropa_s: "#3e6a88", pantalon: "#5a4a3a", pantalon_s: "#4a3c2e", zapato: "#1a1a1a", piel: "#a8704a", piel_s: "#885836", pelo: "#1a1410"},
    {ropa: "#c89a3a", ropa_s: "#aa8230", pantalon: "#2e3a4e", pantalon_s: "#263040", zapato: "#3a2a1a", piel: "#e0b088", piel_s: "#c09068", pelo: "#8a6a40"},
    {ropa: "#6a8a5a", ropa_s: "#5a7a4a", pantalon: "#4a4a4a", pantalon_s: "#3a3a3a", zapato: "#1a1a1a", piel: "#c68e62", piel_s: "#a67248", pelo: "#c8c8c0"}];
const PEINADO_LARGO = [[-13, -230], [-14, -250], [0, -257], [14, -250], [14, -212], [9, -214], [9, -244], [-9, -244], [-9, -214], [-14, -212]];
// el abanderado sostiene el asta con las dos manos, a su derecha
const abanderado = (n, x, z, {giro = fijo(0), abre = fijo(1), boca = "seria"} = {}) => [
    W.deFrente(n, {x, z, alto: 1.6, c: W.ROPA.estudiante, boca, manos: fijo([[18, -110], [27, -138]])}),
    W.estandarte(n + "_est", {x: x + 30 * 1.6 / 1.7, y: -30, z: z - 6, giro, abre})];
const desfile = escena("Galería 3: el desfile", 15000, () => [
    ...W.calleDesfile(),
    // el publico detras de las vallas
    ...Array.from({length: 18}, (_, i) => W.deFrente("pub" + i, {x: -1000 + i * 115 + (i % 3) * 14, z: 520 + (i % 2) * 40, alto: 1.6 + (i * 7 % 5) * 0.05,
        c: {...PUBLICO[i % 4], ...(i % 3 === 1 ? {peinado: PEINADO_LARGO} : {})}, aplaude: fijo(i % 2)})),
    // el estandarte en sus tres estados: enrollado, al reves (el escudo espejado y apagado) y al derecho
    ...abanderado("ab_enrollado", -340, 120, {abre: fijo(0)}),
    ...abanderado("ab_reves", 0, 120, {giro: fijo(180)}),
    ...abanderado("ab_derecho", 340, 120, {boca: "sonrisa"}),
    // los compañeros con destornilladores enormes
    ...[0, 1, 2].map((k) => W.deCostado("comp" + k, {x: -700 + k * 70, z: 60 + k * 30, alto: 1.58 + k * 0.03, c: {...W.ROPA.estudiante, ...(k === 1 ? {peinado: [[-14, -212], [-16, -234], [-6, -244], [8, -244], [15, -234], [10, -232], [3, -236], [-3, -233], [-5, -222], [-8, -206], [-16, -196], [-20, -204]], falda: "#23305a"} : {}), pelo: ["#2a1a10", "#6a3a22", "#1a1410"][k]},
        boca: "abierta", mano1: fijo([40, -200]), extraMano: W.destornillador("comp" + k + "_d", ["#d23a2e", "#f2c230", "#2a8a4a"][k])}))],
    [{t: 0, E: [0, -230, -900], M: [0, -240, 300]},
     P(3500, [-330, -300, -260], [-320, -310, 120], 900),
     P(6500, [0, -300, -260], [10, -310, 120], 900),
     P(9500, [330, -300, -260], [350, -310, 120], 900),
     P(12500, [-640, -200, -360], [-640, -190, 100], 900),
     P(15000, [0, -230, -900], [0, -240, 300], 900)],
    [["La calle del desfile", 300, 2700], ["El estandarte enrollado", 3600, 5700], ["Desenrollado al revés:\nel escudo espejado y apagado", 6600, 8700],
     ["Al derecho: el escudo de frente", 9600, 11700], ["Los compañeros con destornilladores", 12600, 14800]]);

for (const [f, e] of [["galeria_parque.json", parque], ["galeria_puente.json", puente], ["galeria_desfile.json", desfile]]) {
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos");
}
