// Pantallas de inicio del juego:
//   pericotito_welcome_page.png  ->  ya_no_soporto.png  ->  menú principal.
// Pasa sola a los pocos segundos; ESPACIO / ENTER acelera. Si una imagen falta,
// no traba: pasa directo a la siguiente.

import { W, H } from "../core/constants.js";
import { PANTALLAS } from "../core/assets.js";
import { FUENTE } from "./text.js";

const ORDEN = ["bienvenida", "yaNoSoporto"]; // claves de PANTALLAS, en orden
const DUR = 3.5; // segundos que se ve cada pantalla

export class SplashScene {
  enter(game) {
    this.i = 0; // qué pantalla se está viendo
    this.t = 0; // cuánto rato lleva en la pantalla actual
    this.claves = ORDEN.filter((k) => PANTALLAS[k]);
  }

  _img(game, i) {
    return game.assets.pantallas[this.claves[i]] || null;
  }

  _siguiente(game) {
    if (this.i + 1 >= this.claves.length) {
      game.goTo("menu");
    } else {
      this.i++;
      this.t = 0;
    }
  }

  update(dt, game) {
    this.t += dt;
    const img = this._img(game, this.i);
    if (!img) return this._siguiente(game); // no cargó: no trancamos el inicio
    if (this.t >= DUR || (game.input.ok && this.t > 0.25)) {
      this._siguiente(game);
    }
  }

  draw(ctx, game) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);

    const img = this._img(game, this.i);
    if (img) {
      // Fundido de entrada y salida: así cambia de pantalla con suavidad.
      const fundido = Math.min(this.t / 0.4, (DUR - this.t) / 0.4, 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, fundido));
      // Ambas imágenes son 1920x1080 (16:9): llenan el canvas sin deformarse.
      ctx.drawImage(img, 0, 0, W, H);
      ctx.globalAlpha = 1;

      if (Math.floor(this.t * 2) % 2 === 0) {
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.font = `15px ${FUENTE}`;
        ctx.fillText("ESPACIO para continuar", W / 2, H - 20);
        ctx.textAlign = "left";
      }
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `bold 24px ${FUENTE}`;
      ctx.fillText("Cargando...", W / 2, H / 2);
      ctx.textAlign = "left";
    }
  }
}
