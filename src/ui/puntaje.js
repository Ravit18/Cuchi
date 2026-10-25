// Fin del modo infinito: puntaje de la corrida, iniciales si entra al top 5 y tabla de récords.
//   game.goTo('puntaje', { puntos, metros, racha, emolientes, tiempo })
// Iniciales: ↑↓ cambia la letra, ←→ se mueve, también se puede escribir; ENTER guarda.
// Después: ESPACIO otra vez, M menú.

import { W, H } from "../core/constants.js";
import { cargarRecords, guardarRecord, puestoDe, ultimoNombre, miles, MAX_RECORDS } from "../core/records.js";
import { panel, redondo, FUENTE } from "./text.js";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Una frase según lo lejos que llegó
function frase(metros) {
  if (metros < 300) return "Ni a la esquina llegaste, causa.";
  if (metros < 1000) return "Avanzaste lo que avanza una combi en hora punta: casi nada.";
  if (metros < 3000) return "Llegaste más lejos que el cobrador gritando «¡al fondo hay sitio!».";
  if (metros < 6000) return "Cruzaste medio Centro de Lima sin que te roben. Respeto.";
  return "Corriste más que el Metropolitano en día de paro. Leyenda.";
}

export class PuntajeScene {
  enter(game, params) {
    this.r = params;
    this.t = 0;
    this.records = cargarRecords();
    this.puesto = puestoDe(params.puntos);
    this.escribiendo = this.puesto >= 0;
    const previo = ultimoNombre().toUpperCase().padEnd(3, "A").slice(0, 3);
    this.letras = [...previo].map((c) => Math.max(0, LETRAS.indexOf(c)));
    this.cursor = 0;
    this.nuevo = -1; // fila resaltada en la tabla
    this.tListo = 0;
  }

  update(dt, game) {
    this.t += dt;
    // cuando el número termina de subir: campanita, o fanfarria si es récord
    if (!this.contado && this.t >= 1.2) {
      this.contado = true;
      game.audio.efecto(this.puesto >= 0 ? "record" : "puntos");
    }
    if (this.t < 0.8) return; // que el último salto no se salte la pantalla
    const inp = game.input;

    if (this.escribiendo) {
      for (let k = 0; k < LETRAS.length; k++) {
        if (inp.key("Key" + LETRAS[k])) {
          this.letras[this.cursor] = k;
          this.cursor = Math.min(2, this.cursor + 1);
          game.audio.efecto("elegir");
          return;
        }
      }
      if (inp.key("ArrowUp")) this.letras[this.cursor] = (this.letras[this.cursor] + 1) % LETRAS.length;
      if (inp.key("ArrowDown"))
        this.letras[this.cursor] = (this.letras[this.cursor] + LETRAS.length - 1) % LETRAS.length;
      if (inp.key("ArrowRight")) this.cursor = Math.min(2, this.cursor + 1);
      if (inp.key("ArrowLeft") || inp.key("Backspace")) this.cursor = Math.max(0, this.cursor - 1);
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Backspace"].some((k) => inp.key(k)))
        game.audio.efecto("elegir");
      if (inp.ok) {
        const rec = {
          nombre: this.letras.map((k) => LETRAS[k]).join(""),
          puntos: this.r.puntos,
          metros: this.r.metros,
          fecha: Date.now(),
        };
        this.records = guardarRecord(rec);
        this.nuevo = this.records.indexOf(this.records.find((x) => x.fecha === rec.fecha));
        this.escribiendo = false;
        this.tListo = this.t;
        game.audio.efecto("record");
      }
      return;
    }

    if (this.t - this.tListo < 0.4) return;
    if (inp.key("KeyM") || inp.key("Escape")) {
      game.audio.efecto("elegir");
      game.goTo("menu");
    } else if (inp.ok) {
      game.audio.efecto("confirmar");
      game.jugarInfinito();
    }
  }

  draw(ctx) {
    const r = this.r;
    const fondo = ctx.createLinearGradient(0, 0, 0, H);
    if (fondo) {
      fondo.addColorStop(0, "#1a1030");
      fondo.addColorStop(1, "#0b0d1c");
      ctx.fillStyle = fondo;
    } else ctx.fillStyle = "#12142a";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ff6b6b";
    ctx.font = `900 38px ${FUENTE}`;
    ctx.fillText("¡SE TE ACABÓ LA JUVENTUD!", W / 2, 62);
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `italic 17px ${FUENTE}`;
    ctx.fillText(frase(r.metros), W / 2, 94);

    // Tu corrida
    panel(ctx, 40, 120, 420, 330, "rgba(255,255,255,0.04)", "#f2c75c");
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `bold 14px ${FUENTE}`;
    ctx.fillText("TU CORRIDA", 250, 148);
    const cuenta = r.puntos * Math.min(1, this.t / 1.2); // el número sube contando
    ctx.fillStyle = "#f2c75c";
    ctx.font = `900 64px ${FUENTE}`;
    ctx.fillText(miles(cuenta), 250, 224);
    ctx.fillStyle = "#9a98a8";
    ctx.font = `bold 13px ${FUENTE}`;
    ctx.fillText("PUNTOS", 250, 254);
    const min = Math.floor(r.tiempo / 60),
      seg = String(Math.floor(r.tiempo % 60)).padStart(2, "0");
    [
      ["Distancia", `${miles(r.metros)} m`],
      ["Mejor racha", `${r.racha} sin chocar`],
      ["Emolientes", `${r.emolientes}`],
      ["Tiempo", `${min}:${seg}`],
    ].forEach(([k, v], i) => {
      const y = 296 + i * 36;
      ctx.textAlign = "left";
      ctx.fillStyle = "#c9c6bb";
      ctx.font = `16px ${FUENTE}`;
      ctx.fillText(k, 80, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#f4f1e8";
      ctx.font = `bold 18px ${FUENTE}`;
      ctx.fillText(v, 420, y);
    });

    // Récords o iniciales
    panel(ctx, 500, 120, 420, 330, "rgba(255,255,255,0.04)", this.escribiendo ? "#8be28b" : "#b57bff");
    if (this.escribiendo) this.dibujarIniciales(ctx);
    else this.dibujarTabla(ctx);

    ctx.textAlign = "center";
    if (!this.escribiendo && Math.floor(this.t * 2) % 2 === 0) {
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold 22px ${FUENTE}`;
      ctx.fillText("ESPACIO: ¡otra vez!", W / 2, 494);
    }
    ctx.fillStyle = "#9a98a8";
    ctx.font = `14px ${FUENTE}`;
    ctx.fillText(this.escribiendo ? "Escribe tus iniciales" : "M: menú principal", W / 2, 522);
    ctx.textAlign = "left";
  }

  dibujarIniciales(ctx) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#8be28b";
    ctx.font = `900 26px ${FUENTE}`;
    ctx.fillText("¡NUEVO RÉCORD!", 710, 168);
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `16px ${FUENTE}`;
    ctx.fillText(`Entraste al puesto #${this.puesto + 1}. ¿Tus iniciales?`, 710, 196);
    for (let i = 0; i < 3; i++) {
      const x = 610 + i * 100;
      const activo = i === this.cursor;
      ctx.fillStyle = activo ? "rgba(139,226,139,0.18)" : "rgba(255,255,255,0.05)";
      redondo(ctx, x - 36, 236, 72, 92, 12);
      ctx.fill();
      ctx.strokeStyle = activo ? "#8be28b" : "#4a4d63";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#f4f1e8";
      ctx.font = `900 56px ${FUENTE}`;
      ctx.fillText(LETRAS[this.letras[i]], x, 302);
      if (activo) {
        const b = Math.sin(this.t * 6) * 3;
        ctx.fillStyle = "#8be28b";
        ctx.font = `bold 18px ${FUENTE}`;
        ctx.fillText("▲", x, 226 - b);
        ctx.fillText("▼", x, 350 + b);
      }
    }
    ctx.fillStyle = "#9a98a8";
    ctx.font = `13px ${FUENTE}`;
    ctx.fillText("↑↓ letra  ·  ←→ mover  ·  ENTER guardar", 710, 410);
  }

  dibujarTabla(ctx) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `bold 14px ${FUENTE}`;
    ctx.fillText(`TOP ${MAX_RECORDS} · RÉCORDS`, 710, 148);
    if (!this.records.length) {
      ctx.fillStyle = "#9a98a8";
      ctx.font = `italic 16px ${FUENTE}`;
      ctx.fillText("Todavía no hay récords.", 710, 280);
      return;
    }
    const medallas = ["#f2c75c", "#c9c6bb", "#d08a4a"];
    this.records.forEach((rec, i) => {
      const y = 196 + i * 50;
      const mio = i === this.nuevo;
      if (mio) {
        ctx.fillStyle = `rgba(139,226,139,${0.15 + 0.08 * Math.sin(this.t * 5)})`;
        ctx.fillRect(516, y - 30, 388, 44);
      }
      ctx.fillStyle = medallas[i] || "#6a6a78";
      ctx.beginPath();
      ctx.arc(546, y - 8, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#12142a";
      ctx.font = `bold 15px ${FUENTE}`;
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), 546, y - 3);
      ctx.textAlign = "left";
      ctx.fillStyle = mio ? "#8be28b" : "#f4f1e8";
      ctx.font = `900 22px ${FUENTE}`;
      ctx.fillText(rec.nombre, 576, y);
      ctx.textAlign = "right";
      ctx.font = `bold 22px ${FUENTE}`;
      ctx.fillText(miles(rec.puntos), 820, y);
      ctx.fillStyle = "#9a98a8";
      ctx.font = `13px ${FUENTE}`;
      ctx.fillText(`${miles(rec.metros)} m`, 892, y);
    });
  }
}
