// Mini-juego de machacar ESPACIO. Mientras dura, Cuchi SIGUE envejeciendo
// (zafarte de la clase del Profe cuesta años de vida).
//
//   new Mash({ titulo, meta: 14, limite: 4.5, vejezSeg: 1.2, alTerminar: (exito) => {} })

import { W } from "../core/constants.js";
import { panel, FUENTE } from "./text.js";

export class Mash {
  constructor({ titulo, meta, limite, vejezSeg = 1.2, alTerminar = null }) {
    this.titulo = titulo;
    this.meta = meta;
    this.limite = limite;
    this.vejezSeg = vejezSeg;
    this.restante = limite;
    this.n = 0;
    this.alTerminar = alTerminar;
    this.done = false;
    this.t = 0;
  }

  update(dt, game) {
    this.t += dt;
    this.restante -= dt;
    game.state.edad += this.vejezSeg * dt; // mientras machacas, sigues envejeciendo
    if (game.input.ok) {
      this.n++;
      game.audio.efecto("mash");
    }

    if (this.n >= this.meta) return this._terminar(true, game);
    if (this.restante <= 0) return this._terminar(false, game);
  }

  _terminar(exito, game) {
    this.done = true;
    game.audio.efecto(exito ? "zafar" : "fallo");
    if (this.alTerminar) this.alTerminar(exito);
  }

  draw(ctx) {
    const x = 180,
      y = 120,
      w = W - 360,
      h = 150;
    panel(ctx, x, y, w, h);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `bold 22px ${FUENTE}`;
    ctx.fillText(this.titulo, W / 2, y + 40);

    ctx.fillStyle = "#2a3358";
    ctx.fillRect(x + 30, y + 62, w - 60, 28);
    ctx.fillStyle = "#8be28b";
    ctx.fillRect(
      x + 30,
      y + 62,
      (w - 60) * Math.min(1, this.n / this.meta),
      28,
    );

    ctx.fillStyle = this.restante < 1.5 ? "#ff6b6b" : "#f2c75c";
    ctx.font = `bold 20px ${FUENTE}`;
    ctx.fillText(`${Math.max(0, this.restante).toFixed(1)} s`, W / 2, y + 125);
    ctx.textAlign = "left";
  }
}
