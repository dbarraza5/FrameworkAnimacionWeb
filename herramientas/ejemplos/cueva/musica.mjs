// Fase 6: musica de "Trece" (escenas 2 a 10), sintetizada (sin creditos ni licencias). Es UNA pieza continua que se corta
// en un tramo por escena ("Música: escena N"), con la misma ganancia en todos, asi no hay saltos de volumen.
// Re menor, colchones lentos y una cuerda pulsada (suena a koto); se abre a mayor en la llegada, el rescate y el final.
//   node herramientas/ejemplos/cueva/musica.mjs   -> sonidos/musica_N.wav
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {R, nuevo, suma, colchon, tambor, cuerda, campana, sala, midi} from "../comun/sintesis.mjs";
const SON = path.join(path.dirname(fileURLToPath(import.meta.url)), "sonidos");
// largo de cada escena (s), igual que escenas.mjs
const DUR = {2: 17.8, 3: 13, 4: 17.2, 5: 12, 6: 23.8, 7: 16, 8: 16.4, 9: 16, 10: 18.7};
const INI = {}; let acc = 0; for (const n of Object.keys(DUR)) { INI[n] = acc; acc += DUR[n]; }
const L = acc, M = nuevo(L + 2);
const A = {Dm: [38, 50, 53, 57], Dm9: [38, 50, 53, 57, 64], Dmo: [38, 45, 50], Bb: [46, 50, 53, 58], F: [41, 53, 57, 60], Fa: [41, 53, 57, 60, 65],
    C: [48, 52, 55, 60], Gm: [43, 50, 55, 58], Aa: [45, 49, 52, 57], Dq: [50, 57, 62], Gq: [43, 55, 58, 62], Fin: [41, 53, 57, 60, 65, 69], Bbq: [46, 58, 62, 65], Dmq: [50, 57, 62, 65], Cq: [48, 55, 60, 64]};
// acorde desde t (s de la escena n) durante d s
const pad = (n, t, d, ac, g = 0.5, corte = 0.05) => suma(M, colchon(A[ac], d + 1.6, 1.4, 1.6, corte), INI[n] + t, g);
const nota = (n, t, m, g = 0.3, d = 2.6) => suma(M, cuerda(m, d, 0.45), INI[n] + t, g);
const golpe = (n, t, g = 0.25, f = 46) => suma(M, tambor(f, 1.1, 0.15), INI[n] + t, g);
const latido = (n, t0, t1, cada, g) => { for (let t = t0; t < t1; t += cada) golpe(n, t, g); };

// 2. Las bicicletas: tranquilo; con la lluvia (10,5 s) se oscurece
pad(2, 0, 5, "Dm9", 0.45); pad(2, 5, 5.5, "Bb", 0.45); pad(2, 10.5, 7.3, "Dmo", 0.55, 0.035);
[[0.6, 69], [2.1, 65], [3.6, 62], [5.4, 64], [6.9, 65], [8.4, 62]].forEach(([t, m]) => nota(2, t, m, 0.28));
golpe(2, 10.6, 0.35, 40);
// 3. El agua: pulso de tension
pad(3, 0, 6.5, "Dm", 0.5, 0.04); pad(3, 6.5, 6.5, "Bb", 0.5, 0.04); latido(3, 0.2, 12.6, 1.1, 0.22);
// 4. Nueve dias: casi nada, la espera
pad(4, 0, 6, "Dq", 0.32); pad(4, 6, 6, "Gq", 0.32); pad(4, 12, 5.2, "Dq", 0.32);
[[2.5, 74], [8.2, 69], [13.4, 65], [14.6, 62]].forEach(([t, m]) => nota(4, t, m, 0.22, 3));
// 5. Afuera: movimiento, las bombas
pad(5, 0, 4, "Bb", 0.42); pad(5, 4, 4, "F", 0.42); pad(5, 8, 4, "C", 0.42); latido(5, 0.1, 11.8, 0.8, 0.13);
// 6. Las cartas: llegan (mayor), "no era salvarlos" (menor), las cartas (tierno)
pad(6, 0, 4.4, "Fa", 0.48); pad(6, 4.4, 7, "Dm", 0.45); pad(6, 11.4, 4.4, "Bb", 0.4); pad(6, 15.8, 2.5, "F", 0.4); pad(6, 18.3, 5.5, "C", 0.38);
[[0.3, 72], [1.4, 77]].forEach(([t, m]) => nota(6, t, m, 0.25));
[[11.7, 65], [12.6, 69], [13.5, 72], [14.6, 69], [16.0, 67], [17.0, 65], [18.6, 64], [20.2, 65], [21.6, 60]].forEach(([t, m]) => nota(6, t, m, 0.24));
// 7. Saman: duelo; cuando se apaga su luz (9,9 s) queda una campana y casi silencio
pad(7, 0, 9.4, "Dmo", 0.42, 0.035); suma(M, campana(midi(50), 4, [1, 2.01, 3.02]), INI[7] + 9.9, 0.22); pad(7, 11, 5, "Gm", 0.3, 0.035);
// 8. El plan: latido, termina sin resolver (La)
pad(8, 0, 8, "Dm", 0.45, 0.04); pad(8, 8, 4.4, "Bb", 0.45, 0.04); pad(8, 12.4, 4, "Aa", 0.45, 0.04);
for (let t = 0.3; t < 16; t += 1.4) { golpe(8, t, 0.24, 44); golpe(8, t + 0.26, 0.16, 44); }
// 9. Uno por uno: una nota por cada uno que sale, subiendo; la bomba falla (10,4 s): vuelve lo oscuro
pad(9, 0, 3.3, "Dm", 0.4); pad(9, 3.3, 3.5, "F", 0.45); pad(9, 6.8, 3.6, "C", 0.45); pad(9, 10.4, 5.6, "Dmo", 0.5, 0.035);
const SALEN = [0, 1, 2, 3].map((i) => 150 + i * 330).concat([0, 1, 2, 3].map((i) => 2250 + i * 330), [0, 1, 2, 3, 4].map((i) => 4350 + i * 300));
const ESCALA = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89, 91, 93];
SALEN.forEach((s, i) => nota(9, 3.3 + (s + 780) / 1000, ESCALA[i], 0.2, 2));
golpe(9, 10.5, 0.35, 40);
// 10. Las luces: calido, mayor; las estrellas; acorde final
pad(10, 0, 4, "Dmq", 0.35); pad(10, 4, 3.7, "Bbq", 0.35); pad(10, 7.7, 3.6, "F", 0.42); pad(10, 11.3, 2.6, "Cq", 0.42); pad(10, 13.9, 2.2, "Bbq", 0.4);
suma(M, colchon(A.Fin, DUR[10] - 16.1 + 0.3, 1.2, 2.4, 0.05), INI[10] + 16.1, 0.48);
[[14.0, 81], [14.6, 84], [15.3, 77], [16.4, 72], [17.0, 77]].forEach(([t, m]) => nota(10, t, m, 0.2, 2.4));

const S = sala(M, 0.35, 0.86);
let pico = 0; for (const v of S) pico = Math.max(pico, Math.abs(v)); const g = 0.8 / pico;
const wav = (x) => { const b = Buffer.alloc(44 + x.length * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
    for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), 44 + i * 2); return b; };
fs.mkdirSync(SON, {recursive: true});
for (const n of Object.keys(DUR)) { const a = Math.round(INI[n] * R), x = S.slice(a, a + Math.round(DUR[n] * R));
    if (n === "10") { const f = Math.round(2.5 * R); for (let i = 0; i < f; i++) x[x.length - 1 - i] *= i / f; }
    fs.writeFileSync(path.join(SON, `musica_${n}.wav`), wav(x)); console.log(`musica_${n}.wav`, DUR[n], "s"); }
