// Música y efectos (catálogo en src/data/sonidos.js). Si falta un archivo, ese sonido no suena.

import { MUSICA, EFECTOS } from "../data/sonidos.js";

const EXTENSIONES = ["mp3", "ogg", "wav"]; // en este orden: un .mp3 reemplaza al .wav de demo
const HAY_AUDIO = typeof Audio !== "undefined";

export class AudioJuego {
  constructor() {
    this.pistas = {}; // nombre -> <audio> (solo los que existen)
    this.silencio = false;
    this.atenuado = false;
    this.actual = null; // nombre de la música que debería sonar
    this.desbloqueado = false;
  }

  cargar() {
    if (!HAY_AUDIO) return;
    const crear = (nombre, def, esMusica) => {
      const el = new Audio();
      el.preload = "auto";
      el.loop = esMusica && def.loop !== false;
      el.volume = def.volumen ?? 1;
      let i = 0;
      // prueba .mp3, luego .ogg y luego .wav
      el.addEventListener("error", () => {
        if (++i < EXTENSIONES.length) el.src = `assets/audio/${nombre}.${EXTENSIONES[i]}`;
        else delete this.pistas[nombre];
      });
      el.src = `assets/audio/${nombre}.${EXTENSIONES[0]}`;
      this.pistas[nombre] = el;
    };
    for (const [n, d] of Object.entries(MUSICA)) crear(n, d, true);
    for (const [n, d] of Object.entries(EFECTOS)) crear(n, d, false);
  }

  // La primera tecla habilita el audio (regla de los navegadores)
  attach(target) {
    if (!HAY_AUDIO) return;
    const desbloquear = () => {
      this.desbloqueado = true;
      this._sonarActual();
      target.removeEventListener("keydown", desbloquear);
    };
    target.addEventListener("keydown", desbloquear);
  }

  musica(nombre) {
    if (nombre === this.actual) return;
    const antes = this.pistas[this.actual];
    if (antes) {
      antes.pause();
      antes.currentTime = 0;
    }
    this.actual = nombre;
    this._sonarActual();
  }

  efecto(nombre) {
    const el = this.pistas[nombre];
    if (!el || this.silencio || !this.desbloqueado) return;
    const copia = el.cloneNode(); // copia: el mismo efecto puede sonar encimado
    copia.volume = el.volume;
    copia.play().catch(() => {});
  }

  atenuar(si) {
    this.atenuado = si;
    this._volumenMusica();
  }

  alternarSilencio() {
    this.silencio = !this.silencio;
    const el = this.pistas[this.actual];
    if (!el) return;
    if (this.silencio) el.pause();
    else this._sonarActual();
  }

  _volumenMusica() {
    const el = this.pistas[this.actual];
    if (!el) return;
    const base = (MUSICA[this.actual] && MUSICA[this.actual].volumen) ?? 1;
    el.volume = base * (this.atenuado ? 0.35 : 1);
  }

  _sonarActual() {
    const el = this.pistas[this.actual];
    if (!el || this.silencio || !this.desbloqueado) return;
    this._volumenMusica();
    el.play().catch(() => {});
  }
}
