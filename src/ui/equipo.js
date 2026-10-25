// Pantalla "Equipo": los integrantes con su avatar. Menú -> C -> equipo -> menú.

import { W, H } from "../core/constants.js";
import { INTEGRANTES } from "../data/integrantes.js";
import { panel, FUENTE } from "./text.js";

const COLORES = ["#f2c75c", "#8be28b", "#7fb8ff", "#ff8a8a", "#c79bff"];

export class EquipoScene {
  enter() {
    this.t = 0;
  }

  update(dt, game) {
    this.t += dt;
    if (this.t < 0.3) return; // que la tecla del menú no cierre la pantalla
    const inp = game.input;
    if (inp.ok || inp.key("Escape") || inp.key("KeyC")) {
      game.audio.efecto("elegir");
      game.goTo("menu");
    }
  }

  draw(ctx, game) {
    ctx.fillStyle = "#12142a";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 30px ${FUENTE}`;
    ctx.fillText("EQUIPO", W / 2, 60);
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `16px ${FUENTE}`;
    ctx.fillText("Hecho con cariño para la GameJam", W / 2, 88);

    const n = INTEGRANTES.length;
    const cw = 160,
      ch = 250,
      gap = 22;
    const x0 = (W - (n * cw + (n - 1) * gap)) / 2;
    INTEGRANTES.forEach((p, i) => {
      const x = x0 + i * (cw + gap);
      const y = 130 + Math.sin(this.t * 2 + i) * 3;
      const color = COLORES[i % COLORES.length];
      panel(ctx, x, y, cw, ch, "rgba(255,255,255,0.03)", color);
      avatar(ctx, game.assets.integrantes[i], p.nombre, x + cw / 2, y + 80, 56, color);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f4f1e8";
      ctx.font = `bold 16px ${FUENTE}`;
      ctx.fillText(p.nombre, x + cw / 2, y + 178);
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `14px ${FUENTE}`;
      ctx.fillText(p.rol, x + cw / 2, y + 202);
    });

    if (Math.floor(this.t * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold 18px ${FUENTE}`;
      ctx.fillText("ESPACIO / ESC: volver al menú", W / 2, 470);
    }
    ctx.textAlign = "left";
  }
}

// Foto recortada en círculo; si no hay imagen, círculo de color con la inicial
function avatar(ctx, img, nombre, cx, cy, r, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (img) {
    const k = Math.max((2 * r) / img.width, (2 * r) / img.height); // tipo "cover"
    const w = img.width * k,
      h = img.height * k;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  } else {
    ctx.fillStyle = "#1e2242";
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    ctx.fillStyle = color;
    ctx.font = `bold 44px ${FUENTE}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(nombre.trim()[0]?.toUpperCase() || "?", cx, cy + 2);
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}
