// Fase F de mejoras v2: lector de BVH (captura de movimiento). Sin dependencias.
//
//   const b = leerBvh(texto)
//   b.huesos: [{nombre, padre (indice o -1), offset: [x, y, z], canales: ["Xposition", "Zrotation", ...], inicio (columna), fin?: [x, y, z]}]
//   b.cuadros, b.dt (s por cuadro), b.datos: Float64Array (cuadros x columnas)
//   posiciones(b, f) -> [[x, y, z]...] de cada hueso (y fin de los que terminan en "End Site": posicionesFin)
//
// Rotaciones en grados, aplicadas en el orden de los canales (CMU: Z X Y), como en cualquier lector de BVH.

export function leerBvh(texto) {
    const tok = texto.replace(/\r/g, "").split(/\s+/).filter(Boolean);
    let i = 0;
    const sig = () => tok[i++];
    const esperar = (s) => { const t = sig(); if (t !== s) throw new Error(`BVH: se esperaba "${s}" y vino "${t}"`); };
    if (sig() !== "HIERARCHY") throw new Error("BVH: falta HIERARCHY");
    const huesos = [];
    let columnas = 0;
    function hueso(padre) {
        const nombre = sig();
        esperar("{");
        const h = {nombre, padre, offset: [0, 0, 0], canales: [], inicio: columnas};
        const idx = huesos.length;
        huesos.push(h);
        for (;;) {
            const t = sig();
            if (t === "OFFSET") h.offset = [Number(sig()), Number(sig()), Number(sig())];
            else if (t === "CHANNELS") { const n = Number(sig()); for (let k = 0; k < n; k++) h.canales.push(sig()); h.inicio = columnas; columnas += n; }
            else if (t === "JOINT") hueso(idx);
            else if (t === "End") { esperar("Site"); esperar("{"); esperar("OFFSET"); h.fin = [Number(sig()), Number(sig()), Number(sig())]; esperar("}"); }
            else if (t === "}") return;
            else throw new Error(`BVH: palabra inesperada "${t}" en ${nombre}`);
        }
    }
    const t0 = sig();
    if (t0 !== "ROOT") throw new Error("BVH: falta ROOT");
    hueso(-1);
    esperar("MOTION");
    esperar("Frames:");
    const cuadros = Number(sig());
    esperar("Frame"); esperar("Time:");
    const dt = Number(sig());
    const datos = new Float64Array(cuadros * columnas);
    for (let k = 0; k < cuadros * columnas; k++) {
        const v = Number(sig());
        if (!Number.isFinite(v)) throw new Error(`BVH: faltan datos (cuadro ${Math.floor(k / columnas)})`);
        datos[k] = v;
    }
    return {huesos, cuadros, dt, columnas, datos, indice: Object.fromEntries(huesos.map((h, k) => [h.nombre, k]))};
}

// matrices 4x4 por filas (Float64Array de 16)
const ident = () => new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function mul(a, b) {
    const r = new Float64Array(16);
    for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) { let s = 0; for (let k = 0; k < 4; k++) s += a[f * 4 + k] * b[k * 4 + c]; r[f * 4 + c] = s; }
    return r;
}
function rot(eje, grados) {
    const a = grados * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = ident();
    if (eje === "X") { m[5] = c; m[6] = -s; m[9] = s; m[10] = c; }
    else if (eje === "Y") { m[0] = c; m[2] = s; m[8] = -s; m[10] = c; }
    else { m[0] = c; m[1] = -s; m[4] = s; m[5] = c; }
    return m;
}
const tras = (x, y, z) => { const m = ident(); m[3] = x; m[7] = y; m[11] = z; return m; };
const punto = (m, p = [0, 0, 0]) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];

// matrices de mundo de cada hueso en el cuadro f
export function mundo(b, f) {
    const fila = f * b.columnas, M = [];
    for (let k = 0; k < b.huesos.length; k++) {
        const h = b.huesos[k];
        let pos = [...h.offset], R = ident();
        h.canales.forEach((c, j) => {
            const v = b.datos[fila + h.inicio + j];
            if (c.endsWith("position")) pos["XYZ".indexOf(c[0])] += v;
            else R = mul(R, rot(c[0], v));
        });
        const local = mul(tras(...pos), R);
        M.push(h.padre < 0 ? local : mul(M[h.padre], local));
    }
    return M;
}
export function posiciones(b, f) { return mundo(b, f).map((m) => punto(m)); }
// punta de los huesos que terminan en "End Site" (la cabeza, la punta del pie)
export function posicionesFin(b, f) { return mundo(b, f).map((m, k) => (b.huesos[k].fin ? punto(m, b.huesos[k].fin) : null)); }
