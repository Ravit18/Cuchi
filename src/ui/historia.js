// Historia de Cuchi en viñetas: menú -> historia -> "Cómo jugar" -> nivel 1.
// Cada viñeta tiene un escenario animado (arriba) y sus líneas de texto (abajo).
// ESPACIO avanza, ESC / S salta la historia.
//
// Los textos se editan en VINETAS. 'quien' es un sprite de src/data/sprites.js
// (si aún no tiene PNG se ve el placeholder) o 'narrador'.

import { W, H, GROUND } from "../core/constants.js";
import { Background } from "../core/background.js";
import { drawSprite } from "../core/draw.js";
import { dibujarMeta } from "../core/meta.js";
import { SPRITES } from "../data/sprites.js";
import { envolver, panel, FUENTE } from "./text.js";

const SUBE = 90; // el escenario se sube para que el cuadro de texto no tape la pista
const VEL_TEXTO = 55; // letras por segundo
const SALIDA = 0.35; // fundido entre viñetas

const PALETA_DIA = {
  cielo: "#9a9ca8",
  lejos: "#7a7e90",
  cerca: "#686c80",
  suelo: "#4a4c58",
  ventana: "#8a8ea0",
  cerro: "#8a8478",
  casita: "#a08a70",
};
const PALETA_CALLEJON = {
  cielo: "#1a1626",
  lejos: "#26203a",
  cerca: "#302842",
  suelo: "#221e2a",
  ventana: "#e0a84a",
  cerro: "#1f1a30",
  casita: "#3a3050",
};
const PALETA_BARRIO = {
  cielo: "#2a1b3a",
  lejos: "#3d2a55",
  cerca: "#523a70",
  suelo: "#2e2338",
  ventana: "#ffd27a",
  cerro: "#33214a",
  casita: "#5a3f7a",
};
const PALETA_COLEGIO = {
  cielo: "#232146",
  lejos: "#33305c",
  cerca: "#454172",
  suelo: "#2f2d4a",
  ventana: "#f2c75c",
  cerro: "#2b2850",
  casita: "#4a4470",
  colegio: "#6b6491",
  colegioOscuro: "#4f4877",
  colegioZocalo: "#5c2d4f",
  pabellon: "#3a3563",
};

const FONDOS = {
  dia: new Background(PALETA_DIA, 31, { dia: true }),
  callejon: new Background(PALETA_CALLEJON, 27, { peligro: true }),
  barrio: new Background(PALETA_BARRIO, 41),
  colegio: new Background(PALETA_COLEGIO, 16, { colegioHasta: 2600 }),
};

export const VINETAS = [
  {
    cuando: "6:40 a.m. · Paradero de la Av. Abancay",
    fondo: "dia",
    escena: paradero,
    lineas: [
      {
        quien: "narrador",
        texto:
          "Lima. Cuchi tiene 10 años, una mochila que pesa más que él y una sola misión: ir al colegio y volver a casa.",
      },
      { quien: "cuchi_escolar", texto: "Fácil. ¿Qué tan difícil puede ser cruzar Lima?" },
    ],
  },
  {
    cuando: "7:15 a.m. · Combi a la Vía Expresa",
    fondo: "dia",
    escena: (ctx, game, t, h) => combi(ctx, game, t, h, "cuchi_escolar", "+4 años"),
    lineas: [
      {
        quien: "narrador",
        texto:
          "El cobrador grita: «¡Al fondo hay sitio!». Al fondo nunca hay sitio. Al fondo solo está tu juventud.",
      },
      {
        quien: "cuchi_escolar",
        texto: "Llevo una hora parado en el mismo bache... creo que me salió mi primera cana.",
      },
    ],
  },
  {
    cuando: "9:30 a.m. · Seguimos en la Vía Expresa",
    fondo: "dia",
    escena: (ctx, game, t, h) => combi(ctx, game, t, h, "cuchi_trabajador", "+10 años"),
    lineas: [
      { quien: "narrador", texto: "Dos horas de tráfico después, Cuchi subió escolar... y bajó con DNI." },
      {
        quien: "cuchi_trabajador",
        texto: "Cobrador, ¿me cobra medio pasaje? ...¿Cómo que ya no soy escolar?",
      },
    ],
  },
  {
    cuando: "10:00 p.m. · Un jirón del Centro",
    fondo: "callejon",
    escena: jiron,
    lineas: [
      { quien: "narrador", texto: "De noche, el Centro cambia. Aquí no se camina: se sobrevive." },
      {
        quien: "narrador",
        texto:
          "Regla 1: celular en el calcetín. Regla 2: mochila adelante. Regla 3: nunca, NUNCA tengas hora.",
      },
      { quien: "zorro", texto: "Habla, causita... ¿tienes hora?" },
      { quien: "cuchi_escolar", texto: "(No mires. No mires. No mires. No mires.)" },
    ],
  },
  {
    cuando: "10:20 p.m. · La autoridad",
    fondo: "callejon",
    escena: autoridad,
    lineas: [
      { quien: "narrador", texto: "¿Y si llamas a la autoridad? La autoridad está ocupada... juntando para su gaseosa." },
      {
        quien: "gallinazo",
        texto: "Ciudadano, sus documentos. O un Yapa para mi gaseosa, lo que sea más rápido.",
      },
    ],
  },
  {
    cuando: "10:30 p.m. · Una esquina con luz",
    fondo: "barrio",
    escena: emoliente,
    lineas: [
      {
        quien: "narrador",
        texto:
          "Pero no todo está perdido: en cada esquina hay un tío con su emoliente caliente que te devuelve el alma... y un par de años.",
      },
      { quien: "oso", texto: "¡Habla, sobrino! Linaza, cebada, alfalfa... ¡pura juventud, pues!" },
    ],
  },
  {
    cuando: "Mientras tanto · En casa",
    fondo: "barrio",
    escena: casa,
    lineas: [
      {
        quien: "narrador",
        texto:
          "En casa lo esperan. En la familia de Cuchi hay un dicho: los cuyes que llegan tarde... terminan en la olla.",
      },
      { quien: "cuchi_escolar", texto: "Eso es solo un dicho... ¿no? ...¿NO?" },
    ],
  },
  {
    cuando: "Hoy · 10:00 p.m. · Salida del colegio",
    fondo: "colegio",
    escena: salida,
    lineas: [
      {
        quien: "narrador",
        texto: "En esta ciudad, el tiempo que pierdes no vuelve: te arruga.",
      },
      {
        quien: "cuchi_escolar",
        texto: "Salí tarde del colegio, el último bus sale en minutos y me queda poquita juventud.",
      },
      { quien: "cuchi_escolar", texto: "¡Corre, Cuchi, corre!" },
    ],
  },
];

export class HistoriaScene {
  enter() {
    this.i = 0;
    this.empezarVineta();
  }

  empezarVineta() {
    this.linea = 0;
    this.chars = 0;
    this.tv = 0; // tiempo dentro de la viñeta
    this.entrada = 1; // fundido de entrada (1 -> 0)
    this.salida = 0; // fundido de salida (>0 mientras se va)
  }

  update(dt, game) {
    this.tv += dt;
    this.entrada = Math.max(0, this.entrada - dt * 3);
    if (this.salida > 0) {
      this.salida -= dt;
      if (this.salida <= 0) {
        this.i++;
        if (this.i >= VINETAS.length) game.goTo("instrucciones");
        else this.empezarVineta();
      }
      return;
    }
    const inp = game.input;
    if (inp.key("Escape") || inp.key("KeyS")) {
      game.goTo("instrucciones");
      return;
    }
    const V = VINETAS[this.i];
    const texto = V.lineas[this.linea].texto;
    this.chars = Math.min(texto.length, this.chars + dt * VEL_TEXTO);
    if (this.tv < 0.3 || !inp.ok) return; // que el ESPACIO del menú no se salte nada
    if (this.chars < texto.length) {
      this.chars = texto.length;
    } else if (this.linea + 1 < V.lineas.length) {
      game.audio.efecto("dialogo");
      this.linea++;
      this.chars = 0;
    } else {
      game.audio.efecto("dialogo");
      this.salida = SALIDA;
    }
  }

  draw(ctx, game) {
    const V = VINETAS[this.i];
    const fondo = FONDOS[V.fondo];

    ctx.fillStyle = "#0b0d1c";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, -SUBE);
    V.escena(ctx, game, this.tv, this, fondo);
    ctx.restore();

    // marco de viñeta de cómic
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#0b0d1c";
    ctx.strokeRect(3, 3, W - 6, H - 6);

    // cuándo y dónde
    ctx.font = `bold 14px ${FUENTE}`;
    const cw = ctx.measureText(V.cuando).width + 24;
    ctx.save();
    ctx.translate(20, 18);
    ctx.rotate(-0.02);
    ctx.fillStyle = "#f2c75c";
    ctx.fillRect(0, 0, cw, 28);
    ctx.fillStyle = "#12142a";
    ctx.textAlign = "left";
    ctx.fillText(V.cuando, 12, 19);
    ctx.restore();

    // puntitos de avance y cómo saltar (sobre una placa oscura: la luna queda detrás)
    ctx.fillStyle = "rgba(10,12,28,0.75)";
    ctx.fillRect(W - 166, 18, 148, 50);
    VINETAS.forEach((_, k) => {
      ctx.fillStyle = k === this.i ? "#f2c75c" : k < this.i ? "#c9c6bb" : "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.arc(W - 150 + k * 16, 32, k === this.i ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = `12px ${FUENTE}`;
    ctx.fillText("ESC: saltar historia", W - 22, 58);

    this.dibujarTexto(ctx, game, V);

    // fundidos
    const negro = Math.max(this.entrada, this.salida > 0 ? 1 - this.salida / SALIDA : 0);
    if (negro > 0) {
      ctx.fillStyle = `rgba(5,6,14,${negro})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.textAlign = "left";
  }

  dibujarTexto(ctx, game, V) {
    const L = V.lineas[this.linea];
    const narrador = L.quien === "narrador";
    const x = 24,
      y = 394,
      w = W - 48,
      h = 128;
    panel(ctx, x, y, w, h, "rgba(12,14,30,0.96)", narrador ? "#9a98a8" : "#f2c75c");

    let tx = x + 22;
    if (!narrador) {
      drawSprite(ctx, game.assets, L.quien, x + 14, y + 14, 92, 100, this.tv);
      tx = x + 122;
    }
    ctx.textAlign = "left";
    ctx.fillStyle = narrador ? "#9a98a8" : "#f2c75c";
    ctx.font = `bold 16px ${FUENTE}`;
    ctx.fillText(narrador ? "NARRADOR" : (SPRITES[L.quien] || {}).label || L.quien, tx, y + 28);

    ctx.fillStyle = "#f4f1e8";
    ctx.font = `${narrador ? "italic " : ""}19px ${FUENTE}`;
    const lineas = envolver(ctx, L.texto, w - (tx - x) - 24);
    let restante = Math.floor(this.chars);
    let ly = y + 56;
    for (const linea of lineas) {
      if (restante <= 0) break;
      ctx.fillText(linea.slice(0, restante), tx, ly);
      restante -= linea.length + 1;
      ly += 25;
    }

    if (this.chars >= L.texto.length && Math.floor(this.tv * 2) % 2 === 0) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `13px ${FUENTE}`;
      const ultima = this.i === VINETAS.length - 1 && this.linea === V.lineas.length - 1;
      ctx.fillText(ultima ? "ESPACIO: ¡a jugar!" : "ESPACIO ▸", x + w - 14, y + h - 12);
    }
  }
}

// ---------- escenarios ----------
// Se dibujan en coordenadas del juego (suelo en GROUND) y la escena los sube SUBE px.

function paradero(ctx, game, t, h, fondo) {
  fondo.draw(ctx, t * 8, t);
  drawSprite(ctx, game.assets, "meta_paradero", 540, GROUND - 96, 330, 96, t);
  const bote = Math.abs(Math.sin(t * 3)) * 2;
  drawSprite(ctx, game.assets, "cuchi_escolar", 440, GROUND - 70 - bote, 58, 70, t);
  globo(ctx, 470, GROUND - 100, "♪ tranqui ♪", t);
}

// Combi en el tráfico, con Cuchi aplastado en la ventana de atrás
function combi(ctx, game, t, h, cuchi, anios) {
  FONDOS.dia.draw(ctx, t * 14, t);
  const x = 300,
    base = GROUND - 18;
  const salto = Math.abs(Math.sin(t * 9)) * 2;
  ctx.save();
  ctx.translate(0, -salto);

  // humo del tubo de escape
  for (let k = 0; k < 4; k++) {
    const f = (t * 0.8 + k * 0.25) % 1;
    ctx.fillStyle = `rgba(60,60,70,${0.45 * (1 - f)})`;
    ctx.beginPath();
    ctx.arc(x - 10 - f * 70, base - 12 - f * 30, 8 + f * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // carrocería
  ctx.fillStyle = "#e8e2d0";
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x, base - 118);
  ctx.lineTo(x + 300, base - 118);
  ctx.quadraticCurveTo(x + 344, base - 112, x + 350, base - 60);
  ctx.lineTo(x + 350, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c8283c";
  ctx.fillRect(x, base - 52, 350, 9);
  ctx.fillStyle = "#2a5a8a";
  ctx.fillRect(x, base - 42, 350, 7);

  // letrero de ruta
  ctx.fillStyle = "#f2c75c";
  ctx.fillRect(x + 40, base - 140, 240, 22);
  ctx.fillStyle = "#12142a";
  ctx.font = `bold 12px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText("CENTRO · VÍA EXPRESA · CHORRILLOS", x + 160, base - 124);

  // ventanas llenas de gente apretada
  const colores = ["#7a4a2a", "#c48a5a", "#5a3a2a", "#a8705a", "#3a2a2a"];
  for (let k = 0; k < 5; k++) {
    const vx = x + 14 + k * 56;
    ctx.fillStyle = "#2a2e3a";
    ctx.fillRect(vx, base - 108, 48, 42);
    if (k === 0) {
      // Cuchi pegado al vidrio de atrás
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, base - 108, 48, 42);
      ctx.clip();
      drawSprite(ctx, game.assets, cuchi, vx + 4, base - 106, 40, 48, t);
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(vx + 6, base - 104, 16, 20); // cachete aplastado
      continue;
    }
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = colores[(k + p) % colores.length];
      ctx.beginPath();
      ctx.arc(vx + 10 + p * 14, base - 80 + ((k + p) % 2) * 4, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // parabrisas
  ctx.fillStyle = "#6a8aaa";
  ctx.beginPath();
  ctx.moveTo(x + 300, base - 108);
  ctx.quadraticCurveTo(x + 334, base - 104, x + 340, base - 66);
  ctx.lineTo(x + 300, base - 66);
  ctx.fill();

  // puerta con el cobrador colgado
  ctx.fillStyle = "#3a3e4a";
  ctx.fillRect(x + 250, base - 66, 40, 66);
  ctx.fillStyle = "#c48a5a";
  ctx.beginPath();
  ctx.arc(x + 292, base - 74, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c48a5a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 292, base - 66);
  ctx.lineTo(x + 314, base - 82 + Math.sin(t * 8) * 6);
  ctx.stroke();

  // llantas
  for (const lx of [x + 60, x + 290]) {
    ctx.fillStyle = "#14111c";
    ctx.beginPath();
    ctx.arc(lx, base, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a8ea0";
    ctx.beginPath();
    ctx.arc(lx, base, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (h.linea === 0) globo(ctx, x + 330, base - 150, "¡Al fondo hay sitio!", t);
  else bocina(ctx, x + 380, base - 120, t);
  drawSprite(ctx, game.assets, "cono", 720, GROUND - 40, 30, 40, t);

  // los años que se van en el tráfico
  if (t > 0.8) {
    const sube = Math.min(1, (t - 0.8) / 1.2);
    ctx.globalAlpha = 1 - sube * 0.2;
    ctx.font = `900 32px ${FUENTE}`;
    ctx.textAlign = "center";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#2a0a12";
    ctx.strokeText(anios, x + 40, base - 150 - sube * 40);
    ctx.fillStyle = "#ff5a5a";
    ctx.fillText(anios, x + 40, base - 150 - sube * 40);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
}

function jiron(ctx, game, t, h, fondo) {
  fondo.draw(ctx, t * 30, t);
  const asoma = h.linea >= 2 ? 1 : Math.min(0.35, t * 0.2);
  ctx.globalAlpha = asoma;
  drawSprite(ctx, game.assets, "zorro", 150, GROUND - 62, 90, 62, t);
  ctx.globalAlpha = 1;
  if (h.linea >= 2) {
    // ojitos que brillan en la sombra
    ctx.fillStyle = "#ffe066";
    ctx.fillRect(214, GROUND - 52, 4, 3);
    ctx.fillRect(224, GROUND - 52, 4, 3);
  }
  const miedo = h.linea >= 3 ? Math.sin(t * 40) * 1.5 : 0;
  drawSprite(ctx, game.assets, "cuchi_escolar_run", 460 + miedo, GROUND - 72, 60, 72, t);
  if (h.linea >= 3) gota(ctx, 524, GROUND - 74, t);
  fondo.encima(ctx, t, h.linea >= 2 ? 0.9 : 0.3);
}

function autoridad(ctx, game, t, h, fondo) {
  fondo.draw(ctx, 900, t);
  // circulina de patrullero: rojo y azul
  const rojo = Math.floor(t * 4) % 2 === 0;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(640, GROUND - 120, 10, 640, GROUND - 120, 260);
  if (g) {
    g.addColorStop(0, rojo ? "rgba(255,40,60,0.35)" : "rgba(60,90,255,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(300, 0, 660, GROUND + 60);
  }
  ctx.restore();
  drawSprite(ctx, game.assets, "gallinazo", 580, GROUND - 96, 76, 96, t);
  drawSprite(ctx, game.assets, "cuchi_escolar", 420, GROUND - 70, 58, 70, t);
  if (h.linea >= 1) globo(ctx, 610, GROUND - 120, "S/ ?", t);
  fondo.encima(ctx, t, 0);
}

function emoliente(ctx, game, t, h, fondo) {
  fondo.draw(ctx, 400, t);
  // carretilla del emolientero
  const cx = 520;
  ctx.fillStyle = "#8a4a2a";
  ctx.fillRect(cx, GROUND - 60, 120, 40);
  ctx.fillStyle = "#f2c75c";
  ctx.fillRect(cx, GROUND - 66, 120, 8);
  ctx.fillStyle = "#14111c";
  ctx.beginPath();
  ctx.arc(cx + 20, GROUND - 12, 12, 0, Math.PI * 2);
  ctx.arc(cx + 100, GROUND - 12, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4e6c8";
  ctx.font = `bold 12px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText("EMOLIENTE S/ 1", cx + 60, GROUND - 36);
  drawSprite(ctx, game.assets, "emoliente", cx + 42, GROUND - 66 - 48, 36, 48, t);
  // vaporcito
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    const f = (t * 0.6 + k / 3) % 1;
    ctx.beginPath();
    ctx.moveTo(cx + 54 + k * 6, GROUND - 120 - f * 40);
    ctx.quadraticCurveTo(cx + 64 + k * 6, GROUND - 130 - f * 40, cx + 54 + k * 6, GROUND - 140 - f * 40);
    ctx.stroke();
  }
  drawSprite(ctx, game.assets, "oso", 660, GROUND - 92, 80, 92, t);
  drawSprite(ctx, game.assets, "cuchi_escolar", 400, GROUND - 70, 58, 70, t);
  ctx.textAlign = "left";
}

function casa(ctx, game, t, h, fondo) {
  fondo.draw(ctx, 2600, t);
  dibujarMeta(ctx, game.assets, { dibujo: "casa" }, 350, GROUND - 240, 260, 240, t);
  // la olla humeando en la cocina... por si acaso
  ctx.fillStyle = "#2a2e3a";
  ctx.fillRect(660, GROUND - 40, 56, 40);
  ctx.fillRect(654, GROUND - 46, 68, 8);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    const f = (t * 0.5 + k / 3) % 1;
    ctx.beginPath();
    ctx.moveTo(672 + k * 14, GROUND - 52 - f * 50);
    ctx.quadraticCurveTo(682 + k * 14, GROUND - 62 - f * 50, 672 + k * 14, GROUND - 72 - f * 50);
    ctx.stroke();
  }
  if (h.linea >= 1) globo(ctx, 690, GROUND - 110, "¿...?", t);
}

function salida(ctx, game, t, h, fondo) {
  const corre = h.linea >= 2;
  fondo.draw(ctx, 200 + t * (corre ? 320 : 40), t);
  if (corre) {
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const ly = GROUND - 22 - k * 18;
      const lx = 410 - ((t * 500 + k * 13) % 30);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - 30, ly);
      ctx.stroke();
    }
  }
  const sprite = corre ? "cuchi_escolar_run" : "cuchi_escolar";
  const bote = corre ? Math.abs(Math.sin(t * 12)) * 6 : 0;
  drawSprite(ctx, game.assets, sprite, 420, GROUND - 84 - bote, 70, 84, t);
}

// ---------- adornos ----------

function globo(ctx, x, y, texto, t) {
  ctx.font = `bold 15px ${FUENTE}`;
  const w = ctx.measureText(texto).width + 24;
  const flota = Math.sin(t * 3) * 2;
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 10, y - 30 + flota);
  ctx.arcTo(x + w / 2, y - 30 + flota, x + w / 2, y + flota, 10);
  ctx.arcTo(x + w / 2, y + flota, x - w / 2, y + flota, 10);
  ctx.arcTo(x - w / 2, y + flota, x - w / 2, y - 30 + flota, 10);
  ctx.arcTo(x - w / 2, y - 30 + flota, x + w / 2, y - 30 + flota, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + flota);
  ctx.lineTo(x - 12, y + 12 + flota);
  ctx.lineTo(x + 4, y + flota);
  ctx.fill();
  ctx.fillStyle = "#12142a";
  ctx.textAlign = "center";
  ctx.fillText(texto, x, y - 10 + flota);
  ctx.textAlign = "left";
}

function bocina(ctx, x, y, t) {
  if (Math.floor(t * 3) % 2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  ctx.fillStyle = "#ff6b6b";
  ctx.font = `900 italic 22px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText("¡PIIII!", 0, 0);
  ctx.restore();
}

function gota(ctx, x, y, t) {
  const f = (t * 1.5) % 1;
  ctx.fillStyle = "#9be3ff";
  ctx.beginPath();
  ctx.arc(x, y + f * 14, 4, 0, Math.PI * 2);
  ctx.moveTo(x - 4, y + f * 14);
  ctx.lineTo(x, y - 7 + f * 14);
  ctx.lineTo(x + 4, y + f * 14);
  ctx.fill();
}
