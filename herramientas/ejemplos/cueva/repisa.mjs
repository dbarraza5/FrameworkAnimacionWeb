// "Trece": la repisa donde esperaron (pared, escalones de barro, techo) y los trece sentados. La usan el gancho y la escena 4.
import {S, C, curva, pieza, tinta, vertical, mezcla, borde, capa, estalactita, azarDe} from "./mundo.mjs";
// [x, y, escala, {piel, tela, pelo, pose, inclina}]
const ROJO = "#c2412e", AZUL = "#2f5597", CLARO = "#c9b48c", VERDE = "#3f7a5c";
export const TRECE = [
    // fila de atras
    [158, 520, 0.84, {piel: 1, tela: AZUL, pelo: 2, pose: "abrazo", inclina: -6}], [284, 506, 0.86, {piel: 0, tela: ROJO, pelo: 0, pose: "rodillas", inclina: 4}],
    [420, 504, 0.94, {piel: 1, tela: VERDE, pelo: 1, pose: "rodillas", entrenador: true}], [558, 518, 0.86, {piel: 0, tela: ROJO, pelo: 1, pose: "sombra", inclina: 3}],
    // fila del medio
    [84, 640, 0.95, {piel: 2, tela: ROJO, pelo: 1, pose: "rodillas", inclina: 7}], [216, 626, 0.95, {piel: 0, tela: CLARO, pelo: 2, pose: "abrazo", inclina: -3}], [352, 622, 0.93, {piel: 1, tela: AZUL, pelo: 0, pose: "abrazo", inclina: 5}],
    [488, 628, 0.95, {piel: 2, tela: ROJO, pelo: 2, pose: "saluda", inclina: -4}], [630, 642, 0.95, {piel: 1, tela: CLARO, pelo: 0, pose: "abrazo", inclina: -8}],
    // fila de adelante
    [150, 762, 1.06, {piel: 1, tela: AZUL, pelo: 0, pose: "sombra", inclina: 2}], [290, 752, 1.04, {piel: 2, tela: ROJO, pelo: 1, pose: "abrazo", inclina: -5}],
    [430, 754, 1.04, {piel: 0, tela: VERDE, pelo: 2, pose: "rodillas", inclina: 4}], [574, 764, 1.06, {piel: 0, tela: AZUL, pelo: 1, pose: "abrazo", inclina: 8}]];
if (TRECE.length !== 13) throw new Error("tienen que ser 13");

export const R = ["#6d4a3a", "#805740", "#93664a", "#a67754"];
export const pared = (z) => ({nombre: "pared", en: [0, 0], partes: [
    pieza("p_base", [[-300, -300], [1020, -300], [1020, 1700], [-300, 1700]], R[0], {degradado: vertical(0, 800, [[0, "#4c3540"], [0.6, R[0]], [1, R[1]]])}),
    // vetas de la roca
    ...[110, 190, 262, 340, 420].flatMap((y, i) => capa(`p_v${i}`, [...borde(-300, 1020, (x) => y + 26 * S(x / 150 + i * 1.7), 26, 70, 31 + i * 7), [1020, 1500], [-300, 1500]], mezcla("#5a3f45", R[2], i / 5), {}, [0, -9])),
    ...Array.from({length: 22}, (_, i) => { const x = 30 + z() * 660, y = 120 + z() * 290, l = 22 + z() * 50; return tinta(`p_g${i}`, [[x, y], [x + l * 0.5, y + 7 * z()], [x + l, y - 4]], 4, i % 3 ? "#4a3238" : "#b98a62"); })]});
export const repisa = (n, y, color, sem, amp = 14) => ({nombre: n, en: [0, 0], partes: [...capa(n + "_p", [...borde(-300, 1020, (x) => y + amp * Math.cos((x - 360) / 230 * 1.2) * -1 + Math.abs(x - 360) * 0.05, 12, 60, sem), [1020, 1600], [-300, 1600]], color, {degradado: vertical(y - 20, y + 130, [[0, mezcla(color, "#ffd9a0", 0.22)], [0.12, color], [1, mezcla(color, "#24181f", 0.45)]])}, [0, -8]),
    ...Array.from({length: 12}, (_, i) => { const zz = azarDe(sem * 13 + i), x = -20 + 64 * i + 30 * zz(), yy = y + 24 + 60 * zz(); return tinta(`${n}_m${i}`, [[x, yy], [x + 16, yy + 5], [x + 38, yy + 1]], 5, mezcla(color, "#24181f", 0.35)); })]});
export const techo = {nombre: "techo", en: [0, 0], partes: [...capa("t_a", [[-300, -300], [1020, -300], ...borde(-300, 1020, (x) => 96 + Math.abs(x - 360) * 0.16 + 14 * S(x / 80), 34, 60, 91).reverse()], "#5b3f43"),
    ...[[70, 120, 34, 150], [168, 96, 22, 92], [262, 84, 28, 176], [372, 80, 18, 84], [468, 84, 32, 138], [566, 100, 22, 190], [664, 120, 36, 128]].flatMap(([x, y, w, h], i) => estalactita(`t_e${i}`, x, y, w, h, "#5b3f43", "#8f6650"))]};
