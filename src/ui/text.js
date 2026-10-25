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

export function panel(
  ctx,
  x,
  y,
  w,
  h,
  relleno = "rgba(12,14,30,0.97)",
  borde = "#f2c75c",
) {
  ctx.fillStyle = relleno;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = borde;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

export const FUENTE = '"Trebuchet MS", "Segoe UI", sans-serif';
