// "Un grano en la primera casilla": personajes en papel recortado (de perfil, miran a la derecha).
// Usan perfil() del emperador (rey/personajes.mjs: inclinarse, caminar, brazos) y agrega()/conObjeto()/pon() de El tornillo.
// La India antigua sin estereotipos: ropas largas lisas (kurta, dhoti, chal), turbantes simples, joyas de oro solo en la corte.
//   rey (corona alta de oro, chal, collar), sessa (sabio mayor: barba blanca, chal azafrán, caja de madera),
//   cortesano(k) (turbante, ropa de corte), contador(k) (escriba con hoja de palma y estilete), sirviente(k) (ropa sencilla; con saco)
//   utileria: cajaJuego, hojaPalma, saco, bandeja (frutas), punado (puñado de trigo en la mano)
import {curva, tinta} from "../anime/dibujo.mjs";
import {perfil} from "../rey/personajes.mjs";
import {agrega, conObjeto, pon} from "../tornillo/personajes.mjs";
import {R, C, E, P, G, lin, mezcla} from "../tornillo/base.mjs";
export {conObjeto, pon};
export const ESCALA = 1.45;   // en el salón (piso PISO = 1050): una persona mide ~350 px
export const ORO = "#e2b23c", ORO_S = "#a87a1e";

// ---------------------------------------------------------------- cabeza: turbante, corona y joyas (encima de la cabeza de perfil)
// turbante envuelto: copa redonda con vueltas de tela; color de la tela
const turbante = (n, color) => [P(n + "_tu", curva([[-20, -232], [-22, -256], [-8, -274], [12, -274], [24, -260], [24, -244], [10, -246], [-6, -240]], 4), color),
    ...[0, 1, 2].map((i) => tinta(`${n}_tuv${i}`, [[-20, -238 - i * 11], [0, -250 - i * 9], [22, -246 - i * 8]], 2, mezcla(color, "#000000", 0.25))),
    C(n + "_tuj", 18, -258, 3.5, ORO, 8)];
// corona alta (mukuta): banda con piedras y puntas que suben
const corona = (n) => [P(n + "_co", [[-16, -248], [20, -248], [22, -262], [14, -268], [16, -286], [6, -278], [2, -300], [-4, -280], [-12, -288], [-12, -268], [-18, -262]], ORO),
    R(n + "_cob", -17, -256, 21, -248, ORO_S), C(n + "_cor", 2, -270, 4, "#b0283a", 10), C(n + "_cov", -9, -262, 2.6, "#2e7a5a", 8), C(n + "_cov2", 13, -262, 2.6, "#2e7a5a", 8)];
// collar de oro en el pecho y aro en la oreja
const joyas = (n) => [tinta(n + "_col", [[-10, -202], [4, -184], [20, -198]], 3.2, ORO), C(n + "_colp", 4, -182, 4.5, "#b0283a", 10), C(n + "_aro", -4, -228, 3, ORO, 8)];
// chal sobre el hombro: cae por delante en diagonal
const chal = (n, color) => [P(n + "_chal", curva([[-16, -200], [10, -204], [22, -186], [18, -140], [8, -120], [-2, -150], [-8, -186]], 3), color),
    tinta(n + "_chalb", [[10, -204], [22, -186], [18, -140], [8, -120]], 2.4, mezcla(color, "#ffffff", 0.35))];

// ---------------------------------------------------------------- utileria (la mano de perfil mide ~14 px)
// la caja del juego: madera tallada con tapa y asa (cuelga de la mano)
export const cajaJuego = (n) => [R(n + "_as", -10, -4, 10, 4, "#6a3e1e"), R(n + "_c", -34, 4, 34, 40, "#8a5a2e", {degradado: lin([0, 4], [0, 40], [[0, "#b07a44"], [1, "#6a4020"]])}),
    R(n + "_t", -36, 2, 36, 10, "#6a3e1e"), ...[-18, 0, 18].map((x, i) => C(`${n}_f${i}`, x, 24, 4, ORO, 8))];
// hoja de palma (libro de los escribas) y el estilete
export const hojaPalma = (n) => [R(n + "_h", -38, -10, 38, 2, "#d8c08a", {degradado: lin([0, -10], [0, 2], [[0, "#ead6a2"], [1, "#b89a62"]])}),
    ...[-6, -2].map((y, i) => R(`${n}_l${i}`, -32, y, 30, y + 1, "rgba(60,40,20,0.6)")), C(n + "_o", 0, -4, 2, "#6a4a2a", 6), R(n + "_es", 10, -34, 13, -8, "#4a4440", {rotacion: 20})];
// saco de trigo (en brazos o en el piso)
export const saco = (n, abierto = false) => [P(n + "_s", curva([[-30, 0], [-36, -40], [-28, -78], [-10, -88], [10, -88], [28, -78], [36, -40], [30, 0]], 4), "#c8a872", {degradado: lin([-36, 0], [36, 0], [[0, "#a88a58"], [0.5, "#dcc08a"], [1, "#9a7c4a"]])}),
    ...(abierto ? [E(n + "_tr", 0, -88, 24, 8, "#e0a840"), ...[-12, 0, 12].map((x, i) => E(`${n}_g${i}`, x, -92, 6, 3, "#f0c860"))]
        : [P(n + "_n", [[-10, -88], [10, -88], [16, -104], [-16, -104]], "#a88a58"), tinta(n + "_cu", [[-12, -92], [12, -92]], 2.4, "#6a4a2a")])];
// bandeja con frutas (los sirvientes le ofrecen cosas al rey)
export const bandeja = (n) => [E(n + "_b", 0, 0, 34, 6, ORO), ...[["#c83a2a", -14], ["#e8a030", 0], ["#6a9a3a", 14]].map(([c, x], i) => C(`${n}_fr${i}`, x, -9, 8, c, 10))];
// puñado de trigo en la mano
export const punado = (n) => [...Array.from({length: 7}, (_, i) => E(`${n}_g${i}`, -10 + (i % 4) * 7, -6 - Math.floor(i / 4) * 5, 4.5, 2.2, ["#e8b44a", "#d9a03a", "#f0c860"][i % 3]))];

// ---------------------------------------------------------------- personajes
// EL REY: joven-adulto, bigote, pelo largo negro, kurta roja larga, chal dorado, corona alta y collar. Postura erguida.
export function rey(n, extra = {}, anim = {}) {
    const f = perfil(n, {alto: 1.78, piel: "#b97a52", pelo: "#1e1612", pelo_f: "largo", bigote: "grande", nariz: "larga", saco: "#9a2430", pantalon: "#e8dcc0", falda: 1.15, sonrisa: false, ...extra}, anim);
    return agrega(f, `${n}_sup`, [...chal(n, "#d8a030"), ...joyas(n), ...corona(n)]);
}
// SESSA: sabio mayor y flaco, barba y pelo blancos largos, túnica crema con chal azafrán apagado; sin joyas
export function sessa(n, extra = {}, anim = {}) {
    const f = perfil(n, {alto: 1.66, piel: "#a8724a", pelo: "#eeebe4", pelo_f: "largo", barba: "larga", nariz: "larga", saco: "#e8dcc0", saco_s: "#c8b896", pantalon: "#d8ccb0", falda: 1.25, inclina: 4, sonrisa: true, ...extra}, anim);
    return agrega(f, `${n}_sup`, [...chal(n, "#c8802e")]);
}
const TELAS = ["#2e5a7a", "#6a2a4a", "#3a6a4a", "#8a5a1e", "#5a3a7a"];
// CORTESANO: turbante y ropa de corte de colores; k cambia color, bigote y altura
export function cortesano(n, k, extra = {}, anim = {}) {
    const tela = TELAS[k % 5], f = perfil(n, {alto: [1.72, 1.66, 1.76, 1.62, 1.7][k % 5], piel: ["#b57a50", "#9a6440", "#c48a5e", "#a8704a", "#8a5a3a"][k % 5], pelo: "#1e1612",
        bigote: ["grande", "fino", null, "grande", "fino"][k % 5], nariz: k % 2 ? "normal" : "larga", saco: tela, pantalon: "#e8dcc0", falda: 1.05, panza: k === 3 ? 12 : 0, sonrisa: k % 2 === 0, ...extra}, anim);
    return agrega(f, `${n}_sup`, [...turbante(n, ["#e8dcc0", "#d8a030", "#c8402e", "#f0ece2", "#e0b040"][k % 5]), tinta(n + "_cin", [[-18, -116], [24, -116]], 4, ORO)]);
}
// CONTADOR: escriba mayor o joven, turbante blanco, túnica sencilla; con la hoja de palma en la mano de adelante
export function contador(n, k, extra = {}, anim = {}) {
    const f = perfil(n, {alto: [1.64, 1.7, 1.6][k % 3], piel: ["#a8704a", "#c48a5e", "#9a6440"][k % 3], pelo: k === 0 ? "#cfcac0" : "#1e1612", bigote: k === 2 ? null : "fino", ojo: k === 0 ? "lentes" : "abierto",
        nariz: "normal", saco: ["#d8ccb0", "#c8b48a", "#e0d4bc"][k % 3], pantalon: "#e8dcc0", falda: 1.1, brazo_d: -60, sonrisa: false, ...extra}, anim);
    return conObjeto(agrega(f, `${n}_sup`, turbante(n, "#f2eee4")), 1, hojaPalma(n + "_hp"));
}
// SIRVIENTE: ropa sencilla de algodón, sin joyas, pelo corto o paño en la cabeza
export function sirviente(n, k, extra = {}, anim = {}) {
    const f = perfil(n, {alto: [1.66, 1.6, 1.72][k % 3], piel: ["#9a6440", "#b57a50", "#8a5a3a"][k % 3], pelo: "#1e1612", pelo_f: "corto", saco: ["#e8dcc0", "#c8a872", "#d8ccb0"][k % 3], saco_s: "#b8a886",
        pantalon: "#d8ccb0", falda: 0.7, sonrisa: true, ...extra}, anim);
    return k === 1 ? agrega(f, `${n}_sup`, turbante(n, "#c8a872")) : f;
}
