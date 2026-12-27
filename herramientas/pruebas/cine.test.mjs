// Fase E2 de planeacion_mejoras_animacion.md: gestos (principios de animacion), estela, movimientos de camara,
// camara en mano, textura de cine y transiciones (Organico.js, Autoria/Estela.js, Autoria/Camara.js, Estilo.js).
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Organico, Estilo} = await cargarMotor();

function motor(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "x");
    m.escena = r.resultado.escena || {};
    m.asegurarCamara();
    m.gestion_grupos_originales.procesarPosicionFinalFiguras();
    m.reseteoMovGrupos();
    m.procesandoEventos();
    return {m, r};
}
function en(m, t) {
    m._t_forzado = t / 1000;
    try { m.procesandoEventos(); } finally { m._t_forzado = null; }
    return (n) => m.gestion_grupos.grupos_figuras.find((x) => x.nombre === n);
}
const cerca = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} lejos de ${b}`);
const escena = (objetos, extra = {}) => ({tipo: "escena", nombre: "Cine", duracion: 6000, objetos, ...extra});
const compilar = (d) => Compilador.compilar(d, () => null, () => null);
const err = (d) => compilar(d).errores.join(" | ");

test("gestos: anticipacion aplasta antes de t, estirar estira, aterrizar rebota y todo vuelve a 1", () => {
    const G = [{tipo: "anticipacion", t: 1000}, {tipo: "estirar", t: 1000}, {tipo: "aterrizar", t: 2000}, {tipo: "asentarse", t: 3000, amp: 10}];
    const s = (t) => Organico.gestosEn(G, t);
    assert.deepEqual(s(500), {});
    assert.ok(s(950).escala_y < -0.1 && s(950).escala_x > 0.07, "aplastado justo antes de soltar");
    assert.ok(s(1130).escala_y > 0.1, "estirado al despegar");
    assert.ok(s(2000).escala_y < -0.15, "aplastado al tocar el piso");
    assert.ok([...Array(30)].some((_, k) => (s(2050 + k * 10).escala_y || 0) > 0), "rebota (se estira un poco despues)");
    assert.ok(Math.abs(s(2370).escala_y || 0) < 0.02, "casi quieto al final");
    assert.ok(Math.abs(s(3060).rotacion) > 2, "la antena sigue");
    assert.deepEqual(s(3900), {});
    // en el motor: sobre la escala del objeto, sin acumular entre cuadros
    const {m} = motor(escena([{nombre: "pip", en: [300, 900], circulo: 60, color: "#e85", gestos: G}]));
    const a = en(m, 950)("pip").transformacion.escala_y;
    en(m, 960); en(m, 940);
    cerca(en(m, 950)("pip").transformacion.escala_y, a, 1e-9);
    cerca(en(m, 500)("pip").transformacion.escala_y, 1, 1e-9);
    assert.ok(a < 0.9);
});

test("estela: copias atrasadas, mas transparentes, debajo del original y que siguen su movimiento", () => {
    const def = escena([{nombre: "pelota", en: [0, 600], capa: 10, circulo: 30, color: "#fff", estela: {copias: 3, paso: 20},
        claves: {x: [[0, 0], [1000, 1000]]}, partes: [{nombre: "brillo", en: [5, -5], circulo: 6, color: "#ff0"}]}]);
    const {m, r} = motor(def);
    const gs = r.resultado.grupos_figuras;
    const copias = gs.filter((g) => g.estela_de === "pelota");
    assert.equal(copias.length, 3);
    assert.ok(gs.some((g) => g.nombre === "brillo__estela2" && g.nodo_padre === "pelota__estela2"), "las partes se copian con su nombre nuevo");
    const orig = gs.find((g) => g.nombre === "pelota");
    for (const c of copias) assert.ok(c.capa < orig.capa && c.opacidad < 1);
    assert.ok(copias.find((c) => c.nombre === "pelota__estela3").opacidad < copias.find((c) => c.nombre === "pelota__estela1").opacidad);
    const g = en(m, 500);
    cerca(g("pelota").cx - g("pelota__estela1").cx, 20, 0.6);
    cerca(g("pelota").cx - g("pelota__estela3").cx, 60, 0.6);
    // ida y vuelta: las copias no salen, la estela queda en el original
    const {def: v} = Descompilador.descompilar(r.resultado);
    assert.equal(v.objetos.filter((o) => /__estela/.test(o.nombre)).length, 0);
    assert.deepEqual(v.objetos.find((o) => o.nombre === "pelota").estela, {copias: 3, paso: 20, opacidad: 0.45, desenfoque: 0});
    assert.deepEqual(compilar(v).errores, []);
    assert.match(err(escena([{nombre: "a", circulo: 5, estela: {copias: 9}}])), /copias/);
    assert.match(err(escena([{circulo: 5, estela: true}])), /nombre/);
});

test("movimientos de camara: acercar, paneo y grua dejan claves con arco; mano suma un vaiven", () => {
    const cam = (extra) => compilar(escena([{nombre: "a", en: [360, 640], circulo: 10}], {camara: {centro: [360, 640], tamano: [720, 1280], ...extra}}));
    const r = cam({movimientos: [{tipo: "acercar", desde: 1000, hasta: 2000, zoom: 1.5, a: [400, 600]}, {tipo: "grua", desde: 3000, hasta: 4000, a: [500, 600], arco: 100}]});
    assert.deepEqual(r.errores, []);
    const c = r.resultado.grupos_figuras.find((g) => (g.clases || []).includes("camara"));
    const z = c.claves.zoom, y = c.claves.y;
    assert.deepEqual(z.map((k) => [k.t, k.v]), [[1000, 1], [2000, 1.5]]);
    assert.equal(z[0].interp, "suave");
    const medio = y.find((k) => k.t === 3500);
    assert.ok(medio && medio.v < 600 - 80, `la grua sube a mitad de camino (${medio && medio.v})`);
    assert.equal(y[y.length - 1].v, 600);
    // mano: claves alrededor del movimiento, pequenas
    const rm = cam({mano: {amplitud: 6}});
    assert.deepEqual(rm.errores, []);
    const cx = rm.resultado.grupos_figuras.find((g) => (g.clases || []).includes("camara")).claves.x;
    assert.ok(cx.length > 30);
    assert.ok(cx.every((k) => Math.abs(k.v - 360) <= 6.01));
    assert.ok(cx.some((k) => Math.abs(k.v - 360) > 2));
    assert.match(err(escena([], {camara: {centro: [0, 0], movimientos: [{tipo: "volar", desde: 0, hasta: 10}]}})), /tipo "volar"/);
    assert.match(err(escena([], {camara: {centro: [0, 0], movimientos: [{tipo: "acercar", desde: 0, hasta: 10}]}})), /necesita zoom/);
    assert.match(err(escena([], {camara: {centro: [0, 0], mano: {amplitud: 500}}})), /amplitud/);
});

const lienzo = (w, h, rgb = [120, 120, 120]) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < d.length; i += 4) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; }
    return {canvas: {width: w, height: h}, getImageData: () => ({data: d}), putImageData() {}, d};
};
const px = (c, w, x, y) => c.d[(y * w + x) * 4];

test("textura de cine: grano que cambia con el cuadro, vineta oscura en los bordes, determinista", () => {
    const W = 72, H = 128;
    const a = lienzo(W, H), b = lienzo(W, H), c = lienzo(W, H);
    const e = {pelicula: {grano: 0.1, vineta: 0.5, rayas: 0, polvo: 0}};
    Estilo.aplicarEstilo(a, e, 0, 0, W, H, 720, 1000);
    Estilo.aplicarEstilo(b, e, 0, 0, W, H, 720, 1000);
    Estilo.aplicarEstilo(c, e, 0, 0, W, H, 720, 1100);
    assert.deepEqual(a.d, b.d);
    assert.notDeepEqual(a.d, c.d);
    const medio = (cv) => { let s = 0; for (let y = 60; y < 68; y++) for (let x = 32; x < 40; x++) s += px(cv, W, x, y); return s / 64; };
    const esquina = (cv) => { let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += px(cv, W, x, y); return s / 64; };
    assert.ok(esquina(a) < medio(a) - 15, `vineta (${esquina(a)} vs ${medio(a)})`);
    assert.match(Estilo.normalizarEstilo({pelicula: {grano: 3}}).errores.join(" "), /grano/);
    assert.match(Estilo.normalizarEstilo({pelicula: {brillo: 1}}).errores.join(" "), /campos desconocidos brillo/);
});

test("transiciones: iris que se abre, barrido que cierra y queda tapado hasta la siguiente", () => {
    const W = 60, H = 100;
    const e = {transiciones: [{tipo: "iris", sentido: "abre", desde: 0, hasta: 1000, centro: [0.5, 0.5], borde: 0}, {tipo: "barrido", sentido: "cierra", desde: 3000, hasta: 4000, direccion: "derecha", color: "#ffffff", borde: 0}]};
    const cuadro = (t) => { const c = lienzo(W, H); Estilo.aplicarEstilo(c, e, 0, 0, W, H, 60, t); return c; };
    let c = cuadro(0);
    assert.equal(px(c, W, 30, 50), 0, "empieza tapado");
    c = cuadro(500);
    assert.equal(px(c, W, 30, 50), 120, "el centro ya se ve");
    assert.equal(px(c, W, 0, 0), 0, "la esquina todavia no");
    c = cuadro(2000);
    assert.equal(px(c, W, 0, 0), 120);
    c = cuadro(3500);
    assert.equal(px(c, W, 5, 50), 255, "el barrido ya tapo la izquierda");
    assert.equal(px(c, W, 55, 50), 120, "y no la derecha");
    c = cuadro(5000);
    assert.equal(px(c, W, 55, 50), 255, "cerrado queda tapado");
    const n = Estilo.normalizarEstilo;
    assert.match(n({transiciones: [{tipo: "estrella", sentido: "abre", desde: 0, hasta: 1}]}).errores.join(" "), /tipo "estrella"/);
    assert.match(n({transiciones: [{tipo: "iris", sentido: "gira", desde: 0, hasta: 1}]}).errores.join(" "), /sentido/);
    assert.match(n({transiciones: [{tipo: "iris", sentido: "abre", desde: 5, hasta: 1}]}).errores.join(" "), /hasta > desde/);
});

test("gestos: ida y vuelta y errores claros", () => {
    const def = escena([{nombre: "pip", en: [300, 900], circulo: 60, color: "#e85", gestos: [{tipo: "anticipacion", t: 1000, fuerza: 1.2}],
        partes: [{nombre: "antena", en: [0, -60], pivote: [0, 0], rect: [-2, -30, 2, 0], color: "#333", gestos: [{tipo: "asentarse", t: 1400, amp: 12}]}]}]);
    const r = compilar(def);
    assert.deepEqual(r.errores, []);
    const {def: v} = Descompilador.descompilar(r.resultado);
    assert.deepEqual(v.objetos[0].gestos, [{tipo: "anticipacion", t: 1000, fuerza: 1.2}]);
    assert.deepEqual(v.objetos[0].partes[0].gestos, [{tipo: "asentarse", t: 1400, amp: 12}]);
    assert.match(err(escena([{nombre: "a", circulo: 5, gestos: [{tipo: "saltar", t: 0}]}])), /gesto "saltar" desconocido/);
    assert.match(err(escena([{nombre: "a", circulo: 5, gestos: [{tipo: "estirar"}]}])), /falta t/);
    assert.match(err(escena([{nombre: "a", circulo: 5, gestos: [{tipo: "estirar", t: 0, prop: "x"}]}])), /prop solo va en asentarse/);
});
