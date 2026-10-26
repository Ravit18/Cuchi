export const ENTITIES = {
  // --- Obstáculos de suelo (saltar) ---
  tranquera: {
    kind: "obstaculo",
    sprite: "tranquera",
    w: 55, // proporción del PNG (3360x3049)
    h: 50,
    penal: 5,
    zona: "colegio",
  },
  // caja: {
  //   kind: "obstaculo",
  //   sprite: "caja",
  //   w: 70,
  //   h: 70,
  //   penal: 5,
  //   zona: "colegio",
  // },
  // oficinista: {
  //   kind: "obstaculo",
  //   sprite: "oficinista",
  //   w: 50,
  //   h: 85,
  //   penal: 6,
  // },
  tacho: { kind: "obstaculo", sprite: "tacho", w: 57, h: 65, penal: 5 }, // PNG 2687x3069
  alpaca: { kind: "obstaculo", sprite: "alpaca", w: 113, h: 95, penal: 8 }, // misma proporción que su PNG (6107x5132)
  cono: { kind: "obstaculo", sprite: "cono", w: 37, h: 40, penal: 2 }, // PNG 2205x2408
  // Charcos y huecos: el hitbox es una franja delgada a la altura de los pies, pero el dibujo
  // (arte) va hundido en la pista con su forma real, para que no parezca parado de canto.
  pichi: {
    kind: "obstaculo",
    sprite: "pichi",
    w: 100,
    h: 12,
    penal: 5,
    arte: { w: 110, h: 27, ox: -5, oy: 7 }, // PNG 4620x1131: de GROUND-5 a GROUND+22 (echado en la pista)
    brillo: true, // reflejos de charco (ver RunnerScene.brilloCharco)
  },
  bache: {
    kind: "obstaculo",
    sprite: "bache",
    w: 90,
    h: 16,
    penal: 3,
    arte: { w: 96, h: 46, ox: -3, oy: 0 }, // PNG 3952x1894: de GROUND-16 a GROUND+30
  },

  // --- Obstáculos aéreos (agacharse) ---
  proyector: {
    kind: "obstaculo",
    sprite: "proyector",
    w: 90,
    h: 50,
    penal: 5,
    aire: true,
    zona: "colegio",
  },
  // El PNG trae el poste hasta el suelo: se dibuja entero (arte) pero solo choca la parte
  // de los letreros (w x h), que termina a 60 px del suelo como los demás colgados.
  // En el PNG (6144x9614) los letreros ocupan el 69 % de arriba; el poste, el 31 % de abajo.
  cartel: {
    kind: "obstaculo",
    sprite: "cartel",
    w: 112,
    h: 121,
    penal: 5,
    aire: true,
    arte: { w: 123, h: 192, ox: -5.5, oy: -11 }, // dibujo respecto del hitbox: poste hasta el suelo
  },

  // --- Pickups ---
  emoliente: { kind: "pickup", sprite: "emoliente", w: 42, h: 42, joven: 4 }, // PNG cuadrado
  mototaxi: { kind: "pickup", sprite: "mototaxi", w: 96, h: 66, boost: 2.5 }, // 2.5 s a 1.6x de velocidad, sin choques

  // --- Eventos (personajes) ---
  cerdo: { kind: "evento", evento: "cerdo", sprite: "cerdo", w: 80, h: 120 },
  oso: { kind: "evento", evento: "oso", sprite: "oso", w: 120, h: 138 }, // proporción del PNG (3421x3921)
  // Personajes nuevos que reutilizan sprites (el nombre lo pone el diálogo, ver events.js)
  vendedora: { kind: "evento", evento: "vendedora", sprite: "alpaca", w: 113, h: 95 }, // Doña Alpaca
  cobrador: { kind: "evento", evento: "cobrador", sprite: "cerdo", w: 80, h: 120 }, // primo del Profe
  chismosa: { kind: "evento", evento: "chismosa", sprite: "rata", w: 78, h: 62 }, // Tía Rata
  rata: { kind: "evento", evento: "rata", sprite: "rata", w: 56, h: 44 },
  perro: { kind: "evento", evento: "perro", sprite: "perro", w: 64, h: 90 },
  gallinazo: {
    kind: "evento",
    evento: "gallinazo",
    sprite: "gallinazo",
    w: 70,
    h: 150,
  },
};
