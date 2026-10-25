// Menú principal.

import { W, H, GROUND, EDAD_INICIAL, ETAPA_ESCOLAR, EDAD_ANCIANO } from "../core/constants.js";
import { Background } from "../core/background.js";
import { drawSprite } from "../core/draw.js";
import { FUENTE } from "./text.js";
import { mejorRecord, miles } from "../core/records.js";

const CICLO = 9; // segundos que tarda Cuchi en pasar de niño a viejo en el menú
const EDAD_FINAL = EDAD_ANCIANO + 12;

export class MenuScene {
  constructor() {
    this.bg = new Background(
      {
        cielo: "#1b2340",
        lejos: "#2a3358",
        cerca: "#38426b",
        suelo: "#2b2d3a",
        ventana: "#f2c75c",
      },
      77,
    );
  }

  enter(game) {
    this.t = 0;
    this.polvo = []; // nubecitas que levanta Cuchi al correr
    this.chispas = []; // el "¡puf!" cuando cambia de etapa
    this.etapaAnterior = "escolar";
    this.record = mejorRecord();
  }

  update(dt, game) {
    this.t += dt;
    if (game.input.ok) game.goTo("historia"); // historia -> cómo jugar -> nivel 1
    else if (game.input.key("KeyC")) game.goTo("equipo");
    else if (game.input.key("KeyI")) game.jugarInfinito();

    const etapa = etapaDe(this.edad());
    if (etapa !== this.etapaAnterior) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        this.chispas.push({ x: W / 2, y: GROUND - 45, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, vida: 0.5 });
      }
      this.etapaAnterior = etapa;
    }
    if (Math.random() < dt * 9) {
      this.polvo.push({ x: W / 2 - 26, y: GROUND - 4, r: 3, vida: 0.6 });
    }
    for (const p of this.polvo) {
      p.x -= 160 * dt;
      p.y -= 12 * dt;
      p.r += 10 * dt;
      p.vida -= dt;
    }
    for (const c of this.chispas) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vida -= dt;
    }
    this.polvo = this.polvo.filter((p) => p.vida > 0);
    this.chispas = this.chispas.filter((c) => c.vida > 0);
  }

  edad() {
    const p = (this.t % CICLO) / CICLO;
    return Math.floor(EDAD_INICIAL + p * (EDAD_FINAL - EDAD_INICIAL));
  }

  draw(ctx, game) {
    const t = this.t;
    this.bg.draw(ctx, t * 90, t);

    // Oscurece arriba (título) y abajo (textos), deja respirar la ciudad y la luna
    const sombra = ctx.createLinearGradient(0, 0, 0, H);
    if (sombra) {
      sombra.addColorStop(0, "rgba(8,10,24,0.55)");
      sombra.addColorStop(0.45, "rgba(8,10,24,0.15)");
      sombra.addColorStop(0.8, "rgba(8,10,24,0.35)");
      sombra.addColorStop(1, "rgba(8,10,24,0.8)");
      ctx.fillStyle = sombra;
      ctx.fillRect(0, 0, W, H);
    }

    titulo(ctx, t);
    cinta(ctx, "¡Corre, Cuchi, corre!", W / 2, 186, t);

    ctx.textAlign = "center";
    ctx.font = `italic 17px ${FUENTE}`;
    const frase = "Un cuy, el Centro de Lima de noche... y muy poca juventud para llegar a casa.";
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    ctx.fillText(frase, W / 2 + 2, 240);
    ctx.fillStyle = "#ece8da";
    ctx.fillText(frase, W / 2, 238);

    this.dibujarCuchi(ctx, game);

    // Botón de empezar que late
    const late = 1 + Math.sin(t * 5) * 0.04;
    ctx.save();
    ctx.translate(W / 2, 486);
    ctx.scale(late, late);
    pastilla(ctx, -190, -22, 380, 44, "#f2c75c", "#8a5a1a");
    ctx.fillStyle = "#2a1a08";
    ctx.font = `bold 22px ${FUENTE}`;
    ctx.textAlign = "center";
    ctx.fillText("ESPACIO  ¡a correr!", 0, 8);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#9a98a8";
    ctx.font = `italic 14px ${FUENTE}`;
    ctx.fillText("El tiempo corre... y te hace viejo. No te quedes en el camino.", W / 2, 528);

    tecla(ctx, "C", W - 150, 18);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `bold 15px ${FUENTE}`;
    ctx.fillText("Ver el equipo", W - 118, 37);

    // Modo infinito y el récord a batir
    tecla(ctx, "I", 24, 18);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `bold 15px ${FUENTE}`;
    ctx.fillText("Modo infinito ∞", 58, 37);
    ctx.fillStyle = "#b57bff";
    ctx.font = `bold 13px ${FUENTE}`;
    ctx.fillText(
      this.record ? `Récord: ${miles(this.record.puntos)} · ${this.record.nombre}` : "Récord: ¡sé el primero!",
      26,
      64,
    );
    ctx.textAlign = "left";
  }

  // Cuchi corriendo en la pista mientras envejece: el tema del juego en 9 segundos
  dibujarCuchi(ctx, game) {
    const t = this.t;
    const edad = this.edad();
    const etapa = etapaDe(edad);
    const cx = W / 2;

    // sombra
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, GROUND + 2, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const p of this.polvo) {
      ctx.fillStyle = `rgba(200,195,180,${p.vida * 0.6})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // líneas de velocidad
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const ly = GROUND - 22 - i * 18;
      const lx = cx - 46 - ((t * 320 + i * 17) % 30);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - 24, ly);
      ctx.stroke();
    }

    const vel = etapa === "anciano" ? 5 : 11;
    const bote = Math.abs(Math.sin(t * vel)) * (etapa === "anciano" ? 3 : 7);
    drawSprite(ctx, game.assets, `cuchi_${etapa}_run`, cx - 35, GROUND - 84 - bote, 70, 84, t, {
      fit: "alto",
    });

    for (const c of this.chispas) {
      ctx.fillStyle = `rgba(255,230,140,${c.vida * 2})`;
      ctx.fillRect(c.x - 2, c.y - 2, 4, 4);
    }

    // Globito con la edad que sube
    const color = etapa === "escolar" ? "#8be28b" : etapa === "trabajador" ? "#f2c75c" : "#ff6b6b";
    const bx = cx + 48,
      by = GROUND - 128;
    pastilla(ctx, bx, by, 112, 34, "rgba(12,14,30,0.9)", color);
    ctx.beginPath();
    ctx.moveTo(bx + 14, by + 34);
    ctx.lineTo(bx + 4, by + 46);
    ctx.lineTo(bx + 28, by + 34);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = color;
    ctx.font = `bold 17px ${FUENTE}`;
    ctx.textAlign = "center";
    ctx.fillText(`${edad} años`, bx + 56, by + 23);
  }
}

function etapaDe(edad) {
  if (edad < ETAPA_ESCOLAR) return "escolar";
  if (edad < EDAD_ANCIANO) return "trabajador";
  return "anciano";
}

// "CUCHI" con letras que rebotan, sombra en bloque y brillo dorado
function titulo(ctx, t) {
  const letras = "CUCHI".split("");
  ctx.font = `900 104px ${FUENTE}`;
  ctx.textAlign = "center";
  const anchos = letras.map((l) => ctx.measureText(l).width + 6);
  let x = W / 2 - anchos.reduce((a, b) => a + b, 0) / 2;
  letras.forEach((l, i) => {
    const lx = x + anchos[i] / 2;
    const ly = 140 - Math.abs(Math.sin(t * 3 - i * 0.5)) * 10;
    const giro = Math.sin(t * 2 + i) * 0.06;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(giro);
    for (let k = 7; k > 0; k--) {
      ctx.fillStyle = k > 5 ? "#3a1d0a" : "#8a4a16";
      ctx.fillText(l, k * 0.8, k);
    }
    const oro = ctx.createLinearGradient(0, -80, 0, 0);
    if (oro) {
      oro.addColorStop(0, "#fff1b8");
      oro.addColorStop(0.5, "#f2c75c");
      oro.addColorStop(1, "#e08a2a");
      ctx.fillStyle = oro;
    } else ctx.fillStyle = "#f2c75c";
    ctx.fillText(l, 0, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2a1406";
    ctx.strokeText(l, 0, 0);
    ctx.restore();
    x += anchos[i];
  });
}

// Cinta roja ladeada, como sticker de afiche
function cinta(ctx, texto, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.04 + Math.sin(t * 2.2) * 0.012);
  ctx.font = `bold 26px ${FUENTE}`;
  const w = ctx.measureText(texto).width + 60;
  ctx.fillStyle = "#7a1414";
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 22, -12);
  ctx.lineTo(-w / 2, -12);
  ctx.lineTo(-w / 2, 22);
  ctx.lineTo(-w / 2 - 22, 22);
  ctx.lineTo(-w / 2 - 10, 5);
  ctx.closePath();
  ctx.moveTo(w / 2 + 22, -12);
  ctx.lineTo(w / 2, -12);
  ctx.lineTo(w / 2, 22);
  ctx.lineTo(w / 2 + 22, 22);
  ctx.lineTo(w / 2 + 10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d92b2b";
  ctx.fillRect(-w / 2, -20, w, 36);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(-w / 2, -20, w, 5);
  ctx.fillStyle = "#fff6e0";
  ctx.textAlign = "center";
  ctx.fillText(texto, 0, 7);
  ctx.restore();
}

function pastilla(ctx, x, y, w, h, relleno, borde) {
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
  ctx.fillStyle = relleno;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = borde;
  ctx.stroke();
}

// Tecla dibujada como keycap
function tecla(ctx, letra, x, y) {
  ctx.fillStyle = "#8a6a2a";
  ctx.fillRect(x, y + 4, 26, 26);
  ctx.fillStyle = "#f2c75c";
  ctx.fillRect(x, y, 26, 26);
  ctx.fillStyle = "#2a1a08";
  ctx.font = `bold 16px ${FUENTE}`;
  ctx.textAlign = "center";
  ctx.fillText(letra, x + 13, y + 19);
}
