import { SPRITES } from "../data/sprites.js";

function caja(opts, imgW, imgH, x, y, w, h) {
  const modo = opts.fit === true ? "contain" : opts.fit;
  if (modo === "alto") {
    const dw = (imgW / imgH) * h;
    return { x: x + (w - dw) / 2, y, w: dw, h };
  }
  if (modo === "contain") {
    const k = Math.min(w / imgW, h / imgH);
    const dw = imgW * k,
      dh = imgH * k;
    return {
      x: x + (w - dw) / 2,
      y: opts.anclaje === "abajo" ? y + (h - dh) : y + (h - dh) / 2,
      w: dw,
      h: dh,
    };
  }
  return { x, y, w, h };
}

export function drawSprite(ctx, assets, nombre, x, y, w, h, t = 0, opts = {}) {
  const def = SPRITES[nombre] || {};
  const entrada = assets.img[nombre];

  if (entrada) {
    // Si hay mas de un archivo en un arreglo, significa quw es una animacion
    if (Array.isArray(entrada)) {
      const f = Math.floor(t * (def.fps || 8)) % entrada.length;
      const img = entrada[f];
      const c = caja(opts, img.width, img.height, x, y, w, h);
      ctx.drawImage(img, 0, 0, img.width, img.height, c.x, c.y, c.w, c.h);
      return;
    }
    // Un solo archivo: opcionalmente una tira horizontal de `frames` fotogramas
    const img = entrada;
    const frames = def.frames || 1;
    const fw = img.width / frames;
    const f = frames > 1 ? Math.floor(t * (def.fps || 8)) % frames : 0;
    const c = caja(opts, fw, img.height, x, y, w, h);
    ctx.drawImage(img, f * fw, 0, fw, img.height, c.x, c.y, c.w, c.h);
    return;
  }

  // Placeholder (save/restore: no cambia la alineación ni la fuente de quien llama)
  ctx.save();
  ctx.fillStyle = def.color || "#888888";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // La etiqueta se achica para caber en el rectángulo
  const label = def.label || nombre;
  let tam = 12;
  ctx.font = `bold ${tam}px sans-serif`;
  while (tam > 7 && ctx.measureText(label).width > w - 4) {
    tam--;
    ctx.font = `bold ${tam}px sans-serif`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + h / 2 + tam / 3);
  ctx.restore();
}
