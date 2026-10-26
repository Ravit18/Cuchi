// NIVEL 2: La Vía Expresa.
// El bus se quedó atracado en el tráfico: Cuchi baja y sigue a pie por la vía hasta la escalera de salida.
// El escenario se dibuja por código (Background con `via: true`): muros de concreto, tráfico detrás de
// la barrera, puentes peatonales y letreros azules.

export const viaexpresa = {
  num: 2,
  id: "viaexpresa",
  nombre: "La Vía Expresa",
  objetivo: "Cruza el tráfico hasta la escalera de salida",

  velocidad: 320,
  longitud: 12000,
  envejecimiento: 0.3, // años por segundo

  via: true,
  paleta: {
    cielo: "#1c2238",
    lejos: "#2a3150",
    cerca: "#343c5e",
    suelo: "#2a2d38",
    ventana: "#f2c75c",
    cerro: "#22283f",
    casita: "#3d4566",
  },
  meta: { sprite: "meta_salida", etiqueta: "SALIDA", w: 260, h: 230, dibujo: "escalera" }, // src/core/meta.js
  persecucion: null,

  intro: [
    {
      quien: "cuchi",
      texto:
        "El bus avanzó dos cuadras... y se quedó atracado en el tráfico de la Vía Expresa. ¡Me bajo y sigo a pie!",
    },
    { quien: "cuchi", texto: "Dicen que la escalera de salida está cerquita. Dicen." },
  ],

  // obstáculos: al azar en cada partida (src/levels/generar.js)
  obstaculos: { desde: 900, separacion: [560, 880], aire: 0.25 },

  // fijos: personajes y ayudas
  spawns: [
    { x: 2600, tipo: "cobrador" }, // el primo del Profe: "¡Al fondo hay sitio!"
    { x: 4700, tipo: "emoliente" },
    { x: 6900, tipo: "mototaxi" },
    { x: 9100, tipo: "emoliente", elev: 80 },
  ],

  textoMeta: [
    {
      quien: "cuchi",
      texto: "¡La escalera de salida! Subo y busco otro camino a casa... por donde no haya tráfico.",
    },
  ],

  finales: { sinTiempo: "trafico", atrapado: null, meta: "next" },
};
