/* e-ciano — o céu, as constelações e os dois barquinhos.
   As memórias ficam em dados/memorias.js; aqui não precisa mexer pra adicionar estrelas.

   Controles
     céu inteiro:   ← → / A D  troca de constelação · ↑ / W / Enter entra
     constelação:   ← → / A D  memória anterior / próxima, na ordem, passando de uma constelação pra outra
                    ↑ / W / Enter abre a memória · ↓ / S / Esc volta pro céu inteiro
     memória:       ← → / A D  memória anterior / próxima · ↓ / S / Esc fecha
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

  /* Figuras atrás de cada constelação (mesmas coordenadas das estrelas).
     Viram fumaça colorida e um traço fino. Constelação sem figura fica só com a névoa. */
  const FIGURAS = {
    "estrela-guia": {
      d: "M0,-175 L16,-16 L175,0 L16,16 L0,175 L-16,16 L-175,0 L-16,-16 Z" +
         "M88,-88 L9,0 L88,88 L0,9 L-88,88 L-9,0 L-88,-88 L0,-9 Z" +
         "M122,0 A122,122 0 1 1 -122,0 A122,122 0 1 1 122,0 Z"
    },
    "enemies-to-lovers": {
      // a teoria da ferradura: do centro (no alto) as pontas descem e quase se tocam embaixo.
      // cada estrela é uma posição: as memórias andam da extrema esquerda até a extrema direita
      d: "M-92,220 A270,255 0 1 1 92,220 L72,163 A210,195 0 1 0 -72,163 Z" +
         // marquinhas de régua em cada posição
         "M-94,226 L-99,239 M-264,56 L-278,60 M-221,-176 L-232,-185 M0,-281 L0,-295" +
         "M221,-176 L232,-185 M264,56 L278,60 M94,226 L99,239",
      // onde as pontas se encontram
      coracao: "M0,180 C-6,168 -24,168 -24,184 C-24,198 -10,206 0,218 C10,206 24,198 24,184 C24,168 6,168 0,180 Z",
      rotulos: [
        { t: "centro", x: 0, y: -200, p: true },
        { t: "centro-esquerda", x: -128, y: -112 },
        { t: "centro-direita", x: 128, y: -112 },
        { t: "esquerda", x: -160, y: 48, p: true },
        { t: "direita", x: 160, y: 48, p: true },
        { t: "extrema esquerda", x: -74, y: 246, a: "end" },
        { t: "extrema direita", x: 74, y: 246, a: "start" }
      ]
    },
    "noites-de-slides": {
      d: "M-275,-205 L275,-205 M-250,-185 L250,-185 L250,92 L-250,92 Z" +
         "M-170,40 L-95,-25 L-20,5 L70,-85 L165,-45" +
         "M0,92 L0,140 L-115,235 M0,140 L115,235 M0,140 L0,238"
    },
    "pelas-lentes": {
      d: "M-285,-120 L-150,-120 L-118,-178 L118,-178 L150,-120 L285,-120 Q305,-120 305,-100 L305,195 Q305,215 285,215 L-285,215 Q-305,215 -305,195 L-305,-100 Q-305,-120 -285,-120 Z" +
         "M140,15 A140,140 0 1 1 -140,15 A140,140 0 1 1 140,15 Z" +
         "M92,15 A92,92 0 1 1 -92,15 A92,92 0 1 1 92,15 Z" +
         "M205,-165 L262,-165 L262,-135 L205,-135 Z"
    },
    "odisseia": {
      d: "M-315,50 L315,50 L212,178 L-212,178 Z" +
         "M10,50 L10,-262 M10,-262 L66,-248 L10,-234" +
         "M24,-240 Q218,-122 202,22 L24,22 Z" +
         "M-4,-205 Q-192,-92 -188,22 L-4,22 Z" +
         "M-335,212 Q-285,192 -235,212 T-135,212 T-35,212 T65,212 T165,212 T265,212 T335,212"
    },
    "viciano": {
      d: "M-335,45 C-285,-55 -212,-58 -170,2 S-62,102 -10,42 S100,-58 160,2 S262,82 325,2" +
         "M-335,125 C-285,25 -212,22 -170,82 S-62,182 -10,122 S100,22 160,82 S262,162 325,82" +
         "M255,-170 A44,44 0 1 1 167,-170 A44,44 0 1 1 255,-170 Z" +
         "M135,-150 A80,22 -14 1 0 287,-190 A80,22 -14 1 0 135,-150 Z"
    },
    "hestia": {
      d: "M-295,-8 L0,-255 L295,-8" +
         "M-238,-45 L-238,210 L238,210 L238,-45" +
         "M-48,210 L-48,108 Q0,70 48,108 L48,210" +
         "M118,28 L192,28 L192,102 L118,102 Z M155,28 L155,102 M118,65 L192,65" +
         "M150,-128 L150,-188 L196,-188 L196,-90"
    }
  };

  // a cor da névoa de cada constelação
  const CORES = {
    "estrela-guia": ["232,204,160", "196,176,232", "250,226,190"],
    "enemies-to-lovers": ["214,92,126", "164,84,176", "238,146,156"],
    "noites-de-slides": ["72,172,196", "64,124,206", "120,200,210"],
    "pelas-lentes": ["154,112,214", "112,92,196", "204,154,226"],
    "odisseia": ["52,150,172", "42,112,166", "96,192,194"],
    "viciano": ["214,112,72", "184,86,64", "84,180,204"],
    "hestia": ["92,192,124", "62,152,112", "156,212,142"]
  };
  const CORES_EXTRAS = [["200,150,220", "150,120,210"], ["90,180,200", "70,130,210"], ["220,140,110", "190,100,140"], ["110,200,150", "80,160,140"]];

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
    const fig = FIGURAS[c.id];
    return {
      ...c, i, estrelas, lig,
      cx: i * ESPACO, cy: c.altura || 0,
      bb: { x0, x1, y0, y1 },
      fig: fig ? new Path2D(fig.d) : null,
      rotulos: fig?.rotulos || [],
      coracao: fig?.coracao ? new Path2D(fig.coracao) : null,
      bloq: !!c.bloqueada,
      cores: CORES[c.id] || CORES_EXTRAS[i % CORES_EXTRAS.length],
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
  const semente = (s) => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 7);

  /* ---------------- brilho de estrela ---------------- */
  const brilho = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.06, "rgba(255,252,244,.9)");
    r.addColorStop(0.18, "rgba(255,240,225,.32)");
    r.addColorStop(0.45, "rgba(210,215,255,.07)");
    r.addColorStop(1, "rgba(200,210,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return c;
  })();

  /* ---------------- névoa de cada constelação ---------------- */
  function construirNuvem(c) {
    const K = 0.7;
    const pad = 240;
    const x0 = c.bb.x0 - pad, y0 = c.bb.y0 - pad;
    const w = c.bb.x1 - c.bb.x0 + pad * 2, h = c.bb.y1 - c.bb.y0 + pad * 2;
    const tela = document.createElement("canvas");
    tela.width = Math.ceil(w * K); tela.height = Math.ceil(h * K);
    const g = tela.getContext("2d");
    g.setTransform(K, 0, 0, K, -x0 * K, -y0 * K);
    const rnd = aleatorio(semente(c.id));
    const cor = () => c.cores[(rnd() * c.cores.length) | 0];
    const bw = c.bb.x1 - c.bb.x0, bh = c.bb.y1 - c.bb.y0;
    const bolha = (x, y, r, rgb, a) => {
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${rgb},${a})`);
      rg.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`);
      rg.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    g.globalCompositeOperation = "lighter";
    for (let k = 0; k < 46; k++) {
      bolha(c.bb.x0 + rnd() * bw, c.bb.y0 + rnd() * bh, 60 + rnd() * 190, cor(), 0.02 + rnd() * 0.035);
    }
    for (const e of c.estrelas) {
      for (let k = 0; k < 4; k++) bolha(e.x + (rnd() - 0.5) * 170, e.y + (rnd() - 0.5) * 170, 50 + rnd() * 130, cor(), 0.03 + rnd() * 0.04);
    }
    if (c.fig) {
      g.lineJoin = "round"; g.lineCap = "round";
      for (const [lw, a] of [[130, 0.02], [80, 0.026], [44, 0.03], [20, 0.022]]) {
        g.strokeStyle = `rgba(${c.cores[0]},${a})`;
        g.lineWidth = lw;
        g.stroke(c.fig);
      }
    }
    // fiapos escuros pra virar fumaça e não mancha
    g.globalCompositeOperation = "destination-out";
    for (let k = 0; k < 70; k++) {
      bolha(c.bb.x0 - 60 + rnd() * (bw + 120), c.bb.y0 - 60 + rnd() * (bh + 120), 16 + rnd() * 60, "0,0,0", 0.25 + rnd() * 0.4);
    }
    // poeirinha de estrelas dentro da névoa
    g.globalCompositeOperation = "lighter";
    for (let k = 0; k < 320; k++) {
      const gx = (rnd() + rnd() + rnd() - 1.5) / 1.5, gy = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      const x = (c.bb.x0 + c.bb.x1) / 2 + gx * bw * 0.7, y = (c.bb.y0 + c.bb.y1) / 2 + gy * bh * 0.7;
      g.fillStyle = `rgba(255,250,240,${0.12 + rnd() * 0.5})`;
      const t = rnd() > 0.95 ? 2.2 : 1.3;
      g.fillRect(x, y, t, t);
    }
    c.nuvem = { tela, x0, y0, w, h };
  }

  /* ---------------- medidas, céu de fundo e poeira ---------------- */
  function medir() {
    vw = innerWidth; vh = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    celular = vw <= 760;
    horiz = Math.round(vh * (celular ? 0.70 : 0.72));
    document.documentElement.style.setProperty("--horizonte", `${horiz}px`);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    barcosSvg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);

    gradCeu = ctx.createLinearGradient(0, 0, 0, horiz);
    gradCeu.addColorStop(0, "#04050a");
    gradCeu.addColorStop(0.6, "#080b16");
    gradCeu.addColorStop(1, "#161d30");
    gradMar = ctx.createLinearGradient(0, horiz, 0, vh);
    gradMar.addColorStop(0, "#0d1324");
    gradMar.addColorStop(0.3, "#070a14");
    gradMar.addColorStop(1, "#030409");

    construirFundo();
    semearPoeira();
  }

  function construirFundo() {
    const rnd = aleatorio(20260810);
    NW = Math.round(Math.max(vw, 900) * 2.6);
    const NH = Math.max(200, horiz);
    neb = document.createElement("canvas");
    neb.width = NW; neb.height = NH;
    const g = neb.getContext("2d");
    const faixa = (x) => NH * (0.42 + 0.12 * Math.sin((x / NW) * Math.PI * 4 + 1.2));
    const nuvem = (x, y, r, cor, a) => {
      for (const dx of [0, -NW, NW]) {
        const xx = x + dx;
        if (xx + r < 0 || xx - r > NW) continue;
        const rg = g.createRadialGradient(xx, y, 0, xx, y, r);
        rg.addColorStop(0, `rgba(${cor},${a})`);
        rg.addColorStop(1, `rgba(${cor},0)`);
        g.fillStyle = rg;
        g.fillRect(xx - r, y - r, r * 2, r * 2);
      }
    };
    g.globalCompositeOperation = "lighter";
    const cores = ["120,130,170", "150,130,170", "110,140,160", "170,150,150"];
    const esc = NH / 700;
    for (let n = 0; n < 110; n++) {
      const x = rnd() * NW;
      nuvem(x, faixa(x) + (rnd() - 0.5) * NH * 0.4 * rnd(), (80 + rnd() * 240) * esc, cores[(rnd() * cores.length) | 0], 0.01 + rnd() * 0.022);
    }
    for (let n = 0; n < 4200; n++) {
      const x = rnd() * NW;
      const gss = (rnd() + rnd() + rnd() - 1.5) / 1.5;
      g.fillStyle = `rgba(245,242,235,${0.06 + rnd() * 0.32})`;
      g.fillRect(x, faixa(x) + gss * NH * 0.16, 0.9, 0.9);
    }
    g.globalCompositeOperation = "destination-out";
    for (let n = 0; n < 60; n++) {
      const x = rnd() * NW;
      nuvem(x, faixa(x) + (rnd() - 0.5) * NH * 0.1, (30 + rnd() * 100) * esc, "0,0,0", 0.2 + rnd() * 0.25);
    }
  }

  function semearPoeira() {
    larguraPoeira = vw * 1.6;
    const n = Math.round((larguraPoeira * horiz) / 2200);
    const rnd = aleatorio(31);
    poeira = Array.from({ length: n }, () => ({
      x: rnd() * larguraPoeira,
      y: Math.pow(rnd(), 1.1) * horiz * 0.99,
      r: rnd() > 0.95 ? 0.8 + rnd() * 0.7 : 0.3 + rnd() * 0.5,
      a: 0.25 + rnd() * 0.6,
      f: 0.4 + rnd() * 1.8,
      p: rnd() * 6.28,
      quente: rnd() > 0.85
    }));
  }

  /* ---------------- câmera ---------------- */
  function areaUtil() {
    const pb = $("#placa").getBoundingClientRect();
    return { top: Math.max(pb.bottom + 18, vh * 0.16), bottom: horiz - 22 };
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
    return { x: c.cx + e.x, y: c.cy + e.y, s: f.s * 1.2, ox: (vw - larguraMemoria()) / 2, oy: f.oy };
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

    // via láctea ao fundo
    const base = cam.x * 0.62;
    ctx.globalCompositeOperation = "lighter";
    const off = ((base * 0.06 + t * 0.002) % NW + NW) % NW;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(neb, -off, 0, NW, horiz);
    if (NW - off < vw) ctx.drawImage(neb, NW - off, 0, NW, horiz);

    // estrelinhas do fundo
    const offP = base * 0.18;
    for (const s of poeira) {
      const x = (((s.x - offP) % larguraPoeira) + larguraPoeira) % larguraPoeira - (larguraPoeira - vw) / 2;
      if (x < -4 || x > vw + 4) continue;
      ctx.globalAlpha = s.a * (quieto ? 1 : 0.55 + 0.45 * Math.sin(t * 0.001 * s.f + s.p));
      ctx.fillStyle = s.quente ? "#fff0dc" : "#eef2ff";
      ctx.fillRect(x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }

    // névoas primeiro, estrelas por cima de todas
    for (const c of consts) atualizarConstelacao(c, t, dt);
    for (const c of consts) desenharNevoa(c, t);
    const reflexos = [];
    for (const c of consts) desenharConstelacao(c, t, reflexos);
    desenharEfeitos(t);

    // mar
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradMar;
    ctx.fillRect(0, horiz, vw, vh - horiz);
    ctx.globalCompositeOperation = "lighter";
    const hg = ctx.createLinearGradient(0, horiz - 90, 0, horiz + 2);
    hg.addColorStop(0, "rgba(150,160,200,0)");
    hg.addColorStop(1, "rgba(160,170,210,.10)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, horiz - 90, vw, 92);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "rgba(200,210,235,.5)";
    ctx.fillRect(0, horiz, vw, 1);

    for (const r of reflexos) {
      const ry = horiz + (horiz - r.y) * 0.2 + 6;
      if (ry > vh - 4) continue;
      const wob = quieto ? 0 : Math.sin(t * 0.0017 + r.y * 0.05) * 4;
      ctx.globalAlpha = r.a * 0.32;
      const w = r.tam * 1.7, h = r.tam * 0.3;
      ctx.drawImage(brilho, r.x + wob - w / 2, ry - h / 2, w, h);
    }
    ctx.fillStyle = "#e8ecf6";
    for (let k = 0; k < 26; k++) {
      const y = horiz + 6 + k * k * 0.42;
      if (y > vh) break;
      const x = ((k * 197.3 + t * 0.012 * (1 + (k % 3))) % (vw + 200)) - 100;
      ctx.globalAlpha = 0.04 + 0.03 * Math.sin(t * 0.002 + k);
      ctx.fillRect(x, y, 30 + (k % 4) * 18, 1);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function atualizarConstelacao(c, t, dt) {
    const ehAtual = c.i === atual;
    const dentro = modo === "foco" || modo === "memoria";
    const k = 1 - Math.exp(-dt / 500);
    c.figA += ((ehAtual ? (dentro ? 1 : modo === "ceu" ? 0.5 : 0.25) : 0) - c.figA) * k;
    c.foco += ((ehAtual && dentro ? 1 : 0) - c.foco) * k;
    c.dim += ((ehAtual ? 1 : modo === "abertura" ? 0.8 : modo === "ceu" ? 0.5 : 0.18) * (c.bloq ? 0.5 : 1) - c.dim) * k;
    if (c.revelaT0 >= 0) {
      c.revela = quieto ? 1 : clamp((t - c.revelaT0) / 1600, 0, 1);
      if (c.revela >= 1) c.revelaT0 = -1;
    }
    c.visivel = Math.abs(telaX(c.cx) - vw / 2) < vw / 2 + 520 * cam.s;
  }

  function desenharNevoa(c, t) {
    if (!c.visivel) return;
    if (!c.nuvem) construirNuvem(c);
    const n = c.nuvem;
    const resp = quieto ? 1 : 0.92 + 0.08 * Math.sin(t * 0.0006 + c.i);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = (0.45 + 0.55 * c.dim) * resp * (c.i === atual ? 1 : 0.7) * (c.bloq ? 0.45 : 1);
    ctx.drawImage(n.tela, telaX(c.cx + n.x0), telaY(c.cy + n.y0), n.w * cam.s, n.h * cam.s);

    if (c.fig && c.figA > 0.01) {
      ctx.save();
      ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * telaX(c.cx), dpr * telaY(c.cy));
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(${c.cores[2] || c.cores[0]},1)`;
      ctx.globalAlpha = 0.035 * c.figA;
      ctx.lineWidth = 4 / cam.s; ctx.stroke(c.fig);
      ctx.strokeStyle = "rgba(255,248,240,1)";
      ctx.globalAlpha = 0.15 * c.figA;
      ctx.lineWidth = 1 / cam.s; ctx.stroke(c.fig);
      if (c.coracao) {
        ctx.fillStyle = `rgba(${c.cores[2] || c.cores[0]},1)`;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.22 * c.figA;
        ctx.fill(c.coracao);
        ctx.strokeStyle = "rgba(255,240,244,1)";
        ctx.globalAlpha = 0.6 * c.figA;
        ctx.lineWidth = 1.2 / cam.s;
        ctx.stroke(c.coracao);
      }
      if (c.rotulos.length && c.foco > 0.05) {
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#f3ecf2";
        ctx.textBaseline = "middle";
        for (const r of c.rotulos) {
          // os principais (esquerda, centro, direita) maiores e mais claros
          const tam = r.p ? (celular ? 13 : 16) : (celular ? 10 : 12);
          ctx.font = `italic ${r.p ? 400 : 300} ${tam / cam.s}px Spectral, Georgia, serif`;
          ctx.globalAlpha = (r.p ? 0.7 : 0.42) * c.foco;
          ctx.textAlign = r.a || "center";
          ctx.fillText(r.t, r.x, r.y);
        }
      }
      ctx.restore();
    }
  }

  function desenharConstelacao(c, t, reflexos) {
    if (!c.visivel) return;
    const ehAtual = c.i === atual;
    const dentro = modo === "foco" || modo === "memoria";
    const sx = telaX(c.cx), sy = telaY(c.cy);
    const n = c.estrelas.length;
    const pos = c.estrelas.map((e) => ({ x: sx + e.x * cam.s, y: sy + e.y * cam.s }));
    const acesoEm = (kk) => clamp((c.revela - kk / (n + 1)) * 5, 0, 1);

    // linhas finas
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const nL = c.lig.length;
    c.lig.forEach(([a, b], li) => {
      const A = c.estrelas[a], B = c.estrelas[b];
      const pa = pos[a], pb = pos[b];
      const dx = pb.x - pa.x, dy = pb.y - pa.y, d = Math.hypot(dx, dy) || 1;
      const gap = 7;
      if (d < gap * 2.5) return;
      const x1 = pa.x + (dx / d) * gap, y1 = pa.y + (dy / d) * gap;
      const x2 = pb.x - (dx / d) * gap, y2 = pb.y - (dy / d) * gap;
      ctx.strokeStyle = "#f4f1ff";
      ctx.lineWidth = 1;
      if (c.bloq || !(A.acesa && B.acesa)) {
        ctx.setLineDash([1, 6]);
        ctx.globalAlpha = (0.28 + 0.2 * c.foco) * c.dim;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.setLineDash([]);
        return;
      }
      ctx.globalAlpha = 0.22 * c.dim;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if (c.foco > 0.02) {
        const p = clamp((c.revela * (nL + 1.5) - li) / 1.5, 0, 1);
        if (p <= 0) return;
        ctx.globalAlpha = 0.38 * c.foco * c.dim;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); ctx.stroke();
      }
    });

    // estrelinhas
    const escalaTam = clamp(0.8 + cam.s * 0.3, 0.85, 1.3) * (celular ? 0.92 : 1);
    c.estrelas.forEach((e, kk) => {
      const p = pos[kk];
      const ign = c.foco > 0.02 ? 0.45 + 0.55 * acesoEm(kk) : 1;
      if (c.foco > 0.02 && c.revelaT0 >= 0 && !e.acendeu && acesoEm(kk) >= 1) {
        e.acendeu = true;
        if (e.acesa) efeitos.push({ c, e, t0: t, tipo: "acende" });
      }
      const escolhida = ehAtual && dentro && kk === sel;
      const pisca = quieto ? 1 : 0.8 + 0.2 * Math.sin(t * 0.0019 * e.freq + e.fase);
      const R = (e.grande ? 1.25 : 1) * escalaTam * ign;
      ctx.globalCompositeOperation = "lighter";
      if (escolhida) {
        const resp = quieto ? 1 : 0.85 + 0.15 * Math.sin(t * 0.0025);
        const g = 110 * R * resp;
        ctx.globalAlpha = 0.45;
        ctx.drawImage(brilho, p.x - g / 2, p.y - g / 2, g, g);
      }
      if (e.acesa && !c.bloq) {
        const g = 30 * R * pisca;
        ctx.globalAlpha = 0.95 * c.dim;
        ctx.drawImage(brilho, p.x - g / 2, p.y - g / 2, g, g);
        ctx.globalAlpha = c.dim;
        ctx.fillStyle = "#fffdf7";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 * R, 0, Math.PI * 2); ctx.fill();
        reflexos.push({ x: p.x, y: p.y, a: c.dim, tam: g });
      } else {
        const g = 16 * R;
        ctx.globalAlpha = 0.45 * c.dim;
        ctx.drawImage(brilho, p.x - g / 2, p.y - g / 2, g, g);
        ctx.globalAlpha = 0.6 * c.dim;
        ctx.fillStyle = "#c9d0e2";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.05 * R, 0, Math.PI * 2); ctx.fill();
        reflexos.push({ x: p.x, y: p.y, a: c.dim * 0.35, tam: g });
      }
      if (escolhida) {
        const resp = quieto ? 0 : Math.sin(t * 0.0025);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.28 + 0.1 * resp;
        ctx.strokeStyle = "#f6efe6";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(p.x, p.y, 13 * R + resp * 1.5, 0, Math.PI * 2); ctx.stroke();
      }
      if (ehAtual) { e.sx = p.x; e.sy = p.y; }
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  function desenharEfeitos(t) {
    ctx.globalCompositeOperation = "lighter";
    for (let n = efeitos.length - 1; n >= 0; n--) {
      const f = efeitos[n];
      const p = (t - f.t0) / 1100;
      if (p >= 1) { efeitos.splice(n, 1); continue; }
      if (p < 0) continue;
      const x = telaX(f.c.cx + f.e.x), y = telaY(f.c.cy + f.e.y);
      const q = 1 - Math.pow(1 - p, 3);
      const g = (f.tipo === "acende" ? 90 : 70) * (1 - p * 0.6);
      ctx.globalAlpha = (f.tipo === "acende" ? 0.55 : 0.4) * (1 - p);
      ctx.drawImage(brilho, x - g / 2, y - g / 2, g, g);
      ctx.globalAlpha = 0.3 * (1 - p);
      ctx.strokeStyle = "#fff6ea";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(x, y, 6 + q * 30, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- barquinhos ---------------- */
  const barcos = [
    { cor: "#7fe3ee", lado: -1, atraso: 900, fase: 0, dir: 1 },
    { cor: "#d4d8e2", lado: 1, atraso: 1250, fase: 1.9, dir: 1 }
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
      b.esteira = el("path", { d: "", stroke: "#e8ecf6", "stroke-opacity": ".25", "stroke-width": "1", fill: "none" }, b.g);
      b.balanco = el("g", {}, b.g);
      const desenho = `
        <path d="M-27,-2 Q0,1 27,-2 L18,8 Q0,10 -19,8 Z" fill="#0b1020" stroke="#d6dbe6" stroke-opacity=".7" stroke-width="1"/>
        <line x1="0" y1="-2" x2="0" y2="-46" stroke="#d6dbe6" stroke-opacity=".8" stroke-width="1"/>
        <path d="M2,-44 Q17,-24 24,-6 L2,-6 Z" fill="${b.cor}" fill-opacity=".88"/>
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
    if (c.bloq) return "trancada  ·  em breve";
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
    if (y && m && dd) return `${dd} ${MESES[m - 1]} ${y}`;
    if (y && m) return `${MESES[m - 1]} ${y}`;
    return String(d);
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
  // a próxima constelação destrancada naquela direção (-1 se não tiver)
  function livre(i, d) {
    for (let j = i + d; j >= 0 && j < consts.length; j += d) if (!consts[j].bloq) return j;
    return -1;
  }
  const primeiraDoCeu = () => sel === 0 && livre(atual, -1) < 0;
  const ultimaDoCeu = () => sel === consts[atual].estrelas.length - 1 && livre(atual, 1) < 0;

  function atualizarHud() {
    const c = consts[atual];
    const miolo = $("#hud-miolo");
    const meta = $("#hud-meta"), titulo = $("#hud-titulo"), texto = $("#hud-texto"), acao = $("#hud-acao");
    const ant = $("#hud-ant"), prox = $("#hud-prox");
    if (modo === "ceu" || modo === "abertura") {
      meta.textContent = `constelação ${atual + 1} de ${consts.length}`;
      titulo.textContent = "";
      texto.textContent = c.bloq ? "essa ainda está trancada" : "";
      acao.textContent = c.bloq ? "em breve" : "entrar";
      acao.disabled = c.bloq;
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
      ant.disabled = primeiraDoCeu();
      prox.disabled = ultimaDoCeu();
      ant.setAttribute("aria-label", "Memória anterior");
      prox.setAttribute("aria-label", "Próxima memória");
    }
    miolo.classList.remove("surge");
    void miolo.offsetWidth;
    miolo.classList.add("surge");
    atualizarDicas();
  }

  function atualizarDicas() {
    const d = $("#dicas");
    const kb = (s) => `<kbd>${s}</kbd>`;
    if (modo === "ceu") d.innerHTML = `${kb("A")}${kb("D")} ou ${kb("←")}${kb("→")} constelações<br>${kb("W")} ${kb("↑")} ${kb("Enter")} entrar`;
    else if (modo === "foco") d.innerHTML = `${kb("A")}${kb("D")} ou ${kb("←")}${kb("→")} anterior / próxima<br>${kb("W")} ${kb("↑")} abrir  ·  ${kb("S")} ${kb("↓")} céu inteiro`;
    else if (modo === "memoria") d.innerHTML = `${kb("A")}${kb("D")} ou ${kb("←")}${kb("→")} anterior / próxima<br>${kb("S")} ${kb("↓")} ${kb("Esc")} fechar`;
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
    tw = { de, para: { ...de, x: de.x + 16 / cam.s }, t0: agora(), dur: 260, volta: true };
  }

  function revelar(c, atraso = 250) {
    c.revela = 0;
    c.revelaT0 = agora() + atraso;
    c.estrelas.forEach((e) => { e.acendeu = false; });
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

  // avançar / retroceder passando de uma constelação pra outra
  function pularConstelacao(d) {
    const i = livre(atual, d);
    if (i < 0) { tremer(); return; }
    consts[atual].ultSel = sel;
    atual = i;
    const c = consts[i];
    sel = d > 0 ? 0 : c.estrelas.length - 1;
    c.ultSel = sel;
    revelar(c, 500);
    atualizarPlaca();
    if (modo === "memoria") preencherMemoria();
    atualizarHud();
    moverCamera({ dur: 1500, dolly: 0.25 });
    marcarEndereco();
  }

  function focar() {
    const c = consts[atual];
    if (c.bloq) { tremer(); return; }
    setModo("foco");
    sel = clamp(c.ultSel, 0, c.estrelas.length - 1);
    revelar(c);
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

  // anterior / próxima na ordem da lista (atravessa constelações)
  function passo(d) {
    const k = sel + d;
    if (k < 0 || k >= consts[atual].estrelas.length) pularConstelacao(d);
    else selecionar(k);
  }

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

    const iAnt = livre(atual, -1), iProx = livre(atual, 1);
    const ant = c.estrelas[sel - 1] || (iAnt >= 0 && consts[iAnt].estrelas.at(-1));
    const prox = c.estrelas[sel + 1] || (iProx >= 0 && consts[iProx].estrelas[0]);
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
    efeitos.push({ c: consts[atual], e: consts[atual].estrelas[sel], t0: agora(), tipo: "acende" });
    moverCamera({ dur: 1000 });
    atualizarHud();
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
    atual = Math.max(0, livre(-1, 1));
    sel = 0;
    revelar(consts[atual], 900);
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
    const emControle = ativo && (ativo.tagName === "BUTTON" || ativo.tagName === "A") && ativo.id !== "zarpar" && ativo.id !== "mem-fechar";
    if (confirma && emControle) return;

    const usar = () => ev.preventDefault();
    if (modo === "abertura") {
      if (confirma || dir) { usar(); zarpar(); }
    } else if (modo === "ceu") {
      if (dir && dir[0]) { usar(); girar(dir[0]); }
      else if ((dir && dir[1] < 0) || confirma) { usar(); focar(); }
    } else if (modo === "foco") {
      if (dir && dir[0]) { usar(); passo(dir[0]); }
      else if ((dir && dir[1] < 0) || confirma) { usar(); abrirMemoria(); }
      else if ((dir && dir[1] > 0) || volta) { usar(); desfocar(); }
    } else if (modo === "memoria") {
      if (dir && dir[0]) { usar(); passo(dir[0]); }
      else if ((dir && dir[1] > 0) || volta || (confirma && ativo?.id === "mem-fechar")) { usar(); fecharMemoria(); }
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
      rodaPausa = t + (modo === "ceu" ? 800 : 300);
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
    atual = i;
    const c = consts[i];
    const k = c.bloq ? -1 : c.estrelas.findIndex((e) => e.id === eid);
    atualizarPlaca();
    if (k >= 0) {
      sel = k; c.ultSel = k;
      setModo("foco");
      abrirMemoria();
    } else {
      setModo("ceu");
      atualizarHud();
      moverCamera({ dur: 1200, dolly: 0.15 });
    }
  });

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
    const k = consts[inicial].bloq ? -1 : consts[inicial].estrelas.findIndex((e) => e.id === eid);
    if (k >= 0) { sel = k; consts[inicial].ultSel = k; setModo("foco"); }
    atualizarPlaca();
    atualizarHud();
    moverCamera({ imediato: true });
  } else {
    atual = Math.max(0, livre(-1, 1));
    setModo("abertura");
    atualizarPlaca();
    atualizarHud();
    moverCamera({ imediato: true });
    $("#zarpar").focus({ preventScroll: true });
  }
  barcos.forEach((b, n) => {
    b.x = inicial >= 0 ? centroAtual() + (b.lado * 34) / ESCALA_MAR : centroAtual() - (vw * 0.75 + n * 70) / ESCALA_MAR;
  });
  requestAnimationFrame(quadro);
})();
