//   Saltar:      Espacio / Flecha arriba / W
//   Agacharse:   Flecha abajo / S
//   Confirmar:   Espacio / Enter
//   Correr:      Shift / Flecha derecha / D (mantener)

const SALTAR = ["Space", "ArrowUp", "KeyW"];
const AGACHAR = ["ArrowDown", "KeyS"];
const OK = ["Space", "Enter"];
const ARRIBA = ["ArrowUp", "KeyW"];
const ABAJO = ["ArrowDown", "KeyS"];
const CORRER = ["ShiftLeft", "ShiftRight", "ArrowRight", "KeyD"];
const BLOQUEAR = ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

export class Input {
  constructor() {
    this.held = new Set(); // teclas mantenidas
    this.just = new Set(); // teclas presionadas en ESTE frame
    this.blur = false; // la ventana perdió el foco (para pausar sola)
  }

  // En el navegador: input.attach(window). En los tests se llama press()/release() a mano.
  attach(target) {
    target.addEventListener("keydown", (e) => {
      if (BLOQUEAR.includes(e.code)) e.preventDefault();
      if (!e.repeat) this.press(e.code);
    });
    target.addEventListener("keyup", (e) => this.release(e.code));
    target.addEventListener("blur", () => {
      this.held.clear();
      this.blur = true;
    });
  }

  press(code) {
    if (!this.held.has(code)) this.just.add(code);
    this.held.add(code);
  }

  release(code) {
    this.held.delete(code);
  }

  endFrame() {
    this.just.clear();
  }

  _alguna(lista, set) {
    return lista.some((c) => set.has(c));
  }

  get saltar() {
    return this._alguna(SALTAR, this.just);
  }
  get agachar() {
    return this._alguna(AGACHAR, this.held);
  }
  get correr() {
    return this._alguna(CORRER, this.held);
  }
  get ok() {
    return this._alguna(OK, this.just);
  }
  get arriba() {
    return this._alguna(ARRIBA, this.just);
  }
  get abajo() {
    return this._alguna(ABAJO, this.just);
  }

  consumirBlur() {
    const b = this.blur;
    this.blur = false;
    return b;
  }

  num(n) {
    return this.just.has("Digit" + n) || this.just.has("Numpad" + n);
  }
  key(code) {
    return this.just.has(code);
  }
}
