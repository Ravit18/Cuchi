// IMPORTANTE:
//   game.goTo('splash' | 'menu' | 'instrucciones' | 'level1' | 'level2' | 'level3' | 'ending', params)
//   game.endGame({ id: 'robo' })            -> pantalla de final (ids en src/data/endings.js)
//   game.modificarEdad(+/-años)             -> rejuvenece/envejece a Cuchi (el recurso central)
//   game.state                              -> estado global (ver estadoNuevo)
//   game.nuevaPartida() / game.reintentar() / game.nivelCompletado()
//   game.jugarInfinito()                    -> modo infinito (termina en la escena 'puntaje')
//
// Toda escena implementa: enter(game, params), update(dt, game), draw(ctx, game), exit(game)

import { Input } from "./input.js";
import { Assets } from "./assets.js";
import { AudioJuego } from "./audio.js";
import { musicaDeEscena } from "../data/sonidos.js";
import { W, H, EDAD_INICIAL } from "./constants.js";

export function estadoNuevo() {
  return {
    nivel: 1,
    edad: EDAD_INICIAL, // EL recurso: años de Cuchi. Envejeces -> pierdes
    tiempo: 0, // cronómetro de tardanza: SUMA mientras te demores (ya no se consume)
    yape: 10, // soles: alcanza para la Rata o la coima, no ambas
    ayudoRata: false, // si ayudó a la Rata -> el Perro le da atajos
    pagoCoima: false, // si pagó la coima al Gallinazo
    atajos: 0, // atajos usados en toda la partida
  };
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;

    this.input = new Input();
    this.assets = new Assets();
    this.audio = new AudioJuego();
    this.scenes = {};
    this.scene = null;
    this.niveles = [];
    this.state = estadoNuevo();
    this.checkpoint = null;
    this.historial = [];
    this.debug = false;
    this.hitboxes = false;
    this.ultimo = 0;
  }

  registrar(id, escena) {
    this.scenes[id] = escena;
  }

  registrarNiveles(niveles) {
    this.niveles = niveles;
  }

  goTo(id, params) {
    const nueva = this.scenes[id];
    if (!nueva) throw new Error(`No existe la escena "${id}"`);
    if (this.scene && this.scene.exit) this.scene.exit(this);
    this.sceneId = id;
    this.scene = nueva;
    nueva.enter(this, params);
    this.audio.musica(musicaDeEscena(id, params));
  }

  nuevaPartida() {
    this.state = estadoNuevo();
    this.historial = [];
    this.beginLevel(1);
  }

  beginLevel(n) {
    const nivel = this.niveles[n - 1];
    if (!nivel) throw new Error(`No existe el nivel ${n}`);
    const st = this.state;
    st.nivel = n;
    // La edad NO se reinicia: es la cuenta de toda la partida.
    // El cronómetro de tardanza tampoco: sigue sumando de un nivel a otro.
    this.checkpoint = { ...st };
    this.goTo(nivel.id);
  }

  // Modo infinito (src/levels/infinito.js): partida nueva, sin niveles
  jugarInfinito() {
    this.state = estadoNuevo();
    this.state.modo = "infinito";
    this.historial = [];
    this.checkpoint = { ...this.state };
    this.goTo("infinito");
  }

  reintentar() {
    if (this.state.modo === "infinito") return this.jugarInfinito();
    this.state = { ...this.checkpoint };
    this.goTo(this.niveles[this.state.nivel - 1].id);
  }

  nivelCompletado() {
    const nivel = this.niveles[this.state.nivel - 1];
    this.historial.push({
      nivel: nivel.num,
      edad: Math.round(this.state.edad * 10) / 10,
      tardanza: Math.round(this.state.tiempo * 10) / 10,
    });
    if (nivel.finales.meta === "victoria") {
      this.endGame({ id: "victoria" });
    } else {
      this.beginLevel(nivel.num + 1);
    }
  }

  endGame(final) {
    this.goTo("ending", final);
  }

  modificarEdad(n) {
    this.state.edad = Math.max(0, this.state.edad + n);
  }

  step(dt) {
    if (this.input.key("Backquote")) this.debug = !this.debug;
    this.scene.update(dt, this);
    this.draw();
    this.input.endFrame();
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    this.scene.draw(ctx, this);
    if (this.debug) {
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(W - 330, H - 26, 330, 26);
      ctx.fillStyle = "#9dff9d";
      ctx.font = "12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        "DEBUG  N: nivel ok | T: +20 años | K: casi anciano | B: hitboxes",
        W - 324,
        H - 9,
      );
    }
  }

  start() {
    const bucle = (ts) => {
      const dt = Math.min(0.05, (ts - this.ultimo) / 1000 || 0);
      this.ultimo = ts;
      this.step(dt);
      requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);
  }
}
