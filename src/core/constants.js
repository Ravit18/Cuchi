// IMPORTANTE: Cambiar en caso es necesario

export const W = 960; // ancho lógico del canvas
export const H = 540; // alto lógico del canvas
export const GROUND = 440; // y del suelo (los pies de Cuchi)
export const PX = 230; // x fija de Cuchi en pantalla (el mundo se mueve, Cuchi no)

// LA mecánica: Cuchi NO pierde tiempo, se VIEJECE. El reloj (tardanza) solo sube.
export const EDAD_INICIAL = 10; // años: empieza escolar
export const EDAD_ANCIANO = 65; // años: a partir de aquí es anciano
export const ETAPA_ESCOLAR = 18; // edad < 18 -> escolar
export const VIDA_ANCIANO = 10; // segundos de gracia que le quedan al hacerse anciano
// Velocidad según la etapa de vida (multiplica la del nivel): de niño vuela, de viejo va lento
// (y ya no puede correr). El cambio entre etapas es gradual (ver RunnerScene).
export const VELOCIDAD_ETAPA = { escolar: 1.25, trabajador: 1, anciano: 0.62 };

// Modo correr (Shift / flecha derecha): más rápido, pero gasta aliento y la prisa también envejece.
export const VEL_CORRER = 1.4; // multiplica la velocidad
export const VEJEZ_CORRER = 1.5; // multiplica el envejecimiento mientras corres
export const ALIENTO_GASTO = 0.33; // por segundo corriendo (~3 s de carrera)
export const ALIENTO_RECARGA = 0.12; // por segundo sin correr (~8 s para llenarse)
export const ALIENTO_ESPERA = 1.0; // s que tarda en empezar a recargarse después de correr
export const ALIENTO_ESPERA_AGOTADO = 2.5; // s de espera si la barra se vació del todo
export const EDAD_SIN_ALIENTO = 4; // años que envejece al quedarse sin aliento
export const ALIENTO_MINIMO = 0.3; // si te quedas sin aliento, hasta aquí no puedes volver a correr
