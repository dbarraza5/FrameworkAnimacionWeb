// "27 horas", fases 4 y 5: escenas 1 a 10 (papel recortado). Escribe escena_1.json ... escena_10.json
// Tiempos estimados a 13 caracteres por segundo; en la fase 6 se ajustan a la voz real (dur, sub, alto).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import * as L from "./lugares.mjs";
import {montar} from "../cueva/montar.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
// papel recortado con textura de papel, sin acuarela (el usuario lo pidio el 2026-12-17; antes era A1 acuarela)
const ESTILO = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
const T = (texto, desde, hasta, fy, tamano = 34, color = "#ffffff", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(2,2,2,0.95)", resplandor: 12, ...extra});
// zona segura 9:16 (12 % arriba, 20 % abajo): los subtitulos crecen hacia arriba desde 0,8; los datos de arriba empiezan en 0,14
const ORO = "#ffd27a", SUB = 0.8, ALTO = 0.14;
// sub = lo que dice el narrador; alto = dato en pantalla. [texto, desde, hasta, tamaño?, color?] con tiempos del plano
const textos = (p, t) => [...(p.sub || []).map(([s, a, b, n = 38, c, y = SUB]) => T(s, t + a, t + b, y, n, c, y === SUB ? {vertical: "abajo"} : {})), ...(p.alto || []).map(([s, a, b, n = 34, c = ORO, y = ALTO]) => T(s, t + a, t + b, y, n, c))];
const guarda = (n, nombre, planos) => { const {escena, inicios} = montar(nombre, planos, {dialogos: textos, estilo: ESTILO});
    const j = JSON.stringify(escena); fs.writeFileSync(path.join(DIR, `escena_${n}.json`), j); console.log(`escena_${n}.json`, Math.round(j.length / 1024), "KB", escena.duracion, "ms; planos:", inicios.join(" ")); };

// ================================================================== 1. GANCHO (el de la fase 2, sin cambios)
{ const g = JSON.parse(fs.readFileSync(path.join(DIR, "escena_gpapel.json"), "utf8")); g.nombre = "1. Gancho";
  fs.writeFileSync(path.join(DIR, "escena_1.json"), JSON.stringify(g)); console.log("escena_1.json", g.duracion, "ms"); }
// la lamina 1 del gancho (la grieta, las botas y la linterna de Josh), para volver a verla en la escena 5
const LAMINA1 = ["fondo1", "techo", "roca_i2", "roca_d2", "grieta", "piernas", "roca_i", "roca_d", "vetas", "guijarros", "polvo", "velo", "calido"];
const lamina1 = () => JSON.parse(fs.readFileSync(path.join(DIR, "escena_gpapel.json"), "utf8")).objetos.filter((o) => LAMINA1.includes(o.nombre));

// ================================================================== 2. LA CUEVA
guarda(2, "2. La cueva", [
    {dur: 7900, objs: (f) => L.afuera({fin: f, tarde: true, grupo: true}), de: [360, 955, 1.0], a: [360, 880, 1.05],
        alto: [["Utah, Estados Unidos", 300, 3400, 36]],
        sub: [["Nutty Putty era\nuna cueva famosa de Utah.", 200, 3400], ["Scouts y estudiantes\nentraban a arrastrarse\npor sus pasajes.", 3500, 7700]]},
    {dur: 3800, objs: (f) => L.corte({fin: f, bajan: 9, t0: 0, vel: 0.2}), de: [360, 640, 1], a: [380, 560, 1.35],
        sub: [["Algunos eran tan estrechos\nque tenían nombre.", 150, 3650]]},
    {dur: 3700, objs: (f) => L.pasaje({fin: f, de: 80, a: 300, alto: 96, quien: L.TRAJES.amigo[0]}), de: [260, 690, 2.0], a: [420, 690, 2.0],
        sub: [["Uno se llamaba", 150, 1300], ["“el Canal de Parto”.", 1300, 3550, 46, ORO]]},
]);

// ================================================================== 3. JOHN
const conJohn = (f, e = 1.3) => [...L.afuera({fin: f}), {nombre: "john", en: [250, 1170], escala: e, partes: L.espeleo("j", L.TRAJES.john, {fin: f})}];
guarda(3, "3. John", [
    {dur: 8400, objs: (f) => conJohn(f), de: [300, 1010, 1.5], a: [280, 1020, 1.6],
        alto: [["John Edward Jones", 200, 8200, 38, "#ffffff"], ["26 años", 1000, 8200, 32, ORO, 0.18]],
        sub: [["John Jones tenía veintiséis años.", 200, 2800], ["Estudiaba medicina, estaba casado,\ntenía una hija\ny esperaba otro bebé.", 2900, 8200]]},
    {dur: 2700, objs: (f) => [...L.afuera({fin: f}), {nombre: "john", en: [282, 1150], escala: 1.15, partes: L.espeleo("j", L.TRAJES.john, {fin: f})},
        {nombre: "josh", en: [446, 1160], escala: 1.1, partes: L.espeleo("h", {...L.TRAJES.josh, brazos: "pecho"}, {fin: f, des: 600})}], de: [360, 955, 1.5], a: [360, 940, 1.4],
        alto: [["24 de noviembre de 2009", 150, 2600, 34]],
        sub: [["Una noche de noviembre de 2009", 150, 2600]]}, 
    {dur: 3400, objs: (f) => L.afuera({fin: f, grupo: true}), de: [360, 900, 1.2], a: [360, 880, 1.35],
        sub: [["entró con su hermano Josh\ny unos amigos.", 100, 3250]]},
]);

// ================================================================== 4. EL ERROR
guarda(4, "4. El error", [
    {dur: 2900, objs: (f) => L.pasaje({fin: f, de: 60, a: 280}), de: [240, 690, 1.9], a: [420, 690, 1.9],
        sub: [["John buscaba el Canal de Parto.", 150, 2750]]},
    {dur: 4300, objs: (f) => L.angosto({fin: f, silueta: false, medida: false, baja: [900, 4100]}), de: [200, 420, 1.6], a: [360, 760, 1.25],
        sub: [["Vio un hueco que se le parecía\ny se metió de cabeza.", 150, 4150]]},
    {dur: 1900, objs: (f) => L.angosto({fin: f, medida: false, luz: 0.5, oscuro: 0.8}), de: [370, 860, 1.6], a: [370, 880, 1.75],
        sub: [["No era ese.", 250, 1800, 50, ORO, 0.5]]},
    {dur: 7300, objs: (f) => L.angosto({fin: f, oscuro: 0.6}), de: [395, 790, 2.1], a: [440, 820, 1.25],
        alto: [["25 × 45 cm", 3800, 7200, 46]],
        sub: [["El pasaje bajaba y se cerraba\nen una curva", 150, 3400], ["de veinticinco por\ncuarenta y cinco centímetros.", 3500, 7150]]},
]);

// ================================================================== 5. ATASCADO
guarda(5, "5. Atascado", [
    {dur: 2800, objs: (f) => L.angosto({fin: f, medida: false, oscuro: 0.6}), de: [380, 880, 2.0], a: [380, 860, 2.2],
        sub: [["Cuando quiso salir, no pudo.", 150, 2650]]},
    {dur: 3900, objs: (f) => L.corte({fin: f, bajan: 0}), de: [330, 800, 1.6], a: [310, 860, 2.4],
        sub: [["Estaba cabeza abajo\ny casi no podía moverse.", 150, 3750]]},
    {dur: 4200, objs: () => lamina1(), de: [380, 560, 1.1], a: [372, 540, 1.25],
        sub: [["Josh solo alcanzaba\na verle los pies.", 400, 4050]]},
]);

// ================================================================== fase 5: ayudas
// reloj grande arriba (dentro de la zona segura)
const RELOJ = (s, a, b) => [s, a, b, 96, ORO, 0.19];
// la luz de John late cada vez mas lento (de un periodo p0 a p1); sin claves despues del fin
const late = (fin, p0, p1, bajo = 0.5) => { const k = []; let t = 0; while (t < fin) { const p = p0 + (p1 - p0) * t / fin; k.push([Math.round(t), 1, "suave"]); if (t + p * 0.45 <= fin) k.push([Math.round(t + p * 0.45), bajo, "suave"]); t += p; } return k; };
// el corte con la luz de John movida (y: [[t, y]]): sube unos centimetros con las poleas y vuelve a caer
const corteCon = (opc, y) => L.corte(opc).map((o) => o.nombre === "luz_john" ? {...o, claves: {...o.claves, y}} : o);
// velo negro que cubre el cuadro (fundidos)
const negro = (n, opacidad) => ({nombre: n, en: [360, 640], rect: [-3000, -3000, 3000, 3000], color: "#020203", borde: T0, claves: {opacidad}});
const T0 = "rgba(0,0,0,0)";

// ================================================================== 6. EL AVISO
guarda(6, "6. El aviso", [
    {dur: 2800, objs: (f) => L.pasaje({fin: f, de: 300, a: 520, quien: L.TRAJES.josh}), de: [420, 690, 1.9], a: [600, 690, 1.9],
        sub: [["Josh salió a pedir ayuda.", 150, 2650]]},
    {dur: 4300, objs: (f) => L.afuera({fin: f, rescate: true}), de: [360, 880, 1.1], a: [360, 850, 1.2],
        alto: [["24 de noviembre · 21:00", 200, 4200, 34]],
        sub: [["Esa noche llegaron\nlos primeros rescatistas.", 200, 4150]]},
    {dur: 5200, objs: (f) => L.corte({fin: f, bajan: 8, t0: 200, vel: 0.12}), de: [360, 640, 1], a: [345, 740, 1.35],
        sub: [["Llegar hasta John llevaba horas\nde arrastrarse por la roca.", 200, 5050]]},
]);

// ================================================================== 7. LAS HORAS
guarda(7, "7. Las horas", [
    {dur: 3600, objs: (f) => L.angosto({fin: f, medida: false, oscuro: 0.6}), de: [390, 850, 2.1], a: [390, 850, 2.35],
        alto: [RELOJ("4 h", 300, 3500)],
        sub: [["Pasaron las horas.", 300, 3400]]},
    {dur: 9400, objs: (f) => L.corte({fin: f, bajan: 6, quietas: true, john: late(f, 1100, 2600)}), de: [330, 800, 1.8], a: [312, 860, 2.3],
        alto: [RELOJ("10 h", 100, 4500), RELOJ("16 h", 4700, 9300)],
        sub: [["Cabeza abajo, la sangre\nse le iba a la cabeza", 200, 4500], ["y al corazón le costaba\ncada vez más.", 4700, 9200]]},
]);

// ================================================================== 8. LAS POLEAS
const SUBE = 878;   // cuanto sube la luz de John (y en el corte; abajo esta en 904)
guarda(8, "8. Las poleas", [
    {dur: 5600, objs: (f) => L.poleas({fin: f, tira: [[0, 0], [1500, 0], [f, 0.2]]}), de: [360, 660, 1], a: [360, 640, 1.06],
        sub: [["Perforaron la roca y armaron\nun sistema de cuerdas y poleas.", 200, 5450]]},
    {dur: 2600, objs: (f) => L.poleas({fin: f, tira: [[0, 0.2], [f, 1]]}), de: [360, 640, 1.06], a: [360, 620, 1.1],
        sub: [["Lo movieron.", 200, 2450, 46]]},
    {dur: 4200, objs: (f) => corteCon({fin: f, bajan: 6, quietas: true}, [[0, 904, "suave"], [2600, SUBE]]), de: [312, 880, 2.4], a: [306, 870, 2.6],
        sub: [["Por un momento,\ncreyeron que lo sacaban.", 200, 4050]]},
    {dur: 2600, objs: (f) => L.poleas({fin: f, tira: [[0, 1], [700, 1], [900, 0.88], [1150, 0.1]]}), de: [360, 620, 1.1], a: [360, 640, 1.1],
        sub: [["Entonces el equipo falló,", 200, 2450]]},
    {dur: 5600, objs: (f) => corteCon({fin: f, bajan: 6, quietas: true}, [[0, SUBE], [350, 904]]), de: [306, 870, 2.6], a: [312, 860, 2.2],
        sub: [["y John volvió a quedar\ndonde estaba.", 500, 3800]]},   // despues, silencio
]);

// ================================================================== 9. LA MUERTE
const APAGA = 8800;   // la luz de John se apaga con "John murió."
guarda(9, "9. La muerte", [
    {dur: 3800, objs: (f) => L.afuera({fin: f, rescate: true}), de: [360, 860, 1.2], a: [360, 850, 1.28],
        alto: [RELOJ("22 h", 200, 3700)],
        sub: [["Siguieron intentándolo\ntoda la noche.", 200, 3650]]},
    {dur: 13000, objs: (f) => L.corte({fin: f, bajan: 6, quietas: true, john: [...late(APAGA - 600, 2400, 3200, 0.6), [APAGA, 1, "suave"], [APAGA + 1600, 0]]}),
        de: [330, 790, 1.8], a: [310, 860, 2.3],
        alto: [RELOJ("27 h", 200, 12800)],
        sub: [["Cerca de la medianoche\ndel veinticinco de noviembre,", 200, 4300], ["unas veintisiete horas después\nde quedar atrapado,", 4400, 8500], ["John murió.", 8800, 11600, 46]]},
]);

// ================================================================== 10. LA TUMBA
// el derrumbe: piedras angulosas que caen y tapan el pasaje donde estaba John (en el corte; John en [300, 904]).
// Cada piedra lleva un contorno oscuro debajo para que no se lave con la acuarela (regla 30).
const PIEDRAS = [[300, 902, 15, 1], [288, 884, 12, 2], [312, 880, 13, 3], [298, 864, 14, 4], [318, 856, 10, 5], [284, 860, 10, 6], [304, 842, 12, 7], [292, 912, 9, 8], [314, 908, 9, 9]];
const COLP = ["#6a5442", "#4e3e2e", "#76604a", "#5a4836"];
const piedra = (n, [x0, y, r0, sem]) => { const x = 300 + (x0 - 300) * 1.5, r = r0 * 1.4; const pts = Array.from({length: 6}, (_, k) => { const a = k * 1.047 + 0.4 * Math.sin(sem * 7 + k), rr = r * (0.75 + 0.25 * Math.sin(sem * 3 + k * 2)); return [Math.round(x + rr * Math.cos(a)), Math.round(y + rr * 0.85 * Math.sin(a))]; });
    return [{nombre: n + "o", poligono: pts.map(([px, py]) => [Math.round(x + (px - x) * 1.22), Math.round(y + (py - y) * 1.22)]), color: "#140e0a", borde: T0}, {nombre: n, poligono: pts, color: COLP[sem % 4], borde: T0}]; };
const derrumbe = (a, b) => ({nombre: "derrumbe", en: [0, 0], claves: {opacidad: [[0, 0], [a, 0, "suave"], [a + 250, 1]], y: [[0, -40], [a, -40, "suave"], [b, 0]]},
    partes: PIEDRAS.flatMap((p, i) => piedra("dp" + i, p))});
guarda(10, "10. La tumba", [
    {dur: 9600, objs: (f) => [...L.corte({fin: f, bajan: 6, quietas: true, john: [[0, 0]]}).map((o) => /^re\d/.test(o.nombre) ? {...o, claves: {...o.claves, opacidad: [[0, 0.95], [3200, 0.95], [4400, 0]]}} : o),
        derrumbe(6800, 7700)], de: [320, 840, 2.2], a: [322, 785, 1.85],
        sub: [["Sacarlo ponía en peligro\na los rescatistas.", 200, 3400], ["Su familia aceptó dejarlo ahí.", 3500, 6600], ["Derrumbaron el pasaje,", 6800, 9450]]},
    {dur: 3600, objs: (f) => L.afuera({fin: f, sello: true}), de: [360, 790, 1.8], a: [360, 780, 2.0],
        sub: [["sellaron la cueva con concreto", 150, 3450]]},
    {dur: 8400, objs: (f) => [...L.afuera({fin: f, tarde: true, sello: true}), negro("fin", [[0, 0], [6600, 0, "suave"], [f, 1]])], de: [380, 780, 1.6], a: [440, 760, 2.4],
        sub: [["y pusieron una placa.", 200, 2700], ["Nutty Putty\nes hoy su tumba.", 2900, 6500, 44]]},
]);
