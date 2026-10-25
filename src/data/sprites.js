import { EDAD_ANCIANO, ETAPA_ESCOLAR } from "../core/constants.js";

export const SPRITES = {
  // Cuchi (retratos por etapa de vida, para diálogos)
  cuchi_escolar: { color: "#c4743f", label: "Cuchi" },
  cuchi_trabajador: { color: "#b06a3a", label: "Cuchi" },
  cuchi_anciano: { color: "#9a6a52", label: "Cuchi" },

  // Cuchi (retratos por etapa de vida, para animaciones)
  cuchi_escolar_run: {
    color: "#c4743f",
    label: "Cuchi",
    fps: 6,
    archivos: [
      "cuchi_escolar_run_2",
      "cuchi_escolar_medio",
      "cuchi_escolar_run",
    ],
  },
  cuchi_escolar_jump: { color: "#d98a54", label: "Cuchi" },
  cuchi_escolar_duck: { color: "#a8582f", label: "Cuchi" },
  cuchi_escolar_hit: { color: "#e0524a", label: "Cuchi" },
  cuchi_trabajador_run: {
    color: "#b06a3a",
    label: "Cuchi",
    fps: 6,
    archivos: [
      "cuchi_trabajador_run",
      "cuchi_trabajador",
      "cuchi_trabajador_run_2",
    ],
  },
  cuchi_trabajador_jump: { color: "#c67c46", label: "Cuchi" },
  cuchi_trabajador_duck: { color: "#96522c", label: "Cuchi" },
  cuchi_trabajador_hit: { color: "#d64a44", label: "Cuchi" },
  cuchi_anciano_run: {
    color: "#9a6a52",
    label: "Cuchi",
    fps: 6,
    archivos: ["cuchi_anciano_run", "cuchi_anciano", "cuchi_anciano_run_2"],
  },
  cuchi_anciano_jump: { color: "#ac7a5e", label: "Cuchi" },
  cuchi_anciano_duck: { color: "#825642", label: "Cuchi" },
  cuchi_anciano_hit: { color: "#c04440", label: "Cuchi" },

  // Personajes
  cerdo: {
    color: "#e8a0b0",
    label: "Profe",
    fps: 6,
    archivos: ["cerdo", "cerdo_2", "cerdo_3"],
  },
  oso: { color: "#8a7a66", label: "Oso" },
  zorro: {
    color: "#d9772b",
    label: "Zorro",
    fps: 8,
    archivos: ["zorro", "zorro_2", "zorro_3"],
  },
  gallinazo: {
    color: "#33333d",
    label: "Gallinazo",
    fps: 4,
    archivos: ["gallinazo", "gallinazo_2", "gallinazo_3"],
  },
  alpaca: {
    color: "#e8d9b5",
    label: "Alpaca",
    fps: 6,
    archivos: ["alpaca"],
  },

  //El perro cambia de cara si ayudaste a la rata o no
  perro: { color: "#c9a45c", label: "Perro" },
  perro_like: { color: "#8bc97a", label: "Perro" },
  perro_dislike: { color: "#c97a7a", label: "Perro" },

  rata: { color: "#8c8c99", label: "Rata" },
  mototaxi: { color: "#e2552f", label: "Mototaxi" },
  mototaxi_escolar: { color: "#e2552f", label: "Mototaxi" },
  mototaxi_trabajador: { color: "#e2552f", label: "Mototaxi" },
  mototaxi_anciano: { color: "#e2552f", label: "Mototaxi" },

  // Obstáculos y objetos
  tranquera: { color: "#7a5a3a", label: "tranquera" },
  // caja: { color: "#a8885a", label: "cajas" },
  // oficinista: { color: "#6a8a7a", label: "oficinista" },
  proyector: { color: "#5a6a8a", label: "proyector" },
  tacho: { color: "#5a7a5a", label: "tacho" },
  cono: { color: "#e07b30", label: "cono" },
  pichi: { color: "#6a5a4a", label: "pichi" },
  cartel: { color: "#8a5a7a", label: "cartel" },
  bache: { color: "#4a4a55", label: "pichi" },
  emoliente: { color: "#e6c76a", label: "emoliente" },

  // Metas de cada nivel
  meta_paradero: { color: "#4a8a6a", label: "PARADERO" },
  meta_salida: { color: "#4a6a8a", label: "SALIDA" },
  meta_casa: { color: "#8a6a4a", label: "CASA" },

  // Ilustraciones de pantallas de final (opcional, 260x200 aprox.)
  fin_caminando: { color: "#6a6a7a", label: "Final: caminando" },
  fin_robo: { color: "#7a4a4a", label: "Final: robo" },
  fin_comido: { color: "#7a5a3a", label: "Final: comido" },
  fin_victoria: { color: "#4a8a5a", label: "Final: victoria" },
};

// Algunos personajes cambian de sprite según lo que hizo el jugador.
export function spriteSegunEstado(nombre, state) {
  if (nombre === "perro") {
    return state && state.ayudoRata ? "perro_like" : "perro_dislike";
  }
  if (nombre === "mototaxi" && Number.isFinite(state?.edad)) {
    if (state.edad >= EDAD_ANCIANO) return "mototaxi_anciano";
    if (state.edad >= ETAPA_ESCOLAR) return "mototaxi_trabajador";
    return "mototaxi_escolar";
  }
  return nombre;
}
