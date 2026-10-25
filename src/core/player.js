// IMPORTANTE: Si se cambian estos números cambia la "sensación" del juego:
// recalcular que los obstáculos de src/data/entities.js sigan siendo saltables.
//
// Salto: velocidad inicial 900 px/s, gravedad 2200 px/s^2 -> altura máx ~184 px, ~0.82 s en el aire.

import { GROUND, PX, ETAPA_ESCOLAR, EDAD_ANCIANO } from "./constants.js";
import { drawSprite } from "./draw.js";

const SALTO_VY = -900;
const GRAVEDAD = 2200;
export const HITBOX_W = 36;
export const ALTO_PIE = 72;
export const ALTO_AGACHADO = 50;
// Agachado (acostado): más largo que alto. Igual en todas las edades.
export const ANCHO_AGACHADO = 100;

// Etapa de vida según la edad: define el sprite y qué tan bien le sale correr.
export function etapaDe(edad) {
  if (edad >= EDAD_ANCIANO) return "anciano";
  if (edad >= ETAPA_ESCOLAR) return "trabajador";
  return "escolar";
}

// Nombre de sprite para una acción dada, por ejemplo: spriteDe(18, 'run') -> 'cuchi_escolar_run'
export function spriteDe(edad, accion) {
  return `cuchi_${etapaDe(edad)}_${accion}`;
}

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.y = GROUND; // posición de los pies
    this.vy = 0;
    this.enSuelo = true;
    this.agachado = false;
  }

  get alto() {
    return this.agachado ? ALTO_AGACHADO : ALTO_PIE;
  }

  get ancho() {
    return this.agachado ? ANCHO_AGACHADO : HITBOX_W;
  }

  // Rectángulo de colisión en coordenadas de pantalla
  get rect() {
    return {
      x: PX - this.ancho / 2,
      y: this.y - this.alto,
      w: this.ancho,
      h: this.alto,
    };
  }

  update(dt, input, aturdido) {
    if (input.saltar && this.enSuelo && !aturdido) {
      this.vy = SALTO_VY;
      this.enSuelo = false;
    }
    this.agachado = input.agachar && this.enSuelo && !aturdido;

    if (!this.enSuelo) {
      this.vy += GRAVEDAD * dt * (input.agachar ? 1.6 : 1); // bajar rápido con la flecha abajo
      this.y += this.vy * dt;
      if (this.y >= GROUND) {
        this.y = GROUND;
        this.vy = 0;
        this.enSuelo = true;
      }
    }
  }

  draw(ctx, assets, t, golpeado, invulnerable, edad = 0) {
    if (invulnerable > 0 && !golpeado && Math.floor(t * 14) % 2 === 0) return; // parpadeo
    let accion = "run";
    if (golpeado) accion = "hit";
    else if (!this.enSuelo) accion = "jump";
    else if (this.agachado) accion = "duck";
    if (accion === "duck") return this.dibujarAgachado(ctx, assets, spriteDe(edad, accion), t);
    drawSprite(
      ctx,
      assets,
      spriteDe(edad, accion),
      PX - 30,
      this.y - this.alto,
      60,
      this.alto,
      t,
    );
  }

  // La imagen agachada entra en la caja del hitbox sin deformarse (cada edad tiene otra proporción)
  dibujarAgachado(ctx, assets, nombre, t) {
    let w = ANCHO_AGACHADO,
      h = ALTO_AGACHADO;
    const entrada = assets.img[nombre];
    const img = Array.isArray(entrada) ? entrada[0] : entrada;
    if (img) {
      const k = Math.min(w / img.width, h / img.height);
      w = img.width * k;
      h = img.height * k;
    }
    drawSprite(ctx, assets, nombre, PX - w / 2, this.y - h, w, h, t);
  }
}
