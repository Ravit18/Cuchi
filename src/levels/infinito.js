// MODO INFINITO: no hay meta. El camino se arma por tramos (src/levels/generar.js -> armarTramo)
// y se acaba cuando Cuchi se hace viejo y se le terminan los segundos de gracia.
// Con la distancia sube la velocidad, envejece más rápido y los emolientes escasean.
// No está en LEVELS: se entra con la tecla I desde el menú (game.jugarInfinito()).

export const infinito = {
  num: "∞",
  id: "infinito",
  nombre: "Modo infinito",
  objetivo: "Corre hasta que se te acabe la juventud",
  semilla: 99, // del fondo

  velocidad: 300, // al empezar
  velocidadMax: 470, // en la dificultad máxima
  envejecimiento: 0.3, // años por segundo al empezar
  envejecimientoMax: 0.6,
  envejecimientoExtra: 0.25, // años/s que suma cada `dificilEn` px después del máximo (sin tope)
  longitud: Infinity,

  paleta: {
    cielo: "#2a1b3a",
    lejos: "#3d2a55",
    cerca: "#523a70",
    suelo: "#2e2338",
    ventana: "#ffd27a",
    cerro: "#33214a",
    casita: "#5a3f7a",
  },
  meta: null,
  persecucion: null,
  intro: [],
  spawns: [],

  // Separaciones en px: [min, max] al empezar (inicio) y en la dificultad máxima (final)
  infinito: {
    dificilEn: 40000, // px para llegar a la dificultad máxima (~2 min)
    tramo: 3000, // px que se generan de una vez
    desde: 900, // primer obstáculo
    separacion: { inicio: [620, 980], final: [500, 700] },
    aire: { inicio: 0.2, final: 0.4 }, // probabilidad de obstáculo colgado
    // ayudas escasas: si sobran, el niño (más rápido) junta emolientes y no envejece nunca
    emoliente: { primero: 2600, inicio: [3600, 5000], final: [7000, 9500] },
    oso: { primero: 12000, inicio: [18000, 24000], final: [28000, 36000] },
    mototaxi: { primero: 4500, inicio: [7000, 10000], final: [9000, 13000] },
  },

  // Puntaje: metros x multiplicador de racha
  puntaje: {
    pxPorMetro: 25,
    rachaPorNivel: 5, // obstáculos esquivados seguidos para subir el multiplicador
    multMax: 5,
    bonusEmoliente: 100,
  },

  finales: { sinTiempo: "infinito" },
};
