// Prueba automática: un bot juega el juego completo SIN navegador (canvas falso).
//   npm test   (o: node tools/smoke-test.mjs)
//
// Comprueba que: los 3 niveles son terminables, cada nivel tiene su final malo correcto,
// que ayudar (o no) a la Rata cambia si hay atajos en el Nivel 3, y que el Yapa se descuenta bien.
// También imprime la EDAD final por nivel: úsenlo para balancear el envejecimiento.

import { Game } from "../src/core/game.js";
import { RunnerScene } from "../src/core/runner-scene.js";
import { MenuScene } from "../src/ui/menu.js";
import { SplashScene } from "../src/ui/splash.js";
import { InstruccionesScene } from "../src/ui/instrucciones.js";
import { HistoriaScene, VINETAS } from "../src/ui/historia.js";
import { EndingScene } from "../src/ui/ending.js";
import { Dialog } from "../src/ui/dialog.js";
import { Mash } from "../src/ui/mash.js";
import { LEVELS } from "../src/levels/index.js";
import { Player, ANCHO_AGACHADO, ALTO_AGACHADO } from "../src/core/player.js";
import { PX, EDAD_ANCIANO, EDAD_INICIAL } from "../src/core/constants.js";
import { SPRITES } from "../src/data/sprites.js";
import { ENTITIES } from "../src/data/entities.js";
import { EVENTOS } from "../src/data/events.js";
import { ENDINGS } from "../src/data/endings.js";
import { armarSpawns, SEPARACION_MINIMA } from "../src/levels/generar.js";
import { existsSync, readFileSync } from "node:fs";

// ---------- entorno falso ----------
function ctxFalso() {
  const base = {};
  return new Proxy(base, {
    get(t, p) {
      if (p === "measureText") return (s) => ({ width: String(s).length * 7 });
      if (p in t) return t[p];
      return () => {};
    },
    set(t, p, v) {
      t[p] = v;
      return true;
    },
  });
}

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nuevoJuego() {
  const canvas = { width: 0, height: 0, getContext: () => ctxFalso() };
  const g = new Game(canvas);
  g.registrarNiveles(LEVELS);
  g.registrar("menu", new MenuScene());
  g.registrar("historia", new HistoriaScene());
  g.registrar("instrucciones", new InstruccionesScene());
  for (const n of LEVELS) g.registrar(n.id, new RunnerScene(n));
  g.registrar("ending", new EndingScene());
  g.goTo("menu");
  return g;
}

// ---------- bot ----------
const TECLAS = ["Space", "Enter", "ArrowDown", "ArrowUp"];

// opciones: { jugar, ayudarRata, pagarCoima, nivelInicial, edadInicial }
function correr(opts = {}) {
  const o = {
    jugar: true,
    ayudarRata: true,
    pagarCoima: true,
    nivelInicial: 1,
    edadInicial: EDAD_INICIAL,
    ...opts,
  };
  const g = nuevoJuego();
  Math.random = mulberry32(12345);

  if (o.nivelInicial === 1 && o.edadInicial === EDAD_INICIAL) {
    g.input.press("Enter");
    g.step(1 / 60);
  } else {
    g.state.yape = 10;
    g.state.ayudoRata = o.ayudarRata;
    g.state.edad = o.edadInicial;
    g.beginLevel(o.nivelInicial);
  }

  const dt = 1 / 60;
  for (let f = 0; f < 60 * 400; f++) {
    for (const k of TECLAS) g.input.release(k);
    const esc = g.scene;

    if (esc instanceof EndingScene) break;

    // Historia y pantalla "Cómo jugar": pasar las páginas
    if (esc instanceof HistoriaScene || esc instanceof InstruccionesScene) {
      if (f % 4 === 0) g.input.press("Enter");
      g.step(dt);
      continue;
    }

    if (esc instanceof RunnerScene) {
      if (esc.modal instanceof Mash) {
        if (o.jugar && f % 2 === 0) g.input.press("Space");
      } else if (esc.modal instanceof Dialog) {
        const m = esc.modal;
        if (f % 4 === 0) {
          if (m.opciones && m.completo) {
            let objetivo = 0;
            if (m.quien === "rata") objetivo = o.ayudarRata ? 0 : 1;
            if (m.quien === "gallinazo") objetivo = o.pagarCoima ? 0 : 1;
            if (m.sel < objetivo) g.input.press("ArrowDown");
            else g.input.press("Enter");
          } else {
            g.input.press("Enter");
          }
        }
      } else if (o.jugar) {
        const vel = esc.speed;
        const frente = PX + 18;
        for (const e of esc.entities) {
          if (e.gone || e.hit || e.kind !== "obstaculo") continue;
          const r = esc.rectDe(e);
          const gap = r.x - frente;
          if (gap > vel * 0.3) break;
          if (gap < -(e.w + 40)) continue;
          if (e.aire) {
            if (gap < vel * 0.25) g.input.press("ArrowDown");
          } else if (gap <= vel * 0.2 && esc.player.enSuelo) {
            g.input.press("Space");
          }
          break;
        }
      }
    }
    g.step(dt);
  }

  const fin = g.scene instanceof EndingScene ? g.scene.id : null;
  return {
    fin,
    historial: g.historial,
    atajos: g.state.atajos,
    yape: g.state.yape,
    edad: g.state.edad,
    juego: g,
  };
}

// ---------- verificaciones ----------
let fallos = 0;
function check(nombre, cond, detalle = "") {
  console.log(
    `${cond ? "PASS" : "FAIL"}  ${nombre}${detalle ? "  -> " + detalle : ""}`,
  );
  if (!cond) fallos++;
}

// 0) Integridad de datos
{
  let ok = true;
  const problemas = [];
  const avisos = [];
  for (const n of LEVELS) {
    for (const s of n.spawns) {
      if (!ENTITIES[s.tipo]) {
        ok = false;
        problemas.push(`N${n.num}: tipo "${s.tipo}"`);
        continue;
      }
      const d = ENTITIES[s.tipo];
      if (!SPRITES[d.sprite]) {
        ok = false;
        problemas.push(`sprite "${d.sprite}"`);
      }
      if (d.kind === "evento" && !EVENTOS[d.evento]) {
        ok = false;
        problemas.push(`evento "${d.evento}"`);
      }
    }
    for (const q of [...n.intro, ...(n.textoMeta || [])])
      if (!SPRITES[q.quien] && q.quien !== "cuchi") {
        ok = false;
        problemas.push(`hablante "${q.quien}"`);
      }
    for (const id of [n.finales.sinTiempo, n.finales.atrapado].filter(Boolean))
      if (!ENDINGS[id]) {
        ok = false;
        problemas.push(`final "${id}"`);
      }
    if (!SPRITES[n.meta.sprite]) {
      ok = false;
      problemas.push(`meta "${n.meta.sprite}"`);
    }

    // obstáculos al azar: 300 partidas por nivel deben respetar separación, zonas y tramos libres
    const azar = mulberry32(99 + n.num);
    for (let k = 0; k < 300; k++) {
      const sp = armarSpawns(n, azar);
      const obs = sp.filter((s) => ENTITIES[s.tipo]?.kind === "obstaculo");
      const fijos = sp.filter((s) => ENTITIES[s.tipo]?.kind !== "obstaculo");
      for (let i = 1; i < obs.length; i++)
        if (obs[i].x - obs[i - 1].x < SEPARACION_MINIMA)
          problemas.push(`N${n.num}: obstáculos juntos en x=${obs[i - 1].x} y ${obs[i].x}`);
      for (const o of obs) {
        const enColegio = o.x < (n.colegioHasta || 0);
        if ((ENTITIES[o.tipo].zona === "colegio") !== enColegio)
          problemas.push(`N${n.num}: "${o.tipo}" fuera de su zona en x=${o.x}`);
        if (o.x > n.longitud - 400) problemas.push(`N${n.num}: obstáculo pegado a la meta`);
        for (const f of fijos) {
          const def = ENTITIES[f.tipo];
          const libre = def.kind === "evento" ? 250 : 150;
          const finAtajo = f.tipo === "perro" ? f.x + (f.salto || 700) : f.x;
          if (o.x > f.x - libre && o.x < finAtajo + libre)
            problemas.push(`N${n.num}: "${o.tipo}" encima de "${f.tipo}" (x=${o.x})`);
        }
      }
      if (obs.length < 8) problemas.push(`N${n.num}: muy pocos obstáculos (${obs.length})`);
    }
    if (problemas.length > 20) problemas.length = 20;
    ok = ok && problemas.length === 0;
  }
  check(
    "Datos de niveles consistentes (entidades, sprites, eventos, finales)",
    ok,
    problemas.join("; "),
  );
  for (const a of avisos) console.log(`AVISO ${a}`);
}

// 1) Partida completa, ayudando a la Rata y pagando coima
const full = correr({ ayudarRata: true });
check(
  'Bot termina el juego con final "victoria" (ayudando a la Rata)',
  full.fin === "victoria",
  `final=${full.fin} edades=${JSON.stringify(full.historial)}`,
);
check(
  "Con ayuda a la Rata el Perro da atajos (>=2)",
  full.atajos >= 2,
  `atajos=${full.atajos}`,
);
check(
  "Termina la partida sin hacerse anciano (edad < 65)",
  full.edad < EDAD_ANCIANO,
  `edad final=${full.edad.toFixed(1)}`,
);
check(
  "El Yapa baja correctamente: pagó la yapita de la Rata (S/10 -> S/5)",
  full.yape === 5,
  `yape=${full.yape}`,
);

// 2) Partida completa, sin ayudar a la Rata (pero pagando la coima del Gallinazo)
const sin = correr({ ayudarRata: false, pagarCoima: true });
check(
  "Sin ayudar a la Rata NO hay atajos",
  sin.atajos === 0,
  `atajos=${sin.atajos}`,
);
check(
  "El Yapa baja correctamente: pagó la coima (S/10 -> S/0)",
  sin.yape === 0,
  `yape=${sin.yape}`,
);
console.log(
  `INFO  sin ayudar a la Rata el bot termina en: ${sin.fin} edades=${JSON.stringify(sin.historial)}`,
);

// 3) Final malo de cada nivel (cuy viejo que no hace nada útil)
//    Se arranca ya mayor para que el envejecimiento lo alcance antes de la meta.
const m1 = correr({ jugar: false, nivelInicial: 1, edadInicial: 58 });
check(
  'Nivel 1 sin jugar -> final "caminando"',
  m1.fin === "caminando",
  `final=${m1.fin}`,
);
const m2 = correr({ jugar: false, nivelInicial: 2, edadInicial: 58 });
check(
  'Nivel 2 sin jugar -> final "robo"',
  m2.fin === "robo",
  `final=${m2.fin}`,
);
const m3 = correr({
  jugar: false,
  nivelInicial: 3,
  ayudarRata: false,
  edadInicial: 58,
});
check(
  'Nivel 3 sin jugar -> final "comido"',
  m3.fin === "comido",
  `final=${m3.fin}`,
);

// 4) Reintentar desde un final malo vuelve al mismo nivel con la edad del checkpoint
{
  const g = m2.juego;
  const antes = g.checkpoint.edad;
  g.reintentar();
  check(
    "Reintentar restaura nivel y edad del checkpoint",
    g.sceneId === "level2" && Math.abs(g.state.edad - antes) < 1e-9,
    `nivel=${g.sceneId} edad=${g.state.edad}`,
  );
}

// 5) Rata sin Yape suficiente no rompe nada
{
  const g = nuevoJuego();
  g.state.yape = 2;
  g.beginLevel(2);
  check("Nivel 2 arranca con Yape bajo sin errores", g.sceneId === "level2");
}

// 6) El Nivel 1 arranca en el colegio
{
  check(
    "Nivel 1 tiene tramo de colegio (colegioHasta > 0)",
    (LEVELS[0].colegioHasta || 0) > 0,
    `colegioHasta=${LEVELS[0].colegioHasta}`,
  );
}

// 7) Pantalla de inicio (splash) -> menú principal
//    En Node no hay imágenes, así que el splash debe pasar sin trabarse.
{
  const g = nuevoJuego();
  g.registrar("splash", new SplashScene());
  g.goTo("splash");
  for (let f = 0; f < 30 && g.sceneId === "splash"; f++) g.step(1 / 60);
  check(
    "La pantalla de inicio termina en el menú principal",
    g.sceneId === "menu",
    `escena=${g.sceneId}`,
  );
}

// 8) Menú -> historia (todas las viñetas) -> "Cómo jugar" -> nivel 1 (todo se dibuja sin errores)
{
  const g = nuevoJuego();
  g.input.press("Enter");
  g.step(1 / 60);
  const enHistoria = g.sceneId === "historia";
  const vistas = new Set();
  for (let f = 0; f < 6000 && g.sceneId === "historia"; f++) {
    vistas.add(g.scene.i);
    g.input.release("Enter");
    if (f % 20 === 0) g.input.press("Enter");
    g.step(1 / 60);
  }
  const enInstrucciones = g.sceneId === "instrucciones";
  for (let f = 0; f < 200 && g.sceneId === "instrucciones"; f++) {
    g.input.release("Enter");
    if (f % 20 === 0) g.input.press("Enter");
    g.step(1 / 60);
  }
  check(
    'Del menú pasa por la historia, "Cómo jugar" y empieza el nivel 1',
    enHistoria && vistas.size === VINETAS.length && enInstrucciones && g.sceneId === "level1",
    `viñetas=${vistas.size}/${VINETAS.length} escena=${g.sceneId}`,
  );
}

// 8b) La historia se puede saltar con ESC
{
  const g = nuevoJuego();
  g.goTo("historia");
  g.step(1 / 60);
  g.input.press("Escape");
  g.step(1 / 60);
  check("La historia se salta con ESC", g.sceneId === "instrucciones", `escena=${g.sceneId}`);
}

// 9) Las metas con imagen propia deben respetar la proporción del PNG (si no, salen deformes)
{
  let ok = true;
  const problemas = [];
  for (const n of LEVELS) {
    const ruta = new URL(
      `../assets/sprites/${n.meta.sprite}.png`,
      import.meta.url,
    );
    if (!existsSync(ruta)) continue; // sin PNG: va como placeholder, no hay distorsión
    const buf = readFileSync(ruta);
    const imgW = buf.readUInt32BE(16); // cabecera PNG: ancho/alto reales en los bytes 16..24
    const imgH = buf.readUInt32BE(20);
    const real = imgW / imgH;
    const puesto = n.meta.w / n.meta.h;
    if (Math.abs(puesto - real) / real > 0.02) {
      ok = false;
      problemas.push(
        `N${n.num}: meta ${n.meta.w}x${n.meta.h} (${puesto.toFixed(2)}) vs PNG ${imgW}x${imgH} (${real.toFixed(2)})`,
      );
    }
  }
  check(
    "Las metas con imagen respetan la proporción de su PNG",
    ok,
    problemas.join("; "),
  );
}

// 10) Los temporizadores de combate NO se congelan con un diálogo abierto
//    (si no, el parpadeo de invulnerabilidad se queda pegado: Cuchi "pimpea"
//    durante toda la conversación si chocó un obstáculo justo antes).
{
  const g = nuevoJuego();
  g.beginLevel(1);
  const esc = g.scene;
  esc.modal = null;
  esc.inv = 1.1;
  esc.stun = 0.45;
  esc.shake = 0.25;
  esc.decir([{ quien: "cuchi", texto: "prueba" }]); // diálogo abierto y sin input
  for (let f = 0; f < 120; f++) g.step(1 / 60); // 2 s
  check(
    "Con diálogo abierto, inv/stun/shake siguen corriendo (el parpadeo no se queda pegado)",
    esc.inv === 0 && esc.stun === 0 && esc.shake === 0 && !!esc.modal,
    `inv=${esc.inv.toFixed(2)} stun=${esc.stun.toFixed(2)} shake=${esc.shake.toFixed(2)}`,
  );
}

// 9) Anciano que llega a la meta: la cuenta regresiva se congela en "nivel completado"
{
  const g = nuevoJuego();
  g.state.edad = EDAD_ANCIANO + 1;
  g.beginLevel(2);
  const esc = g.scene;
  esc.modal = null;
  esc.entities = [];
  esc.dist = esc.level.longitud - 5;
  g.step(1 / 60); // llega a la meta: se abren los diálogos de nivel completado
  for (let f = 0; f < 60 * 15; f++) g.step(1 / 60); // 15 s leyendo, sin tocar nada
  check(
    "Si llegas a la meta de anciano, no mueres en la pantalla de nivel completado",
    g.sceneId === "level2" && esc.completado,
    `escena=${g.sceneId}`,
  );
}

// 10) Agachado: mismo hitbox en todas las edades y pasa por debajo de todo lo que cuelga
{
  const g = nuevoJuego();
  g.beginLevel(1);
  const p = new Player();
  p.agachado = true;
  const ag = p.rect;
  const colgados = Object.entries(ENTITIES).filter(([, e]) => e.aire);
  const pasa = colgados.every(([t, e]) => {
    const r = g.scene.rectDe({ ...e, x: 0 });
    return ag.y > r.y + r.h; // la cabeza agachada queda bajo el borde inferior
  });
  check(
    "Agachado: hitbox fijo para todas las edades y pasa bajo los obstáculos colgados",
    ag.w === ANCHO_AGACHADO && ag.h === ALTO_AGACHADO && pasa && colgados.length > 0,
    `agachado=${ag.w}x${ag.h}`,
  );
}

console.log(
  fallos === 0 ? "\nTODO OK" : `\n${fallos} verificación(es) fallaron`,
);
process.exit(fallos === 0 ? 0 : 1);
