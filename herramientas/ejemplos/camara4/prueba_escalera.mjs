// Cámara 4: capítulo de prueba de la escalera (CAM 3). 4 escenas: ventana de escuela o letrero de SALIDA,
// camara desde abajo o desde arriba. 7 s cada una: 3,5 s vacia y despues aparece la figura.
import {K} from "../enfield/base.mjs";
import {figura, Df} from "./escuela.mjs";
import {escalera2, ESCA2} from "./escalera2.mjs";
import {escribir, vigilancia, hora} from "./tomas.mjs";
const guardar = (n, e) => { const {_ini, ...x} = e; escribir(n, x); };

export const CAMARAS = {
    abajo: {x: 115, y: -600, z: Math.round(40 + Df(70) - Df(74)), gy: -12, gx: -10, fov: 70},
    arriba: {x: 60, y: -820, z: 1060, gy: 184, gx: -32, fov: 80},
};
// la figura: en el descanso (como en la historia); desde arriba, al pie de la escalera
const FIG = {abajo: () => figura("figura", 96, 1030, {y: ESCA2.descanso}), arriba: () => figura("figura", 70, 120)};
const aparece = (o) => ({...o, claves: {opacidad: K([0, 0, "mantener"], [3500, 1, "mantener"])}});

const h = hora(1, 0, 12);
let i = 0;
for (const luz of ["ventana", "salida"]) for (const cam of ["abajo", "arriba"]) {
    i++;
    guardar(`prueba_esc_${luz}_${cam}`, vigilancia(`P${i}. Escalera: ${luz}, cámara desde ${cam}`, [
        {cam: "esc", dur: 7000, hora: h, lugar: () => escalera2({luz, arriba: cam === "arriba"}), camara: CAMARAS[cam], objetos: () => [aparece(FIG[cam]())]}]));
}
