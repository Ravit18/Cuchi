import { W, H, GROUND } from "./constants.js";

const TILE = 1920;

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

  _dibujarColegio(ctx, dist) {
    const p = this.paleta;
    const alto = 175;
    const muro = p.colegio || "#8a7a4a";
    const borde = p.colegioOscuro || "#5f5433";
    const fin = this.colegioHasta - dist; // borde derecho del muro en pantalla

    // El muro (vive en el mundo: se mueve al mismo ritmo que Cuchi)
    ctx.fillStyle = muro;
    ctx.fillRect(0, GROUND - alto, Math.min(W, fin), alto);
    ctx.fillStyle = borde;
    ctx.fillRect(0, GROUND - alto, Math.min(W, fin), 10);

    // Pilastras cada 180 px
    ctx.fillStyle = borde;
    const desde = Math.floor(dist / 180) * 180;
    for (let wx = desde; wx < this.colegioHasta; wx += 180) {
      const x = wx - dist;
      if (x > W) break;
      ctx.fillRect(x, GROUND - alto - 6, 18, alto + 6);
    }

    // Puerta reja de ingreso (al inicio del nivel)
    const puerta = 300 - dist;
    if (puerta > -120) {
      ctx.fillStyle = "#2e3b2e";
      ctx.fillRect(puerta, GROUND - 120, 120, 120);
      ctx.strokeStyle = "#7a8a6a";
      ctx.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(puerta + i * 20, GROUND - 118);
        ctx.lineTo(puerta + i * 20, GROUND);
        ctx.stroke();
      }
    }

    // Letrero del colegio
    const cartel = 900 - dist;
    if (cartel > -420 && cartel < W) {
      ctx.fillStyle = "#1d2440";
      ctx.fillRect(cartel, GROUND - alto - 44, 300, 40);
      ctx.strokeStyle = "#f2c75c";
      ctx.lineWidth = 2;
      ctx.strokeRect(cartel, GROUND - alto - 44, 300, 40);
      ctx.fillStyle = "#f2c75c";
      ctx.font = "bold 17px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("I.E. SAN CUCHI", cartel + 150, GROUND - alto - 18);
      ctx.textAlign = "left";
    }

    // Bandera peruana
    const bandera = 1500 - dist;
    if (bandera > -80 && bandera < W) {
      ctx.fillStyle = "#9a9a9a";
      ctx.fillRect(bandera, GROUND - alto - 90, 6, alto + 90);
      ctx.fillStyle = "#d92b2b";
      ctx.fillRect(bandera + 6, GROUND - alto - 88, 54, 30);
      ctx.fillStyle = "#f4f1e8";
      ctx.fillRect(bandera + 6 + 18, GROUND - alto - 88, 18, 30);
    }

    // Amanecer de ventanas iluminadas en el muro
    ctx.fillStyle = "#f2c75c";
    const win = 2100 - dist;
    for (let i = 0; i < 3; i++) {
      const x = win + i * 140;
      if (x > -60 && x < W) ctx.fillRect(x, GROUND - alto + 40, 46, 34);
    }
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

  // t: segundos, solo para animar estrellas y luna
  draw(ctx, dist, t = 0) {
    const p = this.paleta;
    ctx.fillStyle = p.cielo;
    ctx.fillRect(0, 0, W, H);

    for (const [sx, sy, s, fase] of this.estrellas) {
      ctx.fillStyle = `rgba(255,250,225,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + fase))})`;
      ctx.fillRect(sx, sy, s, s);
    }
    this._dibujarLuna(ctx, t);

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
          ctx.fillStyle = p.ventana;
          for (const [wx, wy] of e.ventanas)
            ctx.fillRect(x + wx, GROUND - e.h + wy, 12, 16);
        }
      }
    }

    ctx.fillStyle = p.suelo;
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(0, GROUND, W, 4);
    const off2 = -(dist % 180);
    for (let x = off2; x < W; x += 180) ctx.fillRect(x, GROUND + 58, 90, 6);

    if (this.colegioHasta > 0 && finColegio > 0) this._dibujarColegio(ctx, dist);
  }
}
