// Arma los spawns de un nivel: personajes y ayudas van fijos (nivel.spawns) y los obstáculos
// se reparten al azar en cada partida, según la zona (colegio o calle) y con separación mínima.
//
//   nivel.obstaculos = { desde, separacion: [min, max], aire: 0.25 }
//   zona de cada obstáculo: `zona` en entities.js ('colegio' | 'calle'); el colegio va de 0 a nivel.colegioHasta.

import { ENTITIES } from "../data/entities.js";

export const SEPARACION_MINIMA = 500; // px entre dos obstáculos: siempre se puede pasar
const LIBRE_EVENTO = 260; // px libres antes y después de un personaje
const LIBRE_PICKUP = 160; // px libres alrededor de un emoliente o mototaxi
const ANTES_DE_META = 450;

const TIPOS = Object.entries(ENTITIES).filter(([, e]) => e.kind === "obstaculo");

function tiposDe(zona, aire) {
  return TIPOS.filter(([, e]) => (e.zona || "calle") === zona && !!e.aire === aire).map(([t]) => t);
}

// Tramos donde no puede caer un obstáculo
function zonasLibres(nivel) {
  const libres = [];
  for (const s of nivel.spawns) {
    const e = ENTITIES[s.tipo];
    if (!e) continue;
    if (e.kind === "evento") {
      libres.push([s.x - LIBRE_EVENTO, s.x + LIBRE_EVENTO]);
      // el atajo del Perro salta este tramo: ahí no debe haber nada
      if (s.tipo === "perro") libres.push([s.x, s.x + (s.salto || 700) + LIBRE_EVENTO]);
    } else if (e.kind === "pickup") {
      libres.push([s.x - LIBRE_PICKUP, s.x + LIBRE_PICKUP]);
    }
  }
  return libres;
}

export function armarSpawns(nivel, azar = Math.random) {
  const cfg = nivel.obstaculos;
  if (!cfg) return nivel.spawns;

  const [min, max] = cfg.separacion;
  const libres = zonasLibres(nivel);
  const ocupado = (x) => libres.some(([a, b]) => x >= a && x <= b);
  const colegioHasta = nivel.colegioHasta || 0;

  const obstaculos = [];
  let ultimo = null;
  let x = cfg.desde;
  while (x < nivel.longitud - ANTES_DE_META) {
    if (ocupado(x)) {
      x += 40; // avanza hasta salir del tramo libre
      continue;
    }
    const zona = x < colegioHasta ? "colegio" : "calle";
    let opciones = tiposDe(zona, azar() < (cfg.aire ?? 0.25));
    if (!opciones.length) opciones = tiposDe(zona, false);
    if (opciones.length > 1) opciones = opciones.filter((t) => t !== ultimo); // no repetir seguido
    const tipo = opciones[Math.floor(azar() * opciones.length)];
    obstaculos.push({ x: Math.round(x), tipo });
    ultimo = tipo;
    x += Math.max(SEPARACION_MINIMA, min + azar() * (max - min));
  }

  return [...nivel.spawns, ...obstaculos].sort((a, b) => a.x - b.x);
}

// Modo infinito: arma el siguiente tramo del camino, hasta `hasta` (px del mundo).
// `prox` guarda entre tramos dónde cae lo siguiente de cada cosa:
//   { obstaculo, emoliente, oso, mototaxi, ultimo, previos }
export function armarTramo(nivel, prox, hasta, azar = Math.random) {
  const cfg = nivel.infinito;
  const dif = (x) => Math.min(1, x / cfg.dificilEn); // 0 al empezar, 1 en la dificultad máxima
  const mezcla = (a, b, k) => a + (b - a) * k;
  const entre = ({ inicio, final }, x) => {
    const k = dif(x);
    const min = mezcla(inicio[0], final[0], k);
    const max = mezcla(inicio[1], final[1], k);
    return min + azar() * (max - min);
  };

  // Ayudas y personajes (un poco más allá del tramo, para que ningún obstáculo
  // del borde quede pegado a una ayuda del tramo siguiente)
  const fijos = [];
  for (const tipo of ["emoliente", "oso", "mototaxi"]) {
    while (prox[tipo] < hasta + LIBRE_EVENTO) {
      const s = { x: Math.round(prox[tipo]), tipo };
      if (tipo === "emoliente" && azar() < 0.35) s.elev = 80; // a veces hay que saltar por él
      fijos.push(s);
      prox[tipo] += entre(cfg[tipo], prox[tipo]);
    }
  }

  // Obstáculos, sin pisar las ayudas de este tramo ni las del final del anterior
  const libres = zonasLibres({ spawns: [...prox.previos, ...fijos] });
  const ocupado = (x) => libres.some(([a, b]) => x >= a && x <= b);
  const obstaculos = [];
  while (prox.obstaculo < hasta) {
    const x = prox.obstaculo;
    if (ocupado(x)) {
      prox.obstaculo += 40;
      continue;
    }
    const k = dif(x);
    let opciones = tiposDe("calle", azar() < mezcla(cfg.aire.inicio, cfg.aire.final, k));
    if (!opciones.length) opciones = tiposDe("calle", false);
    if (opciones.length > 1) opciones = opciones.filter((t) => t !== prox.ultimo);
    const tipo = opciones[Math.floor(azar() * opciones.length)];
    obstaculos.push({ x: Math.round(x), tipo });
    prox.ultimo = tipo;
    prox.obstaculo += Math.max(SEPARACION_MINIMA, entre(cfg.separacion, x));
  }

  prox.previos = fijos;
  return [...fijos, ...obstaculos].sort((a, b) => a.x - b.x);
}
