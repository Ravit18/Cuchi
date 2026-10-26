// NIVEL 4: Corre, Cuchi, corre.
// Llegar a casa antes de que la vida se te acabe. El más rápido y ajustado.

export const level3 = {
  num: 4,
  id: "level3",
  semilla: 38, // mismo fondo que cuando era el nivel 3
  nombre: "Corre, Cuchi, corre",
  objetivo: "Llega a casa antes de que se te acabe la vida",

  velocidad: 340,
  longitud: 18000,
  envejecimiento: 0.36, // años por segundo (cada vez envejeces más rápido)

  paleta: {
    cielo: "#2a1b3a",
    lejos: "#3d2a55",
    cerca: "#523a70",
    suelo: "#2e2338",
    ventana: "#ffd27a",
    cerro: "#33214a",
    casita: "#5a3f7a",
  },
  meta: { sprite: "meta_casa", etiqueta: "CASA", w: 260, h: 240, dibujo: "casa" }, // src/core/meta.js
  persecucion: null,

  intro: [
    {
      quien: "cuchi",
      texto:
        "Mi casa está a unas cuadras. Pero cada segundo que me demoro... ¡me hace más viejo! Y en mi familia dicen que los cuyes que llegan tarde terminan en la olla.",
    },
    { quien: "cuchi", texto: "¡Corre, Cuchi, corre!" },
  ],

  // obstáculos: al azar en cada partida (src/levels/generar.js)
  obstaculos: { desde: 700, separacion: [600, 960], aire: 0.25 },

  // fijos: personajes y ayudas
  spawns: [
    { x: 3450, tipo: "perro", salto: 800 },
    { x: 6150, tipo: "mototaxi" },
    { x: 7600, tipo: "chismosa" }, // la Tía Rata y su chisme
    { x: 8850, tipo: "emoliente", elev: 80 },
    { x: 11250, tipo: "oso" },
    { x: 13050, tipo: "perro", salto: 900 },
  ],

  textoMeta: [{ quien: "cuchi", texto: "¡La puerta! ¡Llegué!" }],

  finales: { sinTiempo: "comido", atrapado: null, meta: "victoria" },
};
