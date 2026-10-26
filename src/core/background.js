import { W, H, GROUND } from "./constants.js";

const TILE = 1920;
const VIA_LOOP = 2600; // largo del tráfico de la Vía Expresa antes de repetirse

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fondo con parallax: cielo + EL CERRO del Centro de Lima (con sus casitas),
// edificios, y opcionalmente el muro del colegio del tramo inicial de un nivel.
//
//   new Background(paleta, seed, { colegioHasta: 2600 })
//   paleta: { cielo, lejos, cerca, suelo, ventana, cerro?, casita?, colegio? }

export class Background {
  constructor(paleta, seed, opciones = {}) {
    this.paleta = paleta;
    this.colegioHasta = opciones.colegioHasta || 0; // px del mundo que dura el colegio
    const r = rng(seed);

    // El cerro: perfil de la loma + casitas asomadas en la pendiente
    this.perfilCerro = [];
    const NPTS = 48;
    for (let i = 0; i <= NPTS; i++) {
      const t = i / NPTS;
      const h = Math.pow(Math.sin(Math.PI * t), 0.9);
      this.perfilCerro.push([t * 1150, h * 235 * (0.9 + 0.2 * r())]);
    }
    // Estrellas del cielo: [x, y, tamaño, fase del titileo]
    this.estrellas = [];
    for (let k = 0; k < 70; k++) {
      this.estrellas.push([r() * W, r() * 260, r() < 0.15 ? 2 : 1, r() * 6.28]);
    }
    this.casitasCerro = [];
    for (let k = 0; k < 20; k++) {
      const x = 120 + r() * 1000;
      this.casitasCerro.push({ x, y: this._alturaCerro(x) * (0.25 + 0.7 * r()) });
    }

    const defs = [
      { vel: 0.15, color: paleta.lejos, alt: [140, 270], ancho: [90, 170] },
      { vel: 0.4, color: paleta.cerca, alt: [90, 210], ancho: [100, 190] },
    ];
    this.capas = defs.map((c) => {
      const edificios = [];
      let x = 0;
      while (x < TILE) {
        const w = c.ancho[0] + r() * (c.ancho[1] - c.ancho[0]);
        const h = c.alt[0] + r() * (c.alt[1] - c.alt[0]);
        const ventanas = [];
        for (let wy = 14; wy < h - 24; wy += 30) {
          for (let wx = 12; wx < w - 24; wx += 26) {
            if (r() < 0.4) ventanas.push([wx, wy]);
          }
        }
        edificios.push({ x, w, h, ventanas });
        x += w + r() * 16;
      }
      return { ...c, edificios };
    });

    // Modo callejón peligroso: ventanas apagadas o que parpadean, rejas, pintas,
    // nubes que tapan la luna y postes con focos malogrados
    this.peligro = !!opciones.peligro;
    this.dia = !!opciones.dia; // de día: cielo gris de Lima, sin luna ni estrellas

    // Vía Expresa: tráfico atracado detrás de la barrera (se arma una vez, con su propia semilla)
    this.via = !!opciones.via;
    if (this.via) {
      const r3 = rng(seed + 555);
      const tipos = ["metro", "combi", "auto", "taxi", "combi", "auto"];
      const autos = ["#7a8aa8", "#a85a5a", "#5a8a6a", "#c8c2b0", "#3a3f5c"];
      this.vehiculos = [];
      for (let x = 0; x < VIA_LOOP; ) {
        const tipo = tipos[Math.floor(r3() * tipos.length)];
        const w = { metro: 170, combi: 118, auto: 78, taxi: 78 }[tipo];
        this.vehiculos.push({ x, tipo, w, color: autos[Math.floor(r3() * autos.length)], fase: r3() * 6 });
        x += w + 26 + r3() * 60;
      }
    }
    if (this.peligro) {
      const r2 = rng(seed + 999); // aparte, para no mover la ciudad de los otros niveles
      const pintas = ["ZRR", "B-13", "LOS ZORROS", "TE VEO", "NO PASES", "Z"];
      const colores = ["#d9534f", "#6fc3e8", "#b57bff", "#e8e070"];
      this.capas.forEach((capa, ci) => {
        for (const e of capa.edificios) {
          e.luces = e.ventanas.map(() => r2());
          e.rejas = r2() < 0.6;
          // aviso vecinal pintado arriba en la pared (lejos del suelo: no es obstáculo)
          e.aviso = ci === 1 && e.w > 110 && e.h > 130 && r2() < 0.5;
          if (ci === 1 && r2() < 0.55) {
            e.pinta = {
              txt: pintas[Math.floor(r2() * pintas.length)],
              color: colores[Math.floor(r2() * colores.length)],
              x: 10 + r2() * Math.max(0, e.w - 90),
              y: 18 + r2() * 40,
              giro: (r2() - 0.5) * 0.25,
            };
          }
        }
      });
      this.nubes = [];
      for (let k = 0; k < 6; k++) {
        this.nubes.push({ x: r2() * (W + 300), y: 60 + r2() * 120, w: 120 + r2() * 160, vel: 6 + r2() * 10 });
      }
    }
  }

  // Altura del cerro en una x relativa al inicio de la loma
  _alturaCerro(x) {
    const p = this.perfilCerro;
    if (x <= 0 || x >= 1150) return 0;
    const i = Math.min(p.length - 2, Math.floor((x / 1150) * (p.length - 1)));
    const t = (x - p[i][0]) / (p[i + 1][0] - p[i][0] || 1);
    return p[i][1] + (p[i + 1][1] - p[i][1]) * t;
  }

  _dibujarCerro(ctx, dist) {
    const p = this.paleta;
    const off = -((dist * 0.05) % TILE);
    for (let k = 0; k < 2; k++) {
      const x0 = off + k * TILE + 160;
      ctx.fillStyle = p.cerro || p.lejos;
      ctx.beginPath();
      ctx.moveTo(x0, GROUND);
      for (const [px, py] of this.perfilCerro) ctx.lineTo(x0 + px, GROUND - py);
      ctx.lineTo(x0 + 1150, GROUND);
      ctx.closePath();
      ctx.fill();
      // casitas del cerro, con sus ventanasitas prendidas
      for (const c of this.casitasCerro) {
        const cx = x0 + c.x;
        if (cx < -20 || cx > W + 20) continue;
        ctx.fillStyle = p.casita || p.cerca;
        ctx.fillRect(cx, GROUND - c.y - 9, 13, 9);
        ctx.fillStyle = "#ffd27a";
        ctx.fillRect(cx + 4, GROUND - c.y - 6, 3, 3);
      }
    }
  }

  // Colegio nacional peruano de noche: pabellón de aulas con tanques de agua,
  // muro de dos tonos con zócalo granate, alambre en el borde, portada con reja,
  // nombre pintado, escudo, bandera flameando y "PROMO" en la pared.
  _dibujarColegio(ctx, dist, t) {
    const p = this.paleta;
    const alto = 175;
    const top = GROUND - alto;
    const fin = this.colegioHasta - dist; // borde derecho del muro en pantalla
    const ancho = Math.min(W, fin);
    const muro = p.colegio || "#6b6491";
    const borde = p.colegioOscuro || "#4f4877";
    const zocalo = p.colegioZocalo || "#5c2d4f";
    const pabellon = p.pabellon || "#3a3563";
    const crema = "#e6dcc0";
    const rojo = "#c8283c";
    const fuente = '"Trebuchet MS", "Segoe UI", sans-serif';
    const enPantalla = (x, w) => x + w > 0 && x < W;

    // Pabellón de aulas de 2 pisos detrás del muro
    const pTop = top - 112;
    const px0 = Math.max(0, 120 - dist);
    const px1 = Math.min(ancho, this.colegioHasta - 160 - dist);
    if (px1 > px0) {
      ctx.fillStyle = pabellon;
      ctx.fillRect(px0, pTop, px1 - px0, 112);
      ctx.fillStyle = borde;
      ctx.fillRect(px0, pTop - 6, px1 - px0, 8); // losa del techo
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(px0, pTop + 54, px1 - px0, 4); // pasadizo del 2do piso
      // ventanas de aulas (algunas con luz: el turno noche)
      const desde = Math.floor((dist + px0) / 64) * 64;
      for (let wx = desde; wx - dist < px1; wx += 64) {
        const x = wx - dist + 14;
        if (x < px0 || x + 36 > px1) continue;
        const i = wx / 64;
        for (const [fila, wy] of [[0, pTop + 14], [1, pTop + 66]]) {
          const prendida = (i * 7 + fila * 3) % 5 < 2;
          ctx.fillStyle = prendida ? "#f2c75c" : "#2a2650";
          ctx.fillRect(x, wy, 36, 26);
          ctx.fillStyle = borde;
          ctx.fillRect(x + 17, wy, 2, 26); // marco
        }
        // baranda del pasadizo
        ctx.fillStyle = "rgba(230,220,192,0.35)";
        ctx.fillRect(x - 14, pTop + 46, 64, 2);
      }
      // tanques de agua negros en el techo
      const dt0 = Math.floor((dist + px0) / 380) * 380 + 260;
      for (let wx = dt0; wx - dist < px1; wx += 380) {
        const x = wx - dist;
        if (x < px0 || x + 26 > px1 || Math.abs(x + 13 - 820) < 50) continue; // no tapar la luna
        ctx.fillStyle = "#1a1830";
        ctx.fillRect(x, pTop - 34, 26, 28);
        ctx.fillRect(x + 4, pTop - 38, 18, 4);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(x + 4, pTop - 30, 4, 22);
      }
    }

    // Asta con la bandera flameando (en el patio, detrás del muro)
    const asta = 1500 - dist;
    if (enPantalla(asta - 10, 80)) {
      const tope = top - 150;
      ctx.fillStyle = "#b8b4c8";
      ctx.fillRect(asta, tope, 4, 150);
      ctx.beginPath();
      ctx.arc(asta + 2, tope - 3, 4, 0, Math.PI * 2);
      ctx.fill();
      const seg = 18,
        fw = 60,
        fh = 36;
      for (let i = 0; i < seg; i++) {
        const k = i / seg;
        const ola = (k2) => Math.sin(t * 5 - k2 * 6) * 4 * k2;
        ctx.fillStyle = k < 1 / 3 || k >= 2 / 3 ? rojo : "#f4f1e8";
        const x = asta + 4 + k * fw;
        const y = tope + 4 + ola(k);
        ctx.fillRect(x, y, fw / seg + 0.6, fh);
      }
    }

    // El muro: crema de noche arriba, zócalo granate abajo
    ctx.fillStyle = muro;
    ctx.fillRect(0, top, ancho, alto);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    ctx.fillRect(0, top + 10, ancho, 14);
    ctx.fillStyle = zocalo;
    ctx.fillRect(0, GROUND - 46, ancho, 46);
    ctx.fillStyle = crema;
    ctx.fillRect(0, GROUND - 49, ancho, 3);
    ctx.fillStyle = borde;
    ctx.fillRect(0, top, ancho, 10);

    // Pilastras cada 180 px, con su alambre de púas encima
    const desde = Math.floor(dist / 180) * 180;
    for (let wx = desde; wx < this.colegioHasta; wx += 180) {
      const x = wx - dist;
      if (x > W) break;
      ctx.fillStyle = borde;
      ctx.fillRect(x, top - 6, 18, alto + 6);
      ctx.fillStyle = zocalo;
      ctx.fillRect(x, GROUND - 46, 18, 46);
      ctx.fillStyle = "#8e8aa8";
      ctx.fillRect(x + 7, top - 24, 3, 18);
    }
    ctx.strokeStyle = "rgba(190,186,215,0.55)";
    ctx.lineWidth = 1.5;
    for (let x = -(dist % 12); x < ancho; x += 12) {
      ctx.beginPath();
      ctx.arc(x, top - 14, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Portada de ingreso con frontón y reja verde
    const puerta = 300 - dist;
    if (enPantalla(puerta - 30, 210)) {
      ctx.fillStyle = muro;
      ctx.fillRect(puerta - 26, top - 40, 202, 40);
      ctx.fillStyle = borde;
      ctx.beginPath();
      ctx.moveTo(puerta - 34, top - 40);
      ctx.lineTo(puerta + 75, top - 82);
      ctx.lineTo(puerta + 184, top - 40);
      ctx.fill();
      ctx.fillStyle = crema;
      ctx.font = `bold 15px ${fuente}`;
      ctx.textAlign = "center";
      ctx.fillText("I.E. N° 2026", puerta + 75, top - 52);
      ctx.fillStyle = borde;
      ctx.fillRect(puerta - 26, top - 40, 22, alto + 40);
      ctx.fillRect(puerta + 154, top - 40, 22, alto + 40);
      ctx.fillStyle = "#24443f";
      ctx.fillRect(puerta - 4, top + 14, 158, alto - 14);
      ctx.strokeStyle = "#5f9a7e";
      ctx.lineWidth = 3;
      for (let i = 1; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(puerta - 4 + i * 20, top + 18);
        ctx.lineTo(puerta - 4 + i * 20, GROUND);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(puerta - 4, top + 60);
      ctx.lineTo(puerta + 154, top + 60);
      ctx.moveTo(puerta + 75, top + 14);
      ctx.lineTo(puerta + 75, GROUND);
      ctx.stroke();
      ctx.fillStyle = "#f2c75c";
      ctx.beginPath();
      ctx.arc(puerta + 75, top + 5, 7, 0, Math.PI * 2); // foco de la entrada
      ctx.fill();
    }

    // Escudo pintado + nombre del colegio en el muro
    const nombre = 640 - dist;
    if (enPantalla(nombre, 720)) {
      this._escudo(ctx, nombre + 40, top + 30, crema, rojo, borde);
      ctx.textAlign = "left";
      ctx.font = `bold 34px ${fuente}`;
      ctx.fillStyle = zocalo;
      ctx.fillText("I.E. EMBLEMÁTICA «SAN CUCHI»", nombre + 112, top + 72);
      ctx.fillStyle = crema;
      ctx.fillText("I.E. EMBLEMÁTICA «SAN CUCHI»", nombre + 110, top + 70);
      ctx.font = `italic 17px ${fuente}`;
      ctx.fillText("Juntos por una educación de calidad", nombre + 112, top + 98);
    }

    // Franja rojiblanca pintada y lema
    const franja = 1720 - dist;
    if (enPantalla(franja, 260)) {
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === 1 ? "#f4f1e8" : rojo;
        ctx.fillRect(franja + i * 50, top + 26, 50, 66);
      }
      ctx.textAlign = "left";
      ctx.fillStyle = crema;
      ctx.font = `bold 20px ${fuente}`;
      ctx.fillText("¡FIRMES Y FELICES", franja + 164, top + 52);
      ctx.fillText("POR LA UNIÓN!", franja + 164, top + 78);
    }

    // Grafiti de la promo saliente
    const promo = 2250 - dist;
    if (enPantalla(promo, 220)) {
      ctx.save();
      ctx.translate(promo + 100, top + 72);
      ctx.rotate(-0.08);
      ctx.textAlign = "center";
      ctx.font = `900 italic 36px ${fuente}`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = zocalo;
      ctx.strokeText("PROMO 2026", 0, 0);
      ctx.fillStyle = "#f2c75c";
      ctx.fillText("PROMO 2026", 0, 0);
      ctx.font = `bold 15px ${fuente}`;
      ctx.fillStyle = crema;
      ctx.fillText("★ los cuyes no se rinden ★", 0, 24);
      ctx.restore();
    }
    ctx.textAlign = "left";
  }

  // Escudo de colegio: blasón partido con un libro y una estrella
  _escudo(ctx, x, y, crema, rojo, borde) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 56, y);
    ctx.lineTo(x + 56, y + 40);
    ctx.quadraticCurveTo(x + 56, y + 66, x + 28, y + 76);
    ctx.quadraticCurveTo(x, y + 66, x, y + 40);
    ctx.closePath();
    ctx.fillStyle = crema;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = borde;
    ctx.stroke();
    ctx.fillStyle = rojo;
    ctx.fillRect(x + 4, y + 4, 48, 22);
    ctx.fillStyle = crema;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("★", x + 28, y + 21);
    ctx.fillStyle = borde; // libro abierto
    ctx.fillRect(x + 14, y + 36, 13, 18);
    ctx.fillRect(x + 29, y + 36, 13, 18);
  }

  // Luna con halo que respira, rayos suaves y cráteres
  _dibujarLuna(ctx, t) {
    const lx = 820,
      ly = 130,
      r = 28;
    const pulso = 1 + Math.sin(t * 1.6) * 0.08;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    // halo grande
    const halo = ctx.createRadialGradient(lx, ly, r * 0.6, lx, ly, r * 7 * pulso);
    if (halo) {
      halo.addColorStop(0, "rgba(255,244,200,0.6)");
      halo.addColorStop(0.2, "rgba(240,225,170,0.22)");
      halo.addColorStop(1, "rgba(200,190,150,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(lx - r * 7, ly - r * 7, r * 14, r * 14);
    }
    // rayos que giran despacio
    ctx.translate(lx, ly);
    ctx.rotate(t * 0.08);
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      const largo = r * (2.6 + Math.sin(t * 2 + i * 1.7) * 0.6);
      ctx.fillStyle = `rgba(255,240,190,${0.05 + 0.03 * Math.sin(t * 3 + i)})`;
      ctx.beginPath();
      ctx.moveTo(-4, r * 0.9);
      ctx.lineTo(0, largo);
      ctx.lineTo(4, r * 0.9);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "#f6f0d2";
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(190,180,140,0.45)";
    for (const [dx, dy, cr] of [[-9, -6, 6], [8, 7, 4], [6, -11, 3], [-4, 12, 3]]) {
      ctx.beginPath();
      ctx.arc(lx + dx, ly + dy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _dibujarNubes(ctx, t) {
    ctx.fillStyle = "rgba(16,12,24,0.82)";
    for (const n of this.nubes) {
      const x = ((n.x + t * n.vel) % (W + 300)) - 150;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * n.w * 0.25, n.y + (k % 2) * 8, n.w * 0.28, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Ventanas casi todas apagadas (algunas parpadean), rejas y pintas en la pared
  _edificioPeligroso(ctx, e, x, t) {
    const top = GROUND - e.h;
    e.ventanas.forEach(([wx, wy], i) => {
      const l = e.luces[i];
      let prendida = l < 0.3;
      if (l >= 0.3 && l < 0.38) prendida = Math.sin(t * 17 + i * 3) * Math.sin(t * 5 + i) > 0.15;
      ctx.fillStyle = prendida ? this.paleta.ventana : "#17141f";
      ctx.fillRect(x + wx, top + wy, 12, 16);
      if (e.rejas) {
        ctx.fillStyle = "rgba(10,8,16,0.85)";
        ctx.fillRect(x + wx + 3, top + wy, 2, 16);
        ctx.fillRect(x + wx + 7, top + wy, 2, 16);
        ctx.fillRect(x + wx, top + wy + 7, 12, 2);
      }
    });
    if (e.aviso) {
      // letrero de lata despintado, clavado alto en la fachada y medio en sombra
      const ax = x + e.w / 2 - 50,
        ay = top + 18;
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.translate(ax + 50, ay + 20);
      ctx.rotate(-0.05);
      ctx.fillStyle = "#b89a3a";
      ctx.fillRect(-50, -20, 100, 40);
      ctx.fillStyle = "rgba(60,30,20,0.35)"; // óxido
      ctx.fillRect(28, -20, 22, 14);
      ctx.fillRect(-50, 10, 30, 10);
      ctx.fillStyle = "#1a1420";
      ctx.textAlign = "center";
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText("VECINO ALERTA", 0, -5);
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText("ZONA DE ROBOS", 0, 10);
      ctx.restore();
    }
    if (e.pinta) {
      const pt = e.pinta;
      ctx.save();
      ctx.translate(x + pt.x, GROUND - pt.y);
      ctx.rotate(pt.giro);
      ctx.font = '900 italic 22px "Trebuchet MS", sans-serif';
      ctx.textAlign = "left";
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#0e0b14";
      ctx.strokeText(pt.txt, 0, 0);
      ctx.fillStyle = pt.color;
      ctx.fillText(pt.txt, 0, 0);
      ctx.restore();
    }
  }

  // Postes con focos de sodio (algunos malogrados), cables enredados, charcos y un letrero
  _dibujarPostes(ctx, dist, t) {
    const SEP = 520;
    const desde = Math.floor((dist - 200) / SEP) * SEP;
    for (let wx = desde; wx - dist < W + 200; wx += SEP) {
      const i = Math.round(wx / SEP);
      const x = wx - dist + 60;
      const hy = GROUND - 168;
      const malogrado = i % 3 === 1;
      const on = malogrado ? Math.sin(t * 23 + i) * Math.sin(t * 7.3 + i * 2) < 0.25 : true;
      const brillo = on ? 0.9 + Math.sin(t * 40 + i) * 0.05 : 0;

      // cables hacia el siguiente poste
      ctx.strokeStyle = "rgba(8,6,12,0.9)";
      ctx.lineWidth = 2;
      for (const [caida, dy] of [[46, 0], [70, 6], [30, 12]]) {
        ctx.beginPath();
        ctx.moveTo(x, hy - 8 + dy);
        ctx.quadraticCurveTo(x + SEP / 2, hy - 8 + dy + caida, x + SEP, hy - 8 + dy);
        ctx.stroke();
      }
      if (i % 2 === 0) {
        // nudo de cables colgando
        ctx.beginPath();
        ctx.arc(x + 140, hy + 34, 9, 0, Math.PI * 2);
        ctx.arc(x + 150, hy + 38, 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (brillo > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const cono = ctx.createLinearGradient(0, hy, 0, GROUND);
        if (cono) {
          cono.addColorStop(0, `rgba(255,180,80,${0.32 * brillo})`);
          cono.addColorStop(1, `rgba(255,150,60,${0.06 * brillo})`);
          ctx.fillStyle = cono;
          ctx.beginPath();
          ctx.moveTo(x + 22, hy + 4);
          ctx.lineTo(x + 34, hy + 4);
          ctx.lineTo(x + 110, GROUND);
          ctx.lineTo(x - 54, GROUND);
          ctx.fill();
        }
        // charco que refleja la luz
        ctx.fillStyle = `rgba(255,190,110,${0.18 * brillo})`;
        ctx.beginPath();
        ctx.ellipse(x + 28, GROUND + 26, 70, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // poste y foco
      ctx.fillStyle = "#14111c";
      ctx.fillRect(x - 3, hy - 10, 6, GROUND - hy + 10);
      ctx.fillRect(x, hy - 10, 30, 4);
      ctx.fillStyle = brillo > 0 ? "#ffd27a" : "#3a3446";
      ctx.fillRect(x + 20, hy - 6, 16, 8);
    }
  }

  // Se dibuja encima de todo (antes del HUD): oscuridad en los bordes y,
  // si el Zorro está cerca (cerca: 0..1), un latido rojo
  encima(ctx, t, cerca = 0) {
    if (!this.peligro) return;
    const vin = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 620);
    if (vin) {
      vin.addColorStop(0, "rgba(5,3,12,0)");
      vin.addColorStop(1, "rgba(5,3,12,0.75)");
      ctx.fillStyle = vin;
      ctx.fillRect(0, 0, W, H);
    }
    if (cerca > 0.4) {
      const fuerza = (cerca - 0.4) / 0.6;
      const rojo = ctx.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 620);
      if (rojo) {
        rojo.addColorStop(0, "rgba(200,20,30,0)");
        rojo.addColorStop(1, `rgba(200,20,30,${fuerza * (0.25 + 0.15 * Math.sin(t * 9))})`);
        ctx.fillStyle = rojo;
        ctx.fillRect(0, 0, W, H);
      }
    }
  }

  // t: segundos, solo para animar estrellas y luna
  draw(ctx, dist, t = 0) {
    const p = this.paleta;
    ctx.fillStyle = p.cielo;
    ctx.fillRect(0, 0, W, H);

    if (this.dia) {
      // cielo "panza de burro" de Lima: gris parejo, sin sol ni estrellas
      const gris = ctx.createLinearGradient(0, 0, 0, GROUND);
      if (gris) {
        gris.addColorStop(0, "#8f92a0");
        gris.addColorStop(1, "#c2bfba");
        ctx.fillStyle = gris;
        ctx.fillRect(0, 0, W, GROUND);
      }
    } else {
      this.estrellas.forEach(([sx, sy, s, fase], i) => {
        if (this.peligro && i % 3) return; // el smog tapa casi todas
        ctx.fillStyle = `rgba(255,250,225,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + fase))})`;
        ctx.fillRect(sx, sy, s, s);
      });
      this._dibujarLuna(ctx, t);
      if (this.peligro) this._dibujarNubes(ctx, t);
    }

    this._dibujarCerro(ctx, dist);

    const finColegio = this.colegioHasta > 0 ? this.colegioHasta - dist : -1e9;
    for (const capa of this.capas) {
      const off = -((dist * capa.vel) % TILE);
      for (let k = 0; k < 2; k++) {
        for (const e of capa.edificios) {
          const x = e.x + off + k * TILE;
          if (x > W || x + e.w < 0) continue;
          if (x + e.w < finColegio) continue; // detrás del colegio no hay ciudad
          ctx.fillStyle = capa.color;
          ctx.fillRect(x, GROUND - e.h, e.w, e.h);
          if (this.peligro) {
            this._edificioPeligroso(ctx, e, x, t);
            continue;
          }
          ctx.fillStyle = p.ventana;
          for (const [wx, wy] of e.ventanas)
            ctx.fillRect(x + wx, GROUND - e.h + wy, 12, 16);
        }
      }
    }

    if (this.via) this._dibujarVia(ctx, dist, t);

    if (this.peligro) {
      // smog rojizo pegado al suelo
      const smog = ctx.createLinearGradient(0, GROUND - 200, 0, GROUND);
      if (smog) {
        smog.addColorStop(0, "rgba(140,30,45,0)");
        smog.addColorStop(1, "rgba(140,30,45,0.28)");
        ctx.fillStyle = smog;
        ctx.fillRect(0, GROUND - 200, W, 200);
      }
    }

    ctx.fillStyle = p.suelo;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(0, GROUND, W, 4);
    const off2 = -(dist % 180);
    for (let x = off2; x < W; x += 180) ctx.fillRect(x, GROUND + 58, 90, 6);

    if (this.peligro) this._dibujarPostes(ctx, dist, t);
    if (this.via) this._dibujarPuentes(ctx, dist, t);

    if (this.colegioHasta > 0 && finColegio > 0) this._dibujarColegio(ctx, dist, t);
  }

  // ---------------- Vía Expresa ----------------
  // Muro de contención con avisos, el tráfico atracado y la barrera de concreto (en ese orden de atrás
  // hacia adelante). Los puentes peatonales se dibujan aparte, después del suelo.
  _dibujarVia(ctx, dist, t) {
    const muroTop = GROUND - 178,
      muroBase = GROUND - 48;

    // muro de contención (parallax intermedio)
    const om = dist * 0.55;
    ctx.fillStyle = "#454c6c";
    ctx.fillRect(0, muroTop, W, muroBase - muroTop);
    ctx.fillStyle = "#565e80"; // remate de arriba
    ctx.fillRect(0, muroTop, W, 9);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; // juntas entre paños
    for (let x = -(om % 120); x < W; x += 120) ctx.fillRect(x, muroTop + 9, 3, muroBase - muroTop - 9);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, muroTop + 60, W, 2);
    // baranda arriba del muro
    ctx.fillStyle = "#8e94ae";
    ctx.fillRect(0, muroTop - 16, W, 3);
    for (let x = -(om % 34); x < W; x += 34) ctx.fillRect(x, muroTop - 16, 3, 16);

    // avisos y pintas en el muro
    const AVISOS = [
      ["INKA CUY", "la bebida oficial del cuy", "#f2c75c", "#3a1d0a"],
      ["CHIFA EL DRAGÓN", "¡pida su arroz chaufa!", "#c8283c", "#fff6e0"],
      ["CUCHI 2030", "vote por el cuy", "#2f7a5a", "#f4f1e8"],
      ["CLASES DE CUMBIA", "llame ya: 999-CUMBIA", "#6a3fa0", "#ffe08a"],
      ["SE VENDE TERRENO", "con vista a la Vía Expresa", "#e8e2d0", "#2a2e3a"],
    ];
    const paso = 520;
    const i0 = Math.floor((om - 200) / paso);
    for (let i = i0; i * paso - om < W + 200; i++) {
      const x = i * paso - om + 120;
      const [titulo, sub, fondo, letra] = AVISOS[((i % AVISOS.length) + AVISOS.length) % AVISOS.length];
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(x + 4, muroTop + 26, 190, 64);
      ctx.fillStyle = fondo;
      ctx.fillRect(x, muroTop + 22, 190, 64);
      ctx.strokeStyle = "#14182e";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, muroTop + 22, 190, 64);
      ctx.fillStyle = letra;
      ctx.textAlign = "center";
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.fillText(titulo, x + 95, muroTop + 50);
      ctx.font = '12px "Trebuchet MS", sans-serif';
      ctx.fillText(sub, x + 95, muroTop + 70);
      // una pinta entre aviso y aviso
      if (i % 2 === 0) {
        ctx.save();
        ctx.translate(x + 300, muroTop + 70);
        ctx.rotate(-0.06);
        ctx.font = '900 italic 20px "Trebuchet MS", sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#14182e";
        ctx.strokeText("CUCHI ESTUVO AQUÍ", 0, 0);
        ctx.fillStyle = "#6fc3e8";
        ctx.fillText("CUCHI ESTUVO AQUÍ", 0, 0);
        ctx.restore();
      }
    }
    ctx.textAlign = "left";

    // carril de tráfico atracado (avanza poquito, a su ritmo)
    ctx.fillStyle = "#23262f";
    ctx.fillRect(0, muroBase, W, GROUND - muroBase);
    const ov = dist * 0.8;
    for (const v of this.vehiculos) {
      const avance = t * 14; // el tráfico apenas se mueve
      const x = ((((v.x + avance - ov) % VIA_LOOP) + VIA_LOOP) % VIA_LOOP) - 220;
      if (x > W + 20 || x + v.w < -20) continue;
      this._vehiculo(ctx, v, x, GROUND - 14, t);
    }

    // barrera de concreto entre el tráfico y la vereda de Cuchi
    ctx.fillStyle = "#7c8296";
    ctx.fillRect(0, GROUND - 16, W, 16);
    ctx.fillStyle = "#9aa0b6";
    ctx.fillRect(0, GROUND - 16, W, 4);
    ctx.fillStyle = "#f2c75c"; // ojos de gato
    for (let x = -(dist % 90); x < W; x += 90) ctx.fillRect(x + 40, GROUND - 9, 8, 4);
  }

  // Un vehículo del tráfico, con faros, luces de freno y algún bocinazo
  _vehiculo(ctx, v, x, piso, t) {
    const alto = { metro: 56, combi: 46, auto: 30, taxi: 30 }[v.tipo];
    const y = piso - alto;
    const cuerpo = { metro: "#c8283c", combi: "#e8e2d0", taxi: "#f2c75c" }[v.tipo] || v.color;
    const chico = v.tipo === "auto" || v.tipo === "taxi";
    ctx.fillStyle = "#14111c"; // ruedas
    ctx.beginPath();
    ctx.arc(x + v.w * 0.2, piso, 9, 0, Math.PI * 2);
    ctx.arc(x + v.w * 0.8, piso, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cuerpo;
    ctx.beginPath();
    if (chico) {
      // auto: cabina más chica arriba
      ctx.moveTo(x, piso - 4);
      ctx.lineTo(x, y + 14);
      ctx.lineTo(x + v.w * 0.22, y + 12);
      ctx.lineTo(x + v.w * 0.32, y);
      ctx.lineTo(x + v.w * 0.72, y);
      ctx.lineTo(x + v.w * 0.84, y + 12);
      ctx.lineTo(x + v.w, y + 14);
      ctx.lineTo(x + v.w, piso - 4);
    } else {
      ctx.moveTo(x, piso - 4);
      ctx.lineTo(x, y + 4);
      ctx.quadraticCurveTo(x, y, x + 6, y);
      ctx.lineTo(x + v.w - 10, y);
      ctx.quadraticCurveTo(x + v.w, y + 2, x + v.w, y + 16);
      ctx.lineTo(x + v.w, piso - 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#14182e";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ventanas (algunas con luz adentro)
    ctx.fillStyle = "#2a2e3a";
    if (chico) {
      ctx.fillRect(x + v.w * 0.34, y + 3, v.w * 0.16, 9);
      ctx.fillRect(x + v.w * 0.53, y + 3, v.w * 0.16, 9);
      if (v.tipo === "taxi") {
        ctx.fillStyle = "#14182e";
        ctx.font = 'bold 8px "Trebuchet MS", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("TAXI", x + v.w / 2, y + 22);
      }
    } else {
      const n = Math.floor((v.w - 30) / 24);
      for (let k = 0; k < n; k++) {
        ctx.fillStyle = (k + Math.floor(v.fase)) % 3 === 0 ? "#ffd27a" : "#2a2e3a";
        ctx.fillRect(x + 10 + k * 24, y + 7, 18, 14);
      }
      if (v.tipo === "metro") {
        ctx.fillStyle = "#f4f1e8";
        ctx.fillRect(x, y + 28, v.w, 6);
        ctx.fillStyle = "#14182e";
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("M", x + v.w - 22, y + 46);
      } else {
        ctx.fillStyle = "#c8283c";
        ctx.fillRect(x, y + 27, v.w, 4);
        ctx.fillStyle = "#2a5a8a";
        ctx.fillRect(x, y + 31, v.w, 3);
        ctx.fillStyle = "#f2c75c"; // letrero de ruta
        ctx.fillRect(x + 14, y - 8, v.w - 40, 8);
      }
    }
    ctx.textAlign = "left";

    // faros (adelante, a la derecha) y luces de freno que prenden y apagan con el "avanza-para"
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(255,230,150,0.55)";
    ctx.beginPath();
    ctx.ellipse(x + v.w + 10, piso - 12, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const freno = Math.sin(t * 1.3 + v.fase) > -0.2;
    ctx.fillStyle = freno ? "rgba(255,40,40,0.8)" : "rgba(120,20,20,0.6)";
    ctx.fillRect(x - 2, piso - 16, 5, 6);
    ctx.restore();

    // bocinazo de vez en cuando
    const b = (t * 0.35 + v.fase) % 4;
    if (b < 0.6) {
      ctx.save();
      ctx.translate(x + v.w / 2, y - 14);
      ctx.rotate(-0.12);
      ctx.fillStyle = `rgba(255,107,107,${1 - b / 0.6})`;
      ctx.font = '900 italic 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("¡PIII!", 0, 0);
      ctx.restore();
    }
  }

  // Puentes peatonales que cruzan la vía (van al ritmo de Cuchi), con gente y letreros azules
  _dibujarPuentes(ctx, dist, t) {
    const SEP = 1700,
      ancho = 340;
    const LETREROS = ["Salida Av. Grau ↗", "Javier Prado 2 km", "Plaza Grau ←", "Salida en 500 m ↗"];
    const desde = Math.floor((dist - ancho - 1300) / SEP);
    for (let i = desde; i * SEP + 900 - dist < W + 100; i++) {
      const x = i * SEP + 900 - dist;
      if (x + ancho < -40) continue;
      const tablero = 112;
      // columnas: bajan hasta detrás de la barrera
      ctx.fillStyle = "#3d4462";
      ctx.fillRect(x + 26, tablero + 26, 22, GROUND - 16 - tablero - 26);
      ctx.fillRect(x + ancho - 48, tablero + 26, 22, GROUND - 16 - tablero - 26);
      // tablero con baranda
      ctx.fillStyle = "#5d6585";
      ctx.fillRect(x, tablero, ancho, 26);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(x, tablero + 20, ancho, 6);
      ctx.fillStyle = "#8e94ae";
      ctx.fillRect(x, tablero - 18, ancho, 3);
      for (let k = 0; k <= ancho; k += 20) ctx.fillRect(x + k, tablero - 18, 2, 18);
      // gente cruzando el puente
      for (let k = 0; k < 3; k++) {
        const px = x + ((t * (18 + k * 7) + k * 110 + Math.abs(i) * 37) % (ancho - 30)) + 15;
        ctx.fillStyle = "#1b1f36";
        ctx.beginPath();
        ctx.arc(px, tablero - 22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - 3, tablero - 18, 6, 12);
      }
      // letrero azul colgado
      const lx = x + ancho / 2 - 90;
      ctx.fillStyle = "#14182e";
      ctx.fillRect(lx + 30, tablero + 26, 3, 10);
      ctx.fillRect(lx + 147, tablero + 26, 3, 10);
      ctx.fillStyle = "#1f5fa8";
      ctx.fillRect(lx, tablero + 36, 180, 38);
      ctx.strokeStyle = "#f4f1e8";
      ctx.lineWidth = 2;
      ctx.strokeRect(lx + 4, tablero + 40, 172, 30);
      ctx.fillStyle = "#f4f1e8";
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(LETREROS[((i % LETREROS.length) + LETREROS.length) % LETREROS.length], lx + 90, tablero + 61);
      ctx.textAlign = "left";
    }
  }
}
