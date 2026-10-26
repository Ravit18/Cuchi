// Galería: los finales vistos (con su ilustración) y los logros. Menú -> L -> galería -> menú.

import { W, H } from "../core/constants.js";
import { drawSprite } from "../core/draw.js";
import { ENDINGS } from "../data/endings.js";
import { LOGROS, estadoLogros } from "../core/logros.js";
import { panel, redondo, FUENTE } from "./text.js";

// En el orden de la historia, con un nombre corto para la tarjeta
const FINALES = [
  ["caminando", "A pie, nomás"],
  ["trafico", "Varado en la vía"],
  ["robo", "Se lo llevaron todo"],
  ["comido", "A la olla"],
  ["victoria", "¡Llegó a casa!"],
];

export class GaleriaScene {
  enter() {
    this.t = 0;
  }

  update(dt, game) {
    this.t += dt;
    if (this.t < 0.3) return;
    const inp = game.input;
    if (inp.ok || inp.key("Escape") || inp.key("KeyL")) {
      game.audio.efecto("elegir");
      game.goTo("menu");
    }
  }

  draw(ctx, game) {
    const d = estadoLogros();
    const fondo = ctx.createLinearGradient(0, 0, 0, H);
    if (fondo) {
      fondo.addColorStop(0, "#1a1d3a");
      fondo.addColorStop(1, "#0b0d1c");
      ctx.fillStyle = fondo;
    } else ctx.fillStyle = "#12142a";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `900 30px ${FUENTE}`;
    ctx.fillText("LOGROS Y FINALES", W / 2, 46);
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `14px ${FUENTE}`;
    const vistos = FINALES.filter(([id]) => d.finales.includes(id)).length;
    ctx.fillText(`${d.logros.length}/${LOGROS.length} logros  ·  ${vistos}/${FINALES.length} finales`, W / 2, 70);

    // Finales: la ilustración si ya lo viste, "???" si no
    FINALES.forEach(([id, corto], i) => {
      const x = 36 + i * 180,
        y = 86,
        w = 168,
        h = 146;
      const visto = d.finales.includes(id);
      const malo = ENDINGS[id] && ENDINGS[id].tipo === "malo";
      panel(ctx, x, y, w, h, "rgba(255,255,255,0.04)", visto ? (malo ? "#ff8a8a" : "#8be28b") : "#3a3f5c", 14);
      ctx.textAlign = "center";
      if (visto) {
        ctx.save();
        redondo(ctx, x + 10, y + 10, w - 20, 98, 10);
        ctx.clip();
        ctx.fillStyle = "#0b0d1c";
        ctx.fillRect(x + 10, y + 10, w - 20, 98);
        drawSprite(ctx, game.assets, ENDINGS[id].ilustracion || "fin_" + id, x + 10, y + 10, w - 20, 98, this.t, {
          fit: true,
        });
        ctx.restore();
        ctx.fillStyle = malo ? "#ff8a8a" : "#8be28b";
        ctx.font = `bold 14px ${FUENTE}`;
        ctx.fillText(corto, x + w / 2, y + 132);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        redondo(ctx, x + 10, y + 10, w - 20, 98, 10);
        ctx.fill();
        ctx.fillStyle = "#4a4f6e";
        ctx.font = `900 54px ${FUENTE}`;
        ctx.fillText("?", x + w / 2, y + 78);
        ctx.font = `bold 14px ${FUENTE}`;
        ctx.fillText("???", x + w / 2, y + 132);
      }
    });

    // Logros en dos columnas
    LOGROS.forEach((l, i) => {
      const col = i % 2,
        fila = Math.floor(i / 2);
      const x = 36 + col * 450,
        y = 250 + fila * 37,
        w = 438,
        h = 32;
      const ok = d.logros.includes(l.id);
      redondo(ctx, x, y, w, h, 10);
      ctx.fillStyle = ok ? "rgba(139,226,139,0.10)" : "rgba(255,255,255,0.03)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ok ? "rgba(139,226,139,0.6)" : "#2e3350";
      ctx.stroke();
      if (ok) {
        drawSprite(ctx, game.assets, l.icono, x + 6, y + 3, 26, 26, this.t, { fit: true });
      } else {
        ctx.fillStyle = "#2e3350";
        ctx.beginPath();
        ctx.arc(x + 19, y + 16, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#6a6f8e"; // candadito
        ctx.fillRect(x + 14, y + 15, 10, 8);
        ctx.strokeStyle = "#6a6f8e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + 19, y + 15, 3.5, Math.PI, 0);
        ctx.stroke();
      }
      ctx.textAlign = "left";
      ctx.fillStyle = ok ? "#f4f1e8" : "#7a7f9e";
      ctx.font = `bold 13px ${FUENTE}`;
      ctx.fillText(l.nombre, x + 40, y + 14);
      ctx.fillStyle = ok ? "#c9c6bb" : "#565b78";
      ctx.font = `11px ${FUENTE}`;
      ctx.fillText(l.desc, x + 40, y + 27);
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#9a98a8";
    ctx.font = `13px ${FUENTE}`;
    ctx.fillText("ESC / ESPACIO: volver al menú", W / 2, 528);
    ctx.textAlign = "left";
  }
}
