// Fase B de planeacion_mejoras_animacion.md: desenfoque por capa (escena.desenfoque: "capa"),
// polígonos con huecos, contorno suave y pivote en objetos de la escena. Sin base de datos.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createCanvas} from "canvas";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Render} = await cargarMotor();
const W = 400, H = 200;

function motor(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "x");
    m.escena = r.resultado.escena;
    m.asegurarCamara();
    m.gestion_grupos_originales.procesarPosicionFinalFiguras();
    m.reseteoMovGrupos();
    return {m, r};
}
function dibujar(def, t = 0) {
    const {m} = motor(def);
    const c = createCanvas(W, H), ctx = c.getContext("2d");
    m._t_forzado = t / 1000;
    try { m.procesandoEventos(); } finally { m._t_forzado = null; }
    Render.dibujarCuadro(m, ctx, W, H, t);
    return (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
}
const escena = (objetos, extra = {}) => ({tipo: "escena", nombre: "v2", duracion: 1000, camara: {centro: [200, 100], tamano: [W, H]},
    objetos: [{nombre: "fondo", en: [0, 0], rect: [0, 0, W, H], color: "#000000"}, ...objetos], ...extra});

test("desenfoque capa: conserva el degradado de adentro (el metodo viejo lo pinta de un color)", () => {
    const disco = {nombre: "luz", en: [200, 100], circulo: {r: 60, lados: 40}, desenfoque: 4,
        degradado: {tipo: "radial", centro: [0, 0], radio: 60, colores: [[0, "#ffffff"], [1, "#ff0000"]]}};
    const capa = dibujar(escena([disco], {desenfoque: "capa"})), viejo = dibujar(escena([disco]));
    // centro blanco y borde rojo con la capa; con la sombra, todo del mismo color (el primero del degradado)
    const c = capa(200, 100), b = capa(245, 100);
    assert.ok(c[1] > 200 && b[1] < 120, `capa: centro ${c} borde ${b}`);
    const vc = viejo(200, 100), vb = viejo(245, 100);
    assert.ok(Math.abs(vc[1] - vb[1]) < 30, `viejo: centro ${vc} borde ${vb}`);
});

test("desenfoque capa: el ancho del desenfoque es el del metodo viejo (perfil parecido)", () => {
    const cuadro = {nombre: "c", en: [200, 100], rect: [-50, -50, 50, 50], color: "#ffffff", desenfoque: 10};
    const a = dibujar(escena([cuadro], {desenfoque: "capa"})), b = dibujar(escena([cuadro]));
    for (const x of [135, 150, 165]) assert.ok(Math.abs(a(x, 100)[0] - b(x, 100)[0]) < 40, `x=${x}: ${a(x, 100)[0]} contra ${b(x, 100)[0]}`);
    // lejos del borde: negro en los dos
    assert.ok(a(60, 100)[0] < 5 && b(60, 100)[0] < 5);
});

test("desenfoque capa: un grupo borroso y sus partes van juntos (las partes no se desenfocan de nuevo)", () => {
    const grupo = {nombre: "g", en: [200, 100], rect: [-40, -40, 40, 40], color: "#0000ff", desenfoque: 2, partes: [
        {nombre: "hija", rect: [-10, -10, 10, 10], color: "#00ff00"}]};
    const px = dibujar(escena([grupo], {desenfoque: "capa"}));
    assert.ok(px(200, 100)[1] > 200, `la hija se ve en el centro ${px(200, 100)}`);
    assert.ok(px(230, 100)[2] > 200, `el padre alrededor ${px(230, 100)}`);
});

test("huecos: el centro de una rueda deja ver el fondo; con forma o con puntos", () => {
    const rueda = {nombre: "rueda", en: [200, 100], circulo: {r: 60, lados: 36}, color: "#ffffff", huecos: [{circulo: 40}]};
    const marco = {nombre: "marco", en: [80, 100], rect: [-30, -30, 30, 30], color: "#ff0000", huecos: [[[-15, -15], [15, -15], [15, 15], [-15, 15]]]};
    const px = dibujar(escena([rueda, marco]));
    assert.equal(px(200, 100)[0], 0, "centro de la rueda: fondo");
    assert.ok(px(250, 100)[0] > 240, "aro: blanco");
    assert.equal(px(80, 100)[0], 0, "centro del marco: fondo");
    assert.ok(px(56, 100)[0] > 240, "marco: rojo");
});

test("huecos: ida y vuelta por el descompilador, y errores claros", () => {
    const def = escena([{nombre: "rueda", en: [200, 100], circulo: {r: 60, lados: 12}, color: "#ffffff", huecos: [{circulo: 40, en: [5, 0]}], suave: true}]);
    const {r} = motor(def);
    const {def: simple} = Descompilador.descompilar(r.resultado);
    const o = simple.objetos.find((x) => x.nombre === "rueda");
    assert.equal(o.huecos.length, 1);
    assert.equal(o.suave, true);
    const r2 = Compilador.compilar(simple, () => null, () => null);
    assert.deepEqual(r2.errores, []);
    const g1 = r.resultado.grupos_figuras.find((g) => g.nombre === "rueda"), g2 = r2.resultado.grupos_figuras.find((g) => g.nombre === "rueda");
    assert.deepEqual(g2.lista_pintado[0].elementos, g1.lista_pintado[0].elementos);
    const malo = Compilador.compilar(escena([{nombre: "x", rect: [0, 0, 10, 10], huecos: [[[0, 0], [1, 1]]]}]), () => null, () => null);
    assert.ok(malo.errores.some((e) => /al menos 3 puntos/.test(e.mensaje || e)), JSON.stringify(malo.errores));
});

test("suave: el contorno pasa por los puntos medios (la esquina de un cuadrado queda afuera)", () => {
    const duro = dibujar(escena([{nombre: "q", en: [200, 100], rect: [-60, -60, 60, 60], color: "#ffffff"}]));
    const blando = dibujar(escena([{nombre: "q", en: [200, 100], rect: [-60, -60, 60, 60], color: "#ffffff", suave: true}]));
    assert.ok(duro(145, 45)[0] > 240, "sin suave la esquina esta pintada");
    assert.equal(blando(145, 45)[0], 0, "con suave la esquina queda afuera");
    assert.ok(blando(200, 42)[0] > 240, "el punto medio del lado de arriba sigue pintado");
});

test("pivote en un objeto de la escena: gira sobre ese punto y los pies quedan para el orden y la vuelta", () => {
    // barra de 100 x 10 con pies en su extremo izquierdo; gira 90 grados sobre su centro
    const barra = (extra) => escena([{nombre: "barra", en: [200, 100], ancla: [-50, 0], rect: [-50, -5, 50, 5], color: "#ffffff", rotacion: 90, ...extra}]);
    const conPivote = dibujar(barra({pivote: [0, 0]}));
    // pies en (200, 100) => centro de la barra en (250, 100); girada sobre su centro queda vertical en x = 250
    assert.ok(conPivote(250, 60)[0] > 240 && conPivote(250, 140)[0] > 240, "vertical sobre su centro");
    assert.equal(conPivote(300, 100)[0], 0);
    const sinPivote = dibujar(barra({}));
    // sin pivote gira sobre los pies: vertical en x = 200
    assert.ok(sinPivote(200, 140)[0] > 240, "gira sobre los pies");
    const {r} = motor(barra({pivote: [0, 0]}));
    const g = r.resultado.grupos_figuras.find((x) => x.nombre === "barra");
    assert.deepEqual(g.pies, [-50, 0]);
    const {def: simple} = Descompilador.descompilar(r.resultado);
    const o = simple.objetos.find((x) => x.nombre === "barra");
    assert.deepEqual(o.pivote, [0, 0]);
    assert.deepEqual(o.ancla, [-50, 0]);
    assert.deepEqual(o.en, [200, 100]);
});
