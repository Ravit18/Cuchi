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
