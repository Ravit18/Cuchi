// NIVEL 2: El callejón del Zorro.
// Escapar del asaltante y evitar que el Gallinazo (policía) te detenga.

export const level2 = {
  num: 2,
  id: "level2",
  nombre: "El callejón del Zorro",
  objetivo: "Escapa del asaltante y no dejes que el Gallinazo te detenga",

  velocidad: 300,
  longitud: 13500,
  envejecimiento: 0.32, // años por segundo

  paleta: {
    cielo: "#1b2340",
    lejos: "#2a3358",
    cerca: "#38426b",
    suelo: "#2b2d3a",
    ventana: "#f2c75c",
    cerro: "#232a4c",
    casita: "#414d78",
  },
  meta: { sprite: "meta_salida", etiqueta: "SALIDA", w: 170, h: 220 },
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
        "Subí al bus... pero me bajé en el callejón equivocado. Qué silencio tan sospechoso.",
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
        "¡Salí del callejón! Ya veo mi barrio... pero el Zorro viene pisando mis talones.",
    },
  ],

  finales: { sinTiempo: "robo", atrapado: "robo", meta: "next" },
};
