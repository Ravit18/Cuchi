export const ENTITIES = {
  // --- Obstáculos de suelo (saltar) ---
  silla: {
    kind: "obstaculo",
    sprite: "silla",
    w: 50,
    h: 50,
    penal: 5,
    zona: "colegio",
  },
  caja: {
    kind: "obstaculo",
    sprite: "caja",
    w: 70,
    h: 70,
    penal: 5,
    zona: "colegio",
  },
  oficinista: {
    kind: "obstaculo",
    sprite: "oficinista",
    w: 50,
    h: 85,
    penal: 6,
  },
  tacho: { kind: "obstaculo", sprite: "tacho", w: 50, h: 65, penal: 5 },
  alpaca: { kind: "obstaculo", sprite: "alpaca", w: 113, h: 95, penal: 8 }, // misma proporción que su PNG (6107x5132)
  cono: { kind: "obstaculo", sprite: "cono", w: 30, h: 40, penal: 2 },
  banca: { kind: "obstaculo", sprite: "banca", w: 100, h: 55, penal: 5 },
  bache: { kind: "obstaculo", sprite: "bache", w: 90, h: 22, penal: 3 },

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
  cartel: {
    kind: "obstaculo",
    sprite: "cartel",
    w: 100,
    h: 50,
    penal: 5,
    aire: true,
  },

  // --- Pickups ---
  emoliente: { kind: "pickup", sprite: "emoliente", w: 36, h: 48, joven: 4 },
  mototaxi: { kind: "pickup", sprite: "mototaxi", w: 96, h: 66, boost: 2.5 }, // 2.5 s a 1.6x de velocidad, sin choques

  // --- Eventos (personajes) ---
  cerdo: { kind: "evento", evento: "cerdo", sprite: "cerdo", w: 80, h: 150 },
  oso: { kind: "evento", evento: "oso", sprite: "oso", w: 80, h: 92 },
  rata: { kind: "evento", evento: "rata", sprite: "rata", w: 56, h: 44 },
  perro: { kind: "evento", evento: "perro", sprite: "perro", w: 64, h: 56 },
  gallinazo: {
    kind: "evento",
    evento: "gallinazo",
    sprite: "gallinazo",
    w: 70,
    h: 150,
  },
};
