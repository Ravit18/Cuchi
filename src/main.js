import { Game } from "./core/game.js";
import { RunnerScene } from "./core/runner-scene.js";
import { MenuScene } from "./ui/menu.js";
import { SplashScene } from "./ui/splash.js";
import { InstruccionesScene } from "./ui/instrucciones.js";
import { HistoriaScene } from "./ui/historia.js";
import { EndingScene } from "./ui/ending.js";
import { EquipoScene } from "./ui/equipo.js";
import { LEVELS } from "./levels/index.js";
import { infinito } from "./levels/infinito.js";
import { PuntajeScene } from "./ui/puntaje.js";
import { GaleriaScene } from "./ui/galeria.js";

const canvas = document.getElementById("game");
const game = new Game(canvas);

game.input.attach(window);
game.audio.attach(window);
game.audio.cargar();
game.registrarNiveles(LEVELS);
game.registrar("splash", new SplashScene());
game.registrar("menu", new MenuScene());
game.registrar("historia", new HistoriaScene());
game.registrar("instrucciones", new InstruccionesScene());
game.registrar("equipo", new EquipoScene());
for (const nivel of LEVELS) game.registrar(nivel.id, new RunnerScene(nivel));
game.registrar("infinito", new RunnerScene(infinito));
game.registrar("puntaje", new PuntajeScene());
game.registrar("galeria", new GaleriaScene());
game.registrar("ending", new EndingScene());

await game.assets.load(); // precarga sprites y las pantallas de inicio
game.goTo("splash"); // bienvenida -> ya no soporto -> menú
game.start();

window.game = game;
