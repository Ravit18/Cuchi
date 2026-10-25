// Utilidades de texto para el canvas.

export function envolver(ctx, texto, anchoMax) {
  const palabras = String(texto).split(" ");
  const lineas = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? actual + " " + p : p;
    if (ctx.measureText(prueba).width > anchoMax && actual) {
      lineas.push(actual);
      actual = p;
    } else {
      actual = prueba;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

// Camino de un rectángulo con esquinas redondeadas (después: fill / stroke)
export function redondo(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Cuadro de texto con esquinas redondeadas (diálogos, historia, pausa, paneles...)
export function panel(
  ctx,
  x,
  y,
  w,
  h,
  relleno = "rgba(12,14,30,0.97)",
  borde = "#f2c75c",
  radio = 16,
) {
  redondo(ctx, x, y, w, h, radio);
  ctx.fillStyle = relleno;
  ctx.fill();
  ctx.strokeStyle = borde;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export const FUENTE = '"Trebuchet MS", "Segoe UI", sans-serif';
