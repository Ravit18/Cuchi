// Música y efectos: assets/audio/<nombre>.mp3 (u .ogg / .wav). Si falta el archivo, no suena.
// Los .wav de demo salen de tools/generar-audio.py; un .mp3 con el mismo nombre los reemplaza.

export const MUSICA = {
  musica_menu: { volumen: 0.5 }, // menú y equipo: chicha
  musica_historia: { volumen: 0.5 }, // historia en viñetas y "Cómo jugar": vals criollo
  musica_nivel1: { volumen: 0.5 }, // La última clase
  musica_nivel2: { volumen: 0.55 }, // El callejón del Zorro (persecución)
  musica_nivel3: { volumen: 0.55 }, // Corre, Cuchi, corre: huayno
  musica_infinito: { volumen: 0.55 }, // modo infinito: tecnocumbia
  musica_puntaje: { volumen: 0.5 }, // pantalla de puntaje del modo infinito: cumbia lenta
  musica_victoria: { volumen: 0.6, loop: false },
  musica_derrota: { volumen: 0.6, loop: false },
};

export const EFECTOS = {
  // Cuchi
  salto: { volumen: 0.6 },
  agachar: { volumen: 0.45 }, // se agacha
  aterrizar: { volumen: 0.4 }, // toca el suelo después de un salto
  correr: { volumen: 0.45 }, // empieza a correr (SHIFT)
  aliento_listo: { volumen: 0.5 }, // recuperó el aliento después de agotarse
  golpe: { volumen: 0.8 }, // chocar con un obstáculo
  sin_aliento: { volumen: 0.8 }, // se acabó la barra de correr (+4 años)

  // La edad
  emoliente: { volumen: 0.7 }, // rejuvenece (emoliente o el Oso)
  envejecer: { volumen: 0.6 }, // un evento le suma años (clase, Yape, coima, Gallinazo)
  etapa: { volumen: 0.6 }, // pasa de niño a adulto (o vuelve a ser niño)
  anciano: { volumen: 0.8 }, // Cuchi se hizo anciano: alarma de los últimos segundos
  latido: { volumen: 0.7 }, // cada segundo de vida que le queda de anciano

  // Ayudas y personajes
  mototaxi: { volumen: 0.7 },
  atajo: { volumen: 0.6 }, // el Perro te lleva por un atajo
  yape: { volumen: 0.6 }, // pagar por Yape (a la Rata o la coima)
  ladrido: { volumen: 0.6 }, // aparece el Perro
  silbato: { volumen: 0.5 }, // aparece el Gallinazo
  zorro: { volumen: 0.6 }, // el Zorro está por alcanzarte

  // Metas y minijuegos
  meta: { volumen: 0.8 }, // llegar a la meta del nivel
  mash: { volumen: 0.35 }, // cada ESPACIO en "¡Zafa de la clase!"
  zafar: { volumen: 0.6 }, // ganaste el "¡Zafa de la clase!"
  fallo: { volumen: 0.6 }, // perdiste el "¡Zafa de la clase!"

  // Interfaz
  dialogo: { volumen: 0.4 }, // avanzar un diálogo
  elegir: { volumen: 0.5 }, // moverse entre opciones, iniciales, abrir el equipo
  confirmar: { volumen: 0.55 }, // empezar a jugar, reintentar, elegir modo
  pagina: { volumen: 0.5 }, // pasar viñeta de la historia o página de "Cómo jugar"
  pausa: { volumen: 0.5 },
  reanudar: { volumen: 0.5 }, // salir de la pausa

  // Puntaje (modo infinito)
  racha: { volumen: 0.5 }, // sube el multiplicador
  racha_perdida: { volumen: 0.5 }, // chocaste y se perdió la racha
  puntos: { volumen: 0.6 }, // termina de contar el puntaje
  record: { volumen: 0.7 }, // nuevo récord / guardar iniciales
};

// Qué música suena en cada escena. null = silencio (el splash).
export function musicaDeEscena(id, params) {
  switch (id) {
    case "menu":
    case "equipo":
      return "musica_menu";
    case "historia":
    case "instrucciones":
      return "musica_historia";
    case "level1":
      return "musica_nivel1";
    case "level2":
      return "musica_nivel2";
    case "level3":
      return "musica_nivel3";
    case "infinito":
      return "musica_infinito";
    case "puntaje":
      return "musica_puntaje";
    case "ending":
      return params && params.id === "victoria" ? "musica_victoria" : "musica_derrota";
    default:
      return null;
  }
}
