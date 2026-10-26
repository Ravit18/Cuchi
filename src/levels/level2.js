// NIVEL 3: El callejón del Zorro.
// Escapar del asaltante y evitar que el Gallinazo (policía) te detenga.

export const level2 = {
  num: 3,
  id: "level2",
  semilla: 27, // mismo fondo que cuando era el nivel 2
  nombre: "El callejón del Zorro",
  objetivo: "Escapa del asaltante y no dejes que el Gallinazo te detenga",

  velocidad: 300,
  longitud: 13500,
  envejecimiento: 0.32, // años por segundo

  peligro: true, // callejón: postes malogrados, rejas, pintas y viñeta roja si el Zorro se acerca
  paleta: {
    cielo: "#1a1626",
    lejos: "#26203a",
    cerca: "#302842",
    suelo: "#221e2a",
    ventana: "#e0a84a", // luz de sodio
    cerro: "#1f1a30",
    casita: "#3a3050",
  },
  // la salida es la reja de su barrio: del callejón desconocido vuelve a su zona segura
  meta: { sprite: "meta_salida", etiqueta: "MI BARRIO", w: 320, h: 230, dibujo: "reja" },
  persecucion: {
    gapInicial: 280,
    gapMax: 300,
    avance: 10, // el Zorro corre más: apenas ganándote terreno, pero sin descanso
    golpe: 80,
    cae: 110,
    recupera: 14,
  },

  intro: [
    {
      quien: "cuchi",
      texto:
        "Salí de la Vía Expresa por la escalera equivocada... y terminé en un callejón. Qué silencio tan sospechoso.",
    },
    {
      quien: "zorro",
      texto: "Ya perdiste. Afloja, afloja nomás: dame todo lo que tengas y no corras.",
    },
    { quien: "cuchi", texto: "Obvio que voy a correr." },
  ],

  // obstáculos: al azar en cada partida (src/levels/generar.js)
  obstaculos: { desde: 1200, separacion: [540, 880], aire: 0.25 },

  // fijos: personajes y ayudas
  spawns: [
    { x: 3150, tipo: "rata" },
    { x: 4950, tipo: "perro", salto: 700 },
    { x: 8625, tipo: "emoliente" },
    { x: 9300, tipo: "gallinazo" },
  ],

  textoMeta: [
    {
      quien: "cuchi",
      texto:
        "¡La reja de mi barrio! Aquí el Zorro ya no se mete: el vigilante y los vecinos lo conocen.",
    },
  ],

  finales: { sinTiempo: "robo", atrapado: "robo", meta: "next" },
};
