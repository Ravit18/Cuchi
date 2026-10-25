# Cuchi: Corre, Cuchi, corre

Runner 2D en vanilla JS (canvas, sin librerías) para la GameJam. Tema: **el tiempo como recurso**.
Cuchi, un cuy, sale tarde del Colegio en el Centro de Lima y tiene que llegar a casa antes de quedarse viejo. 3 niveles, 3 finales malos, 1 final bueno.

## Cómo correrlo

Los módulos ES **no funcionan abriendo `index.html` con doble clic**; hace falta un servidor local:

```bash
python3 -m http.server 8000     # y abrir http://localhost:8000
# o:  npx serve .
```

Al iniciar hay dos pantallas de bienvenida antes del menú
(`assets/imgs/pericotito_welcome_page.png` → `assets/imgs/ya_no_soporto.png`): pasan solas
cada 3.5 s con fundido, y ESPACIO / ENTER las salta (escena: `src/ui/splash.js`).

Prueba automática (un bot juega todo el juego sin navegador): `npm test`

## Controles

| Acción                                        | Tecla                                                 |
| --------------------------------------------- | ----------------------------------------------------- |
| Saltar                                        | Espacio, Flecha arriba, W                             |
| Agacharse                                     | Flecha abajo, S                                       |
| Avanzar diálogo / elegir                      | Espacio, Enter, flechas, 1-2                          |
| Correr (gasta aliento y envejece un poco más) | Shift, Flecha derecha o D (mantener)                  |
| Pausa (continuar / reintentar / menú)         | ESC o P (también se pausa solo al cambiar de ventana) |
| Menú en un final                              | M                                                     |

**Modo debug:** tecla `` ` `` (acento grave). Luego: `N` completa el nivel, `T` +20 años, `K` deja a Cuchi a punto de hacerse anciano, `B` muestra hitboxes.

## La mecánica

Un solo runner horizontal, un carril, de izquierda a derecha. Todo gira alrededor de **`game.state.edad`**:
**no se pierde tiempo, se envejece**. El cronómetro de tardanza (`game.state.tiempo`) solo **suma**.

| Qué pasa                  | Efecto                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| El reloj corre            | Cuchi envejece: `envejecimiento` años/s según el nivel (0.28 / 0.32 / 0.36)                                                      |
| Edad llega a 65 (anciano) | se vuelve más lento (0.55x), no puede correr (sin mototaxi) y le quedan **10 s de vida**: o llega a la meta o ahí acaba el juego |
| Chocar con un obstáculo   | +2 a +8 años, te frenas y parpadeas (invulnerable ~1 s)                                                                          |
| Emoliente / Oso perezoso  | -4 años / -6 años (**te rejuvenecen**)                                                                                           |
| Mototaxi                  | 2.5 s a 1.6x de velocidad, sin choques (prohibido si ya es anciano)                                                              |
| Coima del Gallinazo       | pagar: -S/ 10 y +5 años. Esquivar: 50% de perder 10 años y que el Zorro se acerque                                               |
| Ayudar a la Rata          | -S/ 5 y +4 años, **pero el Perro te da atajos** (N2 y N3)                                                                        |
| No ayudar a la Rata       | el Perro no te enseña atajos: ~1700 px más de recorrido en N3                                                                    |
| Llegar a la meta          | pasa al siguiente nivel con **la misma edad** (ya no hay bonus de tiempo)                                                        |

El reloj se pausa durante los diálogos (Cuchi no envejece mientras habla), pero **sigue envejeciendo**
en el mini-juego de machacar Espacio (la clase del Profe: 1.2 años/s).

| Nivel                   | Qué cambia                                                               | Final malo  | Final bueno |
| ----------------------- | ------------------------------------------------------------------------ | ----------- | ----------- |
| 1 La última clase       | empieza **en el colegio** y sale a la calle, Profe (mini-juego), Oso     | `caminando` | pasa al 2   |
| 2 El callejón del Zorro | Zorro persigue (avanza solo, barra de distancia), Rata, Perro, Gallinazo | `robo`      | pasa al 3   |
| 3 Corre, Cuchi, corre   | envejeces más rápido, Mototaxi, atajos                                   | `comido`    | `victoria`  |

## El Yapa

Cuchi arranca con **S/ 10 de Yapa**. Justo para una cosa: la yapita de la Rata (S/ 5) o la coima
del Gallinazo (S/ 10), no las dos. El saldo se descuenta al pagar (`game.state.yape`).

## Estructura y quién es dueño de qué

```
index.html
src/
  main.js                  arranque (rara vez se toca)
  core/        DEV A       motor
    constants.js           resolución 960x540, suelo, x de Cuchi, edades (escolar/trabajador/anciano)
    game.js                loop, escenas, estado global, contrato (ver abajo)
    runner-scene.js        LA mecánica: scroll, colisiones, persecución, eventos, envejecimiento
    player.js              salto/agacharse (física y hitbox) + sprite por etapa de vida
    input.js               teclado
    assets.js, draw.js     carga de PNG + placeholders
    background.js          fondo con parallax: EL CERRO del Centro, edificios y tramo de colegio
  ui/          DEV B       pantallas de inicio (splash), menú, diálogos, HUD, mini-juego, pantalla de final
  data/        DEV B       sprites.js, entities.js, events.js, endings.js
  levels/      DEV B       level1.js, level2.js, level3.js (solo datos)
assets/sprites/            PNG de las diseñadoras (se detectan solos)
tools/smoke-test.mjs       bot de pruebas
```

Regla: si necesitas cambiar algo de la carpeta del otro, **pídelo o haz un PR chico**.

## El contrato (lo que se puede usar sin abrir el motor del otro)

```js
game.goTo('menu' | 'level1' | 'level2' | 'level3' | 'ending', params)
game.endGame({ id: 'robo' })       // id de src/data/endings.js
game.modificarEdad(+/-años)        // rejuvenece o envejece a Cuchi
game.state                         // { nivel, edad, tiempo (tardanza), yape, ayudoRata, pagoCoima, atajos }
game.nuevaPartida(); game.reintentar(); game.nivelCompletado();

// Toda escena: enter(game, params), update(dt, game), draw(ctx, game), exit(game)

// Dentro de un evento (src/data/events.js) la escena ofrece:
esc.decir([{quien,texto}], luego)        esc.elegir({quien,texto,opciones}, (i)=>{})
esc.mash({titulo,meta,limite,vejezSeg}, (ok)=>{}) esc.edad(+/-años)
esc.saltar(px)                           esc.acercarZorro(px)
```

## Cómo agregar cosas (sin tocar el motor)

- **Obstáculo / pickup nuevo:** una línea en `src/data/entities.js` + su sprite en `src/data/sprites.js`.
  Los `penal` son **años**; los pickups usan `joven` (años que rejuvenecen).
- **Evento nuevo (personaje con diálogo/decisión):** función en `src/data/events.js`, entidad `kind:'evento'` y ponerlo en `spawns`.
- **Nivel:** editar `src/levels/levelN.js` (`spawns`, `velocidad`, `longitud`, `envejecimiento`, `colegioHasta`, `paleta`, textos).
- **Final:** `src/data/endings.js`.

Jugador: salto de ~184 px de alto y ~0.82 s en el aire (velocidad inicial 900, gravedad 2200).
Obstáculo de suelo: alto <= 110 y ancho <= 100. Entre dos obstáculos, >= 500 px (el test lo verifica como aviso).

## Cómo integrar el arte de las diseñadoras

1. PNG con fondo transparente en `assets/sprites/<nombre>.png`. El nombre es el de `src/data/sprites.js`.
2. Si es animado, hay dos formas:
   - **varios PNG sueltos**: listarlos en `archivos: ["nombre", "nombre_2", ...]` en `sprites.js` (un fotograma por archivo, da igual el tamaño de cada uno) y `fps`;
   - **tira horizontal**: un solo PNG con los frames del mismo tamaño y poner `frames` y `fps`.
3. Si el PNG no existe, el juego dibuja un rectángulo de color: se puede ir integrando de a poco.
4. El sprite se estira al rectángulo de colisión, así que conviene respetar estas proporciones (px):

| Sprite                                                                                                                             | Tamaño                                     |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `cuchi_escolar_run/jump/hit`                                                                                                       | 54 x 66 (`cuchi_escolar_duck`: 54 x 38)    |
| `cuchi_trabajador_run/jump/hit`                                                                                                    | 60 x 72 (`cuchi_trabajador_duck`: 60 x 40) |
| `cuchi_anciano_run/jump/hit`                                                                                                       | 58 x 68 (`cuchi_anciano_duck`: 58 x 40)    |
| retratos: `cuchi_escolar/trabajador/anciano`                                                                                       | cuadrados 110 x 110                        |
| `cerdo` 80x100 · `oso` 80x92 · `gallinazo` 70x96 · `perro` 64x56 · `rata` 56x44 · `zorro` 90x62 · `mototaxi` 96x66                 |                                            |
| `alpaca` 85x95 · `oficinista` 50x85 · `tacho` 50x65 · `caja` 70x70 · `silla` 50x50 · `cono` 30x40 · `pichi` 100x55 · `bache` 90x22 |                                            |
| `proyector` 90x40 · `cartel` 100x50 (cuelgan del aire) · `emoliente` 36x48                                                         |                                            |
| `meta_paradero` 440x128 (bus: PNG 1867x543 recortado, proporción 3.44:1) · `meta_salida` 170x220 · `meta_casa` 200x220             |                                            |
| `fin_caminando/robo/comido/victoria` 260x200 · retratos de diálogo (nombre del personaje) cuadrados 110x110                        |                                            |

Los fondos con parallax hoy se generan por código (`core/background.js`); incluyen **el cerro del Centro
de Lima** (perfil con casitas y ventanitas prendidas) y, en el Nivel 1, el muro del colegio del tramo
inicial. Si llegan fondos dibujados, se reemplaza ese `draw()`.

## Cómo integrar la música y los efectos

Igual que los sprites: se detectan solos por nombre.

1. Copiar el archivo a `assets/audio/<nombre>.mp3` (u `.ogg` / `.wav`). Los `.wav` actuales son de demo (`python tools/generar-audio.py`); un `.mp3` con el mismo nombre los reemplaza. La lista de nombres está en `assets/audio/LEEME.txt` y en `src/data/sonidos.js`.
2. Si un archivo no existe, ese sonido no suena y el juego sigue normal.
3. Volumen y si se repite (`loop`) se ajustan en `src/data/sonidos.js`. Qué música va en cada escena: `musicaDeEscena()` en el mismo archivo.
4. Los navegadores no dejan sonar nada hasta la primera tecla: la música empieza cuando el jugador presiona algo (en el splash o el menú).
5. En la pausa hay una opción **Sonido: SÍ/NO** para silenciar todo.

Desde código: `game.audio.musica('musica_nivel1')`, `game.audio.efecto('salto')`.

## Git

`main` siempre debe abrir y correr. Ramas: `dev-a/motor` y `dev-b/contenido`. Merge a `main` varias veces al día, commits chicos.
Antes de mergear: `npm test`.

## Lo que falta (pendientes sugeridos)

**Dev A:** integrar sprites y animaciones (¡faltan las 3 etapas de Cuchi!), afinar la sensación del salto/hitboxes, audio (música + efectos), pulir feedback de golpes, revisar en Firefox/Safari.
**Dev B:** balancear el `envejecimiento` de los 3 niveles (el test imprime la edad final por nivel), pulir textos y chistes de los finales, más variedad de obstáculos, pantalla de créditos.

## Supuestos que tomé (confirmar/cambiar)

- Cuchi empieza con **S/ 10 de Yapa** y a los **10 años (escolar)**. La Rata pide S/ 5 y el Gallinazo cobra S/ 10 (`src/data/events.js`), así que no alcanza para ambas.
- La Rata aparece en el Nivel 2; el Oso en los Niveles 1 y 3; el Gallinazo en el Nivel 2.
- Las edades de etapa: escolar hasta 25, trabajador hasta 64, anciano desde 65 (`src/core/constants.js`).
- Al hacerse anciano tiene **10 segundos de vida** para llegar a la meta (`VIDA_ANCIANO`).
