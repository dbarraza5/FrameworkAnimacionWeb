// Fase A de planeacion_mejoras_animacion.md: agarre (padre que cambia con el tiempo),
// orden de capas animable (claves.capa) e IK suave (ik.suave). Sin base de datos.
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Ik: M_ik} = await cargarMotor();

// dos "manos" que se mueven con claves; una caja que pasa de una a otra y despues se suelta en la mesa
const escena = (extra = {}) => ({tipo: "escena", nombre: "Agarre", duracion: 4000,
    objetos: [
        {nombre: "brazoA", en: [0, 0], rect: [-5, -5, 5, 5], color: "#c00", claves: {x: [[0, 0], [1000, 100]], rotacion: [[0, 0], [1000, 30]]}, partes: [
            {nombre: "manoA", en: [40, 0], circulo: {r: 4}, color: "#a00"}]},
        {nombre: "manoB", en: [300, 50], circulo: {r: 4}, color: "#00a", claves: {x: [[1000, 300], [2000, 200]]}},
        {nombre: "caja", en: [500, 200], ancla: [0, 0], rect: [-10, -10, 10, 10], color: "#963",
            agarre: [[0, "manoA"], [1500, "manoB", [0, 10]], [3000, null]], ...extra},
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
    return {m, r};
}
function en(m, t) {
    m._t_forzado = t / 1000;
    try { m.procesandoEventos(); } finally { m._t_forzado = null; }
    m.gestion_grupos.procesarPosicionFinalFiguras();
    return (n) => m.gestion_grupos.grupos_figuras.find((x) => x.nombre === n);
}
const cerca = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} lejos de ${b}`);

test("agarre: la caja sigue a la mano que la sostiene (con la rotacion del brazo) y suelta vuelve a sus claves", () => {
    const {m} = motor(escena());
    // t=1000: brazoA en (100, 0) girado 30 grados; la mano a 40 px -> (100 + 40cos30, 40sin30)
    let g = en(m, 1000);
    cerca(g("caja").cx, 100 + 40 * Math.cos(Math.PI / 6), 0.05);
    cerca(g("caja").cy, 40 * Math.sin(Math.PI / 6), 0.05);
    // t=1500: en la mano B (x 250 a mitad de su recorrido), con el desfase [0, 10]
    g = en(m, 1500);
    cerca(g("caja").cx, 250); cerca(g("caja").cy, 60);
    // t=3500: suelta -> en su lugar propio
    g = en(m, 3500);
    cerca(g("caja").cx, 500); cerca(g("caja").cy, 200);
});

test("agarre: determinista (el mismo instante da lo mismo sin importar el orden) y la mezcla no salta", () => {
    const {m} = motor(escena({agarre_mezcla: 400}));
    const a = en(m, 1600)("caja").cx;
    en(m, 3900); en(m, 200);
    assert.equal(en(m, 1600)("caja").cx, a);
    // con mezcla: justo al cambiar de mano sigue donde estaba (en la mano A), y llega a la B al final
    const manoA = en(m, 1499)("caja").cx, enCambio = en(m, 1500)("caja").cx;
    cerca(enCambio, manoA, 0.5);
    cerca(en(m, 1900)("caja").cx, en(m, 1900)("manoB").cx);
    // al soltar con mezcla va de la mano a la mesa
    cerca(en(m, 3000)("caja").cx, 200, 0.5);
    cerca(en(m, 3400)("caja").cx, 500);
});

test("agarre_gira: la caja suma el giro de la mano", () => {
    const {m} = motor(escena({agarre_gira: true}));
    const t = en(m, 1000)("caja").transformacion;
    cerca(t.rotacion, 30);
});

test("agarre: errores claros y vuelta por el descompilador", () => {
    const malo = escena({agarre: [[0, "no_existe"]]});
    const r = Compilador.compilar(malo, () => null, () => null);
    assert.ok(r.errores.some((e) => /no existe el grupo "no_existe"/.test(e.mensaje || e)), JSON.stringify(r.errores));
    const a = Compilador.compilar(escena({agarre_mezcla: 250, agarre_gira: true}), () => null, () => null);
    const {def: simple} = Descompilador.descompilar(a.resultado);
    {
        const caja = (simple.objetos || []).find((o) => o.nombre === "caja");
        assert.ok(caja, JSON.stringify(Object.keys(simple)));
        assert.deepEqual(caja.agarre, [[0, "manoA"], [1500, "manoB", [0, 10]], [3000, null]]);
        assert.equal(caja.agarre_mezcla, 250);
        assert.equal(caja.agarre_gira, true);
    }
});

test("claves.capa: el orden de dibujo cambia en el instante de la clave (sin interpolar)", () => {
    const def = {tipo: "escena", nombre: "Capa", duracion: 2000, objetos: [
        // (los objetos de escena numeran su capa en orden, despues de la camara: con capa explicita se sabe el valor)
        {nombre: "fondo", en: [0, 0], rect: [0, 0, 10, 10], color: "#111", capa: 1},
        {nombre: "cuerpo", en: [0, 0], rect: [0, 0, 10, 10], color: "#222", capa: 2},
        {nombre: "caja", en: [0, 0], rect: [0, 0, 10, 10], color: "#333", capa: 3, claves: {capa: [[0, 3], [1000, 1.5]]}},
    ]};
    const {m, r} = motor(def);
    assert.equal(r.resultado.grupos_figuras.find((g) => g.nombre === "caja").claves.capa[0].interp, "mantener");
    const orden = (t) => { en(m, t); return m.ordenDibujo().map((g) => g.nombre).filter((n) => ["fondo", "cuerpo", "caja"].includes(n)); };
    assert.deepEqual(orden(0), ["fondo", "cuerpo", "caja"]);
    assert.deepEqual(orden(999), ["fondo", "cuerpo", "caja"], "no interpola");
    assert.deepEqual(orden(1000), ["fondo", "caja", "cuerpo"], "pasa detras del cuerpo");
});

test("ik.suave: el brazo no queda recto de golpe y sin suave es igual que antes", () => {
    const {resolverDosHuesos, distanciaSuave} = M_ik;
    const S = {x: 0, y: 0}, E0 = {x: 60, y: 0}, P0 = {x: 110, y: 0};
    // sin suave: identico a la version anterior
    const a = resolverDosHuesos(S, E0, P0, {x: 100, y: 0}, 1), b = resolverDosHuesos(S, E0, P0, {x: 100, y: 0}, 1, 0);
    assert.deepEqual(a, b);
    // con suave 0.9: a 108 px (casi estirado) el codo todavia se dobla, y la distancia crece monotona
    const s = resolverDosHuesos(S, E0, P0, {x: 108, y: 0}, 1, 0.9);
    assert.ok(Math.abs(s.r2) > 5, `codo ${s.r2}`);
    let ant = 0;
    for (let d = 0; d <= 200; d += 5) { const v = distanciaSuave(d, 110, 0.9); assert.ok(v >= ant && v < 110); ant = v; }
    cerca(distanciaSuave(50, 110, 0.9), 50);
});

