// Benchmark de Fase 2 (documento/planeacion_mejoras_motor.md):
// Mide ms/cuadro en una escena pesada 2D (particulas `suave: "si"`, multiples sombras 2D y
// poligonos detallados) y tambien en una escena 3D con Z-buffer + sombras + particulas.
//   node herramientas/pruebas/bench_fase2.mjs
import fs from "fs";
import {createCanvas} from "canvas";
import {cargarMotor} from "../lib/motor.mjs";

const {Compilador, GestionEvento, Render} = await cargarMotor();

function cargar(archivo) {
    const def = JSON.parse(fs.readFileSync(archivo, "utf8"));
    const r = Compilador.compilar(def, () => null, () => null);
    if (!r.ok) throw new Error(archivo + ": " + r.errores.join(" | "));
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "bench");
    m.asegurarCamara();
    m.reproducirProceso();
    m.escena = r.resultado.escena || {};
    m.configuracion_lienzo.x_delta_original = 0;
    m.configuracion_lienzo.y_delta_original = 0;
    return m;
}

function medir(nombre, archivo, W, H, cuadros = 20, tInicio = 2500, paso = 60) {
    const m = cargar(archivo);
    const c = createCanvas(W, H), ctx = c.getContext("2d");
    // calentamiento (2 cuadros)
    Render.dibujarCuadro(m, ctx, W, H, tInicio, {});
    Render.dibujarCuadro(m, ctx, W, H, tInicio + paso, {});
    const t0 = performance.now();
    for (let i = 0; i < cuadros; i++) {
        Render.dibujarCuadro(m, ctx, W, H, tInicio + (i + 2) * paso, {});
    }
    const total = performance.now() - t0;
    const promedio = total / cuadros;
    process.stderr.write(`${nombre} (${W}x${H}, ${cuadros} cuadros): ${promedio.toFixed(2)} ms/cuadro (total ${total.toFixed(0)} ms)\n`);
    return promedio;
}

medir("Escena 2D pesada (Plaza fogatas)", "herramientas/ejemplos/fase2/escena.json", 640, 360, 20, 2500, 60);
medir("Escena 3D Z-buffer (Fase 1B)", "herramientas/ejemplos/tres_d/fase1b/escena.json", 640, 360, 12, 2200, 100);
