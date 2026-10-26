// Todo lo que se ve encima del juego mientras se corre. (EDAD / TARDANZA / YAPA / DISTANCIA ...)
// Recibe la escena para leer: escena.level, escena.dist, escena.gap, escena.floaters, escena.vidaAnciano.

import { W, EDAD_ANCIANO, EDAD_INICIAL } from "../core/constants.js";
import { etapaDe } from "../core/player.js";
import { drawSprite } from "../core/draw.js";
import { FUENTE } from "./text.js";
import { miles } from "../core/records.js";

const COLORES_ETAPA = {
  escolar: "#8be28b",
  trabajador: "#f2c75c",
  anciano: "#ff6b6b",
};
const NOMBRE_ETAPA = {
  escolar: "NIÑO",
  trabajador: "ADULTO",
  anciano: "VIEJO",
};

// Camino de un rectángulo con esquinas redondeadas (no lo rellena)
function redondo(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Barra en forma de pastilla con relleno degradado [claro, oscuro]
function barra(ctx, x, y, w, h, frac, [claro, oscuro]) {
  redondo(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = "#0c0e22";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.stroke();
  const fw = w * Math.max(0, Math.min(1, frac));
  if (fw < 2) return;
  redondo(ctx, x, y, Math.max(h, fw), h, h / 2);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (g) {
    g.addColorStop(0, claro);
    g.addColorStop(1, oscuro);
    ctx.fillStyle = g;
  } else ctx.fillStyle = claro;
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.fillRect(x + h / 2, y + 2, Math.max(0, fw - h), 2);
}

function reloj(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 3);
  ctx.moveTo(x, y);
  ctx.lineTo(x + 2.5, y);
  ctx.stroke();
}

function rayo(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + 5, y);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x + 4, y + 8);
  ctx.lineTo(x + 2, y + 14);
  ctx.lineTo(x + 8, y + 5);
  ctx.lineTo(x + 4, y + 5);
  ctx.closePath();
  ctx.fill();
}

// Modo infinito: puntos grandes, multiplicador de racha y metros (en lugar de la barra de progreso)
const COLORES_MULT = ["#c9c6bb", "#8be28b", "#6fc3e8", "#b57bff", "#ff8a5a"];

function dibujarPuntaje(ctx, esc, t) {
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 24px ${FUENTE}`;
  const txt = miles(esc.puntos);
  ctx.fillText(txt, W / 2, 62);
  const ancho = ctx.measureText(txt).width;
  if (esc.mult > 1) {
    const late = 1 + Math.sin(t * 8) * 0.06;
    ctx.save();
    ctx.translate(W / 2 + ancho / 2 + 26, 54);
    ctx.scale(late, late);
    redondo(ctx, -20, -11, 40, 22, 11);
    ctx.fillStyle = COLORES_MULT[esc.mult - 1] || "#ff8a5a";
    ctx.fill();
    ctx.fillStyle = "#12142a";
    ctx.font = `900 14px ${FUENTE}`;
    ctx.fillText(`x${esc.mult}`, 0, 5);
    ctx.restore();
  }
  ctx.fillStyle = "#9a98a8";
  ctx.font = `bold 11px ${FUENTE}`;
  ctx.textAlign = "right";
  ctx.fillText(`${miles(esc.metros)} m`, W / 2 - 10, 78);
  ctx.textAlign = "left";
  ctx.fillText(`racha ${esc.racha}`, W / 2 + 10, 78);

  // Cartel de entrada: dura un par de segundos
  if (esc.t < 2.6) {
    ctx.globalAlpha = Math.min(1, (2.6 - esc.t) / 0.6);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `900 46px ${FUENTE}`;
    ctx.fillText("MODO INFINITO", W / 2, 210);
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `italic 18px ${FUENTE}`;
    ctx.fillText("Corre hasta que se te acabe la juventud. Esquiva seguido para multiplicar.", W / 2, 242);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
}

// Banderita a cuadros de la meta
function bandera(ctx, x, y) {
  ctx.fillStyle = "#c9c6bb";
  ctx.fillRect(x, y, 2, 24);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = (i + j) % 2 ? "#12142a" : "#f4f1e8";
      ctx.fillRect(x + 2 + i * 4, y + j * 4, 4, 4);
    }
}

export function dibujarHUD(ctx, game, esc) {
  const st = game.state;
  const L = esc.level;
  const etapa = etapaDe(st.edad);
  const esAnciano = st.edad >= EDAD_ANCIANO;

  const color = COLORES_ETAPA[etapa];
  const t = esc.t || 0;

  // Placa superior: degradado nocturno, borde dorado y brillo arriba
  redondo(ctx, 12, 10, W - 24, 76, 16);
  const fondo = ctx.createLinearGradient(0, 10, 0, 86);
  if (fondo) {
    fondo.addColorStop(0, "rgba(34,40,84,0.94)");
    fondo.addColorStop(1, "rgba(12,14,32,0.94)");
    ctx.fillStyle = fondo;
  } else ctx.fillStyle = "rgba(10,14,34,0.9)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(242,199,92,0.55)";
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(28, 13, W - 56, 2);

  // EDAD (el protagonista del HUD): medallón con Cuchi y un anillo que se llena
  // hasta la vejez
  const mx = 52,
    my = 48;
  ctx.fillStyle = "#0c0e22";
  ctx.beginPath();
  ctx.arc(mx, my, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#2a3358";
  ctx.beginPath();
  ctx.arc(mx, my, 28, 0, Math.PI * 2);
  ctx.stroke();
  const vida = Math.min(
    1,
    (st.edad - EDAD_INICIAL) / (EDAD_ANCIANO - EDAD_INICIAL),
  );
  ctx.strokeStyle = esAnciano && Math.floor(t * 4) % 2 ? "#ffffff" : color;
  ctx.beginPath();
  ctx.arc(
    mx,
    my,
    28,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, vida),
  );
  ctx.stroke();
  drawSprite(ctx, game.assets, `cuchi_${etapa}`, mx - 18, my - 22, 36, 42, t, {
    fit: true,
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#9a98a8";
  ctx.font = `bold 10px ${FUENTE}`;
  ctx.fillText("EDAD", 92, 30);
  ctx.fillStyle = color;
  const edadTxt = `${Math.floor(st.edad)}`;
  ctx.font = `900 30px ${FUENTE}`;
  const anchoEdad = ctx.measureText(edadTxt).width;
  ctx.fillText(edadTxt, 90, 60);
  // chip con la etapa
  ctx.font = `bold 11px ${FUENTE}`;
  const etq = NOMBRE_ETAPA[etapa];
  const cw = ctx.measureText(etq).width + 16;
  redondo(ctx, 96 + anchoEdad, 44, cw, 18, 9);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "#12142a";
  ctx.fillText(etq, 104 + anchoEdad, 57);
  // Tardanza: el reloj que solo sube
  reloj(ctx, 96, 74, "#9a98a8");
  ctx.fillStyle = "#9a98a8";
  ctx.font = `11px ${FUENTE}`;
  ctx.fillText(`+${st.tiempo.toFixed(1)} s tarde`, 106, 78);

  // Aliento para correr (Shift / flecha derecha)
  if (esc.aliento !== undefined) {
    const ax = 206,
      ay = 46;
    const sinAliento = esAnciano || esc.agotado;
    ctx.fillStyle = esAnciano ? "#6a6a78" : "#c9c6bb";
    ctx.font = `bold 10px ${FUENTE}`;
    ctx.fillText(esAnciano ? "SIN ALIENTO" : "ALIENTO", ax + 16, ay - 8);
    rayo(ctx, ax + 4, ay - 18, sinAliento ? "#ff6b6b" : "#ffd27a");
    barra(
      ctx,
      ax,
      ay,
      88,
      12,
      esAnciano ? 0 : esc.aliento,
      esc.agotado
        ? ["#ff6b6b", "#c23a3a"]
        : esc.corriendo
          ? ["#ffe9a8", "#f2a93c"]
          : ["#9be3ff", "#3f9fd8"],
    );
    // marcas de la barra, como una pila
    ctx.fillStyle = "rgba(12,14,32,0.6)";
    for (let i = 1; i < 4; i++) ctx.fillRect(ax + i * 22, ay, 2, 12);
  }

  // Nombre del nivel + progreso como una pista con Cuchi y la meta
  ctx.textAlign = "center";
  ctx.font = `bold 11px ${FUENTE}`;
  const nivelTxt = `NIVEL ${L.num}`;
  const nw = ctx.measureText(nivelTxt).width + 16;
  ctx.font = `bold 15px ${FUENTE}`;
  const tw = ctx.measureText(L.nombre).width;
  const tx0 = W / 2 - (nw + 8 + tw) / 2;
  redondo(ctx, tx0, 19, nw, 18, 9);
  ctx.fillStyle = "#f2c75c";
  ctx.fill();
  ctx.fillStyle = "#12142a";
  ctx.font = `bold 11px ${FUENTE}`;
  ctx.fillText(nivelTxt, tx0 + nw / 2, 32);
  ctx.fillStyle = "#f4f1e8";
  ctx.font = `bold 15px ${FUENTE}`;
  ctx.textAlign = "left";
  ctx.fillText(L.nombre, tx0 + nw + 8, 33);

  if (L.infinito) {
    dibujarPuntaje(ctx, esc, t);
  } else {
    const bx = W / 2 - 140,
      by = 46,
      bw = 270;
    const avance = Math.min(1, esc.dist / L.longitud);
    barra(ctx, bx, by, bw, 10, avance, ["#7fe0c0", "#2f9f86"]);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    for (let x = bx + 12 - ((t * 40) % 24); x < bx + bw * avance - 8; x += 24)
      if (x > bx + 4) ctx.fillRect(x, by + 4, 10, 2); // rayas de pista corriendo
    bandera(ctx, bx + bw + 8, by - 8);
    ctx.fillStyle = "#12142a";
    ctx.beginPath();
    ctx.arc(bx + bw * avance, by + 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
    drawSprite(ctx, game.assets, `cuchi_${etapa}`, bx + bw * avance - 8, by - 5, 16, 19, t, {
      fit: true,
    });
  }

  // Barra del Zorro (solo si hay persecución)
  if (L.persecucion) {
    const P = L.persecucion;
    const frac = Math.max(0, Math.min(1, esc.gap / P.gapMax));
    const cerca = frac < 0.35;
    const late = cerca && Math.floor(t * 6) % 2 === 0;
    ctx.textAlign = "right";
    ctx.fillStyle = late ? "#ffffff" : cerca ? "#ff6b6b" : "#e8a070";
    ctx.font = `bold 11px ${FUENTE}`;
    ctx.fillText(
      cerca ? "¡EL ZORRO TE ALCANZA!" : "ZORRO DETRÁS",
      W / 2 + 10,
      77,
    );
    barra(
      ctx,
      W / 2 + 18,
      69,
      120,
      9,
      frac,
      cerca ? ["#ff8a8a", "#d02a2a"] : ["#ffb070", "#c8641e"],
    );
  }

  // Yapa: tarjetita morada tipo billetera (en el modo infinito muestra el récord a batir)
  const yx = W - 156,
    yy = 18;
  redondo(ctx, yx, yy, 132, 42, 10);
  const yp = ctx.createLinearGradient(yx, yy, yx + 132, yy + 42);
  if (yp) {
    yp.addColorStop(0, "#8a3fc8");
    yp.addColorStop(1, "#5a1f8a");
    ctx.fillStyle = yp;
  } else ctx.fillStyle = "#742284";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `bold 10px ${FUENTE}`;
  if (L.infinito) {
    const rec = esc.record;
    const superado = rec && esc.puntos > rec.puntos;
    ctx.fillText(superado ? "¡NUEVO RÉCORD!" : rec ? `RÉCORD · ${rec.nombre}` : "RÉCORD", yx + 12, yy + 15);
    ctx.fillStyle = superado ? "#8be28b" : "#ffffff";
    ctx.font = `900 20px ${FUENTE}`;
    ctx.fillText(rec ? miles(Math.max(rec.puntos, superado ? esc.puntos : 0)) : "—", yx + 12, yy + 35);
  } else {
    ctx.fillText("YAPA", yx + 12, yy + 15);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 20px ${FUENTE}`;
    ctx.fillText(`S/ ${st.yape}`, yx + 12, yy + 35);
    ctx.fillStyle = "#f2c75c";
    ctx.beginPath();
    ctx.arc(yx + 112, yy + 21, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a1a";
    ctx.font = `bold 11px ${FUENTE}`;
    ctx.textAlign = "center";
    ctx.fillText("S/", yx + 112, yy + 25);
  }
  if (L.spawns && L.spawns.some((s) => s.tipo === "perro")) {
    // solo en los niveles donde aparece el Perro
    ctx.textAlign = "right";
    ctx.fillStyle = st.ayudoRata ? "#8be28b" : "#8a8a99";
    ctx.font = `bold 10px ${FUENTE}`;
    ctx.fillText(
      st.ayudoRata ? "✔ ATAJOS DEL PERRO" : "✖ SIN ATAJOS",
      W - 26,
      77,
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
    ctx.fillText(
      `${Math.max(0, esc.vidaAnciano).toFixed(1)} s`,
      W / 2,
      ay + 30,
    );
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
