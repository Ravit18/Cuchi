// Pantalla de final (malo o bueno). Lee src/data/endings.js.
// ENTER / ESPACIO: reintentar el nivel (final malo) o volver al menú (final bueno)
// M: menú principal

import { W, H } from "../core/constants.js";
import { drawSprite } from "../core/draw.js";
import { ENDINGS } from "../data/endings.js";
import { verFinal } from "../core/logros.js";
import { ETAPA_ESCOLAR } from "../core/constants.js";
import { envolver, FUENTE } from "./text.js";

export class EndingScene {
  enter(game, params) {
    this.id = params.id;
    this.final = ENDINGS[this.id];
    if (!this.final)
      throw new Error(`Final "${this.id}" no existe en src/data/endings.js`);
    this.t = 0;
    // galería de finales y logros que se ganan al llegar a casa
    if (verFinal(this.id) >= Object.keys(ENDINGS).length) game.logro("coleccionista");
    if (this.id === "victoria") {
      if (!game.state.pagoCoima) game.logro("ciudadano");
      if (game.state.edad < ETAPA_ESCOLAR) game.logro("juventud");
    }
  }

  update(dt, game) {
    this.t += dt;
    if (this.t < 0.6) return; // evita saltarse el final por un botón apretado
    if (game.input.key("KeyM")) {
      game.audio.efecto("elegir");
      game.goTo("menu");
    } else if (game.input.ok) {
      game.audio.efecto("confirmar");
      if (this.final.tipo === "malo") game.reintentar();
      else game.goTo("menu");
    }
  }

  draw(ctx, game) {
    const malo = this.final.tipo === "malo";
    ctx.fillStyle = malo ? "#1a0f14" : "#0f1f17";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = malo ? "#ff6b6b" : "#8be28b";
    let tamTitulo = 40; // se achica si el título no cabe en el ancho
    ctx.font = `bold ${tamTitulo}px ${FUENTE}`;
    while (
      tamTitulo > 24 &&
      ctx.measureText(this.final.titulo).width > W - 60
    ) {
      tamTitulo -= 2;
      ctx.font = `bold ${tamTitulo}px ${FUENTE}`;
    }
    ctx.fillText(this.final.titulo, W / 2, 80);

    drawSprite(
      ctx,
      game.assets,
      this.final.ilustracion || "fin_" + this.id,
      W / 2 - 130,
      110,
      260,
      200,
      this.t,
      { fit: true }, // -> entra en su marco sin deformarse
    );

    // Si el texto pasa de 4 líneas, se achica la letra
    ctx.textAlign = "center";
    ctx.fillStyle = "#f4f1e8";
    let tam = 20,
      lineas;
    for (;;) {
      ctx.font = `${tam}px ${FUENTE}`;
      lineas = envolver(ctx, this.final.texto, 760);
      if (lineas.length * tam * 1.4 <= 140 || tam <= 14) break;
      tam -= 1;
    }
    lineas.forEach((l, i) => ctx.fillText(l, W / 2, 345 + i * tam * 1.4));

    if (Math.floor(this.t * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold 22px ${FUENTE}`;
      ctx.fillText(
        malo ? "ESPACIO: intentarlo otra vez" : "ESPACIO: volver al menú",
        W / 2,
        490,
      );
    }
    ctx.fillStyle = "#9a98a8";
    ctx.font = `14px ${FUENTE}`;
    ctx.fillText("M: menú principal", W / 2, 516);
    ctx.textAlign = "left";
  }
}
