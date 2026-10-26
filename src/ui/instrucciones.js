// Pantalla "Cómo jugar": menú -> instrucciones -> nivel 1.

import {
  W,
  H,
  EDAD_INICIAL,
  ETAPA_ESCOLAR,
  EDAD_ANCIANO,
  VIDA_ANCIANO,
} from "../core/constants.js";
import { drawSprite } from "../core/draw.js";
import { dibujarMeta } from "../core/meta.js";
import { ENTITIES } from "../data/entities.js";
import { LEVELS } from "../levels/index.js";
import { panel, redondo, FUENTE } from "./text.js";

const PAGINAS = 2;

export class InstruccionesScene {
  enter() {
    this.pagina = 0;
    this.t = 0;
  }

  update(dt, game) {
    this.t += dt;
    if (this.t < 0.3) return; // que el ESPACIO del menú no se salte la pantalla
    const inp = game.input;
    if (inp.key("ArrowLeft") && this.pagina > 0) {
      this.pagina--;
      this.t = 0.3;
      game.audio.efecto("pagina");
    } else if (inp.ok) {
      if (this.pagina + 1 >= PAGINAS) {
        game.audio.efecto("confirmar");
        game.nuevaPartida();
      } else {
        game.audio.efecto("pagina");
        this.pagina++;
        this.t = 0.3;
      }
    }
  }

  draw(ctx, game) {
    ctx.fillStyle = "#12142a";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 30px ${FUENTE}`;
    ctx.fillText("CÓMO JUGAR", W / 2, 46);
    ctx.textAlign = "right";
    ctx.fillStyle = "#9a98a8";
    ctx.font = `14px ${FUENTE}`;
    ctx.fillText(`${this.pagina + 1} / ${PAGINAS}`, W - 30, 46);

    if (this.pagina === 0) this.pagina1(ctx, game);
    else this.pagina2(ctx, game);

    ctx.textAlign = "center";
    if (Math.floor(this.t * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold 18px ${FUENTE}`;
      const ultima = this.pagina + 1 >= PAGINAS;
      ctx.fillText(
        ultima ? "ESPACIO: ¡a jugar!" : "ESPACIO: siguiente",
        W / 2,
        512,
      );
    }
    if (this.pagina > 0) {
      ctx.fillStyle = "#9a98a8";
      ctx.font = `13px ${FUENTE}`;
      ctx.fillText("← volver", W / 2, 532);
    }
    ctx.textAlign = "left";
  }

  pagina1(ctx, game) {
    const t = this.t;

    // Controles con mini-escenas
    panel(ctx, 30, 66, 440, 418, "rgba(255,255,255,0.03)", "#3a4270");
    titulo(ctx, "CONTROLES", 48, 92);
    const filas = [
      ["caminar", "Caminar", "Cuchi avanza solo.", "Tú solo esquiva."],
      [
        "correr",
        "Correr: SHIFT / →",
        "Más rápido, gasta ALIENTO.",
        "Si se acaba: +4 años.",
      ],
      ["saltar", "Saltar: ESPACIO / ↑", "Para lo que está en el suelo."],
      ["agachar", "Agacharse: ↓", "Para lo que cuelga del aire."],
    ];
    filas.forEach(([modo, nombre, ...desc], i) => {
      const y = 106 + i * 82;
      escenita(ctx, game, 46, y, 160, 70, t, modo);
      ctx.textAlign = "left";
      ctx.fillStyle = "#f4f1e8";
      ctx.font = `bold 16px ${FUENTE}`;
      ctx.fillText(nombre, 222, y + 24);
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `14px ${FUENTE}`;
      desc.forEach((d, j) => ctx.fillText(d, 222, y + 44 + j * 18));
    });
    ctx.fillStyle = "#9a98a8";
    ctx.font = `14px ${FUENTE}`;
    ctx.fillText("ESC: pausa", 48, 470);

    // Etapas de vida
    panel(ctx, 490, 66, 440, 418, "rgba(255,255,255,0.03)", "#3a4270");
    titulo(ctx, "TU VIDA ES EL RECURSO", 508, 92);
    const etapas = [
      [
        "escolar",
        "NIÑO",
        `${EDAD_INICIAL} a ${ETAPA_ESCOLAR - 1} años`,
        "#8be28b",
      ],
      [
        "trabajador",
        "ADULTO",
        `${ETAPA_ESCOLAR} a ${EDAD_ANCIANO - 1} años`,
        "#f2c75c",
      ],
      ["anciano", "VIEJO", `${EDAD_ANCIANO}+ años`, "#ff6b6b"],
    ];
    etapas.forEach(([etapa, nombre, rango, color], i) => {
      const cx = 508 + i * 140;
      panel(ctx, cx, 106, 126, 150, "rgba(0,0,0,0.25)", color);
      const bob = Math.abs(Math.sin(t * (etapa === "anciano" ? 4 : 9))) * 4;
      drawSprite(
        ctx,
        game.assets,
        `cuchi_${etapa}_run`,
        cx + 38,
        128 - bob,
        50,
        60,
        t,
        {
          fit: "alto",
        },
      );
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.font = `bold 16px ${FUENTE}`;
      ctx.fillText(nombre, cx + 63, 218);
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `13px ${FUENTE}`;
      ctx.fillText(rango, cx + 63, 240);
      // flechitas de velocidad: niño 3, adulto 2, viejo 1
      const flechas = { escolar: 3, trabajador: 2, anciano: 1 }[etapa];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      for (let k = 0; k < flechas; k++) {
        const fx = cx + 104 - k * 9;
        ctx.beginPath();
        ctx.moveTo(fx, 116);
        ctx.lineTo(fx + 6, 122);
        ctx.lineTo(fx, 128);
        ctx.stroke();
      }
    });
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `15px ${FUENTE}`;
    [
      "• Mientras más te demoras, más envejece Cuchi.",
      "• Chocar, quedarte en clase o pagar coimas te quita años.",
      "• El emoliente y el descanso te rejuvenecen.",
      `• Niño: corres más rápido. Viejo: lento y con ${VIDA_ANCIANO} s de vida.`,
    ].forEach((l, i) => ctx.fillText(l, 508, 292 + i * 26));
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 16px ${FUENTE}`;
    ctx.fillText("Llega a casa antes de hacerte viejo.", 508, 412);
    ctx.fillStyle = "#9a98a8";
    ctx.font = `italic 14px ${FUENTE}`;
    ctx.fillText("El tiempo que pierdes no vuelve: te envejece.", 508, 440);
  }

  pagina2(ctx, game) {
    const t = this.t;

    // Metas
    panel(ctx, 30, 66, 900, 138, "rgba(255,255,255,0.03)", "#3a4270");
    titulo(ctx, "METAS: llega a cada una para pasar de nivel", 48, 92);
    // Caja fija: una imagen ancha (como el bus) no invade el texto del siguiente nivel
    // (4 niveles: columnas de 222 px)
    const CAJA_W = 82,
      CAJA_H = 80;
    LEVELS.forEach((L, i) => {
      const x = 44 + i * 222;
      const k = Math.min(CAJA_W / L.meta.w, CAJA_H / L.meta.h);
      const w = L.meta.w * k,
        h = L.meta.h * k;
      dibujarMeta(
        ctx,
        game.assets,
        L.meta,
        x + (CAJA_W - w) / 2,
        106 + (CAJA_H - h) / 2,
        w,
        h,
        t,
      );
      const tx = x + CAJA_W + 8;
      ctx.textAlign = "left";
      ctx.fillStyle = "#f2c75c";
      ctx.font = `bold 14px ${FUENTE}`;
      ctx.fillText(`Nivel ${L.num}`, tx, 132);
      ctx.fillStyle = "#f4f1e8";
      ctx.font = `12px ${FUENTE}`;
      ctx.fillText(L.nombre, tx, 150);
      ctx.fillStyle = "#c9c6bb";
      ctx.fillText(`Meta: ${L.meta.etiqueta}`, tx, 168);
    });

    // Ayudas
    panel(ctx, 30, 214, 440, 270, "rgba(255,255,255,0.03)", "#3a4270");
    titulo(ctx, "AYUDAS", 48, 240);
    const E = ENTITIES;
    const ayudas = [
      [
        "emoliente",
        "Emoliente",
        `Recógelo: rejuveneces ${E.emoliente.joven} años.`,
      ],
      [
        "mototaxi",
        "Mototaxi",
        `${E.mototaxi.boost} s más rápido y sin choques.`,
      ],
      ["alpaca", "Alpaca", "Tócala: te llena el aliento gratis."],
      ["oso", "Oso", "Te fía un emoliente: rejuveneces."],
      ["perro", "Perro", "Atajos... si ayudaste a la Rata."],
    ];
    ayudas.forEach(([sprite, nombre, desc], i) => {
      const y = 254 + i * 45;
      const flota = sprite === "emoliente" ? Math.sin(t * 4) * 3 : 0;
      cajita(ctx, game, sprite, 48, y + flota, 40, 40, t);
      ctx.textAlign = "left";
      ctx.fillStyle = "#8be28b";
      ctx.font = `bold 15px ${FUENTE}`;
      ctx.fillText(nombre, 108, y + 18);
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `14px ${FUENTE}`;
      ctx.fillText(desc, 108, y + 38);
    });

    // Obstáculos
    panel(ctx, 490, 214, 440, 270, "rgba(255,255,255,0.03)", "#3a4270");
    titulo(ctx, "OBSTÁCULOS", 508, 240);
    const obs = Object.values(E).filter((e) => e.kind === "obstaculo" && !e.aliento);
    const penales = obs.map((e) => e.penal);
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `bold 15px ${FUENTE}`;
    ctx.fillText("Del suelo: ¡SALTA!", 508, 266);
    fila(
      ctx,
      game,
      obs.filter((e) => !e.aire).map((e) => e.sprite),
      508,
      278,
      404,
      50,
      t,
    );
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `bold 15px ${FUENTE}`;
    ctx.fillText("Colgados: ¡AGÁCHATE!", 508, 356);
    fila(
      ctx,
      game,
      obs.filter((e) => e.aire).map((e) => e.sprite),
      508,
      368,
      200,
      40,
      t,
    );
    ctx.fillStyle = "#ff8a8a";
    ctx.font = `14px ${FUENTE}`;
    ctx.fillText(
      `Cada choque: +${Math.min(...penales)} a +${Math.max(...penales)} años y te frena.`,
      508,
      440,
    );
    ctx.fillStyle = "#c9c6bb";
    ctx.fillText(
      "En el nivel 2 te persigue el Zorro: si chocas, te alcanza.",
      508,
      462,
    );
  }
}

function titulo(ctx, texto, x, y) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#c9c6bb";
  ctx.font = `bold 14px ${FUENTE}`;
  ctx.fillText(texto, x, y);
}

// Dibuja un sprite dentro de una caja respetando su proporción
function cajita(ctx, game, sprite, x, y, w, h, t) {
  const e = ENTITIES[sprite];
  const def = (e && (e.arte || e)) || { w, h }; // si tiene arte (cartel con poste), se ve entero
  const k = Math.min(w / def.w, h / def.h);
  const dw = def.w * k,
    dh = def.h * k;

  drawSprite(
    ctx,
    game.assets,
    sprite,
    x + (w - dw) / 2,
    y + (h - dh),
    dw,
    dh,
    t,
    {
      fit: true,
      anclaje: "abajo",
    },
  );
}

// Una fila de sprites del mismo alto máximo, repartidos en el ancho
function fila(ctx, game, sprites, x, y, ancho, alto, t) {
  const paso = ancho / sprites.length;
  sprites.forEach((s, i) =>
    cajita(ctx, game, s, x + i * paso + 4, y, paso - 8, alto, t),
  );
}

// Mini-escena animada con Cuchi: 'caminar' | 'correr' | 'saltar' | 'agachar'
function escenita(ctx, game, x, y, w, h, t, modo) {
  ctx.save();
  redondo(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = "#1e2242";
  ctx.fillRect(x, y, w, h);

  const suelo = y + h - 10;
  const vel = modo === "correr" ? 200 : modo === "caminar" ? 55 : 110;
  // suelo con rayas que se mueven
  ctx.fillStyle = "#2b2d3a";
  ctx.fillRect(x, suelo, w, 10);
  ctx.fillStyle = "#4a4d63";
  const off = (t * vel) % 30;
  for (let i = -1; i < w / 30 + 1; i++)
    ctx.fillRect(x + i * 30 - off, suelo + 4, 14, 2);

  const cx = x + 44; // x de Cuchi
  let cy = suelo,
    alto = 44,
    accion = "run";
  const p = (t % 1.6) / 1.6; // fase del ciclo para saltar/agachar

  if (modo === "caminar") cy -= Math.abs(Math.sin(t * 6)) * 2;
  if (modo === "correr") {
    cy -= Math.abs(Math.sin(t * 16)) * 4;
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ly = suelo - 10 - i * 12;
      const lx = cx - 22 - ((t * 300 + i * 13) % 16);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - 16, ly);
      ctx.stroke();
    }
  }
  if (modo === "saltar") {
    // un cono pasa por debajo justo cuando Cuchi está en lo alto
    const ox = cx + (0.55 - p) * (w + 40);
    drawSprite(ctx, game.assets, "cono", ox - 12, suelo - 26, 24, 26, t); // proporción del PNG
    if (p > 0.3 && p < 0.8) {
      cy -= Math.sin(((p - 0.3) / 0.5) * Math.PI) * 34;
      accion = "jump";
    }
  }
  if (modo === "agachar") {
    const ox = cx + (0.55 - p) * (w + 60);
    // cartel con su poste (misma forma que el PNG): los letreros quedan arriba de Cuchi agachado
    drawSprite(ctx, game.assets, "cartel", ox - 24, suelo - 76, 49, 76, t);
    if (p > 0.32 && p < 0.78) {
      accion = "duck";
      alto = 24;
    }
  }
  const ancho = accion === "duck" ? 44 : 36; // agachado: tan largo como alto de pie
  drawSprite(
    ctx,
    game.assets,
    `cuchi_escolar_${accion}`,
    cx - ancho / 2,
    cy - alto,
    ancho,
    alto,
    t,
    { fit: "alto" },
  );
  ctx.restore();
}
