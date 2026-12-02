/* e-ciano — o céu, as constelações e os dois barquinhos.
   As memórias ficam em dados/memorias.js; aqui não precisa mexer pra adicionar estrelas.

   Controles
     céu inteiro:   ← → / A D  troca de constelação · ↑ / W / Enter entra
     constelação:   setas / WASD  andam de estrela em estrela · Enter abre · Esc volta
                    (↓ / S na estrela mais baixa também volta)
     memória:       ← → / A D  estrela anterior / próxima · Esc fecha
     toque:         deslize pro lado, toque pra entrar, toque na estrela pra ver, toque de novo pra abrir
*/
(() => {
  "use strict";

  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const cv = $("#ceu");
  const ctx = cv.getContext("2d");
  const barcosSvg = $("#barcos");
  const NS = "http://www.w3.org/2000/svg";

  const ESPACO = 1250;
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  /* Figuras-fantasma atrás de cada constelação (coordenadas das estrelas).
     Constelação nova sem figura aqui simplesmente fica sem desenho. */
  const FIGURAS = {
    "estrela-guia":
      "M0,-175 L16,-16 L175,0 L16,16 L0,175 L-16,16 L-175,0 L-16,-16 Z" +
      "M88,-88 L9,0 L88,88 L0,9 L-88,88 L-9,0 L-88,-88 L0,-9 Z" +
      "M122,0 A122,122 0 1 1 -122,0 A122,122 0 1 1 122,0 Z",
    "enemies-to-lovers":
      "M-270,160 L130,-210 M-250,175 L-292,138 M-240,150 L-208,124" +
      "M270,160 L-130,-210 M250,175 L292,138 M240,150 L208,124" +
      "M0,105 C-40,75 -215,-10 -190,-115 C-172,-185 -60,-195 0,-110 C60,-195 172,-185 190,-115 C215,-10 40,75 0,105 Z",
    "noites-de-slides":
      "M-275,-205 L275,-205 M-250,-185 L250,-185 L250,92 L-250,92 Z" +
      "M-170,40 L-95,-25 L-20,5 L70,-85 L165,-45" +
      "M0,92 L0,140 L-115,235 M0,140 L115,235 M0,140 L0,238",
    "pelas-lentes":
      "M-285,-120 L-150,-120 L-118,-178 L118,-178 L150,-120 L285,-120 Q305,-120 305,-100 L305,195 Q305,215 285,215 L-285,215 Q-305,215 -305,195 L-305,-100 Q-305,-120 -285,-120 Z" +
      "M140,15 A140,140 0 1 1 -140,15 A140,140 0 1 1 140,15 Z" +
      "M92,15 A92,92 0 1 1 -92,15 A92,92 0 1 1 92,15 Z" +
      "M205,-165 L262,-165 L262,-135 L205,-135 Z",
    "odisseia":
      "M-315,50 L315,50 L212,178 L-212,178 Z" +
      "M10,50 L10,-262 M10,-262 L66,-248 L10,-234" +
      "M24,-240 Q218,-122 202,22 L24,22 Z" +
      "M-4,-205 Q-192,-92 -188,22 L-4,22 Z" +
      "M-335,212 Q-285,192 -235,212 T-135,212 T-35,212 T65,212 T165,212 T265,212 T335,212",
    "marciano":
      "M-335,45 C-285,-55 -212,-58 -170,2 S-62,102 -10,42 S100,-58 160,2 S262,82 325,2" +
      "M-335,125 C-285,25 -212,22 -170,82 S-62,182 -10,122 S100,22 160,82 S262,162 325,82" +
      "M255,-170 A44,44 0 1 1 167,-170 A44,44 0 1 1 255,-170 Z" +
      "M135,-150 A80,22 -14 1 0 287,-190 A80,22 -14 1 0 135,-150 Z",
    "ceu-do-teto":
      "M-295,-8 L0,-255 L295,-8" +
      "M-238,-45 L-238,210 L238,210 L238,-45" +
      "M-48,210 L-48,108 Q0,70 48,108 L48,210" +
      "M118,28 L192,28 L192,102 L118,102 Z M155,28 L155,102 M118,65 L192,65" +
      "M150,-128 L150,-188 L196,-188 L196,-90"
  };

  /* ---------------- dados ---------------- */
  const consts = (window.CEU?.constelacoes || []).map((c, i) => {
    const estrelas = (c.estrelas || []).map((e, k) => ({ ...e, k, fase: Math.random() * 6.28, freq: 0.6 + Math.random() * 1.2 }));
    const xs = estrelas.map((e) => e.x), ys = estrelas.map((e) => e.y);
    let x0 = Math.min(...xs) - 70, x1 = Math.max(...xs) + 70, y0 = Math.min(...ys) - 70, y1 = Math.max(...ys) + 70;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    if (x1 - x0 < 460) { x0 = mx - 230; x1 = mx + 230; }
    if (y1 - y0 < 380) { y0 = my - 190; y1 = my + 190; }
    const porId = {};
    estrelas.forEach((e, k) => { porId[e.id] = k; });
    const lig = (c.ligacoes || []).map(([a, b]) => [porId[a], porId[b]]).filter(([a, b]) => {
      const ok = a !== undefined && b !== undefined;
      if (!ok) console.warn(`e-ciano: ligação com estrela que não existe em "${c.id}"`);
      return ok;
    });
    return {
      ...c, i, estrelas, lig,
      cx: i * ESPACO, cy: c.altura || 0,
      bb: { x0, x1, y0, y1 },
      fig: FIGURAS[c.id] ? new Path2D(FIGURAS[c.id]) : null,
      figA: 0, foco: 0, dim: 1, revela: 1, revelaT0: -1, ultSel: 0
    };
  });
  if (!consts.length) return;

  /* ---------------- estado ---------------- */
  let vw = 0, vh = 0, dpr = 1, horiz = 0, celular = false;
  let modo = "abertura";             // abertura | ceu | foco | memoria
  let atual = 0, sel = 0;
  const cam = { x: 0, y: 0, s: 0.5, ox: 0, oy: 0 };
  let tw = null;
  let camVx = 0, camXAnt = 0;
  const efeitos = [];
  let gradCeu, gradMar, neb, NW = 1, poeira = [], larguraPoeira = 1;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const agora = () => performance.now();

  function aleatorio(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------- sprites de luz ---------------- */
  function sprite(tam, desenho) {
    const c = document.createElement("canvas");
    c.width = c.height = tam;
    desenho(c.getContext("2d"), tam / 2);
    return c;
  }
  const brilho = sprite(128, (g, m) => {
    const r = g.createRadialGradient(m, m, 0, m, m, m);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.07, "rgba(235,246,255,.95)");
    r.addColorStop(0.2, "rgba(160,210,255,.38)");
    r.addColorStop(0.5, "rgba(90,150,255,.09)");
    r.addColorStop(1, "rgba(60,110,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, m * 2, m * 2);
  });
  const raios = sprite(256, (g, m) => {
    g.globalCompositeOperation = "lighter";
    const raio = (ang, comp, larg, a) => {
      g.save(); g.translate(m, m); g.rotate(ang);
      const lg = g.createLinearGradient(-comp, 0, comp, 0);
      lg.addColorStop(0, "rgba(160,210,255,0)");
      lg.addColorStop(0.5, `rgba(240,250,255,${a})`);
      lg.addColorStop(1, "rgba(160,210,255,0)");
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(-comp, 0); g.lineTo(0, -larg); g.lineTo(comp, 0); g.lineTo(0, larg); g.closePath(); g.fill();
      g.restore();
    };
    raio(0, m, 2.2, 0.95);
    raio(Math.PI / 2, m * 0.92, 2.2, 0.95);
    raio(Math.PI / 4, m * 0.42, 1.4, 0.45);
    raio(-Math.PI / 4, m * 0.42, 1.4, 0.45);
  });

  /* ---------------- medidas, nebulosa e poeira ---------------- */
  function medir() {
    vw = innerWidth; vh = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    celular = vw <= 760;
    horiz = Math.round(vh * (celular ? 0.70 : 0.72));
    document.documentElement.style.setProperty("--horizonte", `${horiz}px`);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    barcosSvg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);

    gradCeu = ctx.createLinearGradient(0, 0, 0, horiz);
    gradCeu.addColorStop(0, "#03050d");
    gradCeu.addColorStop(0.55, "#070d22");
    gradCeu.addColorStop(1, "#0f1d40");
    gradMar = ctx.createLinearGradient(0, horiz, 0, vh);
    gradMar.addColorStop(0, "#0a1630");
    gradMar.addColorStop(0.25, "#050b1a");
    gradMar.addColorStop(1, "#02040a");

    construirNebulosa();
    semearPoeira();
  }

  function construirNebulosa() {
    const rnd = aleatorio(20260810);
    NW = Math.round(Math.max(vw, 900) * 2.6);
    const NH = Math.max(200, horiz);
    neb = document.createElement("canvas");
    neb.width = NW; neb.height = NH;
    const g = neb.getContext("2d");
    const faixa = (x) => NH * (0.36 + 0.14 * Math.sin((x / NW) * Math.PI * 4 + 1.2) + 0.05 * Math.sin((x / NW) * Math.PI * 10));
    const nuvem = (x, y, r, cor, a) => {
      for (const dx of [0, -NW, NW]) {
        const xx = x + dx;
        if (xx + r < 0 || xx - r > NW) continue;
        const rg = g.createRadialGradient(xx, y, 0, xx, y, r);
        rg.addColorStop(0, `rgba(${cor},${a})`);
        rg.addColorStop(0.55, `rgba(${cor},${a * 0.35})`);
        rg.addColorStop(1, `rgba(${cor},0)`);
        g.fillStyle = rg;
        g.fillRect(xx - r, y - r, r * 2, r * 2);
      }
    };
    g.globalCompositeOperation = "lighter";
    const cores = ["58,105,205", "86,70,185", "36,140,185", "110,92,210", "48,82,170", "70,160,210"];
    const esc = NH / 700;
    for (let n = 0; n < 190; n++) {
      const x = rnd() * NW;
      const y = faixa(x) + (rnd() - 0.5) * NH * 0.6 * rnd();
      nuvem(x, y, (70 + rnd() * 280) * esc, cores[(rnd() * cores.length) | 0], 0.018 + rnd() * 0.05);
    }
    for (let n = 0; n < 14; n++) {
      const x = rnd() * NW;
      nuvem(x, faixa(x) + (rnd() - 0.5) * 80, (60 + rnd() * 120) * esc, "205,160,130", 0.012 + rnd() * 0.02);
    }
    // poeira da via láctea
    for (let n = 0; n < 5200; n++) {
      const x = rnd() * NW;
      const gss = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      const y = faixa(x) + gss * NH * 0.2;
      const a = 0.08 + rnd() * 0.45;
      g.fillStyle = rnd() > 0.8 ? `rgba(190,225,255,${a})` : `rgba(240,245,255,${a})`;
      const t = rnd() > 0.97 ? 1.6 : 0.9;
      g.fillRect(x, y, t, t);
    }
    // faixas escuras de poeira
    g.globalCompositeOperation = "destination-out";
    for (let n = 0; n < 70; n++) {
      const x = rnd() * NW;
      const y = faixa(x) + (rnd() - 0.5) * NH * 0.12;
      nuvem(x, y, (30 + rnd() * 110) * esc, "0,0,0", 0.18 + rnd() * 0.25);
    }
  }

  function semearPoeira() {
    larguraPoeira = vw * 1.6;
    const n = Math.round((larguraPoeira * horiz) / 2400);
    const rnd = aleatorio(31);
    poeira = Array.from({ length: n }, () => {
      const grande = rnd() > 0.94;
      return {
        x: rnd() * larguraPoeira,
        y: Math.pow(rnd(), 1.1) * horiz * 0.99,
        r: grande ? 0.9 + rnd() * 0.9 : 0.35 + rnd() * 0.6,
        a: 0.25 + rnd() * 0.6,
        f: 0.4 + rnd() * 1.8,
        p: rnd() * 6.28,
        az: rnd() > 0.8
      };
    });
  }

  /* ---------------- câmera ---------------- */
  function areaUtil() {
    const pb = $("#placa").getBoundingClientRect();
    const top = Math.max(pb.bottom + 18, vh * 0.16);
    const bottom = horiz - 22;
    return { top, bottom };
  }

  function enquadrar(c) {
    const { top, bottom } = areaUtil();
    const bw = c.bb.x1 - c.bb.x0, bh = c.bb.y1 - c.bb.y0;
    const W = vw * (celular ? 0.96 : 0.78), H = Math.max(120, bottom - top);
    const s = Math.min(W / bw, H / bh, celular ? 1.2 : 1.45);
    return { s, x: c.cx + (c.bb.x0 + c.bb.x1) / 2, y: c.cy + (c.bb.y0 + c.bb.y1) / 2, oy: (top + bottom) / 2 };
  }

  const larguraMemoria = () => Math.min(480, vw * 0.42) + 22;

  function alvoCamera() {
    const c = consts[atual];
    const f = enquadrar(c);
    if (modo === "abertura") return { x: f.x, y: f.y, s: f.s * 0.38, ox: vw / 2, oy: horiz * 0.3 };
    if (modo === "ceu") return { x: f.x, y: f.y, s: f.s * (celular ? 0.72 : 0.64), ox: vw / 2, oy: f.oy };
    if (modo === "foco") return { x: f.x, y: f.y, s: f.s, ox: vw / 2, oy: f.oy };
    const e = c.estrelas[sel];
    if (celular) return { x: c.cx + e.x, y: c.cy + e.y, s: f.s * 0.85, ox: vw / 2, oy: vh * 0.12 };
    return { x: c.cx + e.x, y: c.cy + e.y, s: f.s * 1.25, ox: (vw - larguraMemoria()) / 2, oy: f.oy };
  }

  function moverCamera({ imediato = false, dur = 1100, dolly = 0 } = {}) {
    const para = alvoCamera();
    if (imediato || quieto) { Object.assign(cam, para); tw = null; return; }
    tw = { de: { ...cam }, para, t0: agora(), dur, dolly };
  }

  /* ---------------- desenho ---------------- */
  const telaX = (wx) => cam.ox + (wx - cam.x) * cam.s;
  const telaY = (wy) => cam.oy + (wy - cam.y) * cam.s;

  function desenhar(t, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradCeu;
    ctx.fillRect(0, 0, vw, horiz);

    // nebulosa (duas profundidades)
    const base = cam.x * 0.62;
    ctx.globalCompositeOperation = "lighter";
    for (const [fator, alfa, deriva] of [[0.05, 0.75, 0.0025], [0.11, 0.55, 0.006]]) {
      let off = ((base * fator + t * deriva) % NW + NW) % NW;
      ctx.globalAlpha = alfa;
      ctx.drawImage(neb, -off, 0, NW, horiz);
      if (NW - off < vw) ctx.drawImage(neb, NW - off, 0, NW, horiz);
    }

    // poeira de estrelas (rastro quando a câmera corre)
    const offP = base * 0.2;
    const rastro = clamp(camVx * 0.22, -40, 40);
    ctx.globalCompositeOperation = "lighter";
    for (const s of poeira) {
      const x = (((s.x - offP) % larguraPoeira) + larguraPoeira) % larguraPoeira - (larguraPoeira - vw) / 2;
      if (x < -50 || x > vw + 50) continue;
      const brilhoT = quieto ? 1 : 0.6 + 0.4 * Math.sin(t * 0.001 * s.f + s.p);
      ctx.globalAlpha = s.a * brilhoT;
      ctx.fillStyle = s.az ? "#bfe3ff" : "#f2f6ff";
      if (Math.abs(rastro) > 1.5) {
        ctx.fillRect(Math.min(x, x + rastro * s.r), s.y - s.r / 2, Math.abs(rastro * s.r) + s.r, s.r);
      } else {
        ctx.fillRect(x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
    }

    const reflexos = [];
    for (const c of consts) desenharConstelacao(c, t, dt, reflexos);

    // efeitos (anéis e faíscas)
    desenharEfeitos(t);

    // mar
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradMar;
    ctx.fillRect(0, horiz, vw, vh - horiz);
    ctx.globalCompositeOperation = "lighter";
    const hg = ctx.createLinearGradient(0, horiz - 60, 0, horiz + 3);
    hg.addColorStop(0, "rgba(110,170,255,0)");
    hg.addColorStop(1, "rgba(130,190,255,.10)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = hg;
    ctx.fillRect(0, horiz - 60, vw, 63);
    ctx.fillStyle = "rgba(170,215,255,.22)";
    ctx.fillRect(0, horiz, vw, 1);

    // reflexo das estrelas na água
    for (const r of reflexos) {
      const ry = horiz + (horiz - r.y) * 0.2 + 6;
      if (ry > vh - 4) continue;
      const wob = quieto ? 0 : Math.sin(t * 0.0017 + r.y * 0.05) * 4;
      ctx.globalAlpha = r.a * 0.3;
      const w = r.tam * 1.6, h = r.tam * 0.28;
      ctx.drawImage(brilho, r.x + wob - w / 2, ry - h / 2, w, h);
    }
    // brilhos da água
    ctx.fillStyle = "#cfe9ff";
    for (let k = 0; k < 26; k++) {
      const y = horiz + 6 + k * k * 0.42;
      if (y > vh) break;
      const x = ((k * 197.3 + t * 0.012 * (1 + (k % 3))) % (vw + 200)) - 100;
      ctx.globalAlpha = 0.05 + 0.04 * Math.sin(t * 0.002 + k);
      ctx.fillRect(x, y, 30 + (k % 4) * 18, 1);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function desenharConstelacao(c, t, dt, reflexos) {
    const ehAtual = c.i === atual;
    const dentro = modo === "foco" || modo === "memoria";
    const k = 1 - Math.exp(-dt / 450);
    c.figA += ((ehAtual ? (dentro ? 1 : modo === "ceu" ? 0.55 : 0.3) : 0) - c.figA) * k;
    c.foco += ((ehAtual && dentro ? 1 : 0) - c.foco) * k;
    c.dim += ((ehAtual ? 1 : modo === "abertura" ? 0.75 : modo === "ceu" ? 0.42 : 0.12) - c.dim) * k;
    if (c.revelaT0 >= 0) {
      c.revela = quieto ? 1 : clamp((t - c.revelaT0) / 1500, 0, 1);
      if (c.revela >= 1) c.revelaT0 = -1;
    }

    const sx = telaX(c.cx), sy = telaY(c.cy);
    const alcance = 360 * cam.s;
    if (sx < -alcance - 60 || sx > vw + alcance + 60) return;

    // figura-fantasma
    if (c.fig && c.figA > 0.01) {
      const wob = quieto ? 0 : 1;
      ctx.save();
      ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (sx + Math.sin(t / 2300) * 2 * wob), dpr * (sy + Math.cos(t / 2900) * 2 * wob));
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      const a = c.figA * c.dim;
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(70,120,220,${0.03 * a})`;
      ctx.fill(c.fig, "evenodd");
      ctx.strokeStyle = `rgba(100,160,255,${0.06 * a})`; ctx.lineWidth = 12 / cam.s; ctx.stroke(c.fig);
      ctx.strokeStyle = `rgba(140,195,255,${0.1 * a})`; ctx.lineWidth = 4 / cam.s; ctx.stroke(c.fig);
      ctx.strokeStyle = `rgba(205,232,255,${0.2 * a})`; ctx.lineWidth = 1.1 / cam.s; ctx.stroke(c.fig);
      ctx.restore();
    }

    const n = c.estrelas.length;
    const pos = c.estrelas.map((e) => ({ x: sx + e.x * cam.s, y: sy + e.y * cam.s }));
    const acesoEm = (kk) => clamp((c.revela - kk / (n + 1)) * 5, 0, 1);

    // linhas
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const nL = c.lig.length;
    c.lig.forEach(([a, b], li) => {
      const A = c.estrelas[a], B = c.estrelas[b];
      const pa = pos[a], pb = pos[b];
      const dx = pb.x - pa.x, dy = pb.y - pa.y, d = Math.hypot(dx, dy) || 1;
      const gap = 9;
      if (d < gap * 2.5) return;
      const x1 = pa.x + (dx / d) * gap, y1 = pa.y + (dy / d) * gap;
      const x2 = pb.x - (dx / d) * gap, y2 = pb.y - (dy / d) * gap;
      const vivas = A.acesa && B.acesa;
      if (!vivas) {
        ctx.setLineDash([3, 7]);
        ctx.globalAlpha = (0.32 + 0.18 * c.foco) * c.dim;
        ctx.strokeStyle = "rgba(170,205,240,.9)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.setLineDash([]);
        return;
      }
      ctx.globalAlpha = 0.3 * c.dim;
      ctx.strokeStyle = "rgba(160,210,255,.9)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if (c.foco > 0.02) {
        const p = clamp((c.revela * (nL + 1.5) - li) / 1.5, 0, 1);
        if (p <= 0) return;
        const xe = x1 + (x2 - x1) * p, ye = y1 + (y2 - y1) * p;
        const pulso = quieto ? 1 : 0.85 + 0.15 * Math.sin(t * 0.0021 + li);
        for (const [lw, al, cor] of [[8, 0.07, "110,175,255"], [3, 0.3, "160,210,255"], [1.1, 0.85, "235,247,255"]]) {
          ctx.globalAlpha = al * c.foco * c.dim * pulso;
          ctx.strokeStyle = `rgb(${cor})`;
          ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(xe, ye); ctx.stroke();
        }
      }
    });

    // estrelas
    const escalaTam = clamp(0.75 + cam.s * 0.35, 0.8, 1.35) * (celular ? 0.9 : 1);
    c.estrelas.forEach((e, kk) => {
      const p = pos[kk];
      const ign = c.foco > 0.02 ? 0.4 + 0.6 * acesoEm(kk) : 1;
      if (c.foco > 0.02 && c.revelaT0 >= 0 && !e.acendeu && acesoEm(kk) >= 1) {
        e.acendeu = true;
        if (e.acesa) efeitos.push({ c, e, t0: t, tipo: "faisca" });
      }
      const escolhida = ehAtual && dentro && kk === sel;
      const tw2 = quieto ? 1 : 0.82 + 0.18 * Math.sin(t * 0.0021 * e.freq + e.fase);
      const R = (e.grande ? 1.3 : 1) * escalaTam * ign;
      ctx.globalCompositeOperation = "lighter";
      if (e.acesa) {
        const g = 54 * R * tw2 * (escolhida ? 1.45 : 1);
        ctx.globalAlpha = 0.95 * c.dim;
        ctx.drawImage(brilho, p.x - g / 2, p.y - g / 2, g, g);
        const r = 64 * R * tw2 * (escolhida ? 1.55 : 1);
        ctx.globalAlpha = 0.85 * c.dim;
        ctx.drawImage(raios, p.x - r / 2, p.y - r / 2, r, r);
        reflexos.push({ x: p.x, y: p.y, a: c.dim, tam: g });
      } else {
        const g = 26 * R * (escolhida ? 1.5 : 1);
        ctx.globalAlpha = 0.5 * c.dim;
        ctx.drawImage(brilho, p.x - g / 2, p.y - g / 2, g, g);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.55 * c.dim;
        ctx.strokeStyle = "#cfe0f2";
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 6.5 * R, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        reflexos.push({ x: p.x, y: p.y, a: c.dim * 0.4, tam: g });
      }
      if (escolhida) desenharMira(p.x, p.y, R, t);
      if (ehAtual) { e.sx = p.x; e.sy = p.y; }
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function desenharMira(x, y, R, t) {
    const rot = quieto ? 0 : t * 0.0009;
    const pul = quieto ? 0 : Math.sin(t * 0.003) * 1.5;
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "#7fe3ee";
    ctx.lineWidth = 1.3;
    const r1 = 17 * R + pul;
    ctx.globalAlpha = 0.85;
    for (let q = 0; q < 3; q++) {
      const a0 = rot + (q * Math.PI * 2) / 3;
      ctx.beginPath(); ctx.arc(x, y, r1, a0, a0 + 1.25); ctx.stroke();
    }
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r1 + 7, -rot * 0.6, -rot * 0.6 + Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.7;
    for (let q = 0; q < 4; q++) {
      const a = -rot * 0.6 + (q * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r1 + 4), y + Math.sin(a) * (r1 + 4));
      ctx.lineTo(x + Math.cos(a) * (r1 + 10), y + Math.sin(a) * (r1 + 10));
      ctx.stroke();
    }
  }

  function desenharEfeitos(t) {
    ctx.globalCompositeOperation = "lighter";
    for (let n = efeitos.length - 1; n >= 0; n--) {
      const f = efeitos[n];
      const dur = f.tipo === "anel" ? 750 : 900;
      const p = (t - f.t0) / dur;
      if (p >= 1) { efeitos.splice(n, 1); continue; }
      if (p < 0) continue;
      const x = telaX(f.c.cx + f.e.x), y = telaY(f.c.cy + f.e.y);
      const q = 1 - Math.pow(1 - p, 3);
      if (f.tipo === "anel") {
        ctx.globalAlpha = 0.75 * (1 - p);
        ctx.strokeStyle = "#bff2f8";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 8 + q * 46, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.5 * (1 - p);
        const g = 90 * (1 - p * 0.5);
        ctx.drawImage(brilho, x - g / 2, y - g / 2, g, g);
      } else {
        const g = 120 * (1 - p) + 20;
        ctx.globalAlpha = 0.6 * (1 - p);
        ctx.drawImage(brilho, x - g / 2, y - g / 2, g, g);
        ctx.fillStyle = "#e6f6ff";
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + f.e.fase;
          const d = 6 + q * 34;
          ctx.globalAlpha = 0.8 * (1 - p);
          ctx.fillRect(x + Math.cos(a) * d - 1, y + Math.sin(a) * d - 1, 2, 2);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- barquinhos ---------------- */
  const barcos = [
    { cor: "#7fe3ee", lado: -1, atraso: 900, fase: 0, dir: 1 },
    { cor: "#c7cdd8", lado: 1, atraso: 1250, fase: 1.9, dir: 1 }
  ];
  const ESCALA_MAR = 0.6;

  function construirBarcos() {
    const el = (tag, attrs, pai) => {
      const n = document.createElementNS(NS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      pai.appendChild(n);
      return n;
    };
    const defs = el("defs", {}, barcosSvg);
    defs.innerHTML = `<radialGradient id="lanterna"><stop offset="0" stop-color="#f0dba8" stop-opacity=".75"/><stop offset="1" stop-color="#f0dba8" stop-opacity="0"/></radialGradient>`;
    for (const b of barcos) {
      b.g = el("g", {}, barcosSvg);
      b.esteira = el("path", { d: "", stroke: "#a9d8ff", "stroke-opacity": ".3", "stroke-width": "1", fill: "none" }, b.g);
      b.balanco = el("g", {}, b.g);
      const desenho = `
        <path d="M-27,-2 Q0,1 27,-2 L18,8 Q0,10 -19,8 Z" fill="#081127" stroke="#c7d5e6" stroke-opacity=".75" stroke-width="1"/>
        <line x1="0" y1="-2" x2="0" y2="-46" stroke="#c7d5e6" stroke-opacity=".85" stroke-width="1"/>
        <path d="M2,-44 Q17,-24 24,-6 L2,-6 Z" fill="${b.cor}" fill-opacity=".9"/>
        <path d="M-2,-37 Q-12,-20 -17,-6 L-2,-6 Z" fill="${b.cor}" fill-opacity=".5"/>
        <path d="M0,-46 L9,-43 L0,-40" fill="${b.cor}" fill-opacity=".8"/>
        <circle cx="-21" cy="-7" r="10" fill="url(#lanterna)"/>
        <circle cx="-21" cy="-7" r="1.7" fill="#f0dba8"/>`;
      const reflexo = el("g", { transform: "translate(0 16) scale(1 -1)", opacity: ".16" }, b.balanco);
      reflexo.innerHTML = desenho;
      const corpo = el("g", {}, b.balanco);
      corpo.innerHTML = desenho;
    }
  }

  function centroAtual() {
    const c = consts[atual];
    return c.cx + (c.bb.x0 + c.bb.x1) / 2;
  }

  function moverBarcos(t, dt) {
    const escala = celular ? 0.78 : 1;
    const aguaY = horiz + (celular ? 16 : 20);
    for (const b of barcos) {
      const alvo = centroAtual() + (b.lado * 34) / ESCALA_MAR;
      const antes = b.x;
      b.x += (alvo - b.x) * (quieto ? 1 : 1 - Math.exp(-dt / b.atraso));
      const v = ((b.x - antes) * ESCALA_MAR) / Math.max(dt, 1) * 16;
      if (v > 0.06) b.dir = 1; else if (v < -0.06) b.dir = -1;
      const sx = cam.ox + (b.x - cam.x) * ESCALA_MAR;
      const bob = quieto ? 0 : Math.sin(t / 900 + b.fase) * 2.2;
      const incl = quieto ? 0 : Math.sin(t / 1150 + b.fase) * 2.4 - clamp(v * 0.8, -6, 6);
      b.g.setAttribute("transform", `translate(${sx.toFixed(1)} ${(aguaY + bob).toFixed(1)}) scale(${escala})`);
      b.balanco.setAttribute("transform", `scale(${b.dir} 1) rotate(${incl.toFixed(2)})`);
      const r = Math.min(Math.abs(v) * 14, 90);
      b.esteira.setAttribute("d", r > 2 ? `M${-24 * b.dir},8 L${(-24 - r) * b.dir},8` : "");
    }
  }

  /* ---------------- placa, HUD e dicas ---------------- */
  function contagem(c) {
    const a = c.estrelas.filter((e) => e.acesa).length;
    const p = c.estrelas.length - a;
    const partes = [];
    if (a) partes.push(`${a} ${a === 1 ? "acesa" : "acesas"}`);
    if (p) partes.push(`${p} por acender`);
    return partes.join("  ·  ");
  }

  let trocaPlaca;
  function atualizarPlaca() {
    const c = consts[atual];
    const placa = $("#placa");
    placa.classList.add("trocando");
    clearTimeout(trocaPlaca);
    trocaPlaca = setTimeout(() => {
      $("#placa-nome").textContent = c.nome;
      $("#placa-sub").textContent = c.sub || "";
      $("#placa-conta").textContent = contagem(c);
      placa.classList.remove("trocando");
    }, quieto ? 0 : 320);
  }

  function dataBonita(d) {
    if (!d) return "";
    const [y, m, dd] = String(d).split("-").map(Number);
    if (!y || !m || !dd) return String(d);
    return `${dd} ${MESES[m - 1]} ${y}`;
  }

  function metaDaEstrela(e, meta) {
    meta.textContent = "";
    if (e.acesa) {
      meta.textContent = dataBonita(e.data);
    } else {
      const s = document.createElement("span");
      s.className = "por-acender";
      s.textContent = "por acender";
      meta.appendChild(s);
    }
    if (e.quem) meta.append(`${meta.textContent ? "  ·  " : ""}${e.acesa ? "apresentou" : "apresenta"} ${e.quem}`);
  }

  const primeiroTexto = (e) => (Array.isArray(e.texto) ? e.texto[0] : e.texto) || "";

  function atualizarHud() {
    const c = consts[atual];
    const miolo = $("#hud-miolo");
    const meta = $("#hud-meta"), titulo = $("#hud-titulo"), texto = $("#hud-texto"), acao = $("#hud-acao");
    const ant = $("#hud-ant"), prox = $("#hud-prox");
    if (modo === "ceu" || modo === "abertura") {
      meta.textContent = `constelação ${atual + 1} de ${consts.length}`;
      titulo.textContent = "";
      texto.textContent = "";
      acao.textContent = "entrar";
      ant.disabled = atual === 0;
      prox.disabled = atual === consts.length - 1;
      ant.setAttribute("aria-label", consts[atual - 1] ? `Ir para ${consts[atual - 1].nome}` : "Anterior");
      prox.setAttribute("aria-label", consts[atual + 1] ? `Ir para ${consts[atual + 1].nome}` : "Próxima");
    } else {
      const e = c.estrelas[sel];
      metaDaEstrela(e, meta);
      titulo.textContent = e.titulo;
      texto.textContent = primeiroTexto(e);
      acao.textContent = "abrir memória";
      ant.disabled = sel === 0;
      prox.disabled = sel === c.estrelas.length - 1;
      ant.setAttribute("aria-label", "Estrela anterior");
      prox.setAttribute("aria-label", "Próxima estrela");
    }
    miolo.classList.remove("surge");
    void miolo.offsetWidth;
    miolo.classList.add("surge");
    atualizarDicas();
  }

  function atualizarDicas() {
    const d = $("#dicas");
    const kb = (s) => `<kbd>${s}</kbd>`;
    if (modo === "ceu") d.innerHTML = `${kb("←")}${kb("→")} ou ${kb("A")}${kb("D")} constelações<br>${kb("↑")} ${kb("W")} ${kb("Enter")} entrar`;
    else if (modo === "foco") d.innerHTML = `${kb("W")}${kb("A")}${kb("S")}${kb("D")} ou setas: estrelas<br>${kb("Enter")} abrir  ·  ${kb("Esc")} voltar`;
    else if (modo === "memoria") d.innerHTML = `${kb("A")}${kb("D")} ou ${kb("←")}${kb("→")} outra estrela<br>${kb("Esc")} fechar`;
    else d.innerHTML = "";
  }

  /* ---------------- modos e ações ---------------- */
  function setModo(m) {
    modo = m;
    body.classList.remove("modo-abertura", "modo-ceu", "modo-foco", "modo-memoria");
    body.classList.add(`modo-${m}`);
  }

  function marcarEndereco() {
    const c = consts[atual];
    let h = "";
    if (modo !== "abertura") h = `#${c.id}`;
    if (modo === "foco" || modo === "memoria") h += `/${c.estrelas[sel].id}`;
    try { history.replaceState(null, "", h || location.pathname + location.search); } catch (_) { /* file:// */ }
  }

  function tremer() {
    if (quieto || tw) return;
    const de = { ...cam };
    tw = { de, para: { ...de, x: de.x + 18 / cam.s }, t0: agora(), dur: 260, volta: true };
  }

  function girar(d) {
    const i = atual + d;
    if (i < 0 || i >= consts.length) { tremer(); return; }
    consts[atual].ultSel = sel;
    atual = i;
    sel = consts[atual].ultSel;
    atualizarPlaca();
    atualizarHud();
    moverCamera({ dur: 1350, dolly: 0.2 });
    marcarEndereco();
  }

  function focar() {
    const c = consts[atual];
    setModo("foco");
    sel = clamp(c.ultSel, 0, c.estrelas.length - 1);
    c.revela = 0;
    c.revelaT0 = agora() + 250;
    c.estrelas.forEach((e) => { e.acendeu = false; });
    moverCamera({ dur: 1100 });
    atualizarHud();
    marcarEndereco();
  }

  function desfocar() {
    consts[atual].ultSel = sel;
    if (modo === "memoria") fecharMemoria({ semCamera: true });
    setModo("ceu");
    moverCamera({ dur: 1000 });
    atualizarHud();
    marcarEndereco();
  }

  function selecionar(k, { efeito = true } = {}) {
    const c = consts[atual];
    if (k < 0 || k >= c.estrelas.length) { tremer(); return; }
    if (k === sel && modo !== "memoria") return;
    sel = k;
    c.ultSel = k;
    if (efeito) efeitos.push({ c, e: c.estrelas[k], t0: agora(), tipo: "anel" });
    if (modo === "memoria") { preencherMemoria(); moverCamera({ dur: 900 }); }
    atualizarHud();
    marcarEndereco();
  }

  // anda pra estrela mais próxima na direção pedida
  function mover(dx, dy) {
    const c = consts[atual];
    const o = c.estrelas[sel];
    let melhor = -1, nota = Infinity;
    c.estrelas.forEach((e, k) => {
      if (k === sel) return;
      const vx = e.x - o.x, vy = e.y - o.y, d = Math.hypot(vx, vy) || 1;
      const cos = (vx * dx + vy * dy) / d;
      if (cos < 0.3) return;
      const n = d * (1.7 - cos);
      if (n < nota) { nota = n; melhor = k; }
    });
    if (melhor >= 0) selecionar(melhor);
    else if (dy > 0) desfocar();
    else tremer();
  }

  function passo(d) { selecionar(sel + d); }

  /* ---------------- memória ---------------- */
  const memoria = $("#memoria");

  function preencherMemoria() {
    const c = consts[atual], e = c.estrelas[sel];
    $("#mem-eyebrow").textContent = c.nome;
    $("#mem-titulo").textContent = e.titulo;
    metaDaEstrela(e, $("#mem-data"));

    const corpo = $("#mem-corpo");
    corpo.textContent = "";
    const paragrafos = Array.isArray(e.texto) ? e.texto : e.texto ? [e.texto] : [];
    for (const t of paragrafos) {
      const p = document.createElement("p");
      p.textContent = t;
      corpo.appendChild(p);
    }

    const fotos = $("#mem-fotos");
    fotos.textContent = "";
    if (Array.isArray(e.fotos)) {
      if (!e.fotos.length) {
        const p = document.createElement("p");
        p.className = "por-revelar";
        p.textContent = "fotos por revelar";
        fotos.appendChild(p);
      }
      for (const f of e.fotos) {
        const b = document.createElement("button");
        b.type = "button";
        const img = document.createElement("img");
        img.src = f.src; img.alt = f.legenda || e.titulo; img.loading = "lazy";
        b.appendChild(img);
        b.addEventListener("click", () => abrirLupa(f, e));
        fotos.appendChild(b);
      }
    }

    const links = $("#mem-links");
    links.textContent = "";
    for (const l of e.links || []) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = l.url; a.target = "_blank"; a.rel = "noopener";
      a.textContent = `${l.texto || "link"} ↗`;
      li.appendChild(a);
      links.appendChild(li);
    }

    const ant = c.estrelas[sel - 1], prox = c.estrelas[sel + 1];
    const bA = $("#mem-ant"), bP = $("#mem-prox");
    bA.hidden = !ant; bP.hidden = !prox;
    bA.textContent = ant ? `‹ ${ant.titulo}` : "";
    bP.textContent = prox ? `${prox.titulo} ›` : "";
    memoria.scrollTop = 0;
  }

  function abrirMemoria() {
    setModo("memoria");
    preencherMemoria();
    if (memoria.hidden) {
      memoria.classList.add("fechada");
      memoria.hidden = false;
      void memoria.offsetWidth;
    }
    memoria.classList.remove("fechada");
    efeitos.push({ c: consts[atual], e: consts[atual].estrelas[sel], t0: agora(), tipo: "faisca" });
    moverCamera({ dur: 1000 });
    atualizarDicas();
    marcarEndereco();
    $("#mem-fechar").focus({ preventScroll: true });
  }

  function fecharMemoria({ semCamera = false } = {}) {
    memoria.classList.add("fechada");
    setTimeout(() => { if (modo !== "memoria") memoria.hidden = true; }, quieto ? 0 : 600);
    if (semCamera) return;
    setModo("foco");
    moverCamera({ dur: 900 });
    atualizarHud();
    marcarEndereco();
    cv.focus({ preventScroll: true });
  }

  function abrirLupa(f, e) {
    const lupa = $("#lupa");
    $("#lupa-img").src = f.src;
    $("#lupa-img").alt = f.legenda || e.titulo;
    $("#lupa-legenda").textContent = f.legenda || "";
    if (lupa.showModal) lupa.showModal();
  }
  $("#lupa").addEventListener("click", (ev) => { if (ev.target.id === "lupa" || ev.target.tagName === "IMG") $("#lupa").close(); });

  function zarpar() {
    if (modo !== "abertura") return;
    setModo("foco");
    atual = 0;
    const c = consts[0];
    sel = 0;
    c.revela = 0;
    c.revelaT0 = agora() + 900;
    c.estrelas.forEach((e) => { e.acendeu = false; });
    atualizarPlaca();
    atualizarHud();
    moverCamera({ dur: 2400 });
    marcarEndereco();
    cv.focus({ preventScroll: true });
  }

  /* ---------------- teclado ---------------- */
  const DIRECOES = {
    ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
    ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1]
  };

  document.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if ($("#lupa").open) return;
    const tecla = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    const dir = DIRECOES[tecla];
    const confirma = tecla === "Enter" || tecla === " " || tecla === "e";
    const volta = tecla === "Escape" || tecla === "Backspace" || tecla === "q";
    const ativo = document.activeElement;
    const emControle = ativo && (ativo.tagName === "BUTTON" || ativo.tagName === "A") && ativo.id !== "zarpar";
    if (confirma && emControle) return; // deixa o botão focado agir

    const usar = () => ev.preventDefault();
    if (modo === "abertura") {
      if (confirma || dir) { usar(); zarpar(); }
    } else if (modo === "ceu") {
      if (dir && dir[0]) { usar(); girar(dir[0]); }
      else if ((dir && dir[1] < 0) || confirma) { usar(); focar(); }
    } else if (modo === "foco") {
      if (dir) { usar(); mover(dir[0], dir[1]); }
      else if (confirma) { usar(); abrirMemoria(); }
      else if (volta) { usar(); desfocar(); }
    } else if (modo === "memoria") {
      if (dir && dir[0]) { usar(); passo(dir[0]); }
      else if (volta) { usar(); fecharMemoria(); }
    }
  });

  /* ---------------- mouse e toque ---------------- */
  function estrelaPerto(x, y, raio) {
    const c = consts[atual];
    let melhor = -1, dmin = raio;
    c.estrelas.forEach((e, k) => {
      if (e.sx === undefined) return;
      const d = Math.hypot(e.sx - x, e.sy - y);
      if (d < dmin) { dmin = d; melhor = k; }
    });
    return melhor;
  }

  function dentroDaAtual(x, y) {
    const c = consts[atual];
    const x0 = telaX(c.cx + c.bb.x0), x1 = telaX(c.cx + c.bb.x1);
    const y0 = telaY(c.cy + c.bb.y0), y1 = telaY(c.cy + c.bb.y1);
    return x > x0 && x < x1 && y > y0 && y < Math.min(y1, horiz);
  }

  let ptr = null;
  cv.addEventListener("pointerdown", (ev) => { ptr = { x: ev.clientX, y: ev.clientY, t: agora() }; });
  cv.addEventListener("pointermove", (ev) => {
    if (ev.pointerType !== "mouse" || ptr) return;
    let mao = false;
    if (modo === "foco") {
      const k = estrelaPerto(ev.clientX, ev.clientY, 30);
      if (k >= 0) { mao = true; if (k !== sel) selecionar(k); }
    } else if (modo === "ceu") {
      mao = dentroDaAtual(ev.clientX, ev.clientY);
    } else if (modo === "abertura") mao = true;
    cv.style.cursor = mao ? "pointer" : "default";
  });
  cv.addEventListener("pointerup", (ev) => {
    if (!ptr) return;
    const dx = ev.clientX - ptr.x, dy = ev.clientY - ptr.y, dt = agora() - ptr.t;
    ptr = null;
    const rapido = dt < 900;
    if (rapido && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      const d = dx < 0 ? 1 : -1;
      if (modo === "ceu") girar(d);
      else if (modo === "foco" || modo === "memoria") passo(d);
      return;
    }
    if (rapido && dy > 70 && Math.abs(dy) > Math.abs(dx) * 1.2 && modo === "foco") { desfocar(); return; }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) toque(ev.clientX, ev.clientY);
  });
  cv.addEventListener("pointercancel", () => { ptr = null; });

  function toque(x, y) {
    if (modo === "abertura") { zarpar(); return; }
    if (modo === "ceu") {
      if (dentroDaAtual(x, y)) focar();
      else if (x < vw * 0.3) girar(-1);
      else if (x > vw * 0.7) girar(1);
      return;
    }
    if (modo === "foco") {
      const k = estrelaPerto(x, y, celular ? 44 : 30);
      if (k < 0) return;
      if (k === sel) abrirMemoria(); else selecionar(k);
      return;
    }
    if (modo === "memoria") fecharMemoria();
  }

  let rodaAcum = 0, rodaPausa = 0;
  cv.addEventListener("wheel", (ev) => {
    if (modo !== "ceu" && modo !== "foco") return;
    ev.preventDefault();
    const t = agora();
    if (t < rodaPausa) return;
    rodaAcum += Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
    if (Math.abs(rodaAcum) > 60) {
      const d = Math.sign(rodaAcum);
      if (modo === "ceu") girar(d); else passo(d);
      rodaAcum = 0;
      rodaPausa = t + (modo === "ceu" ? 800 : 250);
    }
  }, { passive: false });

  /* ---------------- botões ---------------- */
  $("#hud-ant").addEventListener("click", () => { if (modo === "ceu") girar(-1); else passo(-1); });
  $("#hud-prox").addEventListener("click", () => { if (modo === "ceu") girar(1); else passo(1); });
  $("#hud-acao").addEventListener("click", () => { if (modo === "ceu") focar(); else if (modo === "foco") abrirMemoria(); });
  $("#hud-titulo").addEventListener("click", () => { if (modo === "foco") abrirMemoria(); });
  $("#voltar").addEventListener("click", () => { if (modo === "memoria") fecharMemoria(); else if (modo === "foco") desfocar(); });
  $("#mem-fechar").addEventListener("click", () => fecharMemoria());
  $("#mem-ant").addEventListener("click", () => passo(-1));
  $("#mem-prox").addEventListener("click", () => passo(1));
  $("#zarpar").addEventListener("click", zarpar);
  cv.tabIndex = 0;

  addEventListener("resize", () => { medir(); moverCamera({ imediato: true }); });

  addEventListener("hashchange", () => {
    const [cid, eid] = decodeURIComponent(location.hash.slice(1)).split("/");
    const i = consts.findIndex((c) => c.id === cid);
    if (i < 0 || (i === atual && (!eid || consts[i].estrelas[sel]?.id === eid))) return;
    irPara(i, eid);
  });

  function irPara(i, eid) {
    atual = i;
    const c = consts[i];
    const k = c.estrelas.findIndex((e) => e.id === eid);
    atualizarPlaca();
    if (k >= 0) {
      sel = k; c.ultSel = k;
      setModo("foco");
      c.revela = 1; c.revelaT0 = -1;
      abrirMemoria();
    } else {
      setModo("ceu");
      atualizarHud();
      moverCamera({ dur: 1200, dolly: 0.15 });
    }
  }

  /* ---------------- laço ---------------- */
  let tAnt = agora();
  function quadro(t) {
    const dt = clamp(t - tAnt, 0, 1000);
    tAnt = t;
    if (tw) {
      const p = clamp((t - tw.t0) / tw.dur, 0, 1);
      const k = tw.volta ? Math.sin(p * Math.PI) * (1 - p) * 2.2 : suave(p);
      for (const key in tw.para) cam[key] = tw.de[key] + (tw.para[key] - tw.de[key]) * k;
      if (tw.dolly) cam.s *= 1 - tw.dolly * Math.sin(Math.PI * p);
      if (p >= 1) { if (tw.volta) Object.assign(cam, tw.de); tw = null; }
    }
    const vx = ((cam.x - camXAnt) * cam.s) / Math.max(dt, 1) * 16;
    camXAnt = cam.x;
    camVx += (vx - camVx) * 0.3;
    desenhar(t, dt);
    moverBarcos(t, dt);
    requestAnimationFrame(quadro);
  }

  /* ---------------- começar ---------------- */
  medir();
  construirBarcos();

  const [cid, eid] = decodeURIComponent(location.hash.slice(1)).split("/");
  const inicial = consts.findIndex((c) => c.id === cid);
  if (inicial >= 0) {
    const ab = $("#abertura");
    ab.style.transition = "none";
    ab.hidden = true;
    atual = inicial;
    setModo("ceu");
    atualizarPlaca();
    atualizarHud();
    const k = consts[inicial].estrelas.findIndex((e) => e.id === eid);
    if (k >= 0) {
      sel = k; consts[inicial].ultSel = k;
      setModo("foco");
      atualizarHud();
    }
    moverCamera({ imediato: true });
  } else {
    setModo("abertura");
    atualizarPlaca();
    atualizarHud();
    moverCamera({ imediato: true });
    $("#zarpar").focus({ preventScroll: true });
  }
  camXAnt = cam.x;
  barcos.forEach((b, n) => {
    b.x = inicial >= 0 ? centroAtual() + (b.lado * 34) / ESCALA_MAR : centroAtual() - (vw * 0.75 + n * 70) / ESCALA_MAR;
  });
  requestAnimationFrame(quadro);
})();
