// Cuadro de diálogo con retrato, texto que aparece de a poco y (opcional) opciones.
//
//   new Dialog({ quien:'cerdo', texto:'Hola', alTerminar: () => {} })
//   new Dialog({ quien:'rata', texto:'¿Me yapas?', opciones:['Sí','No'], alTerminar: (i) => {} })
//
// 'quien' es el nombre de un sprite de src/data/sprites.js (sirve de retrato y de nombre).
// Cuchi usa el retrato de su etapa de vida actual (escolar / trabajador / anciano).
// Controles: ESPACIO/ENTER avanza, flechas arriba/abajo o 1/2 eligen opción.

import { SPRITES, spriteSegunEstado } from "../data/sprites.js";
import { drawSprite } from "../core/draw.js";
import { etapaDe } from "../core/player.js";
import { envolver, panel, FUENTE } from "./text.js";
import { vozDe } from "../data/sonidos.js";

const X = 40,
  Y = 96,
  W = 880,
  H = 190;
const ALTO_LINEA = 26;

export class Dialog {
  // nombre: opcional, para reusar un sprite con otro personaje (ej. la alpaca como "Doña Alpaca")
  constructor({ quien, texto, opciones = null, alTerminar = null, nombre = null }) {
    this.quien = quien;
    this.nombre = nombre;
    this.texto = texto;
    this.opciones = opciones;
    this.alTerminar = alTerminar;
    this.chars = 0;
    this.sel = 0;
    this.done = false;
    this.t = 0;
  }

  get completo() {
    return this.chars >= this.texto.length;
  }

  update(dt, game) {
    if (!this.hablo) {
      // la voz del personaje al aparecer su diálogo
      this.hablo = true;
      const voz = vozDe(this.quien);
      if (voz) game.audio.efecto(voz);
    }
    this.t += dt;
    this.chars = Math.min(this.texto.length, this.chars + dt * 60);
    const inp = game.input;

    if (!this.completo) {
      if (inp.ok) this.chars = this.texto.length;
      return;
    }

    if (!this.opciones) {
      if (inp.ok) this._terminar(0, game);
      return;
    }

    if (inp.arriba)
      this.sel = (this.sel + this.opciones.length - 1) % this.opciones.length;
    if (inp.abajo) this.sel = (this.sel + 1) % this.opciones.length;
    for (let i = 0; i < this.opciones.length; i++) {
      if (inp.num(i + 1)) {
        this._terminar(i, game);
        return;
      }
    }
    if (inp.ok) this._terminar(this.sel, game);
  }

  _terminar(i, game) {
    this.done = true;
    if (game) game.audio.efecto(this.opciones ? "elegir" : "dialogo");
    if (this.alTerminar) this.alTerminar(i);
  }

  draw(ctx, game) {
    const base =
      this.quien === "cuchi" ? `cuchi_${etapaDe(game.state.edad)}` : this.quien;
    const nombre = spriteSegunEstado(base, game.state); // -> solo para el perro
    const def = SPRITES[nombre] || {};
    const tx = X + 146; // columna de texto
    const anchoTexto = W - 180;
    ctx.font = `18px ${FUENTE}`;
    const lineas = envolver(ctx, this.texto, anchoTexto);
    // Las opciones se reservan desde el inicio para que el cuadro no salte al aparecer
    const nOpciones = this.opciones ? this.opciones.length : 0;
    const altoOpciones = nOpciones ? 6 + nOpciones * ALTO_LINEA : 0;
    const altoBloque = 30 + lineas.length * ALTO_LINEA + altoOpciones;
    // Si el texto es largo, el cuadro crece hacia abajo en vez de desbordarse
    const alto = Math.max(H, altoBloque + 36);

    panel(ctx, X, Y, W, alto);

    // .fit conserva la imagen proporcional
    drawSprite(
      ctx,
      game.assets,
      nombre,
      X + 16,
      Y + (alto - 110) / 2,
      110,
      110,
      this.t,
      { fit: true },
    );

    // Todo el bloque (nombre + texto + opciones) centrado dentro del panel
    const y0 = Y + (alto - altoBloque) / 2;

    ctx.textAlign = "left";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 18px ${FUENTE}`;
    ctx.fillText(this.nombre || def.label || "Narrador", tx, y0 + 16);

    ctx.fillStyle = "#f4f1e8";
    ctx.font = `18px ${FUENTE}`;
    const visible = this.texto.slice(0, Math.floor(this.chars));
    // el texto parcial se muestra sobre las líneas ya envueltas del texto completo
    let restante = visible.length;
    let y = y0 + 30 + 18; // línea base de la primera línea, debajo del nombre
    for (const linea of lineas) {
      if (restante <= 0) break;
      ctx.fillText(linea.slice(0, restante), tx, y);
      restante -= linea.length + 1;
      y += ALTO_LINEA;
    }

    if (this.opciones && this.completo) {
      let oy = y0 + 30 + lineas.length * ALTO_LINEA + 6 + 18;
      this.opciones.forEach((op, i) => {
        const activa = i === this.sel;
        ctx.fillStyle = activa ? "#f2c75c" : "#c9c6bb";
        ctx.font = `${activa ? "bold " : ""}17px ${FUENTE}`;
        ctx.fillText(`${activa ? ">" : " "} ${i + 1}. ${op}`, tx, oy);
        oy += ALTO_LINEA;
      });
    } else if (
      !this.opciones &&
      this.completo &&
      Math.floor(this.t * 2) % 2 === 0
    ) {
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `13px ${FUENTE}`;
      ctx.textAlign = "right";
      ctx.fillText("ESPACIO", X + W - 16, Y + alto - 12);
      ctx.textAlign = "left";
    }
  }
}
