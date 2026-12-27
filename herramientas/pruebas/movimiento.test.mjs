// Fase F de planeacion_mejoras_animacion.md: lector de BVH, conversion a angulos 2D, reduccion de claves y uso de
// un gesto en un personaje (herramientas/movimiento/). Con un BVH chico escrito a mano: sin descargas.
import {test} from "node:test";
import assert from "node:assert/strict";
import {leerBvh, posiciones, posicionesFin} from "../movimiento/bvh.mjs";
import {convertir, reducir} from "../movimiento/convertir.mjs";
import {aplicarGesto, prepararGesto, valorClaves} from "../movimiento/usar.mjs";

const pierna = (lado, x) => `JOINT ${lado}UpLeg { OFFSET ${x} 0 0 CHANNELS 3 Zrotation Xrotation Yrotation
  JOINT ${lado}Leg { OFFSET 0 -4 0 CHANNELS 3 Zrotation Xrotation Yrotation
   JOINT ${lado}Foot { OFFSET 0 -4 0 CHANNELS 3 Zrotation Xrotation Yrotation End Site { OFFSET 0 0 1 } } } }`;
const brazo = (lado, x) => `JOINT ${lado}Arm { OFFSET ${x} 0 0 CHANNELS 3 Zrotation Xrotation Yrotation
   JOINT ${lado}ForeArm { OFFSET 0 -3 0 CHANNELS 3 Zrotation Xrotation Yrotation
    JOINT ${lado}Hand { OFFSET 0 -3 0 CHANNELS 3 Zrotation Xrotation Yrotation End Site { OFFSET 0 -1 0 } } } }`;
// columnas: Hips 6, LeftUpLeg..LeftFoot 9, RightUpLeg..RightFoot 9, Neck 3, Head 3, LeftArm..LeftHand 9, RightArm..RightHand 9 = 48
const cuadro = (cambios) => { const f = new Array(48).fill(0); for (const [k, v] of Object.entries(cambios)) f[k] = v; return f.join(" "); };
const LARM = 6 + 9 + 9 + 3 + 3;   // columna de LeftArm (Z X Y)
const BVH = `HIERARCHY
ROOT Hips { OFFSET 0 0 0 CHANNELS 6 Xposition Yposition Zposition Zrotation Xrotation Yrotation
 ${pierna("Left", 1)}
 ${pierna("Right", -1)}
 JOINT Neck { OFFSET 0 5 0 CHANNELS 3 Zrotation Xrotation Yrotation
  JOINT Head { OFFSET 0 1 0 CHANNELS 3 Zrotation Xrotation Yrotation End Site { OFFSET 0 1 0 } }
  ${brazo("Left", 1.5)}
  ${brazo("Right", -1.5)}
 }
}
MOTION
Frames: 3
Frame Time: 0.5
${cuadro({})}
${cuadro({[LARM + 1]: -90})}
${cuadro({1: 2, [LARM]: 90})}
`;

test("BVH: jerarquia, canales y posiciones por cuadro", () => {
    const b = leerBvh(BVH);
    assert.equal(b.huesos.length, 15);
    assert.equal(b.columnas, 48);
    assert.equal(b.cuadros, 3);
    assert.equal(b.huesos[b.indice.LeftForeArm].padre, b.indice.LeftArm);
    const p0 = posiciones(b, 0), fin0 = posicionesFin(b, 0);
    assert.deepEqual(p0[b.indice.LeftHand].map((v) => Math.round(v * 1e6) / 1e6), [1.5, -1, 0]);
    assert.deepEqual(fin0[b.indice.Head].map((v) => Math.round(v * 1e6) / 1e6), [0, 7, 0]);
    // cuadro 1: el brazo izquierdo gira -90 en X y apunta hacia adelante (+Z)
    const p1 = posiciones(b, 1);
    assert.deepEqual(p1[b.indice.LeftHand].map((v) => Math.round(v * 1e6) / 1e6), [1.5, 5, 6]);
    // cuadro 2: la cadera sube 2
    assert.equal(Math.round(posiciones(b, 2)[b.indice.Hips][1] * 1e6) / 1e6, 2);
    assert.throws(() => leerBvh("HIERARCHY\nROOT A { OFFSET 0 0 0 CHANNELS 1 Xposition }\nMOTION\nFrames: 2\nFrame Time: 0.1\n1"), /faltan datos/);
});

test("conversion: angulo 2D relativo al padre y al reposo, de perfil y de frente, y la cadera escalada", () => {
    const b = leerBvh(BVH);
    const g = convertir(b, {vista: "perfil", error: 0.01, alto: 300, desde: 0});
    const a = (parte, t) => valorClaves(g.pistas[parte], t);
    assert.equal(a("torso", 0), 0);
    assert.equal(a("hombro_i", 0), 0);
    assert.equal(a("hombro_i", 500), -90, "de perfil el brazo hacia adelante queda horizontal (a la derecha)");
    assert.equal(a("codo_i", 500), 0, "el antebrazo sigue al brazo");
    assert.equal(g.pistas.tobillo_i, undefined, "sin LeftToeBase no hay tobillo");
    // la cadera sube 2 de 15 unidades de alto -> 40 px de un personaje de 300
    assert.equal(valorClaves(g.raiz.y, 1000), -40);
    assert.equal(g.duracion, 1000);
    // de frente: girar en Z (cuadro 2) levanta el brazo hacia el costado del actor (a la derecha de la pantalla)
    const f = convertir(b, {vista: "frente", error: 0.01, desde: 0});
    assert.equal(valorClaves(f.pistas.hombro_i, 1000), -90);
    assert.throws(() => convertir(b, {desde: 2, hasta: 1}), /no tiene cuadros/);
});

test("reduccion: una recta queda en 2 claves y una curva respeta el error", () => {
    const recta = Array.from({length: 50}, (_, k) => [k * 10, k * 2]);
    assert.deepEqual(reducir(recta, 0.5), [[0, 0], [490, 98]]);
    const curva = Array.from({length: 120}, (_, k) => [k * 10, 40 * Math.sin(k / 12)]);
    const r = reducir(curva, 1);
    assert.ok(r.length < 30 && r.length > 4, `${r.length}`);
    for (const [t, v] of curva) assert.ok(Math.abs(valorClaves(r, t) - v) <= 1.0001);
});

test("usar un gesto: lado, intensidad, velocidad, mezcla con la pose y la cadera", () => {
    const g = {vista: "perfil", alto: 300, duracion: 1000, pistas: {hombro_i: [[0, 0], [500, -90], [1000, 0]], codo_i: [[0, 0], [1000, 20]]}, raiz: {x: [[0, 0], [1000, 30]], y: [[0, 0], [500, -60], [1000, 0]]}};
    const p = prepararGesto(g, {lado: "otro", intensidad: 0.5, velocidad: 2});
    assert.deepEqual(p.pistas.hombro_d, [[0, 0], [250, -45], [500, 0]]);
    assert.equal(p.pistas.hombro_i, undefined);
    const frente = prepararGesto({...g, vista: "frente"}, {lado: "otro"});
    assert.deepEqual(frente.pistas.hombro_d[1], [500, 90], "de frente la otra mano es el reflejo");
    const lia = {nombre: "lia", en: [300, 1000], partes: [{nombre: "torso", partes: [{nombre: "hombro_i", rotacion: 10, claves: {rotacion: [[0, 10], [5000, 30]]}, partes: [{nombre: "codo_i"}]}]}]};
    const o = aplicarGesto(lia, g, {desde: 2000, alto: 150, mezcla: 200});
    const hombro = o.partes[0].partes[0];
    assert.equal(valorClaves(hombro.claves.rotacion, 2000), valorClaves(lia.partes[0].partes[0].claves.rotacion, 2000), "entra desde la pose que tenia");
    assert.equal(valorClaves(hombro.claves.rotacion, 2500), -90);
    assert.ok(Math.abs(valorClaves(hombro.claves.rotacion, 3200) - valorClaves(lia.partes[0].partes[0].claves.rotacion, 3200)) < 0.11, "y vuelve a ella");
    assert.equal(valorClaves(hombro.claves.rotacion, 5000), 30, "lo de despues no cambia");
    assert.equal(valorClaves(o.claves.y, 2500), 1000 - 30, "la cadera sube la mitad (personaje de 150 px)");
    assert.equal(valorClaves(o.claves.x, 0), 300);
    assert.deepEqual(o._gesto.faltan, []);
    assert.equal(lia.partes[0].partes[0].claves.rotacion.length, 2, "no toca el original");
    assert.deepEqual(aplicarGesto({nombre: "x", partes: []}, g, {desde: 0})._gesto.faltan, ["hombro_i", "codo_i"]);
});

test("pies en el piso: la cadera baja o sube para que el pie apoyado toque el suelo y en el aire conserva el arco", async () => {
    const {apoyarPies} = await import("../movimiento/usar.mjs");
    // rodilla doblada 60 y muslo adelante -30: el pie queda 100*sin(60) + 100*sin(120) = 173.2 debajo de la cadera
    const pistas = {cadera_i: [[0, -30], [1000, -30]], rodilla_i: [[0, 60], [1000, 60]]};
    const r = apoyarPies([[0, -200], [1000, -200]], pistas, {i: [[0, 1000]]}, 1000, {muslo: 100, pierna: 100}, {});
    for (const t of [0, 500, 1000]) assert.ok(Math.abs(valorClaves(r, t) + 173.2) < 0.2, `${valorClaves(r, t)}`);
    // salto: en el aire (400..600) la cadera sigue su arco mas la correccion
    const salto = [[0, -200], [400, -200], [500, -260], [600, -200], [1000, -200]];
    const s = apoyarPies(salto, {cadera_i: [[0, 0]], rodilla_i: [[0, 0]]}, {i: [[0, 400], [600, 1000]]}, 1000, {muslo: 90, pierna: 90, tobillo: 10}, {});
    assert.ok(Math.abs(valorClaves(s, 200) + 190) < 0.5, "apoyado: la pierna estirada mide 190");
    assert.ok(Math.abs(valorClaves(s, 500) + 250) < 1.5, `en el aire conserva los 60 px del salto (${valorClaves(s, 500)})`);
});
