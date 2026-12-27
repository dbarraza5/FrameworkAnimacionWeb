// Fase D de planeacion_mejoras_animacion.md: guias de encuadre 9:16 del lienzo (Guias.js) y forma de
// onda del audio en la linea de tiempo (Sonido/Onda.js). Las dos son solo del editor.
import {test} from "node:test";
import assert from "node:assert/strict";
import {cargarMotor} from "../lib/motor.mjs";

const {Guias, Onda} = await cargarMotor();

const cerca = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

test("guias: escena horizontal -> recorte 9:16 centrado con su zona segura", () => {
    const g = Guias.guiasEncuadre({x: 0, y: 0, ancho: 1920, alto: 1080});
    assert.ok(g.recorte);
    cerca(g.recorte.alto, 1080);
    cerca(g.recorte.ancho, 1080 * 9 / 16);
    cerca(g.recorte.x + g.recorte.ancho / 2, 960);            // centrado
    // zona por defecto del vertical: 6 % lados, 12 % arriba, 20 % abajo
    cerca(g.segura.y, 1080 * 0.12);
    cerca(g.segura.y + g.segura.alto, 1080 * 0.8);
    cerca(g.segura.x, g.recorte.x + g.recorte.ancho * 0.06);
    assert.equal(g.tercios.length, 4);
    cerca(g.tercios[0][0], 640);
});

test("guias: escena vertical usa su propia zona_segura y no dibuja recorte", () => {
    const zona = {arriba: 0.1, abajo: 0.25, izquierda: 0.05, derecha: 0.15};
    const g = Guias.guiasEncuadre({x: -540, y: -960, ancho: 1080, alto: 1920}, zona);
    assert.equal(g.recorte, null);
    cerca(g.segura.x, -540 + 1080 * 0.05);
    cerca(g.segura.ancho, 1080 * 0.8);
    cerca(g.segura.y + g.segura.alto, -960 + 1920 * 0.75);
    assert.equal(Guias.guiasEncuadre(null), null);
});

test("guias: dibujar no rompe y no deja estado en el contexto", () => {
    const llamadas = [];
    const ctx = new Proxy({}, {
        get: (o, k) => (k in o ? o[k] : (...a) => llamadas.push(k)),
        set: (o, k, v) => { o[k] = v; return true; },
    });
    const g = Guias.dibujarGuias(ctx, {x: 0, y: 0, ancho: 1920, alto: 1080}, 10, 20, 0.5);
    assert.ok(g);
    assert.equal(llamadas.filter((k) => k === "save").length, llamadas.filter((k) => k === "restore").length);
    assert.ok(llamadas.includes("strokeRect"));
});

// buffer falso: 1 s a 1000 Hz, silencio y una rafaga fuerte entre 400 y 500 ms
function buffer() {
    const d = new Float32Array(1000);
    for (let i = 400; i < 500; i++) d[i] = i % 2 ? 0.8 : -0.8;
    for (let i = 0; i < 100; i++) d[i] = 0.1;
    return {sampleRate: 1000, numberOfChannels: 1, getChannelData: () => d};
}

test("onda: picos por tramos de 10 ms y cache por buffer", () => {
    const b = buffer();
    const p = Onda.picosDe(b);
    assert.equal(p.picos.length, 100);
    cerca(p.dur_ms, 1000);
    cerca(p.picos[0], 0.1);
    cerca(p.picos[45], 0.8);
    cerca(p.picos[20], 0);
    assert.equal(Onda.picosDe(b), p);
    assert.equal(Onda.picosDe(null), null);
});

test("onda: columnas en tiempo de escena con desplazamiento, volumen, recorte y bucle", () => {
    const p = Onda.picosDe(buffer());
    const de = () => p;
    // clip que empieza en 2000 ms; 10 ms por pixel desde t0 = 1500
    let col = Onda.columnasOnda([{sonido: "a", t: 2000, volumen: 0.5}], de, 1500, 10, 300);
    cerca(col[0], 0);                         // antes del clip
    cerca(col[50], 0.05);                     // 2000 ms: primer tramo (0.1 * 0.5)
    cerca(col[50 + 45], 0.4);                 // 2450 ms: rafaga (0.8 * 0.5)
    cerca(col[50 + 100], 0);                  // el archivo dura 1 s
    // recorte [400, 500] en bucle hasta 2300: la rafaga se repite cada 100 ms
    col = Onda.columnasOnda([{sonido: "a", t: 2000, fin: 2300, recorte: [400, 500], bucle: true}], de, 2000, 10, 40);
    cerca(col[5], 0.8);
    cerca(col[15], 0.8);
    cerca(col[25], 0.8);
    cerca(col[35], 0);
    // sonido sin cargar: no se dibuja
    col = Onda.columnasOnda([{sonido: "x", t: 0}], () => null, 0, 10, 10);
    assert.ok(col.every((v) => v === 0));
});

test("onda: marcadores ordenados por inicio", () => {
    const m = Onda.marcadoresAudio([{sonido: "b", t: 900}, {sonido: "a", t: 100, fin: 400}]);
    assert.deepEqual(m.map((x) => x.sonido), ["a", "b"]);
});
