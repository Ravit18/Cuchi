import { SPRITES } from "../data/sprites.js";
import { INTEGRANTES } from "../data/integrantes.js";

// Pantallas de bienvenida
export const PANTALLAS = {
  logo: "assets/imgs/logo_letras.png",
  bienvenida: "assets/imgs/pericotito_welcome_page.png",
  yaNoSoporto: "assets/imgs/ya_no_soporto.png",
};

export class Assets {
  constructor() {
    this.img = {};
    this.pantallas = {};
    this.integrantes = []; // avatares, mismo orden que INTEGRANTES (null si no hay foto)
  }

  _cargar(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null); // -> si no hay archivo entonces sequimos sin esas imagenes
      im.src = src;
    });
  }

  async load() {
    if (typeof Image === "undefined") return; // tests en Node
    await Promise.all([
      ...Object.entries(SPRITES).map(async ([nombre, def]) => {
        // Un sprite puede ser varios PNG sueltso, o una tira horizontal
        const archivos = def.archivos || [nombre];
        const imgs = (
          await Promise.all(
            archivos.map((a) => this._cargar(`assets/sprites/${a}.png`)),
          )
        ).filter(Boolean);
        if (!imgs.length) return;
        this.img[nombre] = imgs.length === 1 ? imgs[0] : imgs;
      }),
      ...Object.entries(PANTALLAS).map(async ([clave, src]) => {
        const im = await this._cargar(src);
        if (im) this.pantallas[clave] = im;
      }),
      ...INTEGRANTES.map(async (p, i) => {
        this.integrantes[i] = await this._cargar(p.foto);
      }),
    ]);
  }
}
