// API para los eventos (src/data/events.js): decir, elegir, mash, edad, saltar, acercarZorro, flotante.

import {
  W,
  H,
  GROUND,
  PX,
  EDAD_ANCIANO,
  VIDA_ANCIANO,
  VELOCIDAD_ETAPA,
  VEL_CORRER,
  VEJEZ_CORRER,
  ALIENTO_GASTO,
  ALIENTO_RECARGA,
  ALIENTO_MINIMO,
  ALIENTO_ESPERA,
  ALIENTO_ESPERA_AGOTADO,
  EDAD_SIN_ALIENTO,
} from "./constants.js";
import { Player, etapaDe, spriteDe } from "./player.js";
import { Background } from "./background.js";
import { dibujarMeta } from "./meta.js";
import { drawSprite } from "./draw.js";
import { ENTITIES } from "../data/entities.js";
import { spriteSegunEstado } from "../data/sprites.js";
import { EVENTOS } from "../data/events.js";
import { armarSpawns, armarTramo } from "../levels/generar.js";
import { mejorRecord } from "./records.js";
import { Dialog } from "../ui/dialog.js";
import { Mash } from "../ui/mash.js";
import { Pausa } from "../ui/pausa.js";
import { dibujarHUD } from "../ui/hud.js";
import { FUENTE, panel } from "../ui/text.js";

function solapa(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export class RunnerScene {
  constructor(level) {
    this.level = level;
    this.bg = new Background(
      level.paleta,
      level.semilla ?? level.num * 11 + 5,
      {
        colegioHasta: level.colegioHasta || 0,
        peligro: level.peligro || false,
        via: level.via || false,
      },
    );
  }

  enter(game) {
    const L = this.level;
    this.game = game;
    this.t = 0;
    this.dist = 0;
    this.speed = L.velocidad;
    this.velEtapa = VELOCIDAD_ETAPA[etapaDe(game.state.edad)]; // niño rápido, viejo lento
    this.etapaPrev = etapaDe(game.state.edad); // para sonar al cambiar de etapa
    this.zorroCerca = false; // para avisar una sola vez cuando el Zorro se acerca
    this.player = new Player();

    if (L.infinito) {
      // el camino se arma por tramos a medida que Cuchi avanza (ver extender())
      const I = L.infinito;
      this.prox = {
        obstaculo: I.desde,
        emoliente: I.emoliente.primero,
        oso: I.oso.primero,
        mototaxi: I.mototaxi.primero,
        ultimo: null,
        previos: [],
      };
      this.generado = 0;
      this.entities = [];
      this.extender();
    } else {
      this.entities = armarSpawns(L)
        .map((s) => this.crearEntidad(s))
        .sort((a, b) => a.x - b.x);
    }

    // Puntaje (solo modo infinito): metros x multiplicador de racha
    this.puntos = 0;
    this.racha = 0; // obstáculos esquivados seguidos sin chocar
    this.mejorRacha = 0;
    this.mult = 1;
    this.emolientes = 0;
    this.record = L.infinito ? mejorRecord() : null;

    this.golpes = 0; // choques en este nivel (logro "Intocable")
    this.particulas = []; // polvo, estrellitas y brillos
    this.semillaFx = 12345;
    this.flash = 0; // destello rojo al chocar
    this.stun = 0;
    this.inv = 0;
    this.boost = 0;
    this.shake = 0;
    this.floaters = [];
    this.modal = null;
    this.pausa = null;
    game.input.consumirBlur(); // un blur de antes (en el menú) no debe pausar al entrar
    this.over = false;
    this.completado = false;
    this.vidaAnciano = 0; // segundos de gracia que le quedan desde que se hace anciano
    this.aliento = 1; // 0..1: lo que le queda para correr
    this.agotado = false; // se quedó sin aliento: no corre hasta recuperar ALIENTO_MINIMO
    this.corriendo = false;
    this.esperaAliento = 0; // segundos antes de que el aliento empiece a recargarse
    this.gap = L.persecucion ? L.persecucion.gapInicial : 0;

    this.decir(L.intro);
  }

  exit() {
    this.modal = null;
    this.pausa = null;
  }

  crearEntidad(s) {
    const def = ENTITIES[s.tipo];
    if (!def)
      throw new Error(
        `Nivel ${this.level.num}: tipo desconocido "${s.tipo}" (ver src/data/entities.js)`,
      );
    return { ...def, ...s, hit: false, gone: false, done: false };
  }

  // Modo infinito: genera tramos por delante y suelta lo que ya quedó atrás
  extender() {
    const L = this.level;
    while (this.generado < this.dist + W + L.infinito.tramo) {
      const hasta = this.generado + L.infinito.tramo;
      for (const s of armarTramo(L, this.prox, hasta))
        this.entities.push(this.crearEntidad(s));
      this.generado = hasta;
    }
    this.entities = this.entities
      .filter((e) => e.x > this.dist - 600)
      .sort((a, b) => a.x - b.x);
  }

  // Cartel de entrada: "NIVEL 2 · La Vía Expresa" durante los primeros segundos
  cartelNivel(ctx) {
    const DUR = 2.8;
    if (this.t > DUR) return;
    const L = this.level;
    const entra = Math.min(1, this.t / 0.35),
      sale = Math.min(1, (DUR - this.t) / 0.4);
    const k = Math.min(entra, sale);
    const w = 440,
      h = 96;
    const x = W / 2 - w / 2,
      y = 318 + (1 - k) * 30;
    ctx.save();
    ctx.globalAlpha = k;
    panel(ctx, x, y, w, h, "rgba(12,14,30,0.94)", "#f2c75c", 18);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f2c75c";
    ctx.font = `bold 14px ${FUENTE}`;
    ctx.fillText(`NIVEL ${L.num} DE 4`, W / 2, y + 26);
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `900 30px ${FUENTE}`;
    ctx.fillText(L.nombre, W / 2, y + 60);
    ctx.fillStyle = "#c9c6bb";
    ctx.font = `italic 14px ${FUENTE}`;
    ctx.fillText(L.objetivo, W / 2, y + 83);
    ctx.restore();
    ctx.textAlign = "left";
  }

  // Reflejos de un charco: brillo que respira, una onda que se abre y un destello que lo cruza
  brilloCharco(ctx, x, y, w, h, fase) {
    const t = this.t + fase;
    ctx.save();
    // brillo amarillo claro en el centro, como luz que se refleja en lo mojado
    ctx.fillStyle = "rgba(255,236,140,0.55)";
    ctx.beginPath();
    ctx.ellipse(x + w * 0.47, y + h * 0.5, w * 0.2, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,255,235,${0.55 + 0.2 * Math.sin(t * 3)})`;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.36, y + h * 0.4, w * 0.1, h * 0.12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,235,0.35)";
    ctx.beginPath();
    ctx.ellipse(x + w * 0.52, y + h * 0.46, w * 0.035, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    // onda que se abre cada 2 s, como si cayera una gotita
    const o = (t * 0.5) % 1;
    ctx.strokeStyle = `rgba(255,250,210,${0.5 * (1 - o)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + h * 0.55, w * (0.05 + 0.18 * o), h * (0.06 + 0.2 * o), 0, 0, Math.PI * 2);
    ctx.stroke();
    // destello de luz de poste que cruza el charco
    const p = (t * 0.45) % 1.8;
    if (p < 1) {
      const sx = x + w * (0.25 + 0.5 * p),
        sy = y + h * 0.4,
        k = Math.sin(Math.PI * p);
      ctx.fillStyle = `rgba(255,255,255,${0.8 * k})`;
      ctx.fillRect(sx - 5 * k, sy - 0.75, 10 * k, 1.5);
      ctx.fillRect(sx - 0.75, sy - 3 * k, 1.5, 6 * k);
    }
    ctx.restore();
  }

  // 0 al empezar, 1 en la dificultad máxima (solo modo infinito)
  dificultad() {
    const I = this.level.infinito;
    return I ? Math.min(1, this.dist / I.dificilEn) : 0;
  }

  velocidadBase() {
    const L = this.level;
    if (!L.infinito) return L.velocidad;
    return L.velocidad + (L.velocidadMax - L.velocidad) * this.dificultad();
  }

  envejecimiento() {
    const L = this.level;
    if (!L.infinito) return L.envejecimiento || 0.4;
    // pasada la dificultad máxima sigue subiendo sin tope: nadie corre para siempre
    const extra =
      Math.max(0, this.dist / L.infinito.dificilEn - 1) * L.envejecimientoExtra;
    return (
      L.envejecimiento +
      (L.envejecimientoMax - L.envejecimiento) * this.dificultad() +
      extra
    );
  }

  get metros() {
    return this.level.puntaje ? this.dist / this.level.puntaje.pxPorMetro : 0;
  }

  // Un obstáculo quedó atrás sin chocar: sube la racha y, cada tanto, el multiplicador
  esquivo() {
    const P = this.level.puntaje;
    this.racha++;
    this.mejorRacha = Math.max(this.mejorRacha, this.racha);
    const mult = Math.min(
      P.multMax,
      1 + Math.floor(this.racha / P.rachaPorNivel),
    );
    if (mult > this.mult) {
      this.flotante(`¡Racha x${mult}!`, "#f2c75c");
      this.game.audio.efecto("racha");
    }
    this.mult = mult;
  }

  pausar(game) {
    game.audio.efecto("pausa");
    game.audio.atenuar(true);
    this.pausa = new Pausa({
      alElegir: (accion) => {
        this.pausa = null;
        game.audio.atenuar(false);
        if (accion === "reintentar") {
          game.audio.efecto("confirmar");
          game.reintentar();
        } else if (accion === "menu") game.goTo("menu");
        else game.audio.efecto("reanudar");
      },
    });
  }

  decir(lineas, luego) {
    const siguiente = (i) => {
      if (i >= lineas.length) {
        if (luego) luego();
        return;
      }
      this.modal = new Dialog({
        ...lineas[i],
        alTerminar: () => siguiente(i + 1),
      });
    };
    siguiente(0);
  }

  elegir({ quien, texto, opciones, nombre }, alResponder) {
    this.modal = new Dialog({
      quien,
      texto,
      opciones,
      nombre,
      alTerminar: alResponder,
    });
  }

  mash(opts, alTerminar) {
    this.modal = new Mash({ ...opts, alTerminar });
  }

  // n positivo envejece, negativo rejuvenece. `callado`: quien llama ya hizo su propio sonido
  edad(n, callado = false) {
    this.game.state.edad = Math.max(0, this.game.state.edad + n);
    if (!callado) this.game.audio.efecto(n > 0 ? "envejecer" : "emoliente");
    this.flotante(
      (n > 0 ? "+" : "") + n + " años",
      n > 0 ? "#ff6b6b" : "#8be28b",
    );
  }

  saltar(px) {
    const d0 = this.dist;
    this.dist += px;
    for (const e of this.entities) {
      if (!e.gone && e.x > d0 && e.x <= this.dist) e.gone = true;
    }
    this.inv = Math.max(this.inv, 1.0);
    this.game.state.atajos++;
    this.flotante("¡Atajo!", "#8be28b");
    this.game.logro("atajero");
    this.game.audio.efecto("atajo");
  }

  acercarZorro(px) {
    if (this.level.persecucion) this.gap = Math.max(1, this.gap - px);
  }

  flotante(texto, color) {
    this.floaters.push({ texto, color, t: 0, x: PX + 30, y: GROUND - 120 });
  }

  // === Reglas ===

  fallar(id) {
    if (this.over) return;
    this.over = true;
    if (this.level.infinito) {
      if (this.metros >= 3000) this.game.logro("metropolitano");
      this.game.goTo("puntaje", {
        puntos: Math.floor(this.puntos),
        metros: Math.floor(this.metros),
        racha: this.mejorRacha,
        emolientes: this.emolientes,
        tiempo: this.game.state.tiempo,
      });
      return;
    }
    this.game.endGame({ id });
  }

  // Los últimos segundos de vida de un anciano: corren siempre
  contarAnciano(dt) {
    const st = this.game.state;
    if (st.edad < EDAD_ANCIANO) return false;
    if (this.vidaAnciano <= 0) {
      this.vidaAnciano = VIDA_ANCIANO;
      this.game.audio.efecto("anciano");
    }
    const antes = Math.ceil(this.vidaAnciano);
    this.vidaAnciano -= dt;
    if (Math.ceil(this.vidaAnciano) < antes && antes < VIDA_ANCIANO)
      this.game.audio.efecto("latido");
    if (this.vidaAnciano <= 0) {
      this.fallar(this.level.finales.sinTiempo);
      return true;
    }
    return false;
  }

  rectDe(e) {
    const x = e.x - this.dist + PX;
    let y;
    if (e.kind === "evento") y = GROUND - e.h;
    else if (e.aire) y = GROUND - 60 - e.h;
    else y = GROUND - e.h - (e.elev || 0);
    return { x, y, w: e.w, h: e.h };
  }

  // Un emoliente más en la partida (del suelo o del Oso)
  contarEmoliente() {
    const st = this.game.state;
    st.emolientes = (st.emolientes || 0) + 1;
    if (st.emolientes >= 3) this.game.logro("emolientero");
  }

  // Partículas: n puntitos desde (x, y) con un color; `arriba` las lanza hacia arriba
  // (usa su propio azar: lo visual no debe cambiar el azar del juego)
  soltar(x, y, n, color, fuerza = 120, arriba = true) {
    const azar = () => (this.semillaFx = (this.semillaFx * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const a = arriba ? -Math.PI * (0.15 + 0.7 * azar()) : azar() * Math.PI * 2;
      const v = fuerza * (0.4 + 0.6 * azar());
      this.particulas.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: 2 + azar() * 3,
        color,
        vida: 0.5 + azar() * 0.3,
      });
    }
  }

  golpe(e) {
    this.game.audio.efecto("golpe");
    this.golpes++;
    this.flash = 0.25;
    this.soltar(PX + 20, this.player.y - 40, 12, "#ffe08a", 220, false);
    const L = this.level;
    e.hit = true;
    const penal = e.penal ?? 4;
    this.edad(penal, true);
    this.stun = 0.45;
    this.inv = 1.1;
    this.shake = 0.25;
    if (L.persecucion) this.gap -= L.persecucion.golpe;
    if (L.puntaje) {
      if (this.mult > 1) {
        this.flotante("Racha perdida", "#ff9a6b");
        this.game.audio.efecto("racha_perdida");
      }
      this.racha = 0;
      this.mult = 1;
    }
  }

  recoger(e) {
    e.gone = true;
    if (e.joven) {
      this.edad(-e.joven, true);
      this.contarEmoliente();
      this.game.audio.efecto("emoliente");
      const P = this.level.puntaje;
      if (P) {
        this.emolientes++;
        this.puntos += P.bonusEmoliente * this.mult;
        this.floaters.push({
          texto: `+${P.bonusEmoliente * this.mult}`,
          color: "#f2c75c",
          t: 0,
          x: PX + 30,
          y: GROUND - 160,
        });
      }
    }
    if (e.boost && etapaDe(this.game.state.edad) !== "anciano") {
      this.boost = e.boost;
      this.inv = Math.max(this.inv, e.boost);
      this.flotante("¡Mototaxi!", "#ffd27a");
      this.game.logro("mototaxista");
      this.game.audio.efecto("mototaxi");
    }
  }

  // La alpaca de la pista: no choca, te llena el aliento (una vez por alpaca)
  darAliento(e) {
    e.hit = true;
    const era = this.agotado;
    this.aliento = 1;
    this.agotado = false;
    this.esperaAliento = 0;
    this.flotante("¡Aliento a full!", "#9be3ff");
    this.game.logro("golosinero");
    this.soltar(PX + 20, this.player.y - 40, 10, "#9be3ff", 160);
    this.game.audio.efecto(era ? "aliento_listo" : "emoliente");
  }

  disparar(e) {
    const fn = EVENTOS[e.evento];
    if (!fn)
      throw new Error(`Evento "${e.evento}" no existe en src/data/events.js`);
    fn(this, this.game, e);
  }

  llegar() {
    const game = this.game;
    if (this.golpes === 0) game.logro("intocable");
    game.audio.efecto("meta");
    const L = this.level;
    const st = game.state;
    const edad = Math.round(st.edad);
    const tardanza = st.tiempo.toFixed(1);
    const extra =
      L.finales.meta === "next"
        ? " Tu edad pasa con vos al siguiente nivel."
        : "";
    this.decir(
      [
        ...(L.textoMeta || []),
        {
          quien: "cuchi",
          texto: `¡Nivel completado! ${edad} años y ${tardanza} s de tardanza.${extra}`,
        },
      ],
      () => game.nivelCompletado(),
    );
  }

  debugKeys(game) {
    const inp = game.input;
    if (inp.key("KeyT")) game.state.edad += 20;
    if (inp.key("KeyK")) game.state.edad = EDAD_ANCIANO - 0.05;
    if (inp.key("KeyB")) game.hitboxes = !game.hitboxes;
    if (inp.key("KeyN") && !this.completado && !this.level.infinito) {
      this.completado = true;
      this.modal = null;
      game.nivelCompletado();
    }
  }

  // === Bucle principal ===

  update(dt, game) {
    const st = game.state;
    const L = this.level;
    this.t += dt;

    for (const f of this.floaters) f.t += dt;
    for (const q of this.particulas) {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 420 * dt;
      q.vida -= dt;
    }
    this.particulas = this.particulas.filter((q) => q.vida > 0);
    this.flash = Math.max(0, this.flash - dt);
    this.floaters = this.floaters.filter((f) => f.t < 1.2);

    if (game.debug) this.debugKeys(game);
    if (this.over || game.scene !== this) return;

    // Pausa: ESC / P, o sola al perder el foco
    if (this.pausa) {
      this.pausa.update(dt, game);
      return;
    }
    const perdioFoco = game.input.consumirBlur();
    if (game.input.key("Escape") || game.input.key("KeyP") || perdioFoco) {
      this.pausar(game);
      return;
    }

    // Temporizadores de combate: siguen corriendo aunque haya un diálogo abierto
    // (si no, el parpadeo de invulnerabilidad se queda pegado durante toda la conversación).
    this.stun = Math.max(0, this.stun - dt);
    this.inv = Math.max(0, this.inv - dt);
    this.boost = Math.max(0, this.boost - dt);
    this.shake = Math.max(0, this.shake - dt);

    if (this.modal) {
      const m = this.modal;
      m.update(dt, game, this);
      if (game.scene !== this) return;
      if (m.done && this.modal === m) this.modal = null;
      // al llegar a la meta la cuenta de anciano se congela (pantalla de nivel completado)
      if (!this.completado && this.contarAnciano(dt)) return;
      return;
    }

    // Se hizo anciano: pierde el aliento y ya no puede correr (sin mototaxi); va más lento por su etapa
    const esAnciano = st.edad >= EDAD_ANCIANO;

    // Modo correr: más rápido, gasta aliento y envejece más (la prisa también cobra)
    const quiere =
      game.input.correr && !esAnciano && this.stun <= 0 && this.boost <= 0;
    const corria = this.corriendo;
    this.corriendo = quiere && !this.agotado && this.aliento > 0;
    if (this.corriendo && !corria) game.audio.efecto("correr");
    if (this.corriendo) {
      this.aliento = Math.max(0, this.aliento - ALIENTO_GASTO * dt);
      this.esperaAliento = ALIENTO_ESPERA;
      if (this.aliento <= 0) {
        this.agotado = true;
        this.esperaAliento = ALIENTO_ESPERA_AGOTADO;
        this.flotante("¡Sin aliento!", "#ff9a6b");
        this.edad(EDAD_SIN_ALIENTO, true);
        game.audio.efecto("sin_aliento");
      }
    } else if (this.esperaAliento > 0) {
      this.esperaAliento = Math.max(0, this.esperaAliento - dt);
    } else {
      this.aliento = Math.min(1, this.aliento + ALIENTO_RECARGA * dt);
      if (this.agotado && this.aliento >= ALIENTO_MINIMO) {
        this.agotado = false;
        game.audio.efecto("aliento_listo");
      }
    }

    // El reloj de tardanza corre hacia ARRIBA
    st.tiempo += dt;
    // Y Cuchi envejece a razón del nivel
    st.edad += this.envejecimiento() * (this.corriendo ? VEJEZ_CORRER : 1) * dt;

    if (this.contarAnciano(dt)) return;

    // La velocidad de la etapa (niño > adulto > anciano) cambia de a pocos, sin tirones
    const etapa = etapaDe(st.edad);
    if (etapa !== this.etapaPrev) {
      if (etapa !== "anciano") game.audio.efecto("etapa"); // el anciano tiene su propia alarma
      // "¡puf!": brillos alrededor de Cuchi y un aviso de su nueva etapa
      this.soltar(PX, this.player.y - 45, 26, "#ffe08a", 260, false);
      const aviso = { escolar: "¡Otra vez niño!", trabajador: "¡Ya eres adulto!", anciano: "¡Te volviste viejo!" };
      this.floaters.push({ texto: aviso[etapa], color: "#ffe08a", t: 0, x: PX + 30, y: GROUND - 150 });
      this.etapaPrev = etapa;
    }
    const objetivo = VELOCIDAD_ETAPA[etapa];
    this.velEtapa += (objetivo - this.velEtapa) * Math.min(1, dt * 2.5);

    this.speed =
      this.velocidadBase() *
      (this.boost > 0 ? 1.6 : 1) *
      (this.stun > 0 ? 0.4 : 1) *
      (this.corriendo ? VEL_CORRER : 1) *
      this.velEtapa;
    this.dist += this.speed * dt;
    if (L.infinito) {
      this.puntos += ((this.speed * dt) / L.puntaje.pxPorMetro) * this.mult;
      if (this.generado < this.dist + W + 600) this.extender();
    }
    const estabaEnSuelo = this.player.enSuelo;
    const estabaAgachado = this.player.agachado;
    this.player.update(dt, game.input, this.stun > 0);
    if (estabaEnSuelo && !this.player.enSuelo) {
      game.audio.efecto("salto");
      this.soltar(PX, GROUND, 6, "rgba(220,215,200,0.8)", 90);
    }
    if (!estabaEnSuelo && this.player.enSuelo) {
      game.audio.efecto("aterrizar");
      this.soltar(PX, GROUND, 8, "rgba(220,215,200,0.8)", 110);
    }
    if (!estabaAgachado && this.player.agachado) game.audio.efecto("agachar");

    // Persecución del Zorro: él corre más y gana terreno solo
    if (L.persecucion) {
      const P = L.persecucion;
      const neta = P.recupera - (P.avance || 0); // negativa = te va alcanzando
      // corriendo le sacas ventaja al Zorro
      const fuga = this.corriendo ? L.velocidad * (VEL_CORRER - 1) * 0.5 : 0;
      this.gap = Math.min(P.gapMax, this.gap + (neta + fuga) * dt);
      if (this.stun > 0) this.gap -= P.cae * dt;
      // aviso cuando el Zorro entra a la zona de peligro (y no se repite hasta que te alejes)
      const frac = this.gap / P.gapMax;
      if (frac < 0.35 && !this.zorroCerca) game.audio.efecto("zorro");
      if (frac < 0.35) this.zorroCerca = true;
      else if (frac > 0.45) this.zorroCerca = false;
      if (this.gap <= 0) {
        this.gap = 0;
        this.fallar(L.finales.atrapado || L.finales.sinTiempo);
        return;
      }
    }

    // Entidades
    const pr = this.player.rect;
    for (const e of this.entities) {
      if (e.gone) continue;

      if (e.kind === "evento") {
        if (!e.done && e.x - this.dist <= 30) {
          e.done = true;
          this.disparar(e);
          if (this.modal) break;
        }
        continue;
      }

      const r = this.rectDe(e);
      if (r.x > W + 100) break; // ordenadas por x: el resto está más lejos
      if (r.x + r.w < -100) {
        e.gone = true;
        continue;
      }
      if (e.hit) continue;
      if (
        L.puntaje &&
        e.kind === "obstaculo" &&
        !e.aliento &&
        !e.contado &&
        r.x + r.w < pr.x
      ) {
        e.contado = true;
        this.esquivo();
        continue;
      }
      if (solapa(pr, r)) {
        if (e.kind === "pickup") this.recoger(e);
        else if (e.aliento) this.darAliento(e);
        else if (this.inv <= 0) this.golpe(e);
      }
    }

    // Meta
    if (this.dist >= L.longitud && !this.completado) {
      this.completado = true;
      this.llegar();
    }
  }

  draw(ctx, game) {
    const L = this.level;
    ctx.save();
    if (this.shake > 0)
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);

    this.bg.draw(ctx, this.dist, this.t);

    // Meta
    const mx = L.longitud - this.dist + PX;
    if (mx < W + 300) {
      dibujarMeta(
        ctx,
        game.assets,
        L.meta,
        mx,
        GROUND - L.meta.h,
        L.meta.w,
        L.meta.h,
        this.t,
      );
      if (!L.meta.dibujo) {
        // las metas dibujadas ya traen su propio letrero
        ctx.fillStyle = "#f2c75c";
        ctx.font = `bold 20px ${FUENTE}`;
        ctx.textAlign = "center";
        ctx.fillText(
          L.meta.etiqueta,
          mx + L.meta.w / 2,
          GROUND - L.meta.h - 10,
        );
        ctx.textAlign = "left";
      }
    }

    // Entidades
    for (const e of this.entities) {
      if (e.gone) continue;
      const r = this.rectDe(e);
      if (r.x > W + 50) break;
      if (r.x + r.w < -50) continue;
      ctx.globalAlpha = e.hit ? 0.35 : 1;

      // algunas entidades se dibujan más grandes que su hitbox (el cartel con su poste)
      const a = e.arte;
      if (e.brillo && !e.hit) ctx.globalAlpha = 0.92; // el charco deja ver un poco la pista
      drawSprite(
        ctx,
        game.assets,
        // el perro cambia según la Rata; el mototaxi de la pista va vacío (Cuchi aparece al subir)
        e.sprite === "mototaxi" ? "mototaxi" : spriteSegunEstado(e.sprite, game.state),
        a ? r.x + a.ox : r.x,
        a ? r.y + a.oy : r.y,
        a ? a.w : r.w,
        a ? a.h : r.h,
        this.t,
        e.kind === "evento" || e.sprite === "mototaxi"
          ? { fit: "alto" }
          : undefined,
      );
      if (e.brillo) this.brilloCharco(ctx, r.x + a.ox, r.y + a.oy, a.w, a.h, e.x * 0.013);
      ctx.globalAlpha = 1;
      if (game.hitboxes) {
        ctx.strokeStyle = "#00ff88";
        ctx.lineWidth = 1;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
      }
    }

    // Zorro: siempre visible, más cerca de Cuchi mientras menor es el gap
    if (L.persecucion) {
      const frac = Math.max(0, Math.min(1, this.gap / L.persecucion.gapMax));
      const zx = PX - 18 - 90 - frac * 110;
      drawSprite(ctx, game.assets, "zorro", zx, GROUND - 110, 90, 120, this.t, {
        fit: "alto", // -> sprite del zorro
      });
    }

    // En mototaxi: el sprite ya trae a Cuchi adentro (según su etapa), así que se dibuja
    // solo el mototaxi, siguiendo los saltos, y no se dibuja a Cuchi encima.
    const enMototaxi = this.boost > 0;
    if (enMototaxi) {
      const mh = 120,
        mw = mh * 1.5; // PNG 1536x1024
      const traqueteo = this.player.enSuelo ? Math.abs(Math.sin(this.t * 22)) * 1.5 : 0;
      // En el último segundo parpadea (cada vez más rápido) para avisar que se acaba
      const parpadeo = this.boost < 1 && Math.sin(this.t * (18 + (1 - this.boost) * 30)) < 0;
      ctx.save();
      if (parpadeo) ctx.globalAlpha = 0.3;
      drawSprite(
        ctx,
        game.assets,
        spriteSegunEstado("mototaxi", game.state),
        PX - mw * 0.58, // Cuchi va sentado a ~58 % del ancho del dibujo
        this.player.y - mh * (939 / 1024) - traqueteo, // en el PNG las ruedas tocan el piso en y=939
        mw,
        mh,
        this.t,
      );
      ctx.restore();
    }

    // Líneas de velocidad detrás de Cuchi cuando corre
    if (this.corriendo) {
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const ly = this.player.y - 18 - i * 18;
        const lx = PX - 40 - ((this.t * 600 + i * 37) % 30);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 26, ly);
        ctx.stroke();
      }
    }

    if (!enMototaxi)
      this.player.draw(
        ctx,
        game.assets,
        this.t,
        this.stun > 0,
        this.inv,
        game.state.edad,
      );

    if (game.hitboxes) {
      const pr = this.player.rect;
      ctx.strokeStyle = "#ffee00";
      ctx.lineWidth = 1;
      ctx.strokeRect(pr.x, pr.y, pr.w, pr.h);
    }

    const cercaZorro = L.persecucion
      ? 1 - Math.max(0, Math.min(1, this.gap / L.persecucion.gapMax))
      : 0;
    for (const q of this.particulas) {
      ctx.globalAlpha = Math.min(1, q.vida * 2);
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    this.bg.encima(ctx, this.t, cercaZorro);

    ctx.restore();

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,60,60,${this.flash * 0.9})`;
      ctx.fillRect(0, 0, W, H);
    }

    dibujarHUD(ctx, game, this);
    if (!L.infinito) this.cartelNivel(ctx);
    if (this.modal) this.modal.draw(ctx, game, this);
    if (this.pausa) this.pausa.draw(ctx, game, this);
  }
}
