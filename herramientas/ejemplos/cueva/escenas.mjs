// Fases 4 y 5: escenas 2 a 10 de "Trece" (la 1 es gancho.mjs). Escribe escena_2.json ... escena_10.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2} from "./mundo.mjs";
import {luz, buzoNada, vaiven} from "./figuras.mjs";
import * as Lu from "./lugares.mjs";
import * as Tr from "./tramos.mjs";
import {montar} from "./montar.mjs";
import {ponerVoz} from "./voz.mjs";
import {ambiente} from "./ambiente.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const T = (texto, desde, hasta, fy, tamano = 34, color = "#ffffff", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(2,5,12,0.95)", resplandor: 12, ...extra});
const ORO = "#ffd27a", SUB = 0.75, ALTO = 0.125;
// en cada plano: sub = lo que dice el narrador; alto = dato en pantalla. [texto, desde, hasta, tamaño?, color?] con tiempos del plano
const textos = (p, t) => [...(p.sub || []).map(([s, a, b, n = 36, c, y = SUB]) => T(s, t + a, t + b, y, n, c, {_sub: true})), ...(p.alto || []).map(([s, a, b, n = 34, c = ORO, y = ALTO, x = 0.5]) => T(s, t + a, t + b, y, n, c, {en: {cuadro: [x, y]}}))];
const guarda = (n, nombre, planos) => { const {escena, inicios} = montar(nombre, planos, {dialogos: textos});
    const subs = escena.dialogos.filter((d) => d._sub), v = ponerVoz(n, subs, {duracion: escena.duracion, cortes: inicios.slice(1)});
    subs.forEach((d) => delete d._sub); escena.sonidos = [...v.clips, ...ambiente(n, inicios, escena.duracion)]; escena.sonido = "lleva"; v.avisos.forEach((a) => console.log("  AVISO", n, a));
    const j = JSON.stringify(escena); fs.writeFileSync(path.join(DIR, `escena_${n}.json`), j); console.log(`escena_${n}.json`, Math.round(j.length / 1024), "KB", escena.duracion, "ms; voz hasta", v.fin, "; planos:", inicios.join(" ")); };

// ================================================================== 2. LAS BICICLETAS
guarda(2, "2. Las bicicletas", [
    {dur: 7600, objs: (f) => Lu.entrada().flatMap((o) => o.nombre === "matas" ? [...Lu.fila13(0, f + 900), o] : [o]), de: [360, 640, 1], a: [362, 760, 1.3],
        alto: [["23 de junio de 2018", 200, 3000, 40], ["12 niños de 11 a 16 años\ny su entrenador, de 25", 3200, 7400, 34]],
        sub: [["Nueve días antes,", 200, 1600], ["doce niños de un equipo de fútbol\ny su entrenador", 1600, 4700], ["entraron a explorar una cueva.", 4700, 7400]]},
    {dur: 2900, objs: (f) => Tr.desdeDentro({fin: f}), de: [363, 760, 1.12], a: [363, 740, 1], sub: [["Pensaban quedarse una hora.", 150, 2700]]},
    {dur: 2900, objs: (f) => Tr.desdeDentro({fin: f, gente: false, oscurece: [[0, 0.1, "suave"], [1500, 1]], llueve: [[0, 0, "suave"], [900, 0.85]], agua: [[0, 0.02], [700, 0.05], [f, 1]]}), de: [363, 740, 1], a: [363, 800, 1.1], sub: [["Entonces llovió.", 300, 2700, 46, ORO]]},
    {dur: 4400, objs: () => Lu.entrada({noche: [[0, 0.3, "suave"], [3000, 0.72]], llueve: [[0, 0.75]], arroyo: [[0, 0.5, "suave"], [2400, 1]]}), de: [300, 850, 1.45], a: [340, 760, 1.12], sub: [["Afuera solo quedaron\nsus bicicletas.", 300, 4100, 38]]},
]);

// ================================================================== 3. EL AGUA
// trece luces que van de xa a xb por el tunel; se amontonan un poco
const huyen = (t0, dur, xa, xb) => Array.from({length: 13}, (_, i) => { const K = {x: [], y: []}, d = (i % 7) * 9 - 27, s = i > 6 ? 5 : -3;
    for (let u = 0; u <= 1.001; u += 0.05) { const v = u * u * (3 - 2 * u), x = xa + d + (xb - xa) * v, t = Math.round(t0 + i * 45 + dur * u); K.x.push([t, r2(x), "lineal"]); K.y.push([t, r2(Lu.tunelY(x) + s * (x > 560 ? 0.6 : 1)), "lineal"]); }
    return {en: [xa + d, Lu.tunelY(xa + d)], claves: K, r: 13}; });
// rayitas que miden el tunel desde la repisa hasta la entrada
const medida = (t0, dur) => Array.from({length: 30}, (_, i) => { const x = 566 - i * 18.6, t = Math.round(t0 + dur * i / 29), y = Lu.tunelY(x) - 34; return {nombre: "me" + i, en: [r2(x), r2(y)], pivote: [0, 0], circulo: {r: 3.4, lados: 10}, color: ORO, borde: "rgba(0,0,0,0)", claves: {opacidad: [[0, 0, "mantener"], [t, 0, "salir"], [t + 140, 1]]}}; });
guarda(3, "3. El agua", [
    {dur: 4300, objs: () => Lu.montana({agua: [[0, 990], [700, 984], [2300, 962], [4000, 884]], luces: huyen(250, 1900, 300, 520)}), de: [300, 800, 1.5], a: [370, 800, 1.5], sub: [["El agua les cerró la salida.", 250, 4000]]},
    {dur: 3400, objs: (f) => Tr.pasillo({fin: f}), de: [363, 780, 1.1], a: [363, 760, 1.22], sub: [["Retrocedieron\ncada vez más,", 150, 3200]]},
    {dur: 5300, objs: () => [...Lu.montana({agua: [[0, 872], [5000, 852]], luces: Lu.LUCES13.map((en) => ({en, claves: {opacidad: [[0, 1]]}, r: 13}))}), ...medida(1300, 2200)], de: [560, 800, 2.6], a: [360, 690, 1],
        claves_cam: {x: [[0, 560, "suave"], [900, 560, "suave"], [3500, 360, "suave"], [5300, 360]], y: [[0, 790, "suave"], [900, 790, "suave"], [3500, 700, "suave"], [5300, 690]], zoom: [[0, 2.5, "suave"], [900, 2.4, "suave"], [3500, 1.02, "suave"], [5300, 1]]},
        alto: [["~4 km desde la entrada", 3200, 5200, 42, ORO, 0.47]], sub: [["hasta una repisa", 100, 1500], ["a unos cuatro kilómetros\nde la entrada.", 1500, 5000]]},
]);

// ================================================================== 4. NUEVE DIAS
const D = [5200, 4600, 7400], dias = (a, b, t0, t1) => Array.from({length: b - a + 1}, (_, i) => { const p = (t1 - t0) / (b - a + 1); return [`Día ${a + i}`, Math.round(t0 + i * p), Math.round(t0 + (i + 1) * p), 54]; });
guarda(4, "4. Nueve días", [
    {dur: D[0], objs: (f) => Tr.repisaApaga({fin: f, apaga: [700, 4300]}), de: [370, 640, 1], a: [400, 540, 1.22], alto: dias(1, 3, 0, D[0]), sub: [["No tenían comida.", 1200, 4400, 42]]},
    {dur: D[1], objs: (f) => Tr.manos({fin: f}), de: [350, 590, 1.08], a: [350, 680, 1.2], alto: dias(4, 5, 0, D[1]), sub: [["Bebían el agua que goteaba\nde las paredes.", 250, 4300, 36, "#ffffff", 0.82]]},
    {dur: D[2], objs: (f) => Tr.repisaMedita({fin: f}), de: [360, 620, 1], a: [360, 640, 1.32], alto: dias(6, 9, 0, D[2]), sub: [["El entrenador, que había sido\nnovicio budista,", 200, 3300], ["les enseñó a meditar", 3300, 5100, 40, ORO], ["para no perder la calma.", 5100, 7200]]},
]);

// ================================================================== 5. AFUERA
guarda(5, "5. Afuera", [
    {dur: 6000, objs: (f) => Lu.rescate(f, {noche: [[0, 0.3, "suave"], [1600, 0.3, "suave"], [4200, 0.86]]}), de: [360, 700, 1.15], a: [360, 660, 1],
        claves_cam: {x: [[0, 170, "suave"], [1700, 200, "mantener"], [1701, 360, "suave"], [6000, 360]], y: [[0, 1010, "suave"], [1700, 980, "mantener"], [1701, 720, "suave"], [6000, 650]], zoom: [[0, 1.9, "suave"], [1700, 1.75, "mantener"], [1701, 1.2, "suave"], [6000, 1]]},
        alto: [["Bombas de agua\ndía y noche", 1900, 5800, 40]], sub: [["Afuera, gente de todo el mundo", 250, 2700], ["sacaba agua día y noche.", 2700, 5700]]},
    {dur: 6000, objs: (f) => Lu.arrozales({fin: f, agua: [[0, 0], [700, 0], [3600, 1]]}), de: [420, 900, 1.3], a: [385, 730, 1.08], sub: [["Muchos campesinos dejaron", 250, 2500], ["que inundara sus arrozales.", 2500, 5600]]},
]);

// ================================================================== 6. LAS CARTAS
const quietas = (op = [[0, 1]], cuales = Lu.LUCES13) => cuales.map((en) => ({en, claves: {opacidad: op}, r: 13}));
// hojas que recorren el tunel de xa a xb
const hojas = (n, cuantas, t0, paso, dur, xa, xb) => Array.from({length: cuantas}, (_, i) => { const K = {x: [], y: [], rotacion: []}, a = t0 + i * paso;
    for (let u = 0; u <= 1.001; u += 0.05) { const x = xa + (xb - xa) * u, t = Math.round(a + dur * u); K.x.push([t, r2(x), "lineal"]); K.y.push([t, r2(Lu.tunelY(x) - 2), "lineal"]); K.rotacion.push([t, r2(12 * Math.sin(u * 14 + i)), "lineal"]); }
    K.opacidad = [[0, 0, "mantener"], [a, 1]];
    return {nombre: n + i, en: [xa, Lu.tunelY(xa)], pivote: [0, 0], claves: K, partes: [{nombre: n + i + "h", circulo: {r: 24, lados: 18}, color: "#fff0cc", borde: "rgba(0,0,0,0)", mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: 24, colores: [[0, "rgba(255,236,190,0.6)"], [1, "rgba(255,220,150,0)"]]}}, {nombre: n + i + "p", poligono: [[-8, -11], [8, -11], [8, 11], [-8, 11]], color: "#f8f1de", borde: "rgba(0,0,0,0)"}, {nombre: n + i + "l", poligono: [[-5, -5], [5, -5], [5, -3], [-5, -3]], color: "#2b3f73", borde: "rgba(0,0,0,0)"}, {nombre: n + i + "m", poligono: [[-5, 1], [4, 1], [4, 3], [-5, 3]], color: "#2b3f73", borde: "rgba(0,0,0,0)"}]}; });
guarda(6, "6. Las cartas", [
    {dur: 4400, objs: (f) => { const t = Lu.tunel({fin: f, avanza: 900, sem: 5}), b = (n, x, y, e, d) => ({nombre: n, en: [x, y], pivote: [0, 0], escala: e, claves: {x: [[0, x - 130, "suave"], [f, x + 50]], y: vaiven(y - 8, y + 10, 2600 + d, f), rotacion: vaiven(-2, 3, 3100 + d, f)}, partes: buzoNada(n + "_", {fin: f})}); return [...t.atras, b("ba", 250, 610, 0.72, 500), b("bb", 420, 720, 1.02, 0), Lu.burbujeo("bu", 540, 690, f, 2), ...t.delante]; }, de: [360, 660, 1.05], a: [385, 665, 1.2],
        alto: [["2 de julio", 100, 4300, 50]], sub: [["Al noveno día,", 150, 1500, 42, ORO], ["dos buzos llegaron por fin\nhasta ellos.", 1500, 4300, 40]]},
    {dur: 7000, objs: (f) => Tr.llegan({fin: f}), de: [360, 660, 1.2], a: [360, 650, 1], alto: [["—¿Cuántos son?\n—Trece.", 400, 2500, 36, "#ffffff"]], sub: [["Pero encontrarlos\nno era salvarlos.", 300, 2900, 38, "#ffffff", 0.655], ["Ninguno sabía bucear,", 2900, 4400, 40, "#ffffff", 0.665], ["y venía más lluvia.", 4400, 6100, 40, "#ffffff", 0.665]]},
    {dur: 4400, objs: (f) => Tr.escribe({fin: f}), de: [360, 600, 1], a: [350, 620, 1.14], alto: [["6 de julio", 100, 4300, 50]], sub: [["Cuatro días después,", 150, 1700, 40, ORO], ["los niños escribieron\na sus casas:", 1700, 4300, 38]]},
    {dur: 2500, objs: () => [...Lu.montana({agua: [[0, 884]], luces: quietas()}), ...hojas("hj", 5, 100, 190, 1500, 560, 20)], de: [400, 800, 1.35], a: [250, 800, 1.35], alto: [["Los buzos llevaron las cartas", 100, 2400, 34]], sub: [["no se preocupen.", 100, 2400, 46, ORO]]},
    {dur: 5500, objs: (f) => Lu.padres({fin: f}), de: [360, 700, 1.05], a: [350, 800, 1.38], sub: [["El entrenador pidió perdón.", 150, 2200, 38], ["Los padres le contestaron:", 2200, 3800, 38], ["no te culpes.", 3800, 5400, 50, ORO]]},
]);

// ================================================================== 7. SAMAN
guarda(7, "7. Saman", [
    {dur: 6400, objs: (f) => { const t = Lu.tunel({fin: f, avanza: 1100, sem: 3}); return [...t.atras, {nombre: "buzo", en: [330, 660], pivote: [0, 0], escala: 1.2, claves: {x: [[0, 290, "suave"], [f, 430]], y: vaiven(654, 674, 2600, f), rotacion: vaiven(-2, 3, 3300, f)}, partes: buzoNada("z", {fin: f, carga: "tanques"})}, ...t.delante]; }, de: [360, 660, 1.05], a: [385, 660, 1.2],
        alto: [["Saman Kunan", 300, 6200, 50, ORO, 0.12], ["exbuzo de la marina · voluntario", 900, 6200, 28, "#ffffff", 0.175]], sub: [["Saman Kunan,\nexbuzo de la marina,", 150, 2700], ["fue a dejar tanques de aire\nen el camino.", 2700, 6200]]},
    {dur: 4900, objs: (f) => Tr.seApaga({fin: f, t: 3500}), de: [380, 680, 1.15], a: [340, 670, 1.05], sub: [["Al volver,\nse quedó sin aire.", 300, 3300, 40]]},
    {dur: 4700, objs: () => Lu.montana({agua: [[0, 872]], llueve: [[0, 0.35]], luces: quietas()}), de: [560, 800, 2.5], a: [520, 790, 1.9], alto: [["6 de julio", 200, 4500, 40]], sub: [["Dio su vida\npor ellos.", 300, 4500, 46, "#ffffff", 0.84]]},
]);

// ================================================================== 8. EL PLAN
guarda(8, "8. El plan", [
    {dur: 3600, objs: (f) => Tr.repisaAgua({fin: f, agua: [[0, 896], [f, 862]]}), de: [360, 640, 1], a: [360, 620, 1.12], alto: [["Oxígeno: ~15 %", 200, 3500, 44, ORO, 0.115], ["(lo normal es 21 %)", 200, 3500, 28, "#ffffff", 0.16]], sub: [["Quedaba un plan\nque parecía imposible:", 150, 3400, 38]]},
    {dur: 4400, objs: (f) => Lu.mascara({fin: f, cierra: 1100, pone: 2500}), de: [360, 630, 1], a: [360, 610, 1.12], sub: [["dormirlos", 100, 1300, 46, ORO], ["y sacarlos buceando,", 1300, 2900, 40], ["uno por uno.", 2900, 4300, 44]]},
    {dur: 5300, objs: (f) => Tr.seHunden({fin: f, t: 1900}), de: [360, 700, 1.15], a: [360, 720, 1.05], sub: [["El médico que los durmió", 150, 2300, 38, "#ffffff", 0.15], ["creía que no iba a funcionar.", 2300, 5100, 38, "#ffffff", 0.15]]},
    {dur: 3100, objs: () => Lu.montana({agua: [[0, 880], [3000, 836]], llueve: [[0, 0.95]], luces: quietas()}), de: [470, 780, 1.6], a: [500, 790, 1.85], sub: [["Pero esperar era peor.", 150, 2900, 46, ORO, 0.86]]},
]);

// ================================================================== 9. UNO POR UNO
// cada luz sale de la repisa y recorre el tunel hasta la entrada. Primero salen 4, despues 4, despues 5
const SALEN = [0, 1, 2, 3].map((i) => 150 + i * 330).concat([0, 1, 2, 3].map((i) => 2250 + i * 330), [0, 1, 2, 3, 4].map((i) => 4350 + i * 300)), VIAJE = 900;
const salen = Lu.LUCES13.map(([x, y], i) => { const t0 = SALEN[i], K = {x: [[0, x, "mantener"]], y: [[0, y, "mantener"]]};
    for (let u = 0; u <= 1.001; u += 0.05) { const X = x + (-60 - x) * u * u * (3 - 2 * u), t = Math.round(t0 + VIAJE * u); K.x.push([t, r2(X), "lineal"]); K.y.push([t, r2(u < 0.03 ? y : Lu.tunelY(X)), "lineal"]); }
    return {en: [x, y], claves: K, r: 15}; });
const cuenta = Array.from({length: 13}, (_, i) => { const t = SALEN[i] + VIAJE - 120; return {nombre: "cu" + i, en: [360 + (i - 6) * 42, 262], pivote: [0, 0], mezcla: "suma", claves: {opacidad: [[0, 0.12, "mantener"], [t, 0.12, "salir"], [t + 160, 1]], escala_x: [[0, 0.7, "mantener"], [t, 0.7, "salir"], [t + 160, 1.6, "suave"], [t + 460, 1.1]], escala_y: [[0, 0.7, "mantener"], [t, 0.7, "salir"], [t + 160, 1.6, "suave"], [t + 460, 1.1]]}, partes: luz("cu" + i)}; });
guarda(9, "9. Uno por uno", [
    {dur: 3300, objs: (f) => { const t = Lu.tunel({fin: f, avanza: 620, estrecho: 50, sem: 4}); return [...t.atras, {nombre: "buzo", en: [330, 660], pivote: [0, 0], escala: 1.25, claves: {y: vaiven(652, 670, 2600, f), rotacion: vaiven(-2, 3, 3300, f)}, partes: buzoNada("z", {fin: f, carga: "nino"})}, Lu.burbujeo("bu", 480, 640, f, 3), ...t.delante]; }, de: [350, 670, 1.2], a: [365, 670, 1.32], sub: [["El primero salió respirando.", 200, 3100, 40]]},
    {dur: 7100, objs: () => [...Lu.montana({agua: [[0, 932]], llueve: [[0, 0.2]], luces: salen}), ...cuenta], de: [360, 640, 1], a: [360, 640, 1.05], alto: [["8 de julio: 4", 0, 2200, 54, ORO, 0.13], ["9 de julio: 8", 2200, 4300, 54, ORO, 0.13], ["10 de julio: 13", 4300, 7100, 54, ORO, 0.13]], sub: [["Después otro.", 100, 1500, 40, "#ffffff", 0.83], ["Y otro.", 1500, 2900, 40, "#ffffff", 0.83], ["En tres días\nsalieron los trece.", 3800, 6900, 44, "#ffffff", 0.84]]},
    {dur: 5600, objs: () => Lu.montana({agua: [[0, 930], [900, 930], [5200, 836]], llueve: [[0, 0.5]]}), de: [300, 800, 1.5], a: [380, 800, 1.5], sub: [["Horas más tarde\nfalló la bomba principal,", 150, 2500], ["y la cueva volvió a inundarse.", 2500, 4900]]},
]);

// ================================================================== 10. LAS LUCES
const ALTOS = [[226, 196], [500, 150]];
guarda(10, "10. Las luces", [
    {dur: 7700, objs: (f) => [...Lu.entrada({noche: [[0, 0.9]], bicis: false}), {nombre: "lb", en: [363, 800], pivote: [0, 0], mezcla: "suma", claves: {y: [[0, 806, "suave"], [2600, 800, "suave"], [f, 590]], x: vaiven(359, 367, 3600, f), opacidad: [[0, 0.9, "suave"], [2600, 1, "suave"], [f, 0.55]]}, partes: luz("lb", 2.4)}], de: [363, 700, 1], a: [363, 660, 1.25],
        alto: [["Beirut Pakbara", 1800, 7500, 50, ORO, 0.12], ["buzo · murió en 2019", 2200, 7500, 28, "#ffffff", 0.175]], sub: [["Más de un año después\nmurió otro buzo,", 150, 2700], ["Beirut Pakbara,", 2700, 4100, 40], ["por una infección\nque contrajo en el rescate.", 4100, 7500]]},
    {dur: 11000, de: [360, 720, 1.15], a: [360, 600, 1], claves_cam: {x: [[0, 360]], y: [[0, 730, "suave"], [3400, 715, "suave"], [7400, 590, "suave"], [11000, 584]], zoom: [[0, 1.15, "suave"], [3400, 1.12, "suave"], [7400, 1, "suave"], [11000, 1]]}, objs: (f) => [...Lu.montana({calma: true, corte: false}),
        ...Array.from({length: 13}, (_, i) => ({nombre: "lc" + i, en: [162 + i * 33, r2(850 + 12 * Math.sin(i * 1.7))], mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [150 + i * 110, 0, "salir"], [370 + i * 110, 1]]}, partes: luz("lc" + i, 1.15)})),
        ...ALTOS.map(([x, y], i) => ({nombre: "ls" + i, en: [320 + i * 80, 840], mezcla: "suma", claves: {opacidad: [[0, 0, "mantener"], [3300, 0, "suave"], [3800, 1]], x: [[0, 320 + i * 80, "mantener"], [3500, 320 + i * 80, "suave"], [7400 + i * 250, x]], y: [[0, 840, "mantener"], [3500, 840, "suave"], [7400 + i * 250, y]]}, partes: [{nombre: `ls${i}a`, claves: {opacidad: [[0, 1, "mantener"], [6500, 1, "suave"], [7700 + i * 250, 0]]}, partes: luz("ls" + i, 1.7)}, {nombre: `ls${i}b`, pivote: [0, 0], claves: {opacidad: [[0, 0, "mantener"], [6300, 0, "suave"], [7400 + i * 250, 1]], escala_x: [[0, 0.3, "mantener"], [6300, 0.3, "suave"], [7500 + i * 250, 1.7, "suave"], [8300 + i * 250, 1]], escala_y: [[0, 0.3, "mantener"], [6300, 0.3, "suave"], [7500 + i * 250, 1.7, "suave"], [8300 + i * 250, 1]]}, partes: Tr.estrella(`es${i}_`, 1.15, f, i * 400)}]}))],
        alto: [["Saman Kunan", 8100, 11000, 28, "#ffffff", 0.245, 0.315], ["Beirut Pakbara", 8100, 11000, 28, "#ffffff", 0.21, 0.695]], sub: [["Trece entraron.", 200, 1700, 42, "#ffffff", 0.8], ["Trece salieron.", 1700, 3400, 42, "#ffffff", 0.8], ["Y dos dieron la vida\npor ellos.", 3500, 6500, 42, ORO, 0.81]]},
]);
