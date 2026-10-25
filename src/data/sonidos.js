// Música y efectos: assets/audio/<nombre>.mp3 (u .ogg / .wav). Si falta el archivo, no suena.

export const MUSICA = {
  musica_menu: { volumen: 0.5 }, // menú y "Cómo jugar"
  musica_nivel1: { volumen: 0.5 }, // La última clase
  musica_nivel2: { volumen: 0.55 }, // El callejón del Zorro (persecución)
  musica_nivel3: { volumen: 0.55 }, // Corre, Cuchi, corre
  musica_victoria: { volumen: 0.6, loop: false },
  musica_derrota: { volumen: 0.6, loop: false },
};

export const EFECTOS = {
  salto: { volumen: 0.6 },
  golpe: { volumen: 0.8 }, // chocar con un obstáculo
  emoliente: { volumen: 0.7 }, // recoger emoliente (rejuvenece)
  mototaxi: { volumen: 0.7 },
  sin_aliento: { volumen: 0.8 }, // se acabó la barra de correr (+4 años)
  anciano: { volumen: 0.8 }, // Cuchi se hizo anciano: alarma de los últimos segundos
  meta: { volumen: 0.8 }, // llegar a la meta del nivel
  dialogo: { volumen: 0.4 }, // avanzar un diálogo
  elegir: { volumen: 0.5 }, // elegir una opción (diálogos, pausa)
  mash: { volumen: 0.35 }, // cada ESPACIO en "¡Zafa de la clase!"
  pausa: { volumen: 0.5 },
};

// Qué música suena en cada escena. null = silencio (el splash).
export function musicaDeEscena(id, params) {
  switch (id) {
    case "menu":
    case "historia":
    case "instrucciones":
    case "equipo":
      return "musica_menu";
    case "level1":
      return "musica_nivel1";
    case "level2":
      return "musica_nivel2";
    case "level3":
    case "infinito":
      return "musica_nivel3";
    case "puntaje":
      return "musica_derrota";
    case "ending":
      return params && params.id === "victoria" ? "musica_victoria" : "musica_derrota";
    default:
      return null;
  }
}
