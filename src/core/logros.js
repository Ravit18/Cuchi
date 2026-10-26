// Logros y finales vistos: se guardan en el navegador (localStorage).
// Si no se puede guardar (modo privado, tests en Node), duran solo esta sesión.
//   game.logro("causa")  -> desbloquea y muestra el aviso (ver Game.logro)
//   verFinal("robo")     -> marca un final como visto para la galería

const CLAVE = "cuchi_logros";

// icono: un sprite de src/data/sprites.js que ya existe
export const LOGROS = [
  { id: "causa", nombre: "Causa solidaria", desc: "Le yapeaste a la Rata.", icono: "rata" },
  { id: "atajero", nombre: "Conozco un atajo", desc: "Tomaste un atajo del Perro.", icono: "perro_like" },
  { id: "golosinero", nombre: "Aliento de alpaca", desc: "Una alpaca te llenó el aliento.", icono: "alpaca" },
  { id: "zafado", nombre: "Hablamos el lunes, profe", desc: "Zafaste de la clase de refuerzo.", icono: "cerdo" },
  { id: "mototaxista", nombre: "Mototaxi pirata", desc: "Te subiste al mototaxi.", icono: "mototaxi" },
  { id: "emolientero", nombre: "Fan del emoliente", desc: "Tomaste 3 emolientes en una partida.", icono: "emoliente" },
  { id: "intocable", nombre: "Intocable", desc: "Terminaste un nivel sin chocar.", icono: "cuchi_escolar_jump" },
  { id: "ciudadano", nombre: "Ciudadano ejemplar", desc: "Llegaste a casa sin pagar coima.", icono: "gallinazo" },
  { id: "juventud", nombre: "Pura juventud", desc: "Llegaste a casa siendo niño.", icono: "cuchi_escolar" },
  { id: "metropolitano", nombre: "Leyenda del Metropolitano", desc: "Pasaste los 3,000 m en el modo infinito.", icono: "mototaxi_escolar" },
  { id: "coleccionista", nombre: "Coleccionista de finales", desc: "Viste todos los finales.", icono: "fin_victoria" },
];

let memoria = null; // copia en memoria (sirve también cuando no hay localStorage)

function cargar() {
  if (memoria) return memoria;
  memoria = { logros: [], finales: [] };
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) || "{}");
    if (Array.isArray(d.logros)) memoria.logros = d.logros;
    if (Array.isArray(d.finales)) memoria.finales = d.finales;
  } catch {
    // sin almacenamiento: empieza de cero
  }
  return memoria;
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(memoria));
  } catch {
    // sin almacenamiento: queda solo en memoria
  }
}

export function estadoLogros() {
  return cargar();
}

// true si el logro es nuevo
export function desbloquear(id) {
  const d = cargar();
  if (d.logros.includes(id) || !LOGROS.some((l) => l.id === id)) return false;
  d.logros.push(id);
  guardar();
  return true;
}

export function verFinal(id) {
  const d = cargar();
  if (!d.finales.includes(id)) {
    d.finales.push(id);
    guardar();
  }
  return d.finales.length;
}

// solo para los tests: vuelve a leer del almacenamiento
export function reiniciarMemoria() {
  memoria = null;
}
