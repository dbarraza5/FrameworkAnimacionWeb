// 3D proyectado, Fase 1B (documento/planeacion_mejoras_motor.md): matrices 4x4 en orden por filas
// (Float64 array de 16 elementos) para componer transformaciones jerarquicas 2D + 3D exactas
// (traslacion, rotacion Z/X/Y y escala X/Y/Z alrededor del ancla de cada nodo).

const RAD = Math.PI / 180;

export function identidad() {
    return [
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1,
    ];
}

export function multiplicar(A, B) {
    const R = new Array(16);
    for (let i = 0; i < 4; i++) {
        const i4 = i * 4;
        const a0 = A[i4], a1 = A[i4 + 1], a2 = A[i4 + 2], a3 = A[i4 + 3];
        for (let j = 0; j < 4; j++) {
            R[i4 + j] = a0 * B[j] + a1 * B[4 + j] + a2 * B[8 + j] + a3 * B[12 + j];
        }
    }
    return R;
}

export function trasladar(tx, ty, tz) {
    return [
        1, 0, 0, tx,
        0, 1, 0, ty,
        0, 0, 1, tz,
        0, 0, 0, 1,
    ];
}

export function escalar(sx, sy, sz) {
    return [
        sx, 0, 0, 0,
        0, sy, 0, 0,
        0, 0, sz, 0,
        0, 0, 0, 1,
    ];
}

// Rotacion 2D (sentido horario en pantalla con Y hacia abajo)
export function rotarZ(grados) {
    const a = grados * RAD, c = Math.cos(a), s = Math.sin(a);
    return [
        c, -s, 0, 0,
        s,  c, 0, 0,
        0,  0, 1, 0,
        0,  0, 0, 1,
    ];
}

// Giro 3D sobre eje X (+ = borde superior -y se aleja hacia +z)
export function rotarX(grados) {
    const a = grados * RAD, c = Math.cos(a), s = Math.sin(a);
    return [
        1, 0,  0, 0,
        0, c,  s, 0,
        0, -s, c, 0,
        0, 0,  0, 1,
    ];
}

// Giro 3D sobre eje Y (+ = lado derecho +x se aleja hacia +z)
export function rotarY(grados) {
    const a = grados * RAD, c = Math.cos(a), s = Math.sin(a);
    return [
        c, 0, -s, 0,
        0, 1,  0, 0,
        s, 0,  c, 0,
        0, 0,  0, 1,
    ];
}

// Matriz local de un nodo alrededor de su ancla A = {x, y, z}:
// T(A) * Ry(rot_y) * Rx(rot_x) * Rz(rotacion) * S(sx, sy, sz) * T(-A)
export function matrizNodo(A, {rotacion = 0, escala_x = 1, escala_y = 1, escala_z = 1, rot_x = 0, rot_y = 0}) {
    let M = escalar(escala_x, escala_y, escala_z);
    if (rotacion) M = multiplicar(rotarZ(rotacion), M);
    if (rot_x) M = multiplicar(rotarX(rot_x), M);
    if (rot_y) M = multiplicar(rotarY(rot_y), M);
    // T(A) * M * T(-A)
    const tx = A.x - (M[0] * A.x + M[1] * A.y + M[2] * A.z);
    const ty = A.y - (M[4] * A.x + M[5] * A.y + M[6] * A.z);
    const tz = A.z - (M[8] * A.x + M[9] * A.y + M[10] * A.z);
    M[3] = tx; M[7] = ty; M[11] = tz;
    return M;
}

export function aplicarPunto(M, p) {
    const x = p.x, y = p.y, z = p.z;
    return {
        x: M[0] * x + M[1] * y + M[2] * z + M[3],
        y: M[4] * x + M[5] * y + M[6] * z + M[7],
        z: M[8] * x + M[9] * y + M[10] * z + M[11],
    };
}

export function aplicarVector(M, v) {
    const x = v.x, y = v.y, z = v.z;
    return {
        x: M[0] * x + M[1] * y + M[2] * z,
        y: M[4] * x + M[5] * y + M[6] * z,
        z: M[8] * x + M[9] * y + M[10] * z,
    };
}

// Determinante de la submatriz 3x3 lineal (negativo = espejo impar -> invierte normales)
export function det3(M) {
    return M[0] * (M[5] * M[10] - M[6] * M[9])
         - M[1] * (M[4] * M[10] - M[6] * M[8])
         + M[2] * (M[4] * M[9]  - M[5] * M[8]);
}
