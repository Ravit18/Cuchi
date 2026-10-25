// Dibuja la meta de un nivel. Si la meta tiene `dibujo` se pinta por código; si no, es un sprite.
//   meta: { sprite, etiqueta, w, h, dibujo?: 'reja' }

import { drawSprite } from "./draw.js";

const FUENTE = '"Trebuchet MS", "Segoe UI", sans-serif';

export function dibujarMeta(ctx, assets, meta, x, y, w, h, t = 0) {
  if (meta.dibujo === "reja") {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / RW, h / RH);
    dibujarReja(ctx, t);
    ctx.restore();
  } else {
    drawSprite(ctx, assets, meta.sprite, x, y, w, h, t);
  }
}

// Medidas de diseño de la reja (se escala al w/h de la meta)
const RW = 320,
  RH = 230;

// Reja vecinal de la entrada al barrio de Cuchi: pilares pintados, letrero de bienvenida,
// una hoja abierta con luz cálida del otro lado y la caseta del vigilante.
function dibujarReja(ctx, t) {
  const suelo = RH;
  const crema = "#e6dcc0";
  const verde = "#3f7a5a";
  const hierro = "#2f5a4f";
  const brillo = "#7fc4a0";
  const oro = "#f2c75c";
  const pi = 20, // pilar izquierdo
    pd = 212, // pilar derecho
    pw = 28,
    gTop = 64; // alto de la reja

  // El barrio del otro lado: casitas con luz, un arbolito y la vereda limpia
  ctx.fillStyle = "#3b2f45";
  ctx.fillRect(pi + pw, gTop - 20, pd - pi - pw, suelo - gTop + 20);
  for (const [hx, hw, hh, techo] of [[52, 54, 92, "#8a4a3a"], [140, 64, 110, "#6a5a8a"]]) {
    ctx.fillStyle = "#e3c9a0";
    ctx.fillRect(hx, suelo - hh, hw, hh);
    ctx.fillStyle = techo;
    ctx.fillRect(hx - 4, suelo - hh - 8, hw + 8, 8);
    ctx.fillStyle = "#ffd27a";
    ctx.fillRect(hx + 8, suelo - hh + 14, 14, 16);
    ctx.fillRect(hx + hw - 22, suelo - hh + 14, 14, 16);
    ctx.fillStyle = "#7a5a3a"; // puerta
    ctx.fillRect(hx + hw / 2 - 7, suelo - 30, 14, 30);
  }
  ctx.fillStyle = "#5a3a2a";
  ctx.fillRect(118, suelo - 50, 5, 50);
  ctx.fillStyle = "#3f7a5a";
  ctx.beginPath();
  ctx.arc(120, suelo - 58, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cfc6b0";
  ctx.fillRect(pi + pw, suelo - 6, pd - pi - pw, 6);

  // Luz cálida del barrio seguro, asomando por la reja
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const luz = ctx.createRadialGradient(130, suelo - 60, 10, 130, suelo - 60, 170);
  if (luz) {
    luz.addColorStop(0, `rgba(255,200,110,${0.32 + Math.sin(t * 2) * 0.03})`);
    luz.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = luz;
    ctx.fillRect(-40, 0, RW + 40, suelo);
  }
  ctx.restore();

  // Caseta del vigilante
  const cx = 246;
  ctx.fillStyle = crema;
  ctx.fillRect(cx, suelo - 100, 70, 100);
  ctx.fillStyle = verde;
  ctx.fillRect(cx, suelo - 28, 70, 28);
  ctx.fillStyle = "#2a2e3a";
  ctx.beginPath();
  ctx.moveTo(cx - 8, suelo - 100);
  ctx.lineTo(cx + 35, suelo - 122);
  ctx.lineTo(cx + 78, suelo - 100);
  ctx.fill();
  ctx.fillStyle = "#ffd27a";
  ctx.fillRect(cx + 12, suelo - 84, 46, 30);
  ctx.fillStyle = "#3a2a1a"; // el vigilante tomando su cafecito
  ctx.beginPath();
  ctx.arc(cx + 36, suelo - 66, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx + 28, suelo - 60, 16, 6);
  ctx.fillStyle = hierro;
  ctx.fillRect(cx + 12, suelo - 84, 46, 3);
  ctx.fillStyle = "#14111c";
  ctx.font = `bold 9px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText("VIGILANCIA", cx + 35, suelo - 36);

  // Hoja derecha cerrada
  barrotes(ctx, 132, gTop, pd - 132, suelo - gTop, hierro, brillo, oro);
  // Hoja izquierda abierta hacia adentro (en perspectiva)
  ctx.fillStyle = hierro;
  ctx.beginPath();
  ctx.moveTo(pi + pw, gTop);
  ctx.lineTo(pi + pw + 46, gTop + 18);
  ctx.lineTo(pi + pw + 46, suelo - 6);
  ctx.lineTo(pi + pw, suelo);
  ctx.closePath();
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = brillo;
  ctx.lineWidth = 2.5;
  for (let i = 0; i <= 5; i++) {
    const k = i / 5;
    ctx.beginPath();
    ctx.moveTo(pi + pw + k * 46, gTop + k * 18);
    ctx.lineTo(pi + pw + k * 46, suelo - k * 6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(pi + pw, gTop + 50);
  ctx.lineTo(pi + pw + 46, gTop + 62);
  ctx.stroke();

  // Pilares pintados (crema con zócalo verde) y su remate
  for (const px of [pi, pd]) {
    ctx.fillStyle = crema;
    ctx.fillRect(px, gTop - 22, pw, suelo - gTop + 22);
    ctx.fillStyle = verde;
    ctx.fillRect(px, suelo - 36, pw, 36);
    ctx.fillStyle = "#c9bea0";
    ctx.fillRect(px - 4, gTop - 28, pw + 8, 8);
  }
  // Foco que sí funciona, sobre el pilar izquierdo
  ctx.fillStyle = "#14111c";
  ctx.fillRect(pi + 10, gTop - 46, 6, 18);
  ctx.fillStyle = "#ffe2a0";
  ctx.beginPath();
  ctx.arc(pi + 13, gTop - 48, 6, 0, Math.PI * 2);
  ctx.fill();

  // Letrero de bienvenida en arco entre los pilares
  const lx = pi - 6,
    lw = pd + pw + 6 - lx;
  ctx.fillStyle = "#24443f";
  ctx.fillRect(lx, 4, lw, 40);
  ctx.strokeStyle = oro;
  ctx.lineWidth = 2;
  ctx.strokeRect(lx + 3, 7, lw - 6, 34);
  ctx.fillStyle = crema;
  ctx.font = `bold 15px ${FUENTE}`;
  ctx.fillText("BIENVENIDO A MI BARRIO", lx + lw / 2, 24);
  ctx.fillStyle = oro;
  ctx.font = `bold 10px ${FUENTE}`;
  ctx.fillText("Urb. Los Cuyes · zona segura", lx + lw / 2, 37);
  ctx.fillStyle = "#14111c";
  ctx.fillRect(lx + 20, 44, 3, gTop - 66);
  ctx.fillRect(lx + lw - 23, 44, 3, gTop - 66);

  // Cartel de la junta vecinal en la hoja cerrada
  ctx.fillStyle = "#f4f1e8";
  ctx.fillRect(146, 116, 52, 34);
  ctx.fillStyle = verde;
  ctx.fillRect(146, 116, 52, 10);
  ctx.fillStyle = "#14111c";
  ctx.font = `bold 7px ${FUENTE}`;
  ctx.fillText("JUNTA VECINAL", 172, 124);
  ctx.font = `bold 8px ${FUENTE}`;
  ctx.fillText("Vecinos", 172, 137);
  ctx.fillText("organizados", 172, 146);
  ctx.textAlign = "left";
}

function barrotes(ctx, x, y, w, h, hierro, brillo, oro) {
  ctx.fillStyle = hierro;
  ctx.fillRect(x, y, w, 6);
  ctx.fillRect(x, y + h / 2, w, 5);
  ctx.fillRect(x, y + h - 6, w, 6);
  for (let bx = x + 6; bx < x + w - 2; bx += 12) {
    ctx.fillStyle = hierro;
    ctx.fillRect(bx, y - 6, 4, h + 6);
    ctx.fillStyle = brillo;
    ctx.fillRect(bx, y - 6, 1.5, h + 6);
    ctx.fillStyle = oro; // puntas de lanza
    ctx.beginPath();
    ctx.moveTo(bx - 2, y - 6);
    ctx.lineTo(bx + 2, y - 14);
    ctx.lineTo(bx + 6, y - 6);
    ctx.fill();
  }
}
