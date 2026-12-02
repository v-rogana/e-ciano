/* e-ciano — o céu, as constelações e os dois barquinhos.
   Os dados ficam em dados/memorias.js; aqui não precisa mexer pra adicionar memórias. */
(() => {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const body = document.body;

  const svg = $("#ceu");
  const mundo = $("#mundo");
  const canvas = $("#fundo");
  const ctx = canvas.getContext("2d");
  const barcosSvg = $("#barcos");
  const carta = $("#carta");

  const ESPACO = 1150; // distância entre constelações, em unidades do céu
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  const consts = (window.CEU?.constelacoes || []).map((c, i) => ({
    ...c, i, cx: i * ESPACO, cy: c.altura || 0, ligacoes: c.ligacoes || []
  }));
  if (!consts.length) return;

  /* ---------------- estado ---------------- */
  let vw, vh, horiz, celular, dpr;
  let modo = "abertura";          // abertura | ceu | foco
  let atual = 0;
  let aberta = null;              // { c, e }
  const cam = { x: 0, y: 0, s: 1, ox: 0, oy: 0 };
  let anim = null;
  let ultimaEscala = 0;

  const el = (tag, attrs = {}, pai) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (pai) pai.appendChild(n);
    return n;
  };

  /* ---------------- medidas e câmera ---------------- */
  function medir() {
    vw = innerWidth;
    vh = innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    celular = vw <= 760;
    horiz = vh * (celular ? 0.80 : 0.76);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
  }

  const escalaCeu = () => celular
    ? Math.min(vw * 0.86 / 640, horiz * 0.5 / 440)
    : Math.min(vw * 0.42 / 760, horiz * 0.55 / 460);

  const escalaFoco = () => celular
    ? Math.min(vw * 0.92 / 620, horiz * 0.62 / 440)
    : Math.min(vw * 0.56 / 700, horiz * 0.7 / 440);

  function alvoCamera() {
    const c = consts[atual];
    // espaço livre entre a placa do topo e o horizonte
    const topo = celular ? 170 : 205;
    let s, ox = vw / 2, oy;
    if (modo === "abertura") {
      s = escalaCeu() * 0.55; oy = horiz * 0.3;
    } else if (modo === "ceu") {
      s = escalaCeu();
      oy = Math.max(horiz * 0.5, topo + 225 * s);
    } else {
      s = Math.min(escalaFoco(), (horiz - 40 - topo) / 450);
      oy = Math.max(horiz * 0.5, topo + 225 * s);
      if (aberta && !celular) ox = (vw - Math.min(440, vw * 0.4)) / 2;
      if (aberta && celular) { s = Math.min(s, vh * 0.2 / 440); oy = vh * 0.165; }
    }
    return { x: c.cx, y: c.cy, s, ox, oy };
  }

  function moverCamera(imediato) {
    const para = alvoCamera();
    if (imediato || quieto) { Object.assign(cam, para); anim = null; return; }
    anim = { de: { ...cam }, para, t0: performance.now(), dur: modo === "foco" ? 1100 : 1300 };
  }

  const suave = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  /* ---------------- construir o céu ---------------- */
  function brilhoPath(L) {
    const w = L * 0.13;
    return `M0,${-L} Q${w},${-w} ${L},0 Q${w},${w} 0,${L} Q${-w},${w} ${-L},0 Q${-w},${-w} 0,${-L}Z`;
  }

  function construir() {
    for (const c of consts) {
      const g = el("g", { class: "constelacao", transform: `translate(${c.cx} ${c.cy})` }, mundo);
      c.g = g;
      el("circle", { class: "alvo", r: 360 }, g);

      const porId = {};
      c.estrelas.forEach((e) => { porId[e.id] = e; });

      const linhas = el("g", {}, g);
      for (const [a, b] of c.ligacoes) {
        const A = porId[a], B = porId[b];
        if (!A || !B) { console.warn(`e-ciano: ligação com estrela que não existe (${a} → ${b}) em ${c.id}`); continue; }
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
        const ga = (A.grande ? 6 : 4.2) * 2.2, gb = (B.grande ? 6 : 4.2) * 2.2;
        el("line", {
          class: "ligacao" + (A.acesa && B.acesa ? "" : " para-frente"),
          x1: A.x + dx / d * ga, y1: A.y + dy / d * ga,
          x2: B.x - dx / d * gb, y2: B.y - dy / d * gb
        }, linhas);
      }

      c.estrelas.forEach((e, k) => {
        const R = e.grande ? 6 : 4.2;
        const sg = el("g", {
          class: `estrela ${e.acesa ? "acesa" : "apagada"}`,
          transform: `translate(${e.x} ${e.y})`,
          tabindex: "-1",
          role: "button",
          "aria-label": `${e.titulo}${e.acesa ? "" : " (por acender)"}`
        }, g);
        e.g = sg;
        e.hit = el("circle", { class: "hit", r: 24 }, sg);
        if (e.acesa) {
          el("circle", { class: "halo", r: R * 7, fill: "url(#halo)" }, sg);
          const b = el("path", { class: "brilho", d: brilhoPath(R * 3.1) }, sg);
          b.style.animationDelay = `${-(k * 1.37 + c.i) % 4}s`;
          el("circle", { class: "nucleo", r: R * 0.8 }, sg);
        } else {
          el("circle", { class: "anel", r: R * 1.6 }, sg);
          el("circle", { class: "nucleo", r: R * 0.45 }, sg);
        }
        e.rotulo = el("text", { class: "rotulo" }, sg);

        const abrir = (ev) => {
          if (modo === "foco" && c.i === atual) {
            ev.stopPropagation();
            abrirCarta(c, e);
          }
        };
        sg.addEventListener("click", abrir);
        sg.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); abrir(ev); }
        });
      });

      g.addEventListener("click", () => {
        if (arrastou) return;
        if (modo === "ceu") {
          if (c.i === atual) focar(); else irPara(c.i);
        } else if (modo === "foco" && aberta) {
          fecharCarta();
        }
      });
    }
  }

  // no computador o nome fica ao lado da estrela; no celular, centralizado embaixo e encurtado
  function rotular() {
    for (const c of consts) for (const e of c.estrelas) {
      const t = e.rotulo;
      if (celular) {
        t.setAttribute("text-anchor", "middle");
        t.setAttribute("dx", "0");
        t.setAttribute("dy", "2.2em");
        t.textContent = e.titulo.length > 22 ? `${e.titulo.slice(0, 20).trim()}…` : e.titulo;
      } else {
        const esquerda = e.x > 140;
        t.setAttribute("text-anchor", esquerda ? "end" : "start");
        t.setAttribute("dx", esquerda ? "-1.25em" : "1.25em");
        t.setAttribute("dy", "0.35em");
        t.textContent = e.titulo;
      }
    }
  }

  /* ---------------- placa e setas ---------------- */
  function contagem(c) {
    const a = c.estrelas.filter((e) => e.acesa).length;
    const p = c.estrelas.length - a;
    const partes = [];
    if (a) partes.push(`${a} ${a === 1 ? "acesa" : "acesas"}`);
    if (p) partes.push(`${p} por acender`);
    return partes.join(" · ");
  }

  let trocaTimer;
  function atualizarPlaca() {
    const c = consts[atual];
    const placa = $("#placa");
    placa.classList.add("trocando");
    clearTimeout(trocaTimer);
    trocaTimer = setTimeout(() => {
      $("#placa-nome").textContent = c.nome;
      $("#placa-sub").textContent = c.sub || "";
      $("#placa-conta").textContent = contagem(c);
      placa.classList.remove("trocando");
    }, quieto ? 0 : 260);

    const ant = $("#ir-anterior"), prox = $("#ir-proxima");
    const ca = consts[atual - 1], cp = consts[atual + 1];
    ant.disabled = !ca; prox.disabled = !cp;
    ant.querySelector(".rumo-nome").textContent = ca ? ca.nome : "";
    prox.querySelector(".rumo-nome").textContent = cp ? cp.nome : "";
    ant.setAttribute("aria-label", ca ? `Ir para ${ca.nome}` : "");
    prox.setAttribute("aria-label", cp ? `Ir para ${cp.nome}` : "");

    consts.forEach((k) => k.g.classList.toggle("atual", k.i === atual));
  }

  /* ---------------- modos ---------------- */
  function setModo(m) {
    modo = m;
    body.classList.remove("modo-abertura", "modo-ceu", "modo-foco");
    body.classList.add(`modo-${m}`);
    $("#voltar").hidden = m !== "foco";
    consts.forEach((c) => c.estrelas.forEach((e) => {
      e.g.setAttribute("tabindex", m === "foco" && c.i === atual ? "0" : "-1");
    }));
  }

  function irPara(i, { semCamera } = {}) {
    if (i < 0 || i >= consts.length) return;
    if (aberta) fecharCarta({ semCamera: true });
    if (modo === "foco") setModo("ceu");
    atual = i;
    atualizarPlaca();
    if (!semCamera) moverCamera();
    marcarEndereco();
  }

  function focar({ pelaTecla } = {}) {
    setModo("foco");
    moverCamera();
    marcarEndereco();
    const c = consts[atual];
    if (c.estrelas.length === 1) {
      setTimeout(() => abrirCarta(c, c.estrelas[0]), quieto ? 0 : 650);
    } else if (pelaTecla) {
      c.estrelas[0].g.focus({ preventScroll: true });
    }
  }

  function desfocar() {
    if (aberta) fecharCarta({ semCamera: true });
    setModo("ceu");
    moverCamera();
    marcarEndereco();
  }

  function marcarEndereco() {
    const c = consts[atual];
    let h = "";
    if (modo !== "abertura") h = `#${c.id}`;
    if (aberta) h += `/${aberta.e.id}`;
    try { history.replaceState(null, "", h || location.pathname); } catch (_) { /* file:// */ }
  }

  /* ---------------- carta ---------------- */
  function dataBonita(d) {
    if (!d) return "";
    const [y, m, dd] = d.split("-").map(Number);
    if (!y || !m || !dd) return d;
    return `${dd} ${MESES[m - 1]} ${y}`;
  }

  function abrirCarta(c, e) {
    if (aberta) aberta.e.g.classList.remove("aberta");
    aberta = { c, e };
    e.g.classList.add("aberta");

    $("#carta-eyebrow").textContent = c.nome;
    $("#carta-titulo").textContent = e.titulo;

    const dataEl = $("#carta-data");
    dataEl.textContent = "";
    if (e.acesa) {
      dataEl.textContent = dataBonita(e.data);
    } else {
      const s = document.createElement("span");
      s.className = "por-acender";
      s.textContent = "por acender";
      dataEl.appendChild(s);
    }
    if (e.quem) dataEl.append(`${dataEl.textContent ? " · " : ""}${e.acesa ? "apresentou" : "apresenta"}: ${e.quem}`);

    const corpo = $("#carta-corpo");
    corpo.textContent = "";
    const paragrafos = Array.isArray(e.texto) ? e.texto : e.texto ? [e.texto] : [];
    for (const t of paragrafos) {
      const p = document.createElement("p");
      p.textContent = t;
      corpo.appendChild(p);
    }

    const fotos = $("#carta-fotos");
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
        img.src = f.src;
        img.alt = f.legenda || e.titulo;
        img.loading = "lazy";
        b.appendChild(img);
        b.addEventListener("click", () => abrirLupa(f, e));
        fotos.appendChild(b);
      }
    }

    const links = $("#carta-links");
    links.textContent = "";
    for (const l of e.links || []) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = `${l.texto || l.url} ↗`;
      li.appendChild(a);
      links.appendChild(li);
    }

    const k = c.estrelas.indexOf(e);
    const ant = c.estrelas[k - 1], prox = c.estrelas[k + 1];
    const bA = $("#carta-ant"), bP = $("#carta-prox");
    bA.hidden = !ant; bP.hidden = !prox;
    bA.textContent = ant ? `‹ ${ant.titulo}` : "";
    bP.textContent = prox ? `${prox.titulo} ›` : "";
    bA.onclick = () => ant && abrirCarta(c, ant);
    bP.onclick = () => prox && abrirCarta(c, prox);

    carta.scrollTop = 0;
    if (carta.hidden) {
      carta.classList.add("saindo");
      carta.hidden = false;
      void carta.offsetWidth;
    }
    carta.classList.remove("saindo");
    body.classList.add("carta-aberta");
    moverCamera();
    marcarEndereco();
  }

  function fecharCarta({ semCamera } = {}) {
    if (!aberta) return;
    const { e } = aberta;
    e.g.classList.remove("aberta");
    aberta = null;
    carta.classList.add("saindo");
    body.classList.remove("carta-aberta");
    setTimeout(() => { if (!aberta) carta.hidden = true; }, quieto ? 0 : 560);
    if (!semCamera) {
      moverCamera();
      if (modo === "foco") e.g.focus({ preventScroll: true });
    }
    marcarEndereco();
  }

  function abrirLupa(f, e) {
    const lupa = $("#lupa");
    $("#lupa-img").src = f.src;
    $("#lupa-img").alt = f.legenda || e.titulo;
    $("#lupa-legenda").textContent = f.legenda || "";
    if (lupa.showModal) lupa.showModal();
  }
  $("#lupa").addEventListener("click", (ev) => { if (ev.target.id === "lupa" || ev.target.tagName === "IMG") $("#lupa").close(); });

  /* ---------------- fundo: estrelas pequenas e reflexos ---------------- */
  let poeira = [], larguraPoeira = 1;
  function semearFundo() {
    larguraPoeira = vw * 1.6;
    const n = Math.round((larguraPoeira * horiz) / 2600);
    poeira = Array.from({ length: n }, () => {
      const grande = Math.random() > 0.93;
      return {
        x: Math.random() * larguraPoeira,
        y: Math.pow(Math.random(), 1.15) * horiz * 0.99,
        r: grande ? 1 + Math.random() * 0.9 : 0.3 + Math.random() * 0.75,
        a: 0.25 + Math.random() * 0.55,
        f: 0.4 + Math.random() * 1.8,
        p: Math.random() * Math.PI * 2,
        ciano: Math.random() > 0.85
      };
    });
  }

  function desenharFundo(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    const off = cam.x * escalaCeu() * 0.06;
    const W = larguraPoeira;
    for (const s of poeira) {
      const x = (((s.x - off) % W) + W) % W - (W - vw) / 2;
      if (x < -4 || x > vw + 4) continue;
      const tw = quieto ? 1 : 0.65 + 0.35 * Math.sin(t * 0.001 * s.f + s.p);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = s.ciano ? "#bdf3f8" : "#f3f6ff";
      ctx.beginPath();
      ctx.arc(x, s.y, s.r, 0, 6.2832);
      ctx.fill();
      if (s.r > 1 && s.y > horiz * 0.3) {
        const ry = horiz + (horiz - s.y) * 0.18 + 6;
        if (ry < vh) {
          const tr = quieto ? 0.6 : 0.5 + 0.5 * Math.sin(t * 0.0023 * s.f + s.p * 2);
          ctx.globalAlpha = s.a * 0.32 * tr;
          ctx.fillRect(x - s.r * 4, ry, s.r * 8, 0.9);
        }
      }
    }
    // brilho fino do horizonte
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, horiz - 40, 0, horiz + 2);
    g.addColorStop(0, "rgba(127,227,238,0)");
    g.addColorStop(1, "rgba(127,227,238,0.07)");
    ctx.fillStyle = g;
    ctx.fillRect(0, horiz - 40, vw, 42);
  }

  /* ---------------- os dois barquinhos ---------------- */
  const barcos = [
    { cor: "#7fe3ee", lado: -1, atraso: 850, fase: 0 },     // ciano
    { cor: "#c7cdd8", lado: 1, atraso: 1150, fase: 1.9 }    // prata
  ];

  function construirBarcos() {
    const defs = el("defs", {}, barcosSvg);
    defs.innerHTML = `<radialGradient id="lanterna"><stop offset="0" stop-color="#f0dba8" stop-opacity=".7"/><stop offset="1" stop-color="#f0dba8" stop-opacity="0"/></radialGradient>`;
    for (const b of barcos) {
      b.g = el("g", { class: "barco" }, barcosSvg);
      b.esteira = el("path", { d: "", stroke: "#7fe3ee", "stroke-opacity": ".35", "stroke-width": "1", fill: "none" }, b.g);
      b.balanco = el("g", {}, b.g);
      const desenho = `
        <path d="M-26,-2 L26,-2 L17,8 L-18,8 Z" fill="#0a1124" stroke="#c7cdd8" stroke-opacity=".75" stroke-width="1"/>
        <line x1="0" y1="-2" x2="0" y2="-44" stroke="#c7cdd8" stroke-opacity=".85" stroke-width="1"/>
        <path d="M2,-42 L2,-6 L23,-6 Z" fill="${b.cor}" fill-opacity=".92"/>
        <path d="M-2,-35 L-2,-6 L-17,-6 Z" fill="${b.cor}" fill-opacity=".5"/>
        <circle cx="-21" cy="-7" r="9" fill="url(#lanterna)"/>
        <circle cx="-21" cy="-7" r="1.7" fill="#f0dba8"/>`;
      const reflexo = el("g", { transform: "translate(0 16) scale(1 -1)", opacity: ".16" }, b.balanco);
      reflexo.innerHTML = desenho;
      const corpo = el("g", {}, b.balanco);
      corpo.innerHTML = desenho;
      b.dir = 1;
    }
  }

  function posicionarBarcosLonge() {
    const s = escalaCeu();
    barcos.forEach((b, k) => { b.x = consts[atual].cx - (vw * 0.7 + k * 60) / s; b.vx = 0; });
  }

  function moverBarcos(t, dt) {
    const s = escalaCeu();
    const c = consts[atual];
    const escala = celular ? 0.78 : 1;
    const aguaY = 60 + (vh - horiz) * (celular ? 0.3 : 0.26);
    for (const b of barcos) {
      const alvo = c.cx + (b.lado * 34) / s;
      const antes = b.x;
      b.x += (alvo - b.x) * (quieto ? 1 : 1 - Math.exp(-dt / b.atraso));
      const v = ((b.x - antes) * s) / Math.max(dt, 1) * 16; // px por quadro
      if (v > 0.06) b.dir = 1; else if (v < -0.06) b.dir = -1;
      const sx = cam.ox + (b.x - cam.x) * s;
      const bob = quieto ? 0 : Math.sin(t / 900 + b.fase) * 2.2;
      const incl = quieto ? 0 : Math.sin(t / 1150 + b.fase) * 2.4 - Math.max(-6, Math.min(6, v * 0.8));
      b.g.setAttribute("transform", `translate(${sx.toFixed(1)} ${(aguaY + bob).toFixed(1)}) scale(${escala})`);
      b.balanco.setAttribute("transform", `scale(${b.dir} 1) rotate(${incl.toFixed(2)})`);
      const rastro = Math.min(Math.abs(v) * 14, 90);
      b.esteira.setAttribute("d", rastro > 2 ? `M${-24 * b.dir},8 L${(-24 - rastro) * b.dir},8` : "");
    }
  }

  /* ---------------- laço de quadros ---------------- */
  let tAnterior = performance.now();
  function quadro(t) {
    const dt = Math.min(1000, Math.max(0, t - tAnterior));
    tAnterior = t;
    if (anim) {
      const p = Math.min(1, (t - anim.t0) / anim.dur);
      const k = suave(p);
      for (const key in anim.para) cam[key] = anim.de[key] + (anim.para[key] - anim.de[key]) * k;
      if (p >= 1) anim = null;
    }
    mundo.setAttribute("transform",
      `translate(${(cam.ox - cam.x * cam.s).toFixed(2)} ${(cam.oy - cam.y * cam.s).toFixed(2)}) scale(${cam.s.toFixed(4)})`);
    if (Math.abs(cam.s - ultimaEscala) > 0.004) {
      ultimaEscala = cam.s;
      mundo.style.fontSize = `${(celular ? 12 : 13.5) / cam.s}px`;
      const r = 22 / cam.s;
      consts.forEach((c) => c.estrelas.forEach((e) => e.hit.setAttribute("r", r.toFixed(1))));
    }
    desenharFundo(t);
    moverBarcos(t, dt);
    requestAnimationFrame(quadro);
  }

  /* ---------------- entrada: teclado, toque, roda ---------------- */
  let arrastou = false;
  let toque = null;
  svg.addEventListener("pointerdown", (ev) => { toque = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  svg.addEventListener("pointerup", (ev) => {
    if (!toque) return;
    const dx = ev.clientX - toque.x, dy = ev.clientY - toque.y, dt = performance.now() - toque.t;
    toque = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && dt < 800) {
      arrastou = true;
      setTimeout(() => { arrastou = false; }, 0);
      if (modo === "ceu") irPara(atual + (dx < 0 ? 1 : -1));
      else if (modo === "foco" && aberta) vizinha(dx < 0 ? 1 : -1);
    }
  });
  svg.addEventListener("click", (ev) => {
    if (ev.target === svg && modo === "foco" && aberta && !arrastou) fecharCarta();
  });

  let rodaAcum = 0, rodaPausa = 0;
  svg.addEventListener("wheel", (ev) => {
    if (modo !== "ceu") return;
    ev.preventDefault();
    const agora = performance.now();
    if (agora < rodaPausa) return;
    rodaAcum += Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
    if (Math.abs(rodaAcum) > 60) {
      irPara(atual + Math.sign(rodaAcum));
      rodaAcum = 0;
      rodaPausa = agora + 750;
    }
  }, { passive: false });

  function vizinha(dir) {
    if (!aberta) return;
    const { c, e } = aberta;
    const prox = c.estrelas[c.estrelas.indexOf(e) + dir];
    if (prox) abrirCarta(c, prox);
  }

  document.addEventListener("keydown", (ev) => {
    if ($("#lupa").open) return;
    const naCarta = carta.contains(document.activeElement);
    const emBotao = document.activeElement?.tagName === "BUTTON";
    if (modo === "ceu") {
      if (ev.key === "ArrowRight") { ev.preventDefault(); irPara(atual + 1); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); irPara(atual - 1); }
      else if ((ev.key === "Enter" && !emBotao) || ev.key === "ArrowDown") { ev.preventDefault(); focar({ pelaTecla: true }); }
    } else if (modo === "foco") {
      if (ev.key === "Escape") { ev.preventDefault(); aberta ? fecharCarta() : desfocar(); }
      else if (ev.key === "ArrowUp" && !naCarta && !aberta) { ev.preventDefault(); desfocar(); }
      else if (ev.key === "ArrowRight" && aberta) { ev.preventDefault(); vizinha(1); }
      else if (ev.key === "ArrowLeft" && aberta) { ev.preventDefault(); vizinha(-1); }
    }
  });

  $("#ir-anterior").addEventListener("click", () => irPara(atual - 1));
  $("#ir-proxima").addEventListener("click", () => irPara(atual + 1));
  $("#voltar").addEventListener("click", desfocar);
  $("#carta-fechar").addEventListener("click", () => fecharCarta());

  $("#zarpar").addEventListener("click", () => {
    setModo("ceu");
    atualizarPlaca();
    focar();
  });

  addEventListener("hashchange", () => {
    const [cid, eid] = decodeURIComponent(location.hash.slice(1)).split("/");
    const i = consts.findIndex((c) => c.id === cid);
    if (i < 0) return;
    if (modo === "abertura") setModo("ceu");
    if (i !== atual) irPara(i);
    const e = consts[atual].estrelas.find((x) => x.id === eid);
    if (e) { if (modo !== "foco") setModo("foco"); abrirCarta(consts[atual], e); }
  });

  addEventListener("resize", () => {
    medir();
    semearFundo();
    rotular();
    ultimaEscala = 0;
    moverCamera(true);
  });

  /* ---------------- começar ---------------- */
  medir();
  construir();
  rotular();
  construirBarcos();
  semearFundo();

  const [cid, eid] = decodeURIComponent(location.hash.slice(1)).split("/");
  const inicial = consts.findIndex((c) => c.id === cid);
  if (inicial >= 0) {
    // chegou por um link direto: pula a abertura sem animar
    const ab = $("#abertura");
    ab.style.transition = "none";
    ab.hidden = true;
    atual = inicial;
    setModo("ceu");
    atualizarPlaca();
    const e = consts[atual].estrelas.find((x) => x.id === eid);
    if (e) { setModo("foco"); moverCamera(true); abrirCarta(consts[atual], e); }
    moverCamera(true);
    barcos.forEach((b) => { b.x = consts[atual].cx; });
  } else {
    setModo("abertura");
    atualizarPlaca();
    moverCamera(true);
    posicionarBarcosLonge();
    $("#zarpar").focus({ preventScroll: true });
  }
  requestAnimationFrame(quadro);
})();
