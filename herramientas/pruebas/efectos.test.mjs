// Fase E1 de planeacion_mejoras_animacion.md: clima, relampago, profundidad de campo y color de la escena
// (Ambiente.js, Estilo.js). Sin base de datos.
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Ambiente, Estilo} = await cargarMotor();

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
const escena = (objetos, extra = {}) => ({tipo: "escena", nombre: "Ambiente", duracion: 6000, objetos, ...extra});
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;

test("clima: cantidad fija de contornos, dentro de la zona, cae con el tiempo y es determinista", () => {
    const c = {tipo: "lluvia", cantidad: 50, zona: [0, 0, 400, 800], semilla: 3};
    const a = Ambiente.contornosClima(c, 1000), b = Ambiente.contornosClima(c, 1000);
    assert.equal(a.length, 50);
    assert.deepEqual(a, b);
    for (const pts of a) for (const [x, y] of pts) assert.ok(x >= -60 && x <= 460 && y >= -60 && y <= 860, `${x},${y}`);
    // la cabeza de la gota 0 baja (salvo que de la vuelta)
    const y0 = Ambiente.contornosClima(c, 1000)[0][0][1], y1 = Ambiente.contornosClima(c, 1010)[0][0][1];
    assert.ok(y1 > y0 || y1 < y0 - 400);
    // viento: la gota se inclina (la cola queda a un lado de la cabeza)
    const conViento = Ambiente.contornosClima({...c, viento: 20}, 1000)[0];
    assert.ok(conViento[1][0] < conViento[0][0]);
    // nieve y polvo: contornos de 6 puntos
    assert.equal(Ambiente.contornosClima({tipo: "nieve", cantidad: 10}, 500)[0].length, 6);
    assert.equal(Ambiente.contornosClima({tipo: "polvo", cantidad: 10}, 500).length, 10);
});

test("clima: densidad apaga gotas (sin area) y salpicaduras nacen en el piso", () => {
    const c = {tipo: "lluvia", cantidad: 200, densidad: [[0, 0], [1000, 1]], piso: 700, salpicar: 20, semilla: 5};
    const vivas = (t) => Ambiente.contornosClima(c, t).slice(0, 200).filter((p) => area(p) > 0.01).length;
    assert.equal(vivas(0), 0);
    assert.ok(vivas(500) > 60 && vivas(500) < 140, `${vivas(500)}`);
    assert.ok(vivas(1000) > 190);
    const todas = Ambiente.contornosClima(c, 2000);
    assert.equal(todas.length, 220);
    for (const s of todas.slice(200)) for (const [, y] of s) assert.ok(y <= 700 + 1e-6 && y > 680);
});

test("clima en el motor: las figuras cambian cada cuadro y la cantidad no", () => {
    const {m, r} = motor(escena([{nombre: "lluvia", en: [0, 0], color: "#cfe0ff", opacidad: 0.6, clima: {tipo: "lluvia", cantidad: 30, zona: [0, 0, 720, 1280]}}]));
    const g0 = r.resultado.grupos_figuras.find((g) => g.nombre === "lluvia");
    assert.equal(g0.lista_figuras.length, 30 * 4);
    assert.equal(g0.lista_pintado[0].elementos.length, 30);
    const a = JSON.stringify(en(m, 1000)("lluvia").lista_figuras), b = JSON.stringify(en(m, 1100)("lluvia").lista_figuras);
    assert.notEqual(a, b);
    assert.equal(en(m, 1100)("lluvia").lista_figuras.length, 120);
    assert.equal(JSON.stringify(en(m, 1000)("lluvia").lista_figuras), a);
});

test("relampago: destello doble que se apaga, sumado a la opacidad", () => {
    assert.equal(Ambiente.destello(-1), 0);
    cerca(Ambiente.destello(30), 1);
    assert.ok(Ambiente.destello(80) < 0.3);
    assert.ok(Ambiente.destello(140) > 0.75);
    assert.ok(Ambiente.destello(650) < 0.05);
    const {m} = motor(escena([{nombre: "luz", en: [0, 0], rect: [0, 0, 720, 1280], color: "#ffffff", opacidad: 0.0001, mezcla: "suma", relampago: [[1000, 0.8], [3000]]}]));
    assert.ok(en(m, 500)("luz").opacidad < 0.01);
    cerca(en(m, 1030)("luz").opacidad, 0.8, 0.01);
    cerca(en(m, 3030)("luz").opacidad, 1, 0.01);
    assert.ok(en(m, 4000)("luz").opacidad < 0.01);
});

test("profundidad de campo: desenfoca por distancia al plano, que se puede animar (cambio de foco)", () => {
    const def = escena([
        {nombre: "estaca", en: [100, 900], rect: [-5, -60, 5, 0], color: "#653", distancia: -1},
        {nombre: "elefanta", en: [360, 800], circulo: 80, color: "#889", distancia: 0},
        {nombre: "carpa", en: [500, 500], rect: [-100, -100, 100, 100], color: "#a33", distancia: 3, desenfoque: 2},
    ], {desenfoque: "capa", camara: {centro: [360, 640], tamano: [720, 1280], foco: {plano: [[0, -1], [2000, 0, "suave"]], fuerza: 5, max: 12}}});
    const {m} = motor(def);
    let g = en(m, 0);
    assert.equal(g("estaca").desenfoque || 0, 0);
    cerca(g("elefanta").desenfoque, 5);
    cerca(g("carpa").desenfoque, 2 + 12);          // tope max (5 * 4 = 20 -> 12) sobre su desenfoque propio
    g = en(m, 3000);
    cerca(g("estaca").desenfoque, 5);
    assert.equal(g("elefanta").desenfoque || 0, 0);
    cerca(g("carpa").desenfoque, 2 + 12);
    g = en(m, 1000);
    assert.ok(g("estaca").desenfoque > 0 && g("estaca").desenfoque < 5);
});

test("color de la escena: saturacion 0 deja gris, temperatura y tinte, y se anima con claves", () => {
    const {estilo: e, errores} = Estilo.normalizarEstilo({color: {saturacion: 0}});
    assert.deepEqual(errores, []);
    const lienzo = (r, g, b) => { const d = new Uint8ClampedArray([r, g, b, 255]); return {canvas: {width: 1, height: 1}, getImageData: () => ({data: d}), putImageData() {}, d}; };
    let c = lienzo(200, 40, 40);
    Estilo.aplicarEstilo(c, e, 0, 0, 1, 1);
    assert.ok(Math.abs(c.d[0] - c.d[1]) <= 1 && Math.abs(c.d[1] - c.d[2]) <= 1);
    c = lienzo(128, 128, 128);
    Estilo.aplicarEstilo(c, {color: {temperatura: -1}}, 0, 0, 1, 1);
    assert.ok(c.d[2] > c.d[0] + 40, "frio: mas azul");
    c = lienzo(128, 128, 128);
    Estilo.aplicarEstilo(c, {color: {tinte: "#e0b080", fuerza: 1}}, 0, 0, 1, 1);
    assert.ok(c.d[0] > c.d[1] && c.d[1] > c.d[2], "sepia");
    // sin color, brillo y contraste sin paleta no cambian nada (como antes)
    c = lienzo(100, 100, 100);
    assert.equal(Estilo.aplicarEstilo(c, {brillo: 0.5}, 0, 0, 1, 1), true);
    assert.equal(c.d[0], 100);
    // claves
    const en1 = Estilo.estiloEn({color: {saturacion: 1}, claves: {saturacion: [[0, 1], [1000, 0]], tinte: [[0, 0], [1000, 0.5]]}}, 500);
    cerca(en1.color.saturacion, 0.5); cerca(en1.color.fuerza, 0.25);
    assert.match(Estilo.normalizarEstilo({color: {saturacion: 9}}).errores.join(" "), /saturacion/);
});

test("ida y vuelta por el descompilador y errores claros", () => {
    const def = escena([
        {nombre: "lluvia", en: [0, 0], color: "#cfe0ff", opacidad: 0.5, clima: {tipo: "lluvia", cantidad: 40, viento: [[0, 5], [3000, 20]], piso: 1000, salpicar: 10}},
        {nombre: "flash", en: [0, 0], rect: [0, 0, 720, 1280], color: "#ffffff", opacidad: 0.0001, relampago: [[1200, 0.7]]},
        {nombre: "elefanta", en: [360, 800], circulo: 80, color: "#889", distancia: 0.5},
    ], {camara: {centro: [360, 640], tamano: [720, 1280], foco: {plano: [[0, 1], [2000, 0, "suave"]], fuerza: 3}}, estilo: {color: {temperatura: -0.4}, claves: {temperatura: [[0, 0], [3000, -0.4]]}}});
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const {def: v} = Descompilador.descompilar(r.resultado);
    const o = (n) => v.objetos.find((x) => x.nombre === n);
    assert.deepEqual(o("lluvia").clima, def.objetos[0].clima);
    assert.equal(o("lluvia").color, "#cfe0ff");
    assert.equal(o("lluvia").crudo, undefined);
    assert.deepEqual(o("flash").relampago, [[1200, 0.7]]);
    assert.equal(o("elefanta").distancia, 0.5);
    assert.deepEqual(v.camara.foco, {plano: [[0, 1], [2000, 0, "suave"]], fuerza: 3});
    assert.equal(v.estilo.color.temperatura, -0.4);   // (el estilo se guarda completo, con sus valores por defecto)
    const r2 = Compilador.compilar(v, () => null, () => null);
    assert.deepEqual(r2.errores, []);
    assert.equal(r2.resultado.grupos_figuras.find((g) => g.nombre === "lluvia").lista_pintado[0].elementos.length, 50);

    const err = (d) => Compilador.compilar(d, () => null, () => null).errores.join(" | ");
    assert.match(err(escena([{nombre: "a", clima: {tipo: "granizo"}}])), /tipo "granizo" desconocido/);
    assert.match(err(escena([{nombre: "a", clima: {tipo: "nieve", salpicar: 3}}])), /salpicar/);
    assert.match(err(escena([{nombre: "a", rect: [0, 0, 1, 1], clima: {tipo: "lluvia"}}])), /no lleva otra forma/);
    assert.match(err(escena([{nombre: "a", rect: [0, 0, 1, 1], distancia: "lejos"}])), /distancia es un numero/);
    assert.match(err(escena([{nombre: "a", rect: [0, 0, 1, 1]}], {camara: {centro: [0, 0], foco: {plano: 0, borde: 3}}})), /campos desconocidos borde/);
});
