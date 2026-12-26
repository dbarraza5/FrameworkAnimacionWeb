// Fase 2 (documento/planeacion_mejoras_motor.md): pruebas de las optimizaciones de rendimiento:
//   1. Cache de sprites para particulas `suave: "si"` (hits, limite de memoria y fidelidad de color).
//   2. Pool reutilizable de lienzos offscreen en sombras 2D/3D y Z-buffer (sin crear <canvas> por cuadro).
//   3. Indice Map cacheado por WeakMap en `obtenerPuntosContorno` (incluida invalidacion al mutar figuras).
import {test} from "node:test";
import assert from "node:assert/strict";
import {createCanvas} from "canvas";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, GestionEvento, Render, estadisticasCacheSprites, estadisticasPoolLienzos} = await cargarMotor();

function preparar(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "p2");
    m.asegurarCamara();
    m.reproducirProceso();
    m.escena = r.resultado.escena || {};
    m.configuracion_lienzo.x_delta_original = 0;
    m.configuracion_lienzo.y_delta_original = 0;
    m.procesandoEventos();
    return m;
}

test("Fase 2: cache de sprites para particulas suave reutiliza texturas y conserva color (sin desborde en 255)", () => {
    const def = {
        tipo: "escena", nombre: "Sp", duracion: 3000,
        objetos: [{nombre: "fondo", en: [0, 0], rect: [0, 0, 1280, 720], color: "#000000", borde: "#000000"}],
        efectos: [{
            tipo: "particulas", nombre: "fuego", en: [640, 360],
            inicio: 0, fin: 3000, tasa: 80, vida: 900, velocidad: 5, dispersion: 10,
            tam_ini: 48, tam_fin: 48, color_ini: "#ffea56", color_fin: "#ffea56",
            suave: "si", opacidad: 1,
        }],
    };
    const m = preparar(def);
    const c = createCanvas(320, 180), ctx = c.getContext("2d");
    const antes = estadisticasCacheSprites();
    for (let t = 500; t <= 1500; t += 200) Render.dibujarCuadro(m, ctx, 320, 180, t, {});
    const despues = estadisticasCacheSprites();
    assert.ok(despues.hits - antes.hits > 100, `esperaba >100 hits de cache, dio ${despues.hits - antes.hits}`);
    assert.ok(despues.tamano <= 256, `tamano acotado: ${despues.tamano}`);
    // El color amarillo intenso (#ffea56, R=255) debe mantenerse amarillo (R alto, G alto, B bajo)
    const d = ctx.getImageData(160, 90, 1, 1).data;
    assert.ok(d[0] > 200 && d[1] > 180 && d[2] < 120, `color fiel en el centro: ${[...d]}`);
});

test("Fase 2: pool de lienzos offscreen reutiliza el mismo canvas en multiples sombras y cuadros", () => {
    const objetos = [
        {nombre: "piso", en: [0, 500], plano: -1, rect: [0, 0, 1280, 220], color: "#ffffff", borde: "#ffffff"},
    ];
    for (let i = 0; i < 6; i++) {
        objetos.push({
            nombre: `poste_${i}`, en: [200 + i * 160, 560], plano: 0,
            rect: [-18, -140, 18, 0], color: "#ff0000", borde: "#ff0000",
            sombra: {angulo: 30, piso: 560, aplastar: 0.35, opacidad: 0.5, desenfoque: 2},
        });
    }
    const m = preparar({tipo: "escena", nombre: "Pool", duracion: 1000, profundidad: true, objetos});
    const c = createCanvas(320, 180), ctx = c.getContext("2d");
    // primer cuadro calienta el pool
    Render.dibujarCuadro(m, ctx, 320, 180, 0, {});
    const c1 = estadisticasPoolLienzos().creaciones;
    // 5 cuadros mas (30 sombras) deben hacer 0 creaciones nuevas
    for (let k = 1; k <= 5; k++) Render.dibujarCuadro(m, ctx, 320, 180, k * 100, {});
    const c2 = estadisticasPoolLienzos().creaciones;
    assert.equal(c2, c1, `esperaba 0 nuevas asignaciones de canvas tras calentar el pool (${c1} -> ${c2})`);
    // verificar que la sombra se sigue dibujando sobre el piso blanco a la derecha del primer poste
    const px = ctx.getImageData(Math.round((200 + 25) / 4), Math.round(545 / 4), 1, 1).data;
    assert.ok(px[0] < 220, `sombra visible sobre el piso blanco: ${[...px]}`);
});

test("Fase 2: indice Map en obtenerPuntosContorno dibuja poligonos densos y se invalida al mutar figuras", () => {
    const def = {
        tipo: "escena", nombre: "Poly", duracion: 1000,
        objetos: [{nombre: "disco", en: [640, 360], circulo: {r: 120, lados: 64}, color: "#0000ff", borde: "#0000ff"}],
    };
    const m = preparar(def);
    const c = createCanvas(320, 180), ctx = c.getContext("2d");
    Render.dibujarCuadro(m, ctx, 320, 180, 0, {});
    const centro = ctx.getImageData(160, 90, 1, 1).data;
    assert.deepEqual([centro[0], centro[1], centro[2]], [0, 0, 255], "poligono de 64 lados dibujado correctamente");

    // Mutar in-place una figura (agregar una figura extra a lista_figuras) no rompe el indice WeakMap
    const g = m.gestion_grupos_originales.getGrupo("disco");
    g.lista_figuras.push({nombre: "extra", tipo_figura: "PUNTO", atributos: {cx: 0, cy: 0}});
    Render.dibujarCuadro(m, ctx, 320, 180, 100, {});
    const centro2 = ctx.getImageData(160, 90, 1, 1).data;
    assert.deepEqual([centro2[0], centro2[1], centro2[2]], [0, 0, 255]);
});
