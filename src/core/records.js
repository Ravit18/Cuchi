// Récords del modo infinito: top 5 guardado en el navegador (localStorage).
// Si el navegador no deja guardar (modo privado, tests en Node), todo sigue funcionando sin récords.
//   { nombre: 'CUY', puntos, metros, fecha }

const CLAVE = "cuchi_records_infinito";
const CLAVE_NOMBRE = "cuchi_ultimo_nombre";
export const MAX_RECORDS = 5;

export function cargarRecords() {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return Array.isArray(r) ? r.slice(0, MAX_RECORDS) : [];
  } catch {
    return [];
  }
}

export function mejorRecord() {
  return cargarRecords()[0] || null;
}

// Puesto (0 = primero) que ganaría un puntaje, o -1 si no entra al top
export function puestoDe(puntos) {
  if (puntos <= 0) return -1;
  const r = cargarRecords();
  const i = r.findIndex((x) => puntos > x.puntos);
  if (i >= 0) return i;
  return r.length < MAX_RECORDS ? r.length : -1;
}

// Guarda un récord y devuelve el top actualizado
export function guardarRecord(rec) {
  const top = [...cargarRecords(), rec].sort((a, b) => b.puntos - a.puntos).slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(top));
    localStorage.setItem(CLAVE_NOMBRE, rec.nombre);
  } catch {
    // sin almacenamiento: el récord solo dura esta pantalla
  }
  return top;
}

export function ultimoNombre() {
  try {
    return localStorage.getItem(CLAVE_NOMBRE) || "CUY";
  } catch {
    return "CUY";
  }
}

// 12345 -> "12,345"
export function miles(n) {
  return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
