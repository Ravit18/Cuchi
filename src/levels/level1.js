// NIVEL 1: La última clase.
// Salir del colegio antes de perder el último bus a casa.

export const level1 = {
  num: 1,
  id: "level1",
  nombre: "La última clase",
  objetivo: "Sal del colegio antes de perder el último bus",

  velocidad: 270, // px/s
  longitud: 10200, // px hasta la meta
  envejecimiento: 0.28, // años por segundo
  colegioHasta: 2600, // px del mundo que se ve el colegio (luego la calle)

  paleta: {
    cielo: "#232146",
    lejos: "#33305c",
    cerca: "#454172",
    suelo: "#2f2d4a",
    ventana: "#f2c75c",
    cerro: "#2b2850",
    casita: "#4a4470",
    colegio: "#6b6491", // muro crema bajo la luna
    colegioOscuro: "#4f4877",
    colegioZocalo: "#5c2d4f", // granate de colegio nacional
    pabellon: "#3a3563",
  },

  meta: { sprite: "meta_paradero", etiqueta: "PARADERO", w: 582, h: 150 }, // proporción del PNG (5330x1373)
  persecucion: null,

  intro: [
    {
      quien: "cuchi",
      texto:
        "Son las 10 de la noche en el Centro de Lima. Salí tarde del colegio y el último bus a mi casa sale en minutos. ¡Tengo que irme YA!",
    },
    {
      quien: "cerdo",
      texto:
        "¡Cuchi! Mi cuy favorito... ¿tienes un minutito para la clase de refuerzo?",
    },
  ],

  // obstáculos: al azar en cada partida (src/levels/generar.js)
  obstaculos: { desde: 1100, separacion: [520, 820], aire: 0.25 },

  // fijos: personajes y ayudas
  spawns: [
    { x: 525, tipo: "cerdo" },
    { x: 3300, tipo: "vendedora" }, // Doña Alpaca, a la salida del colegio
    { x: 4050, tipo: "emoliente" },
    { x: 6450, tipo: "oso" },
    { x: 8200, tipo: "emoliente", elev: 80 },
  ],

  textoMeta: [
    {
      quien: "cuchi",
      texto: "¡El bus todavía está aquí! ¡Subo y me voy de este Colegio!",
    },
  ],

  finales: { sinTiempo: "caminando", atrapado: null, meta: "next" },
};
