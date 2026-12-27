// Fase C de planeacion_mejoras_animacion.md: movimiento procedural (oscilar, ruido, parpadeo),
// expresiones, mirada y cintas (Organico.js). Sin base de datos.
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Organico} = await cargarMotor();

function motor(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "x");
    m.asegurarCamara();
    m.gestion_grupos_originales.procesarPosicionFinalFiguras();
    m.reseteoMovGrupos();
    m.procesandoEventos();
    return {m, r};
}
function en(m, t) {
    m._t_forzado = t / 1000;
    try { m.procesandoEventos(); } finally { m._t_forzado = null; }
    m.gestion_grupos.procesarPosicionFinalFiguras();
    return (n) => m.gestion_grupos.grupos_figuras.find((x) => x.nombre === n);
}
const cerca = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} lejos de ${b}`);
const tr = (g) => ({rotacion: 0, escala_x: 1, escala_y: 1, ...(g.transformacion || {})});

// una cara: cabeza, dos ojos con pupila (parpadeo), cejas y boca con formas; un pecho que respira
const cara = (extra = {}) => ({nombre: "ana", en: [400, 400], circulo: {r: 60}, color: "#f2c9a0",
    oscilar: {prop: "y", amp: 4, periodo: 2000},
    partes: [
        {nombre: "ojo_i", en: [-22, -10], circulo: {r: 10}, color: "#fff", pivote: [0, 0], parpadeo: {cada: 1000, duracion: 200, semilla: 3},
            partes: [{nombre: "pupila_i", circulo: {r: 4}, color: "#222"}]},
        {nombre: "ojo_d", en: [22, -10], circulo: {r: 10}, color: "#fff", pivote: [0, 0],
            partes: [{nombre: "pupila_d", circulo: {r: 4}, color: "#222"}]},
        {nombre: "ceja_i", en: [-22, -28], rect: [-10, -2, 10, 2], color: "#432", pivote: [0, 0],
            expresiones: {sorpresa: {y: -6}, enojado: {rotacion: 15}}},
        {nombre: "boca", en: [0, 25], poligono: [[-14, 0], [0, 2], [14, 0], [0, 4]], color: "#a33",
            formas: {sonrisa: {poligono: [[-16, -4], [0, 8], [16, -4], [0, 12]]}},
            expresiones: {feliz: "sonrisa", sorpresa: {escala_y: 2}}, pivote: [0, 0]},
    ], ...extra});

const escena = (objetos, extra = {}) => ({tipo: "escena", nombre: "Organico", duracion: 6000, objetos, ...extra});

test("oscilar: suma un seno a la propiedad, sin acumular de un cuadro al otro", () => {
    const {m} = motor(escena([cara()]));
    cerca(en(m, 0)("ana").cy, 400);
    cerca(en(m, 500)("ana").cy, 404);       // un cuarto de periodo: +amp
    cerca(en(m, 1500)("ana").cy, 396);
    for (let i = 0; i < 5; i++) en(m, 500);
    cerca(en(m, 500)("ana").cy, 404);
});

test("oscilar y ruido sobre claves: se suman a lo que dicen las claves", () => {
    const def = escena([{nombre: "caja", en: [100, 100], rect: [-5, -5, 5, 5], color: "#000", pivote: [0, 0],
        claves: {rotacion: [[0, 0], [1000, 90]]}, oscilar: {prop: "rotacion", amp: 10, periodo: 4000}, ruido: {prop: "x", amp: 3, semilla: 7}}]);
    const {m} = motor(def);
    const g = en(m, 1000)("caja");
    cerca(tr(g).rotacion, 90 + 10);
    const r = Organico.ruidoEn(1000, 1, 7) * 3;
    cerca(g.cx, 100 + r);
    assert.ok(Math.abs(r) <= 3);
});

test("ruido: suave (sin saltos) y entre -1 y 1", () => {
    let prev = Organico.ruidoEn(0, 2, 5), max = 0;
    for (let t = 10; t < 5000; t += 10) {
        const v = Organico.ruidoEn(t, 2, 5);
        assert.ok(v >= -1 && v <= 1);
        max = Math.max(max, Math.abs(v - prev));
        prev = v;
    }
    assert.ok(max < 0.1, `salto de ${max}`);
});

test("parpadeo: a ratos aplasta escala_y y vuelve a 1; el momento depende de la semilla", () => {
    const p = {cada: 1000, duracion: 200, semilla: 3};
    const vals = Array.from({length: 600}, (_, i) => Organico.parpadeoEn(p, i * 10));
    assert.ok(vals.filter((v) => v < 0.2).length >= 6, "parpadea varias veces en 6 s");
    assert.ok(vals.filter((v) => v === 1).length > 400, "casi siempre abierto");
    const otra = Array.from({length: 600}, (_, i) => Organico.parpadeoEn({...p, semilla: 4}, i * 10));
    assert.notDeepEqual(vals, otra);
    // en el motor: el ojo izquierdo se cierra en algun momento del primer segundo, el derecho no
    const {m} = motor(escena([cara()]));
    let min = 1;
    for (let t = 0; t < 1000; t += 20) min = Math.min(min, tr(en(m, t)("ojo_i")).escala_y);
    assert.ok(min < 0.3);
    cerca(tr(en(m, 500)("ojo_d")).escala_y, 1);
});

test("expresiones: forma y desplazamientos, con paso suave; neutra vuelve al reposo", () => {
    const {m} = motor(escena([cara({expresion: [[0, null], [1000, "feliz", 400], [3000, "sorpresa", 0], [4000, null, 200]]})]));
    const boca0 = JSON.stringify(en(m, 500)("boca").lista_figuras);
    const sonrisa = en(m, 2000)("boca").lista_figuras;
    assert.notEqual(JSON.stringify(sonrisa), boca0);
    // a mitad del paso, entre las dos
    const medio = en(m, 1200)("boca").lista_figuras[0].atributos.y1;
    const a = JSON.parse(boca0)[0].atributos.y1, b = sonrisa[0].atributos.y1;
    assert.ok(medio > Math.min(a, b) && medio < Math.max(a, b));
    // sorpresa: ceja sube 6, boca escala_y 2 (sin paso: ms 0)
    let g = en(m, 3000);
    cerca(g("ceja_i").cy, -28 - 6); cerca(tr(g("boca")).escala_y, 2);
    // neutra
    g = en(m, 4500);
    cerca(g("ceja_i").cy, -28); cerca(tr(g("boca")).escala_y, 1);
    assert.equal(JSON.stringify(g("boca").lista_figuras), boca0);
});

test("mirada: las pupilas se corren hacia el objetivo hasta su radio y vuelven con null", () => {
    const def = escena([cara({mirar_a: [[0, "pelota"], [3000, null]], mirar_ojos: {pupila_i: 5, pupila_d: 5}, mirar_mezcla: 0, oscilar: undefined}),
        {nombre: "pelota", en: [900, 400], circulo: {r: 10}, color: "#08f"}]);
    const {m} = motor(def);
    let g = en(m, 1000);
    cerca(g("pupila_i").cx, 5, 0.05); cerca(g("pupila_i").cy, 0, 0.15);   // (la pelota esta 10 px mas abajo que el ojo)
    cerca(g("pupila_d").cx, 5, 0.05);
    g = en(m, 3500);
    cerca(g("pupila_i").cx, 0); cerca(g("pupila_i").cy, 0);
    // un punto arriba a la izquierda
    const m2 = motor(escena([cara({mirar_a: [[0, [0, 0]]], mirar_ojos: {pupila_i: 5}, oscilar: undefined})])).m;
    g = en(m2, 1000);
    assert.ok(g("pupila_i").cx < 0 && g("pupila_i").cy < 0);
    cerca(Math.hypot(g("pupila_i").cx, g("pupila_i").cy), 5, 0.05);
});

test("cinta: banda entre hombro, codo y mano que sigue a las articulaciones", () => {
    const brazo = {nombre: "cuerpo", en: [300, 300], rect: [-20, -40, 20, 40], color: "#36c", partes: [
        {nombre: "hombro", en: [0, -30], circulo: {r: 2}, color: "#000", pivote: [0, 0], claves: {rotacion: [[0, 0], [1000, 60]]}, partes: [
            {nombre: "codo", en: [0, 50], circulo: {r: 2}, color: "#000", pivote: [0, 0], claves: {rotacion: [[0, 0], [1000, 60]]}, partes: [
                {nombre: "mano", en: [0, 45], circulo: {r: 2}, color: "#000"}]}]},
        {nombre: "brazo", color: "#f2c9a0", cinta: {puntos: ["hombro", "codo", "mano"], grosor: [18, 14, 10]}},
    ]};
    const {m, r} = motor(escena([brazo]));
    const g0 = r.resultado.grupos_figuras.find((g) => g.nombre === "brazo");
    assert.equal(g0.lista_figuras.length, Organico.PUNTOS_CINTA);
    const caja = (g) => {
        const xs = g.lista_figuras.map((f) => f.atributos.cx), ys = g.lista_figuras.map((f) => f.atributos.cy);
        return {x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)};
    };
    let b = caja(en(m, 0)("brazo"));
    cerca(b.y0, -30 - 9, 1.5); cerca(b.y1, -30 + 95 + 5, 1.5);     // del hombro (y -30) a la mano (y +65), con las tapas
    b = caja(en(m, 1000)("brazo"));
    assert.ok(b.x0 < -60, "al doblar el brazo, la mano va hacia la izquierda");
    assert.equal(en(m, 1000)("brazo").lista_figuras.length, Organico.PUNTOS_CINTA);
});

test("determinismo: cualquier instante da lo mismo sin importar el orden", () => {
    const def = escena([cara({expresion: [[0, "feliz"], [2000, "sorpresa", 300]], mirar_a: [[0, "pelota"]], mirar_ojos: {pupila_i: 5, pupila_d: 5},
        ruido: {prop: "rotacion", amp: 3, semilla: 2}, pivote: [0, 0]}),
        {nombre: "pelota", en: [100, 100], circulo: {r: 10}, color: "#08f", claves: {x: [[0, 100], [6000, 900]]}}]);
    const {m} = motor(def);
    const foto = (t) => { const g = en(m, t); return JSON.stringify(["ana", "boca", "ceja_i", "pupila_i", "ojo_i"].map((n) => [g(n).cx, g(n).cy, g(n).transformacion, g(n).lista_figuras])); };
    const a = foto(2150), b = foto(4321);
    foto(100); foto(5900); foto(2150);
    assert.equal(foto(2150), a);
    assert.equal(foto(4321), b);
});

test("ida y vuelta por el descompilador y errores claros", () => {
    const def = escena([cara({expresion: [[0, "feliz", 300]], mirar_a: [[0, "pelota"], [2000, [10, 20]]], mirar_ojos: {pupila_i: 5}, mirar_mezcla: 100}),
        {nombre: "pelota", en: [100, 100], circulo: {r: 10}, color: "#08f"},
        {nombre: "cuerpo", en: [300, 300], rect: [-20, -40, 20, 40], color: "#36c", partes: [
            {nombre: "h", en: [0, -30], circulo: {r: 2}, color: "#000"}, {nombre: "m", en: [0, 30], circulo: {r: 2}, color: "#000"},
            {nombre: "pierna", color: "#000", cinta: {puntos: ["h", ["m", [0, 5]]], grosor: 10}}]}]);
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const {def: vuelta} = Descompilador.descompilar(r.resultado);
    const ana = vuelta.objetos.find((o) => o.nombre === "ana");
    assert.deepEqual(ana.expresion, [[0, "feliz", 300]]);
    assert.deepEqual(ana.mirar_a, [[0, "pelota"], [2000, [10, 20]]]);
    assert.deepEqual(ana.mirar_ojos, {pupila_i: 5});
    assert.equal(ana.mirar_mezcla, 100);
    assert.deepEqual(ana.oscilar, {prop: "y", amp: 4, periodo: 2000});
    const partes = (o) => [o, ...(o.partes || []).flatMap(partes)];
    const todas = vuelta.objetos.flatMap(partes);
    assert.deepEqual(todas.find((p) => p.nombre === "boca").expresiones, {feliz: {forma: "sonrisa"}, sorpresa: {escala_y: 2}});
    assert.deepEqual(todas.find((p) => p.nombre === "ojo_i").parpadeo, {cada: 1000, duracion: 200, semilla: 3});
    const pierna = todas.find((p) => p.nombre === "pierna");
    assert.deepEqual(pierna.cinta, {puntos: ["h", ["m", [0, 5]]], grosor: 10});
    assert.equal(pierna.poligono, undefined);
    // y se vuelve a compilar igual
    const r2 = Compilador.compilar(vuelta, () => null, () => null);
    assert.deepEqual(r2.errores, []);

    const err = (o) => Compilador.compilar(escena([o]), () => null, () => null).errores.join(" | ");
    assert.match(err({nombre: "a", rect: [0, 0, 1, 1], oscilar: {prop: "giro", amp: 1, periodo: 100}}), /prop "giro" desconocida/);
    assert.match(err({nombre: "a", rect: [0, 0, 1, 1], partes: [{nombre: "b", rect: [0, 0, 1, 1], expresiones: {feliz: "sonrisa"}}]}), /no tiene la forma "sonrisa"/);
    assert.match(err({nombre: "a", rect: [0, 0, 1, 1], mirar_a: [[0, "nadie"]], mirar_ojos: {a: 3}}), /no existe "nadie"|no es una parte/);
    assert.match(err({nombre: "a", rect: [0, 0, 1, 1], mirar_a: [[0, [1, 1]]]}), /necesita mirar_ojos/);
    assert.match(err({nombre: "a", rect: [0, 0, 1, 1], partes: [{nombre: "c", cinta: {puntos: ["x", "y"]}}]}), /no existe el grupo "x"/);
});

test("peso: una respiracion y parpadeo procedurales pesan mucho menos que horneados cada 50 ms", () => {
    const proc = escena([cara({oscilar: {prop: "y", amp: 4, periodo: 2000}})], {duracion: 60000});
    const horneada = escena([cara({oscilar: undefined, claves: {y: Array.from({length: 1200}, (_, i) => [i * 50, 400 + 4 * Math.sin(2 * Math.PI * i * 50 / 2000)])}})], {duracion: 60000});
    const peso = (d) => JSON.stringify(Compilador.compilar(d, () => null, () => null).resultado).length;
    const base = peso(escena([cara({oscilar: undefined})], {duracion: 60000}));
    assert.ok(peso(horneada) - base > 100 * (peso(proc) - base), `horneada ${peso(horneada) - base} vs procedural ${peso(proc) - base}`);
});
