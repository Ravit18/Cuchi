// Pantallas de final: 3 malos (uno por nivel) y 1 bueno.
// Se llaman con game.endGame({ id: 'robo' }). La ilustración es el sprite 'fin_<id>' (opcional).

export const ENDINGS = {
  caminando: {
    tipo: "malo",
    nivel: 1,
    titulo: "FINAL: A PIE, NOMÁS",
    texto:
      'El último bus salió frente al colegio mientras el Profe repasaba "todo el temario". Cuchi se fue caminando a casa: tres horas, dos ampollas y una edad que ya no vuelve para atrás.',
  },
  robo: {
    tipo: "malo",
    nivel: 3,
    titulo: "FINAL: SE LO LLEVARON TODO",
    texto:
      "El Zorro lo alcanzó en el callejón. Se llevó el celular, el Yapa, el sencillo y hasta el emoliente a medio tomar. Cuchi llegó a casa, sí, pero en calzoncillos y bien viejo.",
  },
  trafico: {
    tipo: "malo",
    nivel: 2,
    titulo: "FINAL: VARADO EN LA VÍA EXPRESA",
    ilustracion: "fin_caminando", // reutiliza la del final caminando
    texto:
      "Cuchi se hizo viejo esperando que avance el tráfico. Dicen que la Vía Expresa algún día tendrá menos carros y más paraderos. Cuchi no llegó a verlo, pero al menos ya conoce de memoria cada bache del camino.",
  },
  comido: {
    tipo: "malo",
    nivel: 4,
    titulo: "FINAL: A LA OLLA",
    texto:
      "Cuchi se quedó anciano en el camino. Y en el Perú, un cuy que llega tarde termina siendo el plato de fin de semana. Moraleja: no te quedes viejo antes de llegar a casa.",
  },
  victoria: {
    tipo: "bueno",
    nivel: 4,
    titulo: "¡CUCHI LLEGÓ A CASA!",
    texto:
      "Cerró la puerta con el último segundo de la noche, ya casi abuelo pero a salvo. Se acabaron las clases, los asaltantes y las coimas. Mañana, Cuchi, será otro día. Pero hoy: a dormir.",
  },
};
