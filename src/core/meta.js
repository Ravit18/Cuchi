// Dibuja la meta de un nivel. Si la meta tiene `dibujo` se pinta por código; si no, es un sprite.
//   meta: { sprite, etiqueta, w, h, dibujo?: 'reja' }

import { drawSprite } from "./draw.js";

const FUENTE = '"Trebuchet MS", "Segoe UI", sans-serif';

export function dibujarMeta(ctx, assets, meta, x, y, w, h, t = 0) {
  const d = DIBUJOS[meta.dibujo];
  if (d) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / d.w, h / d.h); // cada dibujo se diseña a su tamaño y se escala al de la meta
    d.fn(ctx, t);
    ctx.restore();
  } else {
    drawSprite(ctx, assets, meta.sprite, x, y, w, h, t);
  }
}

// Medidas de diseño de la reja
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

// Medidas de diseño de la casa
const CW = 260,
  CH = 240;

// Casa de Cuchi: casita limeña de dos pisos con los fierros esperando el tercero,
// tanque de agua, ladrillo sin tarrajear, la mamá cuy esperando en la ventana
// y la puerta abierta con luz.
function dibujarCasa(ctx, t) {
  const suelo = CH;
  const oro = "#f2c75c";
  const luzVentana = "#ffd27a";

  // Halo cálido de hogar
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient(130, suelo - 70, 20, 130, suelo - 70, 200);
  if (halo) {
    halo.addColorStop(0, `rgba(255,200,120,${0.3 + Math.sin(t * 1.5) * 0.03})`);
    halo.addColorStop(1, "rgba(255,180,100,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-60, -20, CW + 120, CH + 20);
  }
  ctx.restore();

  // Fierros del tercer piso que "algún día" se construirá
  ctx.strokeStyle = "#6a5a5a";
  ctx.lineWidth = 2;
  for (const fx of [26, 30, 110, 114, 192, 196]) {
    ctx.beginPath();
    ctx.moveTo(fx, 44);
    ctx.lineTo(fx, 14);
    if (fx === 30) ctx.lineTo(fx + 8, 8); // uno doblado
    ctx.stroke();
  }
  // Tanque de agua
  ctx.fillStyle = "#1e1c2a";
  ctx.fillRect(138, 10, 30, 34);
  ctx.fillRect(142, 6, 22, 5);
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.fillRect(143, 14, 4, 26);

  // 2do piso (melón) y 1er piso (terracota)
  ctx.fillStyle = "#d4a070";
  ctx.fillRect(20, 44, 182, 82);
  ctx.fillStyle = "#c06a52";
  ctx.fillRect(14, 126, 232, suelo - 126);
  ctx.fillStyle = "#8a4a3a";
  ctx.fillRect(10, 120, 240, 8); // losa
  ctx.fillRect(16, 40, 190, 6);

  // Ladrillo sin tarrajear al costado del 2do piso
  ctx.fillStyle = "#9a5a42";
  ctx.fillRect(202, 64, 44, 56);
  ctx.fillStyle = "#6e3a2c";
  for (let fila = 0; fila < 7; fila++) {
    const y = 64 + fila * 8;
    ctx.fillRect(202, y, 44, 1.5);
    for (let bx = 202 + (fila % 2) * 7; bx < 246; bx += 14) ctx.fillRect(bx, y, 1.5, 8);
  }

  // Ventana del 2do piso con cortinas
  ctx.fillStyle = luzVentana;
  ctx.fillRect(56, 62, 56, 40);
  ctx.fillStyle = "#c94f5a";
  ctx.fillRect(56, 62, 14, 40);
  ctx.fillRect(98, 62, 14, 40);
  ctx.strokeStyle = "#5a3a2a";
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 62, 56, 40);
  // macetita en el alféizar
  ctx.fillStyle = "#8a4a3a";
  ctx.fillRect(122, 92, 14, 10);
  ctx.fillStyle = "#3f7a5a";
  ctx.beginPath();
  ctx.arc(129, 88, 8, 0, Math.PI * 2);
  ctx.fill();

  // Ventana del 1er piso con reja y la mamá cuy esperando
  ctx.fillStyle = luzVentana;
  ctx.fillRect(30, 150, 62, 46);
  const asoma = Math.sin(t * 2) * 2;
  ctx.fillStyle = "#7a4a2a";
  ctx.beginPath();
  ctx.ellipse(61, 192 + asoma, 18, 14, 0, Math.PI, 0); // cuerpo
  ctx.fill();
  ctx.beginPath();
  ctx.arc(61, 172 + asoma, 11, 0, Math.PI * 2); // cabeza
  ctx.fill();
  ctx.fillStyle = "#f4f1e8"; // mancha blanca
  ctx.beginPath();
  ctx.arc(64, 175 + asoma, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a3a2a"; // orejitas
  ctx.beginPath();
  ctx.arc(53, 163 + asoma, 4, 0, Math.PI * 2);
  ctx.arc(69, 163 + asoma, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#14111c";
  ctx.fillRect(57, 170 + asoma, 2, 2);
  ctx.fillRect(65, 170 + asoma, 2, 2);
  ctx.fillStyle = "#2a2e3a";
  for (let bx = 38; bx < 92; bx += 10) ctx.fillRect(bx, 150, 2, 46);
  ctx.strokeStyle = "#5a3a2a";
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 150, 62, 46);

  // Puerta abierta con luz que sale hacia la vereda
  ctx.fillStyle = luzVentana;
  ctx.fillRect(132, 160, 42, suelo - 160);
  ctx.fillStyle = "#6a3e24"; // hoja abierta
  ctx.beginPath();
  ctx.moveTo(132, 160);
  ctx.lineTo(146, 166);
  ctx.lineTo(146, suelo - 4);
  ctx.lineTo(132, suelo);
  ctx.fill();
  ctx.strokeStyle = "#5a3a2a";
  ctx.lineWidth = 3;
  ctx.strokeRect(132, 160, 42, suelo - 160);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "rgba(255,200,120,0.25)";
  ctx.beginPath();
  ctx.moveTo(132, suelo);
  ctx.lineTo(174, suelo);
  ctx.lineTo(196, suelo + 14);
  ctx.lineTo(110, suelo + 14);
  ctx.fill();
  ctx.restore();

  // Letrero de madera sobre la puerta y número
  ctx.fillStyle = "#7a4a2a";
  ctx.fillRect(106, 134, 94, 20);
  ctx.strokeStyle = oro;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(108, 136, 90, 16);
  ctx.fillStyle = "#f4e6c8";
  ctx.font = `bold 9px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText("CASA DE CUCHI", 153, 149);
  ctx.fillStyle = "#2a5a8a";
  ctx.fillRect(184, 168, 22, 14);
  ctx.fillStyle = "#f4f1e8";
  ctx.font = `bold 9px ${FUENTE}`;
  ctx.fillText("N° 7", 195, 178);

  // Foco de la entrada y macetas
  ctx.fillStyle = "#ffe2a0";
  ctx.beginPath();
  ctx.arc(200, 150, 5, 0, Math.PI * 2);
  ctx.fill();
  for (const mx of [104, 216]) {
    ctx.fillStyle = "#8a4a3a";
    ctx.fillRect(mx, suelo - 16, 16, 16);
    ctx.fillStyle = "#4f8a5a";
    ctx.beginPath();
    ctx.arc(mx + 8, suelo - 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e86a8a"; // geranio
    ctx.beginPath();
    ctx.arc(mx + 5, suelo - 26, 3, 0, Math.PI * 2);
    ctx.arc(mx + 12, suelo - 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "left";
}

// Medidas de diseño de la escalera
const EW = 260,
  EH = 230;

// Escalera de salida de la Vía Expresa: tramo de concreto que sube hacia la calle, baranda,
// foco y el letrero azul de "SALIDA".
function dibujarEscalera(ctx, t) {
  const suelo = EH;
  const concreto = "#7c8296",
    oscuro = "#5d6378",
    borde = "#14182e";

  // luz del foco sobre los escalones
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const luz = ctx.createRadialGradient(200, 40, 10, 200, 40, 170);
  if (luz) {
    luz.addColorStop(0, `rgba(255,214,140,${0.3 + Math.sin(t * 2) * 0.02})`);
    luz.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = luz;
    ctx.fillRect(0, 0, EW, EH);
  }
  ctx.restore();

  // muro lateral de la escalera (triángulo) y los escalones
  const pasos = 9,
    pw = 20,
    ph = 18;
  const x0 = 30;
  ctx.fillStyle = oscuro;
  ctx.beginPath();
  ctx.moveTo(x0, suelo);
  ctx.lineTo(x0 + pasos * pw, suelo - pasos * ph);
  ctx.lineTo(EW - 10, suelo - pasos * ph);
  ctx.lineTo(EW - 10, suelo);
  ctx.closePath();
  ctx.fill();
  for (let k = 0; k < pasos; k++) {
    const x = x0 + k * pw,
      y = suelo - (k + 1) * ph;
    ctx.fillStyle = concreto;
    ctx.fillRect(x, y, EW - 10 - x, ph);
    ctx.fillStyle = "#9aa0b6"; // canto del escalón
    ctx.fillRect(x, y, EW - 10 - x, 3);
    ctx.strokeStyle = borde;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, EW - 10 - x, ph);
  }
  // descanso de arriba
  ctx.fillStyle = concreto;
  ctx.fillRect(x0 + pasos * pw, suelo - pasos * ph - 8, EW - 10 - (x0 + pasos * pw), 8);

  // baranda
  ctx.strokeStyle = "#b8b4c8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 - 4, suelo - 34);
  ctx.lineTo(x0 + pasos * pw - 4, suelo - pasos * ph - 34);
  ctx.lineTo(EW - 14, suelo - pasos * ph - 34);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (let k = 0; k <= pasos; k += 3) {
    const x = x0 + k * pw - 4;
    ctx.beginPath();
    ctx.moveTo(x, suelo - k * ph - 34);
    ctx.lineTo(x, suelo - k * ph);
    ctx.stroke();
  }

  // poste con foco
  ctx.fillStyle = borde;
  ctx.fillRect(EW - 30, 18, 5, suelo - pasos * ph - 26);
  ctx.fillRect(EW - 48, 18, 22, 4);
  ctx.fillStyle = "#ffe2a0";
  ctx.beginPath();
  ctx.arc(EW - 46, 26, 5, 0, Math.PI * 2);
  ctx.fill();

  // letrero azul de salida
  const lx = 6,
    ly = 30;
  ctx.fillStyle = borde;
  ctx.fillRect(lx + 52, ly + 46, 4, suelo - ly - 46 - 4);
  ctx.fillStyle = "#1f5fa8";
  ctx.fillRect(lx, ly, 112, 48);
  ctx.strokeStyle = "#f4f1e8";
  ctx.lineWidth = 2;
  ctx.strokeRect(lx + 4, ly + 4, 104, 40);
  ctx.fillStyle = "#f4f1e8";
  ctx.textAlign = "center";
  ctx.font = `bold 16px ${FUENTE}`;
  ctx.fillText("SALIDA ↗", lx + 56, ly + 24);
  ctx.font = `bold 10px ${FUENTE}`;
  ctx.fillText("Av. Grau", lx + 56, ly + 38);
  ctx.textAlign = "left";
}

const DIBUJOS = {
  reja: { w: RW, h: RH, fn: dibujarReja },
  casa: { w: CW, h: CH, fn: dibujarCasa },
  escalera: { w: EW, h: EH, fn: dibujarEscalera },
};
