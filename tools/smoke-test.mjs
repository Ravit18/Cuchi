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
import { GaleriaScene } from "../src/ui/galeria.js";
import { LOGROS, estadoLogros } from "../src/core/logros.js";

// número de un nivel por su id (el orden de LEVELS puede cambiar)
const numDe = (id) => LEVELS.findIndex((l) => l.id === id) + 1;
import { infinito } from "../src/levels/infinito.js";
import { PuntajeScene } from "../src/ui/puntaje.js";
import { Player, ANCHO_AGACHADO, ALTO_AGACHADO } from "../src/core/player.js";
import { PX, EDAD_ANCIANO, EDAD_INICIAL } from "../src/core/constants.js";
import { SPRITES, spriteSegunEstado } from "../src/data/sprites.js";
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

// Imágenes falsas con el tamaño REAL de cada PNG de assets/sprites (mismas reglas
// que Assets.load: un sprite = varios PNG o uno solo; los que no existen se ignoran
// y quedan como placeholder). Sirve para poder medir cómo se dibujan en Node.
function spritesConPng() {
  const img = {};
  for (const [nombre, def] of Object.entries(SPRITES)) {
    const archivos = def.archivos || [nombre];
    const imgs = archivos
      .map((a) => {
        const ruta = new URL(`../assets/sprites/${a}.png`, import.meta.url);
        if (!existsSync(ruta)) return null;
        const buf = readFileSync(ruta);
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      })
      .filter(Boolean);
    if (imgs.length) img[nombre] = imgs.length === 1 ? imgs[0] : imgs;
  }
  return img;
}

function nuevoJuego() {
  const canvas = { width: 0, height: 0, getContext: () => ctxFalso() };
  const g = new Game(canvas);
  g.registrarNiveles(LEVELS);
  g.registrar("menu", new MenuScene());
  g.registrar("historia", new HistoriaScene());
  g.registrar("instrucciones", new InstruccionesScene());
  for (const n of LEVELS) g.registrar(n.id, new RunnerScene(n));
  g.registrar("infinito", new RunnerScene(infinito));
  g.registrar("puntaje", new PuntajeScene());
  g.registrar("galeria", new GaleriaScene());
  g.registrar("ending", new EndingScene());
  g.goTo("menu");
  return g;
}

// ---------- bot ----------
const TECLAS = ["Space", "Enter", "ArrowDown", "ArrowUp"];

// Salta lo que viene por el suelo y se agacha ante lo que cuelga
function esquivar(g, esc) {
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
  if (o.alCrear) o.alCrear(g); // hook para tests que necesitan instrumentar el canvas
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
            if (m.quien === "alpaca" || m.quien === "cerdo") objetivo = 1; // Doña Alpaca y el cobrador
            if (m.sel < objetivo) g.input.press("ArrowDown");
            else g.input.press("Enter");
          } else {
            g.input.press("Enter");
          }
        }
      } else if (o.jugar) {
        esquivar(g, esc);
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

// La mototaxi cambia con la etapa de vida de Cuchi.
{
  const etapas = [
    [EDAD_INICIAL, "mototaxi_escolar"],
    [18, "mototaxi_trabajador"],
    [EDAD_ANCIANO, "mototaxi_anciano"],
  ];
  const correctos = etapas.every(
    ([edad, esperado]) =>
      SPRITES[esperado] &&
      spriteSegunEstado("mototaxi", { edad }) === esperado,
  );
  check(
    "La mototaxi usa el sprite correspondiente a la edad",
    correctos,
    etapas
      .map(([edad, esperado]) => `${edad} años -> ${esperado}`)
      .join(", "),
  );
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
          problemas.push(
            `N${n.num}: obstáculos juntos en x=${obs[i - 1].x} y ${obs[i].x}`,
          );
      for (const o of obs) {
        const enColegio = o.x < (n.colegioHasta || 0);
        if ((ENTITIES[o.tipo].zona === "colegio") !== enColegio)
          problemas.push(`N${n.num}: "${o.tipo}" fuera de su zona en x=${o.x}`);
        if (o.x > n.longitud - 400)
          problemas.push(`N${n.num}: obstáculo pegado a la meta`);
        for (const f of fijos) {
          const def = ENTITIES[f.tipo];
          const libre = def.kind === "evento" ? 250 : 150;
          const finAtajo = f.tipo === "perro" ? f.x + (f.salto || 700) : f.x;
          if (o.x > f.x - libre && o.x < finAtajo + libre)
            problemas.push(
              `N${n.num}: "${o.tipo}" encima de "${f.tipo}" (x=${o.x})`,
            );
        }
      }
      if (obs.length < 8)
        problemas.push(`N${n.num}: muy pocos obstáculos (${obs.length})`);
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
const mv = correr({ jugar: false, nivelInicial: numDe("viaexpresa"), edadInicial: 58 });
check(
  'Vía Expresa sin jugar -> final "trafico"',
  mv.fin === "trafico",
  `final=${mv.fin}`,
);
const m2 = correr({ jugar: false, nivelInicial: numDe("level2"), edadInicial: 58 });
check(
  'Callejón del Zorro sin jugar -> final "robo"',
  m2.fin === "robo",
  `final=${m2.fin}`,
);
const m3 = correr({
  jugar: false,
  nivelInicial: numDe("level3"),
  ayudarRata: false,
  edadInicial: 58,
});
check(
  'Nivel final sin jugar -> final "comido"',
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
  g.beginLevel(numDe("level2"));
  check("El callejón arranca con Yape bajo sin errores", g.sceneId === "level2");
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
    enHistoria &&
      vistas.size === VINETAS.length &&
      enInstrucciones &&
      g.sceneId === "level1",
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
  check(
    "La historia se salta con ESC",
    g.sceneId === "instrucciones",
    `escena=${g.sceneId}`,
  );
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

// 9b) El retrato del diálogo no se deforma: debe entrar en su caja (110x110)
//     conservando la proporción del PNG. Si no, los retratos altos (Cuchi, Perro)
//     salen achatados y los anchos salen más chicos de lo que son.
{
  const g = nuevoJuego();
  g.state.edad = 0; // así "cuchi" resuelve a cuchi_escolar
  const ctx = ctxFalso();
  const llamadas = [];
  ctx.drawImage = (...a) => llamadas.push(a);

  let ok = true;
  const detalles = [];
  for (const quien of ["cuchi", "cerdo", "gallinazo", "perro", "zorro"]) {
    // El Perro tiene dos caras (ayudaste o no a la Rata): revisamos ambas
    const variantes = quien === "perro" ? [true, false] : [false];
    for (const ayudoRata of variantes) {
      g.state.ayudoRata = ayudoRata;
      const nombre =
        quien === "cuchi" ? "cuchi_escolar" : spriteSegunEstado(quien, g.state);
      const ruta = new URL(`../assets/sprites/${nombre}.png`, import.meta.url);
      if (!existsSync(ruta)) continue; // sin PNG: placeholder, no hay distorsión posible
      const buf = readFileSync(ruta);
      const imgW = buf.readUInt32BE(16);
      const imgH = buf.readUInt32BE(20);
      g.assets.img[nombre] = { width: imgW, height: imgH };

      llamadas.length = 0;
      new Dialog({ quien, texto: "prueba" }).draw(ctx, g);
      const a = llamadas[0]; // el retrato es el primer drawImage del diálogo
      if (!a) {
        ok = false;
        detalles.push(`${quien}: no dibujó`);
        continue;
      }
      const [, , , sw, sh, , , dw, dh] = a;
      const real = sw / sh;
      const puesto = dw / dh;
      const cabe = dw <= 110.01 && dh <= 110.01;
      if (Math.abs(puesto - real) / real > 0.01 || !cabe) {
        ok = false;
        detalles.push(
          `${quien}: dibuja ${dw.toFixed(1)}x${dh.toFixed(1)} (${puesto.toFixed(2)}) vs PNG ${imgW}x${imgH} (${real.toFixed(2)})`,
        );
      }
    }
  }
  check(
    "El retrato del diálogo respeta la proporción de su PNG",
    ok,
    detalles.join("; "),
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
  g.beginLevel(numDe("level2"));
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
    ag.w === ANCHO_AGACHADO &&
      ag.h === ALTO_AGACHADO &&
      pasa &&
      colgados.length > 0,
    `agachado=${ag.w}x${ag.h}`,
  );
}

// 11) Ninguna imagen se dibuja deformada: todo PNG que pase por drawSprite debe
//     conservar su proporción en pantalla (si no, sale achatado o estirado).
//     Cubre menú, historia, "Cómo jugar", los 3 niveles, diálogos, HUD y final.
//     Ojo: los obstáculos y pickups se dibujan EXACTOS sobre su hitbox, así que
//     si algún día agregás un PNG para uno, su caja w x h debe medir la misma
//     proporción que el archivo (mismo criterio que ya existe para las metas).
{
  const img = spritesConPng();
  const reales = new Set(Object.values(img).flat());
  const deformes = new Set();

  const medir = (g) => {
    Object.assign(g.assets.img, img);
    g.ctx.drawImage = (im, sx, sy, sw, sh, dx, dy, dw, dh) => {
      if (!reales.has(im) || !sw || !sh || !dw || !dh) return;
      const real = sw / sh;
      const puesto = dw / dh;
      if (Math.abs(puesto - real) / real > 0.02)
        deformes.add(
          `${sw}x${sh} -> ${dw.toFixed(1)}x${dh.toFixed(1)} (proporción ${real.toFixed(2)} vs ${puesto.toFixed(2)})`,
        );
    };
  };

  // Pantallas que el bot podría saltear: las recorremos a mano
  const g = nuevoJuego();
  medir(g);
  for (const id of ["menu", "historia", "instrucciones"]) {
    g.goTo(id);
    for (let f = 0; f < 200; f++) {
      if (f % 25 === 0) g.input.press("Enter");
      g.step(1 / 60);
    }
  }

  // Partida completa: menú -> historia -> cómo jugar -> 3 niveles con diálogos
  const r = correr({ alCrear: medir });

  // El final, que el bot nunca llega a dibujar
  if (r.juego) {
    r.juego.endGame({ id: "victoria" });
    r.juego.step(1 / 60);
  }

  check(
    "Ningún sprite se dibuja deformado (respeta la proporción de su PNG)",
    deformes.size === 0,
    [...deformes].slice(0, 5).join(" | "),
  );
}

// 12) Velocidad por etapa: el niño va más rápido que el adulto y el adulto más que el viejo
{
  const velocidadCon = (edad) => {
    const g = nuevoJuego();
    g.state.edad = edad;
    g.beginLevel(1);
    const esc = g.scene;
    esc.modal = null;
    esc.entities = []; // pista libre: sin choques ni eventos
    for (let f = 0; f < 120; f++) {
      g.state.edad = edad; // que no cambie de etapa mientras se mide
      g.step(1 / 60);
    }
    return esc.speed;
  };
  const nino = velocidadCon(12),
    adulto = velocidadCon(30),
    viejo = velocidadCon(70);
  check(
    "Velocidad por etapa: niño > adulto > viejo",
    nino > adulto && adulto > viejo,
    `niño=${nino.toFixed(0)} adulto=${adulto.toFixed(0)} viejo=${viejo.toFixed(0)}`,
  );
}

// 13) Modo infinito: el camino se genera solo, la racha multiplica, termina en "puntaje"
//     y el récord se guarda. Con un bot que esquiva y otro que choca con todo.
{
  const memoria = new Map();
  globalThis.localStorage = {
    getItem: (k) => (memoria.has(k) ? memoria.get(k) : null),
    setItem: (k, v) => memoria.set(k, String(v)),
  };

  const jugar = (esquiva) => {
    const g = nuevoJuego();
    Math.random = mulberry32(777);
    g.jugarInfinito();
    const esc = g.scene;
    const r = { g, maxEntidades: 0, multMax: 1, oso: false, emolientes: 0 };
    for (let f = 0; f < 60 * 1200 && g.sceneId === "infinito"; f++) {
      for (const k of TECLAS) g.input.release(k);
      if (esc.modal) {
        if (esc.modal.quien === "oso") r.oso = true;
        if (f % 4 === 0) g.input.press("Enter");
      } else if (esquiva) esquivar(g, esc);
      g.step(1 / 60);
      r.maxEntidades = Math.max(r.maxEntidades, esc.entities.length);
      r.multMax = Math.max(r.multMax, esc.mult);
      r.emolientes = esc.emolientes;
    }
    r.esc = esc;
    return r;
  };

  const choca = jugar(false);
  check(
    "Infinito: chocando con todo, envejece y termina en la pantalla de puntaje",
    choca.g.sceneId === "puntaje" && choca.g.scene.r.puntos > 0,
    `escena=${choca.g.sceneId} puntos=${choca.g.scene.r?.puntos} metros=${choca.g.scene.r?.metros}`,
  );

  const bot = jugar(true);
  const res = bot.g.scene.r || {};
  check(
    "Infinito: esquivando, la racha sube el multiplicador y aparecen el Oso y emolientes",
    bot.multMax >= 3 && bot.oso && bot.emolientes > 0 && res.metros > choca.g.scene.r.metros,
    `multMax=x${bot.multMax} oso=${bot.oso} emolientes=${bot.emolientes} metros=${res.metros} puntos=${res.puntos}`,
  );
  check(
    "Infinito: lo que queda atrás se suelta (no crece la memoria)",
    bot.maxEntidades < 40,
    `máx. entidades a la vez=${bot.maxEntidades}`,
  );

  // Iniciales y récord: ENTER guarda el top
  const g = bot.g;
  for (let f = 0; f < 60 && g.sceneId === "puntaje"; f++) g.step(1 / 60);
  g.input.press("Enter");
  g.step(1 / 60);
  g.input.release("Enter");
  const top = JSON.parse(memoria.get("cuchi_records_infinito") || "[]");
  check(
    "Infinito: el puntaje entra al top y se guarda con iniciales",
    top.length === 1 && top[0].puntos === res.puntos && top[0].nombre.length === 3,
    JSON.stringify(top),
  );
  delete globalThis.localStorage;
}

// 14) Sonido: cada efecto que el código pide existe en el catálogo y tiene archivo,
//     cada música tiene archivo y cada escena (menos el splash) tiene música.
{
  const { MUSICA, EFECTOS, musicaDeEscena } = await import("../src/data/sonidos.js");
  const { readdirSync, statSync } = await import("node:fs");
  const raiz = new URL("../src/", import.meta.url);
  const usados = new Set();
  const recorrer = (dir) => {
    for (const f of readdirSync(dir)) {
      const ruta = new URL(f, dir);
      if (statSync(ruta).isDirectory()) recorrer(new URL(f + "/", dir));
      else if (f.endsWith(".js"))
        for (const m of readFileSync(ruta, "utf8").matchAll(/efecto\(\s*(?:[^"()]*\?\s*)?"(\w+)"(?:\s*:\s*"(\w+)")?/g))
          for (const n of m.slice(1)) if (n) usados.add(n);
    }
  };
  recorrer(raiz);
  const archivo = (n) =>
    ["mp3", "ogg", "wav"].some((ext) => existsSync(new URL(`../assets/audio/${n}.${ext}`, import.meta.url)));
  const sinCatalogo = [...usados].filter((n) => !EFECTOS[n]);
  const sinArchivo = [...Object.keys(EFECTOS), ...Object.keys(MUSICA)].filter((n) => !archivo(n));
  const g = nuevoJuego();
  const sinMusica = Object.keys(g.scenes).filter((id) => id !== "splash" && !musicaDeEscena(id, {}));
  check(
    "Sonido: todo efecto usado está en el catálogo, todo tiene archivo y cada escena tiene música",
    !sinCatalogo.length && !sinArchivo.length && !sinMusica.length,
    `efectos usados=${usados.size} sin catálogo=[${sinCatalogo}] sin archivo=[${sinArchivo}] escenas sin música=[${sinMusica}]`,
  );
}

// 15) Contenido nuevo: los niveles están en orden, los personajes nuevos funcionan y los logros se guardan
{
  check(
    "Cada nivel tiene como num su posición en LEVELS",
    LEVELS.every((l, i) => l.num === i + 1),
    LEVELS.map((l) => `${l.id}=${l.num}`).join(" "),
  );

  // Personajes nuevos: cada opción corre sin errores y cobra lo que debe
  const probar = (tipo, nivelId, opcion) => {
    const g = nuevoJuego();
    g.beginLevel(numDe(nivelId));
    const esc = g.scene;
    esc.modal = null;
    esc.entities = [];
    g.state.yape = 10;
    esc.disparar({ evento: tipo, x: esc.dist });
    for (let f = 0; f < 60 * 20 && esc.modal; f++) {
      for (const k of TECLAS) g.input.release(k);
      const m = esc.modal;
      if (m instanceof Mash) {
        if (f % 2 === 0) g.input.press("Space");
      } else if (m.opciones && m.completo) {
        if (f % 4 === 0) g.input.press(m.sel < opcion ? "ArrowDown" : "Enter");
      } else if (f % 4 === 0) g.input.press("Enter");
      g.step(1 / 60);
    }
    return { g, esc };
  };
  const compra = probar("vendedora", "level1", 0);
  const pasaje = probar("cobrador", "viaexpresa", 0);
  const chisme = probar("chismosa", "level3", 0);
  check(
    "Doña Alpaca cobra S/ 2 y llena el aliento; el cobrador cobra S/ 2; la Tía Rata se puede zafar",
    compra.g.state.yape === 8 && compra.esc.aliento === 1 && pasaje.g.state.yape === 8 && !chisme.esc.modal,
    `yape alpaca=${compra.g.state.yape} aliento=${compra.esc.aliento} yape cobrador=${pasaje.g.state.yape}`,
  );

  const d = estadoLogros();
  check(
    "Los logros se desbloquean y la galería se dibuja sin errores",
    d.logros.includes("golosinero") && d.finales.length > 0,
    `logros=${d.logros.join(",")} finales=${d.finales.join(",")}`,
  );
  const g = nuevoJuego();
  g.goTo("galeria");
  for (let f = 0; f < 30; f++) g.step(1 / 60);
  check("Hay 14 logros con nombre, descripción e ícono", LOGROS.length === 14 && LOGROS.every((l) => l.nombre && l.desc && SPRITES[l.icono]));
}

console.log(
  fallos === 0 ? "\nTODO OK" : `\n${fallos} verificación(es) fallaron`,
);
process.exit(fallos === 0 ? 0 : 1);
