// Todo lo que se ve encima del juego mientras se corre. (EDAD / TARDANZA / YAPA / DISTANCIA ...)
// Recibe la escena para leer: escena.level, escena.dist, escena.gap, escena.floaters, escena.vidaAnciano.

import { W, EDAD_ANCIANO } from "../core/constants.js";
import { etapaDe } from "../core/player.js";
import { FUENTE } from "./text.js";

const COLORES_ETAPA = {
  escolar: "#8be28b",
  trabajador: "#f2c75c",
  anciano: "#ff6b6b",
};

export function dibujarHUD(ctx, game, esc) {
  const st = game.state;
  const L = esc.level;
  const etapa = etapaDe(st.edad);
  const esAnciano = st.edad >= EDAD_ANCIANO;

  // Franja superior
  ctx.fillStyle = "rgba(10,14,34,0.78)";
  ctx.fillRect(12, 12, W - 24, 70);

  // EDAD (el protagonista del HUD): van envejeciendo mientras se demora
  ctx.textAlign = "left";
  ctx.fillStyle = "#c9c6bb";
  ctx.font = `12px ${FUENTE}`;
  ctx.fillText("EDAD", 28, 30);
  ctx.fillStyle = COLORES_ETAPA[etapa];
  const edadTxt = `${Math.floor(st.edad)}`;
  ctx.font = `bold 30px ${FUENTE}`;
  const anchoEdad = ctx.measureText(edadTxt).width;
  ctx.fillText(edadTxt, 26, 62);
  ctx.font = `bold 12px ${FUENTE}`;
  ctx.fillText(etapa.toUpperCase(), 26 + anchoEdad + 10, 62);
  // Tardanza: el reloj que solo sube
  ctx.fillStyle = "#9a98a8";
  ctx.font = `11px ${FUENTE}`;
  ctx.fillText(`TARDANZA +${st.tiempo.toFixed(1)} s`, 26, 78);

  // Aliento para correr (Shift / flecha derecha)
  if (esc.aliento !== undefined) {
    const ax = 200,
      ay = 52;
    ctx.textAlign = "left";
    ctx.fillStyle = esAnciano ? "#6a6a78" : "#c9c6bb";
    ctx.font = `11px ${FUENTE}`;
    ctx.fillText(esAnciano ? "SIN ALIENTO" : "ALIENTO (SHIFT)", ax, ay - 6);
    ctx.fillStyle = "#2a3358";
    ctx.fillRect(ax, ay, 90, 8);
    ctx.fillStyle = esc.agotado ? "#ff6b6b" : esc.corriendo ? "#ffd27a" : "#6fc3e8";
    ctx.fillRect(ax, ay, 90 * (esAnciano ? 0 : esc.aliento), 8);
  }

  // Nombre del nivel + progreso
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4f1e8";
  ctx.font = `bold 15px ${FUENTE}`;
  ctx.fillText(`Nivel ${L.num}: ${L.nombre}`, W / 2, 34);
  const bx = W / 2 - 150;
  ctx.fillStyle = "#2a3358";
  ctx.fillRect(bx, 44, 300, 10);
  ctx.fillStyle = "#4fc3a1";
  ctx.fillRect(bx, 44, 300 * Math.min(1, esc.dist / L.longitud), 10);

  // Barra del Zorro (solo si hay persecución)
  if (L.persecucion) {
    const P = L.persecucion;
    const frac = Math.max(0, Math.min(1, esc.gap / P.gapMax));
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `12px ${FUENTE}`;
    ctx.fillText("Distancia al Zorro", W / 2, 74);
    const zx = W / 2 + 70;
    ctx.fillStyle = "#2a3358";
    ctx.fillRect(zx, 66, 80, 8);
    ctx.fillStyle = frac < 0.35 ? "#ff6b6b" : "#d9772b";
    ctx.fillRect(zx, 66, 80 * frac, 8);
  }

  // Yapa y atajo
  ctx.textAlign = "right";
  ctx.fillStyle = "#c9c6bb";
  ctx.font = `12px ${FUENTE}`;
  ctx.fillText("YAPA", W - 28, 32);
  ctx.fillStyle = "#b57bff";
  ctx.font = `bold 22px ${FUENTE}`;
  ctx.fillText(`S/ ${st.yape}`, W - 28, 56);
  if (L.num >= 2) {
    ctx.fillStyle = st.ayudoRata ? "#8be28b" : "#8a8a99";
    ctx.font = `12px ${FUENTE}`;
    ctx.fillText(
      st.ayudoRata ? "Atajos del Perro: SI" : "Atajos del Perro: NO",
      W - 28,
      74,
    );
  }
  ctx.textAlign = "left";

  // Viñeta roja cuando está en la recta final de su vida
  if (esAnciano) {
    ctx.fillStyle = `rgba(255,0,0,${0.06 + 0.06 * Math.sin(esc.t * 8)})`;
    ctx.fillRect(0, 0, W, 540);
  }

  // Cuenta regresiva de los últimos segundos de vida de un anciano
  if (esAnciano && esc.vidaAnciano > 0 && !esc.completado) {
    const parpadeo = Math.floor(esc.t * 4) % 2 === 0;
    const ay = esc.modal ? 345 : 130;
    ctx.textAlign = "center";
    ctx.fillStyle = parpadeo ? "#ffffff" : "#ff6b6b";
    ctx.font = `bold 30px ${FUENTE}`;
    ctx.fillText(`¡SE TE ACABA LA VIDA!`, W / 2, ay);
    ctx.fillStyle = "#ff6b6b";
    ctx.font = `bold 24px ${FUENTE}`;
    ctx.fillText(`${Math.max(0, esc.vidaAnciano).toFixed(1)} s`, W / 2, ay + 30);
    ctx.textAlign = "left";
  }

  // Textos flotantes (+6 años, -4 años...)
  ctx.textAlign = "center";
  for (const f of esc.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2);
    ctx.fillStyle = f.color;
    ctx.font = `bold 24px ${FUENTE}`;
    ctx.fillText(f.texto, f.x, f.y - f.t * 50);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}
