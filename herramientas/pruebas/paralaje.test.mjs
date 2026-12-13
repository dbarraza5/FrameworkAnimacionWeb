// Paralaje (profundidad, mejora general del editor): un objeto con `paralaje` ve una camara amortiguada.
// GestionEvento._aplicarParalaje. Sin base de datos.
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento} = await cargarMotor();

// la camara va de x 0 a 1000 (0-1000 ms) y despues hace zoom 2 sin moverse (1000-2000 ms)
const escena = (paralaje) => ({tipo: "escena", nombre: "Paralaje", duracion: 2000,
    camara: {centro: [0, 0], tamano: [400, 300], claves: {x: [[0, 0], [1000, 1000]], zoom: [[1000, 1], [2000, 2]]}},
    objetos: [
        {nombre: "cerca", en: [0, 0], rect: [-10, -10, 10, 10], color: "#333"},
        {nombre: "lejos", en: [0, 0], rect: [-10, -10, 10, 10], color: "#999", ...(paralaje !== undefined ? {paralaje} : {})},
    ]});

function motor(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "x");
    m.asegurarCamara();
    m.gestion_grupos_originales.procesarPosicionFinalFiguras();
    m.reseteoMovGrupos();
    m.procesandoEventos();
    return m;
}
function en(m, t, nombre) {
    m._t_forzado = t / 1000;
    try { m.procesandoEventos(); } finally { m._t_forzado = null; }
    const g = m.gestion_grupos.grupos_figuras.find((x) => x.nombre === nombre);
    return {x: g.cx, y: g.cy, escala: (g.transformacion && g.transformacion.escala_x) || 1};
}
const cerca = (a, b) => Math.abs(a - b) < 0.01;

test("paralaje: una capa lejos acompana a la camara en la fraccion pedida; 1 queda fija en pantalla", () => {
    const m = motor(escena(0.5));
    assert.ok(cerca(en(m, 1000, "cerca").x, 0), "sin paralaje no se mueve");
    assert.ok(cerca(en(m, 1000, "lejos").x, 500), `con 0.5 se corre la mitad (${en(m, 1000, "lejos").x})`);
    assert.ok(cerca(en(m, 500, "lejos").x, 250));
    const fijo = motor(escena(1));
    assert.ok(cerca(en(fijo, 1000, "lejos").x, 1000), "con 1 sigue a la camara");
});

test("paralaje: con zoom, la capa lejos crece menos (k = zoom^-f) y no se acumula entre cuadros", () => {
    const m = motor(escena(0.5));
    const a = en(m, 2000, "lejos");
    assert.ok(cerca(a.escala, Math.pow(2, -0.5)), `escala ${a.escala}`);
    // el mismo instante dos veces (y despues de otro): el mismo resultado
    en(m, 1500, "lejos");
    const b = en(m, 2000, "lejos");
    assert.ok(cerca(a.x, b.x) && cerca(a.escala, b.escala), "determinista");
    assert.ok(cerca(en(m, 0, "lejos").escala, 1), "al empezar, tal como esta dibujada");
});

test("paralaje: centro = donde la capa se ve tal como esta dibujada (sirve con cortes de plano)", () => {
    const m = motor(escena({factor: 0.5, centro: [1000, 0]}));
    const p = en(m, 1000, "lejos");
    assert.ok(cerca(p.x, 0), `con la camara en su centro no se corre (${p.x})`);
    assert.ok(cerca(en(m, 0, "lejos").x, -500), "con la camara 1000 antes, se corre la mitad hacia atras");
});

test("paralaje: errores claros y vuelta por el descompilador", () => {
    const malo = (paralaje) => Compilador.compilar(escena(paralaje), () => null, () => null).errores.join(" ");
    assert.match(malo(2), /paralaje es un numero de 0 a 1/);
    assert.match(malo({factor: 0.5, centro: 3}), /paralaje.centro es \[x, y\]/);
    assert.match(malo({factor: 0.5, lejos: 1}), /campos desconocidos lejos/);
    const r = Compilador.compilar(escena({factor: 0.4, centro: [10, 20]}), () => null, () => null);
    const {def: d} = Descompilador.descompilar(r.resultado, () => null, () => null);
    const o = d.objetos.find((x) => x.nombre === "lejos");
    assert.deepEqual(o.paralaje, {factor: 0.4, centro: [10, 20]});
});
