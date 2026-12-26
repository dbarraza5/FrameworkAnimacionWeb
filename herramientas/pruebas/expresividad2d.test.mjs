// Fase 3 (documento/planeacion_mejoras_motor.md): expresividad 2D:
//   1. Mascaras de recorte (`recortar: true` en grupo/parte, incluso anidadas).
//   2. Sesgo 2D (`sesgo_x`, `sesgo_y` en grados, fijo y por claves, con inversa exacta).
//   3. Interpolaciones nuevas (`rebote`, `elastico`, `rebasar`, `bezier`).
//   4. Camara 2D con seguimiento suave determinista (`camara.sigue`).
import {test} from "node:test";
import assert from "node:assert/strict";
import {createCanvas} from "canvas";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, Descompilador, GestionEvento, Render, Claves} = await cargarMotor();

const ROJO = [255, 0, 0], AZUL = [0, 0, 255], VERDE = [0, 255, 0], BLANCO = [255, 255, 255];

function preparar(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "f3");
    m.asegurarCamara();
    m.reproducirProceso();
    m.escena = r.resultado.escena || {};
    m.configuracion_lienzo.x_delta_original = 0;
    m.configuracion_lienzo.y_delta_original = 0;
    m.procesandoEventos();
    return {m, r};
}

function dibujar(def, t = 0) {
    const {m} = preparar(def);
    const c = createCanvas(1280, 720), ctx = c.getContext("2d");
    Render.dibujarCuadro(m, ctx, 1280, 720, t, {});
    const datos = ctx.getImageData(0, 0, 1280, 720).data;
    const px = (x, y) => { const i = (y * 1280 + x) * 4; return [datos[i], datos[i + 1], datos[i + 2]]; };
    return {px, datos, m};
}

test("Fase 3: mascaras de recorte (recortar: true) recortan hijas sin afectar hermanos", () => {
    const def = {
        tipo: "escena", nombre: "Mascara", duracion: 1000,
        objetos: [
            {
                nombre: "ojo", en: [640, 360], rect: [-100, -100, 100, 100], color: "#0000ff", borde: "#0000ff",
                recortar: true,
                partes: [
                    // Pupila roja enorme (400 x 80) que sobresale mucho del ojo 200 x 200
                    {nombre: "pupila", rect: [-200, -40, 200, 40], color: "#ff0000", borde: "#ff0000"},
                ],
            },
            // Hermano dibujado despues del ojo: NO debe quedar recortado por el ojo
            {nombre: "fuera", en: [950, 360], rect: [-50, -50, 50, 50], color: "#00ff00", borde: "#00ff00"},
        ],
    };
    const d = dibujar(def);
    assert.deepEqual(d.px(640, 360), ROJO, "pupila visible dentro de la mascara");
    assert.deepEqual(d.px(640, 290), AZUL, "parte descubierta de la mascara sigue visible");
    assert.deepEqual(d.px(790, 360), BLANCO, "pupila recortada fuera de la mascara (x = 790 > 740)");
    assert.deepEqual(d.px(490, 360), BLANCO, "pupila recortada a la izquierda (x = 490 < 540)");
    assert.deepEqual(d.px(950, 360), VERDE, "el hermano dibujado despues no queda recortado");
});

test("Fase 3: sesgo 2D (sesgo_x, sesgo_y) fijo y animado por claves", () => {
    // Rectangulo vertical de pies en (640, 500) y altura 200 (y de 300 a 500).
    // Con sesgo_x: -45 grados, tan(-45) = -1 -> dx' = dx - dy. Arriba (dy = -200), x se corre +200 (a x = 840)!
    const escena = (extra) => ({
        tipo: "escena", nombre: "Sesgo", duracion: 1000,
        objetos: [{nombre: "poste", en: [640, 500], rect: [-30, -200, 30, 0], color: "#ff0000", borde: "#ff0000", ...extra}],
    });
    const d = dibujar(escena({sesgo_x: -45}));
    assert.deepEqual(d.px(640, 490), ROJO, "los pies siguen anclados en x = 640");
    assert.deepEqual(d.px(640, 320), BLANCO, "la parte superior se inclino a la derecha (ya no esta en x = 640)");
    assert.deepEqual(d.px(820, 320), ROJO, "la parte superior llego a x ~ 820 por el sesgo_x: -45");

    // Claves animadas de sesgo_x: en t=0 recto (x=640), en t=1000 inclinado (x=820)
    const anim = escena({claves: {sesgo_x: [[0, 0], [1000, -45]]}});
    assert.deepEqual(dibujar(anim, 0).px(640, 320), ROJO);
    assert.deepEqual(dibujar(anim, 1000).px(820, 320), ROJO);
});

test("Fase 3: interpolaciones rebote, elastico, rebasar y bezier", () => {
    const evalPista = (interp, t) => Claves.valorEn([{t: 0, v: 0, interp}, {t: 1000, v: 100, interp: "lineal"}], t);

    // rebote: empieza en 0, termina en 100, y rebota (sube a ~100 antes del final, baja y vuelve a subir)
    assert.equal(evalPista("rebote", 0), 0);
    assert.equal(evalPista("rebote", 1000), 100);
    const rb36 = evalPista("rebote", 363), rb55 = evalPista("rebote", 545), rb73 = evalPista("rebote", 727);
    assert.ok(rb36 > 95 && rb55 < 85 && rb73 > 95, `rebote esperado: ${rb36}, ${rb55}, ${rb73}`);

    // elastico: empieza en 0, termina en 100, supera 100 en su primer pico (~t=150) y oscila por debajo (~t=300)
    assert.equal(evalPista("elastico", 0), 0);
    assert.equal(evalPista("elastico", 1000), 100);
    assert.ok(evalPista("elastico", 150) > 120, `elastico debe sobrepasar 100 en t=150: ${evalPista("elastico", 150)}`);
    assert.ok(evalPista("elastico", 300) < 100, `elastico debe oscilar por debajo de 100 en t=300: ${evalPista("elastico", 300)}`);

    // rebasar: empieza en 0, termina en 100, supera 100 (~110) alrededor de t=600
    assert.equal(evalPista("rebasar", 0), 0);
    assert.equal(evalPista("rebasar", 1000), 100);
    assert.ok(evalPista("rebasar", 600) > 105, `rebasar debe sobrepasar 100: ${evalPista("rebasar", 600)}`);

    // bezier: [0, 0, 1, 1] es lineal; ease-in [0.42, 0, 1, 1] va lento al inicio; ease-out [0, 0, 0.58, 1] va rapido al inicio
    assert.ok(Math.abs(evalPista({bezier: [0, 0, 1, 1]}, 500) - 50) < 0.01);
    assert.ok(evalPista({bezier: [0.42, 0, 1, 1]}, 500) < 35);
    assert.ok(evalPista({bezier: [0, 0, 0.58, 1]}, 500) > 65);
    assert.equal(evalPista({bezier: [0.25, 0.1, 0.25, 1]}, 0), 0);
    assert.equal(evalPista({bezier: [0.25, 0.1, 0.25, 1]}, 1000), 100);
});

test("Fase 3: camara 2D con seguimiento suave determinista (camara.sigue)", () => {
    const baseObj = {
        nombre: "corredor", en: [200, 500], rect: [-20, -60, 20, 0], color: "#ff0000", borde: "#ff0000",
        claves: {x: [[0, 200, "lineal"], [1000, 1800, "mantener"], [2000, 1800]]},
    };
    // Seguimiento rigido con desplazar y limites
    const {m: mRig} = preparar({
        tipo: "escena", nombre: "SigR", duracion: 2000,
        camara: {sigue: {objeto: "corredor", desplazar: [0, -100], limites: [0, 0, 2000, 720]}},
        objetos: [baseObj],
    });
    const c = createCanvas(320, 180), ctx = c.getContext("2d");
    Render.dibujarCuadro(mRig, ctx, 320, 180, 500, {});
    const rMid = mRig.rectCamara();
    // en t=500, corredor esta en x=1000; viewport 1280 -> dentro de [0, 2000] (limites para cx: [640, 1360])
    assert.ok(Math.abs(rMid.cx - 1000) < 1, `cx rigido en t=500: ${rMid.cx}`);
    // en t=1000, corredor llega a x=1800 -> camara se clava en el limite derecho (2000 - 640 = 1360)
    Render.dibujarCuadro(mRig, ctx, 320, 180, 1000, {});
    assert.ok(Math.abs(mRig.rectCamara().cx - 1360) < 1, `limite derecho respetado: ${mRig.rectCamara().cx}`);

    // Seguimiento suave (suavizado: 300ms): va rezagado respecto al objetivo y es 100% determinista al saltar en el tiempo
    const {m: mSuave} = preparar({
        tipo: "escena", nombre: "SigS", duracion: 2500,
        camara: {sigue: {objeto: "corredor", suavizado: 300}},
        objetos: [baseObj],
    });
    Render.dibujarCuadro(mSuave, ctx, 320, 180, 1000, {});
    const cx1000_salto = mSuave.rectCamara().cx;
    assert.ok(cx1000_salto > 1000 && cx1000_salto < 1600, `rezago suave en t=1000: ${cx1000_salto}`);
    Render.dibujarCuadro(mSuave, ctx, 320, 180, 2400, {});
    const cx2400 = mSuave.rectCamara().cx;
    assert.ok(cx2400 > 1770 && cx2400 <= 1800, `al detenerse el corredor, la camara lo alcanza: ${cx2400}`);
    // Volver atras a t=1000 debe dar EXACTAMENTE el mismo valor (determinista)
    Render.dibujarCuadro(mSuave, ctx, 320, 180, 1000, {});
    assert.ok(Math.abs(mSuave.rectCamara().cx - cx1000_salto) < 1e-6, "determinista al retroceder");
});

test("Fase 3: compilador y descompilador (recortar, sesgo, bezier, camara.sigue y errores)", () => {
    const def = {
        tipo: "escena", nombre: "F3", duracion: 2000,
        camara: {sigue: {objeto: "heroe", suavizado: 250, desplazar: [40, -60], limites: [0, 0, 2400, 720]}},
        objetos: [{
            nombre: "heroe", en: [400, 500], rect: [-40, -80, 40, 0], color: "#00f", borde: "#00f",
            recortar: true, sesgo_x: -12, sesgo_y: 5,
            claves: {
                x: [[0, 400, "rebote"], [1000, 900, {bezier: [0.25, 0.1, 0.25, 1]}], [2000, 1200, "elastico"]],
                sesgo_x: [[0, -12, "rebasar"], [1000, 15]],
            },
            partes: [{nombre: "brillo", rect: [-20, -60, 20, -20], color: "#fff", sesgo_x: 8}],
        }],
    };
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const doc = {nombre: "F3", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena};
    const {def: d2} = Descompilador.descompilar(doc);
    assert.deepEqual(d2.camara.sigue, def.camara.sigue);
    const o = d2.objetos.find((x) => x.nombre === "heroe");
    assert.equal(o.recortar, true);
    assert.equal(o.sesgo_x, -12);
    assert.equal(o.sesgo_y, 5);
    assert.deepEqual(o.claves.x[1][2], {bezier: [0.25, 0.1, 0.25, 1]});
    assert.equal(o.claves.x[0][2], "rebote");
    assert.equal(o.claves.sesgo_x[0][2], "rebasar");
    assert.equal(o.partes[0].sesgo_x, 8);
    assert.deepEqual(Compilador.compilar(d2, () => null, () => null).errores, []);

    // Validaciones de error
    const err = (p) => Compilador.compilar({...def, ...p}, () => null, () => null).errores.join(" | ");
    assert.match(err({camara: {sigue: "fantasma"}}), /sigue: "fantasma"/);
    assert.match(err({camara: {sigue: {objeto: "heroe", limites: [100, 0, 50, 720]}}}), /limites/);
    assert.match(err({objetos: [{...def.objetos[0], sesgo_x: 90}]}), /sesgo_x/);
    assert.match(err({objetos: [{...def.objetos[0], recortar: "si"}]}), /recortar/);
    assert.match(err({objetos: [{...def.objetos[0], claves: {x: [[0, 0, {bezier: [1.5, 0, 0.5, 1]}], [1000, 10]]}}]}), /interpolacion invalida/);
});
