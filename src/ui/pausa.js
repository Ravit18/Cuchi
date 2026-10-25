// Menú de pausa: ESC / P, o sola al perder el foco.

import { W, H } from "../core/constants.js";
import { panel, FUENTE } from "./text.js";

const OPCIONES = [
  { accion: "continuar", texto: "Continuar" },
  { accion: "reintentar", texto: "Reintentar el nivel" },
  { accion: "sonido", texto: "Sonido" }, // no cierra la pausa: prende/apaga el audio
  { accion: "menu", texto: "Menú principal" },
];

export class Pausa {
  constructor({ alElegir }) {
    this.alElegir = alElegir;
    this.sel = 0;
    this.t = 0;
  }

  update(dt, game) {
    this.t += dt;
    const inp = game.input;
    if (inp.key("Escape") || inp.key("KeyP")) return this.alElegir("continuar");
    if (inp.arriba) this.sel = (this.sel + OPCIONES.length - 1) % OPCIONES.length;
    if (inp.abajo) this.sel = (this.sel + 1) % OPCIONES.length;
    if (inp.arriba || inp.abajo) game.audio.efecto("elegir");
    if (inp.ok) {
      const accion = OPCIONES[this.sel].accion;
      if (accion === "sonido") game.audio.alternarSilencio();
      else this.alElegir(accion);
    }
  }

  draw(ctx, game) {
    ctx.fillStyle = "rgba(5,6,16,0.72)";
    ctx.fillRect(0, 0, W, H);

    const w = 420,
      h = 300,
      x = (W - w) / 2,
      y = 110;
    panel(ctx, x, y, w, h);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 32px ${FUENTE}`;
    ctx.fillText("PAUSA", W / 2, y + 48);

    OPCIONES.forEach((op, i) => {
      const activa = i === this.sel;
      ctx.fillStyle = activa ? "#f2c75c" : "#c9c6bb";
      ctx.font = `${activa ? "bold " : ""}20px ${FUENTE}`;
      let texto = op.texto;
      if (op.accion === "sonido") texto += game && game.audio.silencio ? ": NO" : ": SÍ";
      ctx.fillText(`${activa ? "> " : ""}${texto}${activa ? " <" : ""}`, W / 2, y + 100 + i * 36);
    });

    ctx.fillStyle = "#9a98a8";
    ctx.font = `italic 15px ${FUENTE}`;
    ctx.fillText("Cuchi dejó de envejecer.", W / 2, y + h - 38);
    ctx.fillText("Tú no. Tu tiempo sigue corriendo.", W / 2, y + h - 16);
    ctx.textAlign = "left";
  }
}
