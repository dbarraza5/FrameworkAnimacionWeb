// "¿Cómo llegué aquí?", variante 2D de papel recortado: la misma galería que galeria.mjs (parque, puente, desfile),
// con los mismos personajes. Escribe galeria_papel_parque.json, galeria_papel_puente.json y galeria_papel_desfile.json.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {montar} from "../cueva/montar.mjs";
import * as W from "./mundo.mjs";
import * as Pp from "./papel.mjs";
const {fijo, ventana, rect, pieza} = W;
const {pon2, sombras, NX, RB, E_PARQUE: EP, E_PUENTE: EU, PB, PU, E_DESFILE: ED, DB, VB} = Pp;
const DIR = path.dirname(fileURLToPath(import.meta.url));
const rotulo = (p, t) => ({estilo: "texto", texto: p.titulo, desde: t, hasta: t + p.dur, en: {cuadro: [0.5, 0.08]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 150, fuente: "sans",
    sombra: "rgba(2,2,2,0.95)", resplandor: 12, ancho: 640});
// cada plano arma sus objetos con la ventana de su duracion (las claves salen desde 0)
const plano = (titulo, dur, de, a, objs) => ({titulo, dur, de, a, objs: (d) => { ventana(0, d); return objs(); }});
const escribir = (archivo, nombre, planos) => { const {escena} = montar(nombre, planos, {dialogos: (p, t) => [rotulo(p, t)], estilo: Pp.ESTILO_PAPEL});
    fs.writeFileSync(path.join(DIR, archivo), JSON.stringify(escena)); console.log(archivo, Math.round(JSON.stringify(escena).length / 1024), "KB", escena.duracion, "ms"); };

// ================================================================ 1. el parque
const botella = (n) => [{nombre: n, en: [0, 45], rotacion: 160, partes: [
    pieza(n + "_c", [[-5, 4], [5, 4], [5.5, -14], [3, -19], [2, -26], [-2, -26], [-3, -19], [-5.5, -14]], "#e8c44a"), rect(n + "_t", -2.4, -29, 2.4, -25.5, "#c0392b"), rect(n + "_e", -4, -12, 4, -4, "#f4f0e0")]}];
const amoladora = (n) => [{nombre: n, en: [0, 45], rotacion: -150, partes: [
    pieza(n + "_c", [[-5, -4], [5, -4], [6, 16], [-6, 16]], "#2a5aa8"), rect(n + "_g", -4, 16, 4, 19, "#4a4a4a"),
    {nombre: n + "_p", en: [-3, 21], elipse: [4, 11], color: "#3a3a3a", borde: W.T0}, {nombre: n + "_d", en: [0, 23], elipse: [2.2, 10], color: "#9a9ea2", borde: W.T0}]}];
// el niño trabado: el cuerpo detras de la reja (antes en el orden) y la cabeza delante
const trabado = (cara) => { const [cuerpo, cabeza] = W.ninoFrente("nino", {x: 0, z: 0, manos: fijo([[-30, -158], [30, -158]]), cabezaAparte: true, cara});
    return {cuerpo: pon2(cuerpo, NX, RB - 8, EP), cabeza: pon2(cabeza, NX, RB - 8, EP)}; };
const PANICO = {boca: fijo("panico"), cejas: fijo(16), mira: fijo([0, -0.4]), sudor: fijo(1)};
const parque = [
    plano("El parque: la reja (1,5 m, barrotes cada 14 cm)", 3500, [360, 840, 1.25], [360, 850, 1.32], () => { const n = trabado(PANICO);
        return [...Pp.parqueFondo(), ...sombras([n.cuerpo, Pp.reja2d(), n.cabeza])]; }),
    plano("El niño: la cabeza afuera, el cuerpo adentro", 3500, [360, 830, 2.4], [360, 822, 2.7], () => { const n = trabado(PANICO);
        return [...Pp.parqueFondo(), ...sombras([n.cuerpo, Pp.reja2d(), n.cabeza])]; }),
    plano("El caos: el aceite, las piernas y el bombero", 4500, [290, 860, 1.4], [300, 860, 1.46], () => { const n = trabado(PANICO);
        return [...Pp.parqueFondo(), ...sombras([
            pon2(W.sentadoTira("hombre", {x: 0, z: 0, s: -1, c: W.ROPA.hombre, inclina: fijo(-16), mano1: fijo([35, -26]), mano2: fijo([40, -30])}), NX + 44 * EP, RB - 8, EP),
            n.cuerpo, Pp.reja2d(), n.cabeza,
            pon2(W.deCostado("mujer", {x: 0, z: 0, alto: 1.62, c: W.ROPA.mujer, dobla1: 1, mano1: fijo([66, -222]), extraMano: W.enPuno("mu_bot", W.botella("mu_bot"), {dobla: 1, objetivo: fijo([66, -222]), angulo: fijo(125), piel: W.ROPA.mujer.piel})}), NX - 78 * EP, RB + 8, EP),
            pon2(W.deCostado("bombero", {x: 0, z: 0, alto: 1.8, c: W.ROPA.bombero, cabeza: W.casco("bo_casco", "#c8281e"), cuerpo: W.bandas("bo_ban"), mano1: fijo([40, -120]), mano2: fijo([32, -116]), extraMano: amoladora("bo_am")}), NX - 230 * EP, RB + 30, EP)])]; }),
    plano("Afuera, sonriendo · y de costado, como pasa entre los barrotes", 4500, [380, 870, 1.55], [380, 870, 1.6], () => [...Pp.parqueFondo(), ...sombras([
        pon2(W.chicoPerfil("nino_perfil", {x: 0, z: 0, p: W.NINO, pelo: "corto", manos: fijo([[-2, -118], [14, -122]])}), 470, RB - 6, EP),
        Pp.reja2d(),
        ...W.ninoFrente("nino_afuera", {x: 0, z: 0, cara: {boca: fijo("sonrisa"), cejas: fijo(4)}}).map((o) => pon2(o, 270, RB + 50, EP))])])];

// ================================================================ 2. la calle bajo el puente (de costado)
const X_CAJA = PU.x0 + 110 * EU;   // el frente de la caja quedo 80 cm debajo del puente
const tabla = (n) => [{nombre: n, en: [0, 45], rotacion: -20, partes: [rect(n + "_t", -9, -12, 9, 12, "#c8a878", {borde: "#5a4020"}), rect(n + "_h", -7, -8, 7, 8, "#f4f0e4")]}];
const gente = () => [
    pon2(W.deCostado("obrero", {x: 0, z: 0, alto: 1.75, c: W.ROPA.obrero, cabeza: W.cascoObra("ob_casco", "#f2c230"), cuerpo: W.chaleco("ob_ch"),
        mano1: fijo([22, -98]), mano2: fijo([14, -96]), extraMano: [{nombre: "ob_mt", en: [0, 45], claves: {rotacion: W.pista((T) => -W.anguloMano([2, -192], 46, 42, -1, fijo([22, -98]))(T))}, partes: W.martillo("ob_mt")}]}), 80, PB + 40, EU),
    pon2(W.deCostado("ingeniero", {x: 0, z: 0, s: -1, alto: 1.78, c: W.ROPA.ingeniero, cabeza: W.cascoObra("in_casco", "#f4f4f0"), cuerpo: W.chaleco("in_ch"), mano1: fijo([22, -150]), extraMano: tabla("in_tb")}), 640, PB + 40, EU),
    pon2(W.chicoPerfil("nina", {x: 0, z: 0, s: -1, alto: 1.35, pelo: "cola", mochila: true, manos: fijo([[-6, -96], [26, -176]])}), 540, PB + 44, EU)];
const calle = () => [...Pp.puenteFondo(), ...sombras([Pp.grua2d("grua", -280), Pp.camion2d("camion", X_CAJA), ...gente()])];
const puente = [
    plano("La calle: un puente de 3,60 m de altura libre", 3500, [170, 820, 0.62], [170, 830, 0.66], calle),
    plano("La caja se encajó unos centímetros", 3500, [370, 760, 2.6], [376, 760, 2.9], calle),
    plano("El obrero con el martillo neumático · las ruedas", 4000, [120, 900, 1.8], [130, 900, 1.9], calle),
    plano("El ingeniero y la chica tranquila", 4000, [580, 920, 2.0], [580, 920, 2.1], calle)];

// ================================================================ 3. el desfile
const PUBLICO = [
    {ropa: "#8a4a6a", ropa_s: "#74405a", pantalon: "#3a3a4a", pantalon_s: "#30303e", zapato: "#2a2228", piel: "#d6a07a", piel_s: "#b8825e", pelo: "#4a2e1a"},
    {ropa: "#4a7a9a", ropa_s: "#3e6a88", pantalon: "#5a4a3a", pantalon_s: "#4a3c2e", zapato: "#1a1a1a", piel: "#a8704a", piel_s: "#885836", pelo: "#1a1410"},
    {ropa: "#c89a3a", ropa_s: "#aa8230", pantalon: "#2e3a4e", pantalon_s: "#263040", zapato: "#3a2a1a", piel: "#e0b088", piel_s: "#c09068", pelo: "#8a6a40"},
    {ropa: "#6a8a5a", ropa_s: "#5a7a4a", pantalon: "#4a4a4a", pantalon_s: "#3a3a3a", zapato: "#1a1a1a", piel: "#c68e62", piel_s: "#a67248", pelo: "#c8c8c0"}];
const LARGO = [[-13, -230], [-14, -250], [0, -257], [14, -250], [14, -212], [9, -214], [9, -244], [-9, -244], [-9, -214], [-14, -212]];
const publico = () => Array.from({length: 11}, (_, i) => pon2(W.deFrente("pub" + i, {x: 0, z: 0, alto: 1.6 + (i * 7 % 5) * 0.05, c: {...PUBLICO[i % 4], ...(i % 3 === 1 ? {peinado: LARGO} : {})}, aplaude: fijo(i % 2)}), -330 + i * 125, VB - 6, 0.9));
const abanderado = (estado) => [
    pon2(W.deFrente("ab", {x: 0, z: 0, alto: 1.6, c: W.ROPA.estudiante, boca: estado === "derecho" ? "sonrisa" : "seria", manos: fijo([[18, -110], [27, -138]])}), NX, DB, ED),
    Pp.estandarte2d("est", NX + 28, DB - 30, {estado})];
const calleDesfile = (extra) => { const F = Pp.desfileFondo(); return [...F.fondo, ...sombras(publico()), ...F.vallas, ...F.calle, ...sombras(extra())]; };
const companeros = () => [0, 1, 2].map((k) => pon2(W.deCostado("comp" + k, {x: 0, z: 0, alto: 1.58 + k * 0.03,
    c: {...W.ROPA.estudiante, ...(k === 1 ? {peinado: W.ROPA.mujer.peinado, falda: "#23305a"} : {}), pelo: ["#2a1a10", "#6a3a22", "#1a1410"][k]},
    boca: "abierta", mano1: fijo([40, -200]), extraMano: W.destornillador("comp" + k + "_d", ["#d23a2e", "#f2c230", "#2a8a4a"][k])}), 120 + k * 90, DB - 10 + k * 8, ED));
const desfile = [
    plano("La calle del desfile", 3500, [360, 640, 0.9], [360, 660, 0.95], () => calleDesfile(() => [...companeros(), ...abanderado("derecho")])),
    plano("El estandarte enrollado", 3500, [380, 860, 1.5], [380, 860, 1.6], () => calleDesfile(() => abanderado("enrollado"))),
    plano("Desenrollado al revés: el escudo espejado y apagado", 4000, [380, 860, 1.5], [380, 860, 1.6], () => calleDesfile(() => abanderado("reves"))),
    plano("Al derecho: el escudo de frente", 3500, [380, 860, 1.5], [380, 860, 1.6], () => calleDesfile(() => abanderado("derecho"))),
    plano("Los compañeros con destornilladores", 3500, [220, 900, 1.5], [230, 900, 1.6], () => calleDesfile(companeros))];

escribir("galeria_papel_parque.json", "Galería papel 1: el parque", parque);
escribir("galeria_papel_puente.json", "Galería papel 2: la calle bajo el puente", puente);
escribir("galeria_papel_desfile.json", "Galería papel 3: el desfile", desfile);
