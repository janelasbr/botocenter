/* Botocenter Fortaleza — site novo. 1) o que funciona sempre  2) o movimento (GSAP, ScrollTrigger, SplitText e Lenis) */
(function () {
  "use strict";

  // ===== CONFIGURAÇÃO =====
  var WHATSAPP = "5585921874744"; // só dígitos, com 55 + DDD
  // =============================================

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pouco = matchMedia("(prefers-reduced-motion: reduce)");
  function zap(msg) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg); }

  $$("[data-ano]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
  $$("[data-whats]").forEach(function (e) {
    e.href = zap(e.dataset.whats || "Olá! Vim pelo site e gostaria de mais informações.");
    e.target = "_blank"; e.rel = "noopener";
  });

  var raiz = document.documentElement, lenis = null;
  if (!window.gsap || !window.ScrollTrigger) raiz.classList.remove("mov");
  var MOV = raiz.classList.contains("mov");

  // ---------- Menu do celular ----------
  var hamb = $(".hamb"), nav = $("#menu");
  function menu(abrir) { nav.classList.toggle("aberto", abrir); hamb.setAttribute("aria-expanded", abrir); }
  hamb.addEventListener("click", function () { menu(hamb.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("aberto")) { menu(false); hamb.focus(); } });
  document.addEventListener("click", function (e) { if (nav.classList.contains("aberto") && !e.target.closest(".topo")) menu(false); });

  // ---------- Unidades: aberta agora? (hora de Fortaleza) ----------
  var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var FIXAS = ["01-01", "03-19", "03-25", "04-21", "05-01", "08-15", "09-07", "10-12", "11-02", "11-15", "11-20", "12-24", "12-25", "12-31"];
  function sextaSanta(a) { // dois dias antes da Páscoa
    var c = Math.floor(a / 100), g = a % 19, h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    var i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    var l = i - (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, m = 3 + Math.floor((l + 40) / 44);
    var d = new Date(Date.UTC(a, m - 1, l + 28 - 31 * Math.floor(m / 4) - 2));
    return d.toISOString().slice(5, 10);
  }
  function especial(ano, mes, dia, somar) {
    var d = new Date(Date.UTC(ano, mes - 1, dia + somar));
    return FIXAS.concat(sextaSanta(d.getUTCFullYear())).indexOf(d.toISOString().slice(5, 10)) > -1;
  }
  function agora(quando) {
    var f = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(quando || new Date()).forEach(function (p) { f[p.type] = p.value; });
    return { dia: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(f.weekday), hora: +f.hour + f.minute / 60, especial: especial(+f.year, +f.month, +f.day, 0), proximos: [1, 2, 3, 4, 5, 6, 7].map(function (n) { return especial(+f.year, +f.month, +f.day, n); }) };
  }
  function situacao(h, t) {
    var doDia = function (d) { return d === 0 ? h[2] : d === 6 ? h[1] : h[0]; };
    if (t.especial) return { aberta: false, texto: "Data especial, confirme o horário" };
    var hoje = doDia(t.dia);
    if (hoje && t.hora >= hoje[0] && t.hora < hoje[1]) return { aberta: true, texto: "Aberta até as " + hoje[1] + "h" };
    if (hoje && t.hora < hoje[0]) return { aberta: false, texto: "Abre hoje às " + hoje[0] + "h" };
    for (var i = 1; i < 8; i++) { var d = (t.dia + i) % 7, x = doDia(d); if (x && t.proximos && t.proximos[i - 1]) return { aberta: false, texto: "Fechada, confirme o horário de " + (i === 1 ? "amanhã" : DIAS[d]) }; if (x) return { aberta: false, texto: "Abre " + (i === 1 ? "amanhã" : DIAS[d]) + " às " + x[0] + "h" }; }
  }
  window.__situacao = situacao; window.__agora = agora;
  var unidades = $$(".loja"), filtro = "todas";
  function filtrar() {
    var n = 0;
    unidades.forEach(function (u) {
      u.hidden = !(filtro === "todas" || (filtro === "agora" ? u.dataset.aberta === "1" : (" " + u.dataset.grupo + " ").indexOf(" " + filtro + " ") > -1));
      if (!u.hidden) n++;
    });
    var vazio = $(".vazio"); if (vazio) vazio.hidden = n > 0;
  }
  // as lojas deslizam para o lugar novo quando o filtro muda
  function trocar(fn) {
    if (!document.startViewTransition || pouco.matches) { fn(); if (window.ScrollTrigger) ScrollTrigger.refresh(); return; }
    unidades.forEach(function (u) { u.style.viewTransitionName = u.id; });
    var v = document.startViewTransition(fn);
    v.finished.finally(function () { unidades.forEach(function (u) { u.style.viewTransitionName = ""; }); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  }
  function atualizar() {
    var t = agora();
    unidades.forEach(function (u) {
      var s = situacao(JSON.parse(u.dataset.horas), t), e = $(".u-agora", u);
      u.dataset.aberta = s.aberta ? "1" : "0"; e.textContent = s.texto; e.classList.toggle("aberta", s.aberta);
    });
    filtrar();
    var e = $(".heroi-unidade .u-agora"); // página da unidade
    if (e) {
      var s = situacao(JSON.parse(e.dataset.horas), t), dia = t.especial ? "" : t.dia === 0 ? "domingo" : t.dia === 6 ? "sabado" : "util";
      e.textContent = s.texto; e.classList.toggle("aberta", s.aberta);
      $$(".visita .u-horas div").forEach(function (l) { l.classList.toggle("hoje", l.dataset.dia === dia); });
    }
  }
  atualizar(); setInterval(atualizar, 60000);
  $$(".filtro .escolha").forEach(function (b, _, todos) {
    b.addEventListener("click", function () {
      filtro = b.dataset.filtro; todos.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); trocar(filtrar);
    });
  });

  // ---------- Janela de agendamento ----------
  var janela = $("#janela-agendar");
  function regiaoNoForm(form, nome) {
    form.regiao.value = nome || ""; var p = $(".regiao-escolhida", form); p.hidden = !nome; $("b", p).textContent = nome || "";
  }
  $$("[data-agendar]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (!janela.showModal) return; // navegador antigo: segue o link até o formulário da página
      e.preventDefault(); menu(false);
      var form = $("form", janela);
      form.hidden = false; $(".pronto", janela).hidden = true;
      if (el.dataset.unidade) form.unidade.value = el.dataset.unidade;
      if (el.dataset.procedimento) form.procedimento.value = el.dataset.procedimento;
      regiaoNoForm(form, el.dataset.regiaoNome);
      janela.showModal(); janela.scrollTop = 0; if (lenis) lenis.stop();
      if (matchMedia("(pointer: fine)").matches) form.nome.focus();
    });
  });
  janela.addEventListener("close", function () { if (lenis) lenis.start(); });
  $(".fechar", janela).addEventListener("click", function () { janela.close(); });
  janela.addEventListener("click", function (e) { if (e.target === janela) { var r = janela.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) janela.close(); } });

  // ---------- Formulário ----------
  $$("form.form-agendar").forEach(function (form) {
    $(".regiao-escolhida button", form).addEventListener("click", function () { regiaoNoForm(form, ""); form.nome.focus(); });
    function erro(campo, texto) {
      var p = document.getElementById(campo.getAttribute("aria-describedby"));
      p.hidden = !texto; p.textContent = texto || ""; campo.setAttribute("aria-invalid", texto ? "true" : "false");
    }
    var regras = [
      [form.nome, function () { return form.nome.value.trim().length < 2 && "Escreva o seu nome."; }],
      [form.unidade, function () { return !form.unidade.value && "Escolha uma unidade ou “Tanto faz”."; }]
    ];
    regras.forEach(function (r) { ["input", "change"].forEach(function (ev) { r[0].addEventListener(ev, function () { if (r[0].getAttribute("aria-invalid") === "true" && !r[1]()) erro(r[0], ""); }); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.site.value) return; // robô
      var primeiro = null;
      regras.forEach(function (r) { var t = r[1](); erro(r[0], t); if (t && !primeiro) primeiro = r[0]; });
      if (primeiro) { primeiro.focus(); return; }
      var marcada = form.querySelector("[name=experiencia]:checked");
      var d = { nome: form.nome.value.trim(), unidade: form.unidade.value, procedimento: form.procedimento.value, regiao: form.regiao.value, experiencia: marcada ? marcada.value : "" };
      if (window.gtag) window.gtag("event", "generate_lead", { unidade: d.unidade, procedimento: d.procedimento, regiao: d.regiao });
      var temProc = d.procedimento && d.procedimento !== "Ainda não sei";
      var msg = "Olá! Vim pelo site. Sou " + d.nome + " e quero agendar minha avaliação gratuita" + (d.unidade !== "Tanto faz" ? " na unidade " + d.unidade : "") + "." +
        (temProc ? " Interesse: " + d.procedimento + "." : "") + (d.regiao ? " Região: " + d.regiao + "." : "") + (d.experiencia ? " " + d.experiencia + "." : "");
      var url = zap(msg), pronto = form.nextElementSibling;
      window.open(url, "_blank", "noopener");
      form.reset(); regiaoNoForm(form, ""); form.hidden = true;
      $("a", pronto).href = url; pronto.hidden = false; pronto.focus();
    });
  });

  // ---------- Dúvidas ----------
  $$(".abre").forEach(function (b) { b.addEventListener("click", function () { b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"); }); });

  // ---------- Barra do celular e carregamentos sob demanda ----------
  var barra = $(".barra"), vistos = new Set();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { vistos[x.isIntersecting ? "add" : "delete"](x.target); });
    barra.classList.toggle("some", vistos.size > 0);
  });
  $$(".heroi-pe .btn, .dentro-texto .btn, .form-area, .camera, .cena").forEach(function (e) { io.observe(e); });
  // no celular o botão flutuante não fica em cima do "Continuar no WhatsApp"
  var zapf = $(".zap"), envio = $(".form-area .btn-cheio");
  if (envio) new IntersectionObserver(function (es) { zapf.classList.toggle("some", es[es.length - 1].isIntersecting); }).observe(envio);
  function perto(alvo, margem, fn) { if (!alvo) return; var o = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { o.disconnect(); fn(); } }, { rootMargin: margem }); o.observe(alvo); }
  perto($(".insta"), "600px", function () { var s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.appendChild(s); });
  // iPhone em Modo de Pouca Energia recusa vídeo automático e põe um botão de play. O Safari toca o mesmo
  // arquivo dentro de uma <img>, sem botão; e no primeiro toque na página o vídeo de verdade volta.
  function semPlay(v) {
    if (v.dataset.bloqueado) return;
    v.dataset.bloqueado = "1";
    var fonte = v.getAttribute("src") || $$("source", v).filter(function (s) { return !s.media || matchMedia(s.media).matches; }).map(function (s) { return s.getAttribute("src"); })[0];
    var img = new Image(); img.alt = ""; img.setAttribute("aria-hidden", "true");
    img.onload = function () { if (v.dataset.bloqueado) { v.style.display = "none"; v.parentNode.insertBefore(img, v); } };
    img.src = fonte; // em navegador que não toca vídeo como imagem, o onload não vem e fica a foto do vídeo
    function tentar() {
      var p = v.play(); if (!p) return;
      p.then(function () { delete v.dataset.bloqueado; v.style.display = ""; img.remove(); removeEventListener("touchend", tentar); removeEventListener("click", tentar); }, function () {});
    }
    addEventListener("touchend", tentar, { passive: true }); addEventListener("click", tentar);
  }
  $$("video").forEach(function (v) { // vídeo só toca na tela; com movimento reduzido fica a foto
    if (!MOV) { v.removeAttribute("autoplay"); v.pause(); return; }
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting) { if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } var p = v.play(); if (p) p.catch(function (erro) { if (erro.name === "NotAllowedError") semPlay(v); }); } else v.pause();
    }, { rootMargin: "120px" }).observe(v);
  });

  // ---------- Rosto sem animação ----------
  // Com "Reduzir Movimento" ligado no celular (ou se a animação não carregar), a rolagem não passeia pelo rosto,
  // mas o toque numa região tem que levar até ela do mesmo jeito: a troca é na hora.
  function enquadrar(foto, W, H, FW, FH, z, x, y) {
    var cel = W < 900, entre = function (min, max, v) { return Math.min(max, Math.max(min, v)); };
    var tx = entre(W - FW * z, 0, W * (cel ? .5 : .66) - x * FW * z), ty = entre(H * (cel ? .72 : 1) - FH * z, 0, H * (cel ? .31 : .5) - y * FH * z);
    foto.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + z.toFixed(4) + ")";
  }
  // no celular a foto aproxima menos (menos ainda em área dos dois lados)
  function zoomDe(z, par, cel) { return cel ? 1 + (z - 1) * (par ? .25 : .55) : z; }
  function cameraParada() {
    var c = $(".camera"); if (!c) return;
    var w = document.createElement("div"); w.className = "mov parada"; c.parentNode.insertBefore(w, c); w.appendChild(c);
    var foto = $(".camera-foto", c), tela = $(".camera-tela", c), ps = $$(".passo", c), fichas = $$(".ficha", c), fila = $(".fichas", c), focos = $$(".foco", c), atual = 0;
    var intro = $(".grande", ps[0]); intro.textContent = intro.textContent.replace("Role a página ou toque", "Toque");
    function mostrar(i) {
      atual = i;
      var p = ps[i], W = tela.clientWidth, H = tela.clientHeight, FW = Math.max(W, H * 1.5), FH = FW / 1.5;
      foto.style.width = FW + "px"; foto.style.height = FH + "px";
      enquadrar(foto, W, H, FW, FH, Math.max(1, zoomDe(+p.dataset.zoom, p.dataset.par === "1", W < 900)), p.dataset.x / 100, p.dataset.y / 100);
      ps.forEach(function (q, j) { q.classList.toggle("ativo", j === i); q.inert = j !== i; });
      focos.forEach(function (o) { o.classList.toggle("ativo", +o.dataset.passo === i); });
      fichas.forEach(function (b, j) { b.setAttribute("aria-current", j + 1 === i ? "true" : "false"); });
      var b = fichas[i - 1]; if (b) fila.scrollLeft = b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2;
    }
    fichas.forEach(function (b) { b.addEventListener("click", function () { scrollTo({ top: c.getBoundingClientRect().top + scrollY, behavior: "instant" }); mostrar(+b.dataset.ir); }); });
    addEventListener("resize", function () { mostrar(atual); });
    mostrar(0);
  }

  // ==================== MOVIMENTO ====================
  if (!MOV) { cameraParada(); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power3.out" });
  var lim = gsap.utils.clamp, suave = function (a, b, x) { x = lim(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };
  var mira = matchMedia("(hover:hover) and (pointer:fine)").matches;

  // rolagem macia; as âncoras do menu passam por ela
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .115 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
  }
  function ir(alvo, folga) { var y = typeof alvo === "number" ? alvo : alvo.getBoundingClientRect().top + scrollY - (folga || 0); if (lenis) lenis.scrollTo(y, { duration: 1.3 }); else scrollTo({ top: y, behavior: "smooth" }); }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="#"]'); if (!a || e.defaultPrevented || a.hash.length < 2 || a.pathname !== location.pathname) return;
    var alvo = document.getElementById(a.hash.slice(1)); if (!alvo) return;
    e.preventDefault(); history.pushState(null, "", a.hash); ir(alvo, alvo.matches(".loja") ? 110 : 0);
    if (!alvo.hasAttribute("tabindex")) alvo.tabIndex = -1; alvo.focus({ preventScroll: true });
  });

  // ---------- abertura ----------
  function abertura() {
    var h = $(".heroi"); if (!h) return;
    var texto = $(".heroi-texto", h), pilula = $(".pilula", h), video = $(".heroi-video", h), corte = $(".corte", h), pe = $(".heroi-pe", h);
    [texto, $(".numeros", h)].forEach(function (o) { o.style.visibility = "visible"; o.style.animation = "none"; });
    var letras = $$(".pal", h).map(function (p) { return new SplitText(p, { type: "chars", aria: "none" }).chars; }).reduce(function (a, b) { return a.concat(b); }, []);
    gsap.timeline()
      .from(letras, { yPercent: 118, rotate: 8, duration: 1.05, ease: "expo.out", stagger: { each: .022, ease: "power1.in" } }, 0)
      .from(pilula, { width: 0, duration: 1.1, ease: "expo.inOut" }, .25)
      .from($("img", pilula), { scale: 1.7, duration: 1.5, ease: "expo.out" }, .4)
      .from($("video", video), { yPercent: 46, duration: 1.3, ease: "expo.out" }, .2)
      .from(pe.children, { y: 22, opacity: 0, duration: .8, stagger: .08, clearProps: "transform,opacity" }, .55);
    gsap.set($$(".numeros li", h), { y: 90, opacity: 0 });
    var cel = innerWidth < 700, L = $$(".linha", h);
    gsap.timeline({ scrollTrigger: { trigger: h, start: "top top", end: "bottom bottom", scrub: .35, invalidateOnRefresh: true } })
      .fromTo(video, { y: function () { return Math.max(innerHeight * (cel ? .63 : .755), pe.offsetTop + texto.offsetTop + pe.offsetHeight + 24); }, scale: cel ? .86 : .6, borderRadius: "46vh" }, { y: 0, scale: 1, borderRadius: "0vh", duration: .58, ease: "power2.inOut" }, 0)
      .fromTo(corte, { yPercent: -20, y: 0 }, { yPercent: 0, y: 0, duration: .58, ease: "power2.inOut" }, 0) // fechado, o arco mostra a altura dos rostos
      .to(L[0], { xPercent: -34, duration: .5, ease: "power2.in" }, 0).to(L[1], { xPercent: 38, duration: .5, ease: "power2.in" }, .02).to(L[2], { xPercent: -46, duration: .5, ease: "power2.in" }, .04)
      .to(L, { opacity: 0, duration: .22 }, .26).to(pe, { opacity: 0, y: -30, duration: .2 }, .06)
      .fromTo($(".numeros", h), { "--veu": 0 }, { "--veu": 1, duration: .2, ease: "none" }, .46)
      .fromTo($$(".numeros li", h), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .22, stagger: .045 }, .5)
      .to({}, { duration: .12 });
  }

  // ---------- a seringa ----------
  function seringa() {
    var c = $(".cena"); if (!c) return;
    var tipo = c.dataset.tipo, tela = $(".pele", c), x = tela.getContext("2d"), palco = $(".palco", c), falas = $$(".fala", c), W, H, K, X0, YB, visto = false;
    var e = { sg: $(".s-seringa", c), giro: $(".s-giro", c), emb: $$(".s-embolo", c), liq: $(".s-liquido", c), bol: $(".s-bolhas", c), gota: $(".s-gota", c), fr: $(".s-frasco", c), niv: $(".s-nivel", c) };
    var s = { ty: 500, giro: 0, p: 0, frasco: 0, nivel: 0, gs: 0, gy: 0, go: 0, imp: 0, relax: 0, pele: 0, some: 0 };
    var E = 1, PX = 300, V = 1.25; // escala da seringa; a ponta fica em x = 300
    function por() {
      e.sg.setAttribute("transform", "translate(" + (PX - 100 * E) + " " + (s.ty - 702 * E) + ") scale(" + E + ")");
      e.giro.setAttribute("transform", "rotate(" + s.giro + " 100 702)");
      e.emb.forEach(function (g) { g.setAttribute("transform", "translate(0 " + -s.p + ")"); });
      e.liq.setAttribute("y", 521 - s.p); e.liq.setAttribute("height", 26 + s.p);
      e.bol.setAttribute("opacity", suave(60, 200, s.p));
      e.fr.setAttribute("transform", "translate(" + (300 - 100 * V) + " " + (967 - 254 * V + s.frasco) + ") scale(" + V + ")");
      e.niv.setAttribute("y", 118 + s.nivel);
      e.gota.setAttribute("transform", "translate(300 " + (s.ty + s.gy) + ") scale(" + s.gs * 1.5 + " " + s.gs * 1.5 * (1 + Math.min(.35, s.gy / 700)) + ")");
      e.gota.setAttribute("opacity", s.go); e.sg.setAttribute("opacity", 1 - s.some);
    }
    function medir() {
      var r = c.firstElementChild.getBoundingClientRect(), q = palco.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      E = r.width < 900 ? .72 : 1; V = r.width < 900 ? .95 : 1.25; por();
      W = r.width; H = r.height; K = q.height / 1000; tela.width = W * d; tela.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      X0 = q.left - r.left + q.width / 2; YB = q.top - r.top + 812 * K;
    }
    var semente = 7, sorte = function () { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    var fibras = []; for (var i = 0; i < 130; i++) fibras.push({ x: sorte(), y: sorte(), a: (sorte() > .5 ? 1 : -1) * (.06 + sorte() * .3), l: 110 + sorte() * 170, velha: i % 5 === 0 });
    function altura(px, i, t) { // relevo da pele na coluna px, camada i
      var dx = px - X0, ad = Math.abs(dx), solto = suave(0, 1, (s.relax * (W * .75 + 320) - ad) / 320), k = 1 - i * .13, y;
      if (tipo === "linhas") { // vincos: morros redondos com dobra aguda no meio, mais fundos perto da gota
        var u = dx * .0165 + .35 * Math.sin(px * .006) + Math.PI / 2, fundo = .3 + .7 * Math.exp(-dx * dx / 190000);
        y = 46 * k * fundo * (1 - .9 * solto) * (.62 - Math.pow(Math.abs(Math.sin(u)), .62));
      }
      else if (tipo === "volume") y = 104 * k * (1 - .93 * s.relax) * Math.exp(-dx * dx / 13500) + 3 * Math.sin(px * .012 + i);
      else y = 30 * k * (1 - .9 * solto) * Math.sin(px * .0065 + 1.1) + 7 * (1 - solto) * Math.sin(px * .03 + i);
      if (s.imp > 0 && s.imp < 1) y += 20 * k * Math.sin(ad * .055 - s.imp * 17) * Math.exp(-ad / 230) * (1 - s.imp) * Math.min(1, s.imp * 9);
      return y + 2.2 * Math.sin(px * .008 + t * .9 + i * .7);
    }
    function linha(i, passo, t) { var by = YB + i * passo; x.beginPath(); for (var px = -8; px <= W + 8; px += 4) { var y = by + altura(px, i, t); px < 0 ? x.moveTo(px, y) : x.lineTo(px, y); } }
    function desenhar(t) {
      x.clearRect(0, 0, W, H); if (s.pele < .01) return;
      var passo = Math.max(17, 27 * K * 1.1), a = s.pele, desce = (1 - a) * 90; x.save(); x.translate(0, desce);
      linha(0, passo, t); x.lineTo(W + 8, H + 100); x.lineTo(-8, H + 100); x.closePath();
      var g = x.createLinearGradient(0, YB - 40, 0, H); g.addColorStop(0, "rgba(143,240,228," + .3 * a + ")"); g.addColorStop(1, "rgba(18,165,165," + .05 * a + ")"); x.fillStyle = g; x.fill();
      if (tipo === "volume" && s.relax > 0) { // o gel ocupa exatamente o vão entre o sulco antigo e a pele nova
        x.beginPath(); for (var px = X0 - 330; px <= X0 + 330; px += 7) x.lineTo(px, YB + altura(px, 0, t) + 5);
        for (px = X0 + 330; px >= X0 - 330; px -= 7) x.lineTo(px, YB + 5 + altura(px, 0, t) + 104 * .93 * s.relax * Math.exp(-(px - X0) * (px - X0) / 13500));
        var v = x.createLinearGradient(X0 - 160, 0, X0 + 160, 0); v.addColorStop(0, "#12A5A5"); v.addColorStop(.5, "#8FF0E4"); v.addColorStop(1, "#12A5A5"); x.fillStyle = v; x.globalAlpha = .92; x.fill(); x.globalAlpha = 1;
      }
      if (tipo === "fibras") {
        x.lineCap = "round"; x.lineWidth = 2;
        fibras.forEach(function (f) {
          var fx = f.x * W, n = suave(0, 1, (s.relax * (W * .75 + 320) - Math.abs(fx - X0)) / 320), q = f.velha ? 1 : n; if (q < .02) return;
          var fy = YB + 16 + altura(fx, 1, t) + f.y * (H - YB - 10), l = f.l * q / 2, cx = Math.cos(f.a) * l, cy = Math.sin(f.a) * l;
          x.strokeStyle = f.velha ? "rgba(255,255,255," + .3 * a + ")" : "rgba(143,240,228," + .8 * q * a + ")"; x.beginPath(); x.moveTo(fx - cx, fy - cy); x.bezierCurveTo(fx - cx * .3, fy - cy - 22 * q, fx + cx * .3, fy + cy + 22 * q, fx + cx, fy + cy); x.stroke();
        });
      }
      for (var i = 0; i < (tipo === "linhas" ? 6 : 1); i++) { linha(i, passo, t); x.lineWidth = i ? 2 : 3.5; x.strokeStyle = "rgba(233,255,251," + (i ? .62 - i * .09 : 1) * a + ")"; x.stroke(); }
      x.restore();
    }
    var tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: function () { por(); var p = tl.progress(), n = p < .37 ? 0 : p < .68 ? 1 : 2; falas.forEach(function (f, i) { f.classList.toggle("ativo", i === n); f.classList.toggle("foi", i < n); }); },
      scrollTrigger: { trigger: c, start: "top 35%", end: "bottom bottom", scrub: .5, invalidateOnRefresh: true, onRefresh: medir } });
    tl.fromTo(s, { ty: 470 }, { ty: 640, duration: .12 }, 0).to(s, { ty: 905, duration: .1 }, .12)
      .to(s, { p: 236, nivel: 92, duration: .17, ease: "sine.inOut" }, .2)
      .to(s, { ty: 580, duration: .13 }, .38).to(s, { frasco: 420, duration: .12, ease: "power2.in" }, .4).to(s, { pele: 1, duration: .1 }, .46)
      .to(s, { giro: 9, duration: .1 }, .44)
      .to(s, { p: 214, duration: .09, ease: "sine.inOut" }, .53).fromTo(s, { gs: .1 }, { gs: 1, duration: .09, ease: "sine.out" }, .53).set(s, { go: 1 }, .53)
      .to(s, { gy: 196, duration: .07, ease: "power2.in" }, .63).set(s, { go: 0 }, .7)
      .to(s, { imp: 1, duration: .2, ease: "power1.out" }, .7).to(s, { relax: 1, duration: .24, ease: "sine.inOut" }, .71)
      .to(s, { ty: 380, giro: 0, duration: .2 }, .74).to(s, { some: function () { return innerWidth < 900 ? 1 : 0; }, duration: .12 }, .74).to({}, { duration: .04 }, .96);
    medir(); por(); new ResizeObserver(medir).observe(c.firstElementChild);
    ScrollTrigger.create({ trigger: c, start: "top bottom", end: "bottom top", onToggle: function (q) { visto = q.isActive; raiz.classList.toggle("na-cena", visto); } });
    gsap.ticker.add(function (t) { if (visto) desenhar(t); });
  }

  // ---------- câmera no rosto ----------
  function camera() {
    var c = $(".camera"); if (!c) return;
    var foto = $(".camera-foto", c), tela = $(".camera-tela", c), ps = $$(".passo", c), fichas = $$(".ficha", c), fila = $(".fichas", c), focos = $$(".foco", c), atual = 0, n = ps.length, W, H, FW, FH;
    var cam = ps.map(function (p) { return { x: +p.dataset.x / 100, y: +p.dataset.y / 100, z: +p.dataset.zoom, par: p.dataset.par === "1" }; });
    function medir() { W = tela.clientWidth; H = tela.clientHeight; FW = Math.max(W, H * 1.5); FH = FW / 1.5; foto.style.width = FW + "px"; foto.style.height = FH + "px"; }
    function mirar(p) {
      var f = p * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = suave(.28, .72, f - i), a = cam[i], b = cam[i + 1], cel = W < 900;
      // no celular a foto aproxima menos (menos ainda em área dos dois lados) e pode subir além da borda, para a área ficar acima do texto
      var zc = function (q) { return zoomDe(q.z, q.par, cel); };
      var z = Math.max(1, zc(a) + (zc(b) - zc(a)) * k - Math.sin(k * Math.PI) * (cel ? .05 : .1));
      var x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
      enquadrar(foto, W, H, FW, FH, z, x, y);
      var novo = Math.round(f); if (novo !== atual) mudar(novo);
    }
    function mudar(i) {
      atual = i;
      ps.forEach(function (p, j) { p.classList.toggle("ativo", j === i); p.classList.toggle("foi", j < i); p.inert = j !== i; });
      focos.forEach(function (o) { o.classList.toggle("ativo", +o.dataset.passo === i); });
      fichas.forEach(function (b, j) { b.setAttribute("aria-current", j + 1 === i ? "true" : "false"); });
      var b = fichas[i - 1]; if (fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: b ? b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2 : 0, behavior: "smooth" });
    }
    var st = ScrollTrigger.create({ trigger: c, start: "top top", end: "bottom bottom", onUpdate: function (q) { mirar(q.progress); }, onRefresh: function (q) { medir(); mirar(q.progress); } });
    fichas.forEach(function (b) { b.addEventListener("click", function () { ir(st.start + (st.end - st.start) * (+b.dataset.ir / (n - 1))); }); });
    medir(); mudar(0); mirar(0);
    gsap.fromTo(tela, { clipPath: "inset(14% 5% 0% 5% round 60px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: c, start: "top 85%", end: "top top", scrub: true } });
  }

  // ---------- galeria presa à rolagem ----------
  function galeria() {
    gsap.matchMedia().add("(min-width:900px)", function () {
      var g = $(".galeria"); if (!g) return;
      var t = $(".trilho", g), falta = function () { return Math.max(0, t.scrollWidth - innerWidth); };
      function alto() { g.style.height = innerHeight + falta() + "px"; } alto(); ScrollTrigger.addEventListener("refreshInit", alto);
      var tw = gsap.to(t, { x: function () { return -falta(); }, ease: "none", scrollTrigger: { trigger: g, start: "top top", end: "bottom bottom", scrub: .3, invalidateOnRefresh: true } });
      $$(".cartao", g).forEach(function (k) {
        gsap.fromTo($("img", k), { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: k, containerAnimation: tw, start: "left right", end: "right left", scrub: true } });
        gsap.from(k, { rotate: 5, y: 60, ease: "none", scrollTrigger: { trigger: k, containerAnimation: tw, start: "left 105%", end: "left 62%", scrub: true } });
      });
      function foco(e) { var k = e.target.closest(".cartao"); if (k && e.target.matches(":focus-visible")) { g.firstElementChild.scrollLeft = 0; ir(tw.scrollTrigger.start + lim(0, falta(), k.offsetLeft - innerWidth * .3)); } }
      g.addEventListener("focusin", foco);
      return function () { g.style.height = ""; ScrollTrigger.removeEventListener("refreshInit", alto); g.removeEventListener("focusin", foco); };
    });
  }

  // ---------- cartões que se empilham ----------
  function pilha() {
    var k = $$(".etapa"); k.forEach(function (o, i) {
      if (i < k.length - 1) gsap.to(o, { scale: .9 + i * .015, rotate: i % 2 ? 1.2 : -1.2, ease: "none", scrollTrigger: { trigger: k[i + 1], start: "top bottom", end: "top 18%", scrub: true } });
      gsap.fromTo($(".etapa-midia>*", o), { scale: 1.22 }, { scale: 1, ease: "none", scrollTrigger: { trigger: o, start: "top bottom", end: "top 20%", scrub: true } });
    });
  }

  // ---------- avaliações que correm com a rolagem ----------
  function fitas() {
    $$(".fita").forEach(function (f) {
      var t = f.firstElementChild, ul = t.firstElementChild, sentido = +f.dataset.sentido, x = 0, larg = 0, ritmo = 1, quer = 1, visto = false, torce = 0;
      var medir = function () { larg = ul.getBoundingClientRect().width; }; medir(); new ResizeObserver(medir).observe(ul);
      ScrollTrigger.create({ trigger: f, start: "top bottom", end: "bottom top", onToggle: function (q) { visto = q.isActive; } });
      f.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") quer = 0; }); f.addEventListener("pointerleave", function () { quer = 1; });
      gsap.ticker.add(function (_, dt) {
        if (!visto || !larg) return; var v = lenis ? lenis.velocity : 0; ritmo += (quer - ritmo) * .07;
        x += sentido * (54 * ritmo + Math.abs(v) * 14) * Math.min(dt, 50) / 1000; if (x <= -larg) x += larg; if (x > 0) x -= larg;
        torce += (lim(-9, 9, v * -.28) - torce) * .12; t.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0) skewX(" + torce.toFixed(2) + "deg)";
      });
    });
  }

  // ---------- títulos, frase, números, lojas ----------
  function textos() {
    $$("[data-letras]").forEach(function (h) {
      SplitText.create(h, { type: "words,chars", mask: "words", wordsClass: "pl", autoSplit: false, onSplit: function (q) {
        var o = { yPercent: 115, duration: .95, ease: "expo.out", stagger: { each: .016, ease: "power1.in" } };
        if (h.dataset.letras !== "ja") o.scrollTrigger = { trigger: h, start: "top 88%" }; return gsap.from(q.chars, o);
      } });
    });
    $$("[data-pinta]").forEach(function (p) {
      var q = SplitText.create(p, { type: "words" });
      gsap.fromTo(q.words, { opacity: .14 }, { opacity: 1, ease: "none", stagger: .1, scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 48%", scrub: .3 } });
    });
    $$("[data-conta]").forEach(function (b) {
      var fim = +b.dataset.conta, final = b.textContent, dec = b.dataset.conta.indexOf(".") > -1, o = { v: 0 }, num = final.match(/[\d,]+/)[0];
      var alvo = b.closest(".heroi"), quando = alvo ? { trigger: alvo, start: function () { return "top -" + innerHeight * .72; } } : { trigger: b, start: "top 90%" };
      gsap.to(o, { v: fim, duration: 1.5, ease: "power3.out", scrollTrigger: quando, onUpdate: function () { b.textContent = final.replace(num, dec ? o.v.toFixed(1).replace(".", ",") : Math.round(o.v)); }, onComplete: function () { b.textContent = final; } });
    });
    var lj = $$(".loja"); if (lj.length) { gsap.set(lj, { y: 70, opacity: 0 }); ScrollTrigger.batch(lj, { start: "top 94%", once: true, onEnter: function (l) { gsap.to(l, { y: 0, opacity: 1, duration: .8, stagger: .07, ease: "expo.out", clearProps: "transform,opacity" }); } }); }
    var d = $(".dentro-foto,.dentro-mapa"); if (d) {
      gsap.from(d, { clipPath: "inset(46% 40% 46% 40% round 400px)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" });
      gsap.from(".dentro-texto>:not(h1)", { y: 24, opacity: 0, duration: .8, stagger: .07, delay: .35, clearProps: "transform,opacity" });
      if ($("img", d)) gsap.fromTo($("img", d), { yPercent: -4 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: d, start: "top top", end: "bottom top", scrub: true } });
    }
    gsap.from(".assinatura", { yPercent: 70, ease: "none", scrollTrigger: { trigger: ".rodape", start: "top 60%", end: "bottom bottom", scrub: .4 } });
  }

  // ---------- cursor em cápsula, menu que se recolhe, seringa do canto ----------
  function detalhes() {
    var cur = $(".cursor"), tx = $("span", cur);
    if (mira) {
      var qx = gsap.quickTo(cur, "x", { duration: .35, ease: "power3" }), qy = gsap.quickTo(cur, "y", { duration: .35, ease: "power3" });
      var px = -1, py = -1, olhar = function (alvo) { var a = alvo && alvo.closest && alvo.closest("[data-cursor]"); if (a) tx.textContent = a.dataset.cursor; cur.classList.toggle("ativo", !!a); };
      addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; qx(px); qy(py); olhar(e.target); }, { passive: true });
      addEventListener("scroll", function () { if (px >= 0) olhar(document.elementFromPoint(px, py)); }, { passive: true }); // a página anda e o mouse fica parado
      document.addEventListener("pointerleave", function () { olhar(null); });
    }
    var emb = $(".p-embolo"), liq = $(".p-liquido"), pr = $(".progresso");
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: function (q) {
      var p = q.progress, y = scrollY; emb.setAttribute("transform", "translate(0 " + (21 - 146 * p) + ")"); liq.setAttribute("y", 175 - 146 * p); liq.setAttribute("height", 146 * p);
      pr.classList.toggle("ver", y > innerHeight * .8);
    } });
  }

  // a foto do cartão vira a foto da página do procedimento (navegadores com transição entre páginas)
  document.addEventListener("click", function (e) { var a = e.target.closest(".cartao a"), i = a && $("[data-vt]", a); if (i && !e.metaKey && !e.ctrlKey) i.style.viewTransitionName = "foto"; });
  addEventListener("pageshow", function (e) { if (e.persisted) $$("[data-vt]").forEach(function (i) { i.style.viewTransitionName = ""; }); });

  var fontes = document.fonts ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 900); })]) : Promise.resolve();
  fontes.then(function () {
    [abertura, seringa, camera, galeria, pilha, fitas, textos, detalhes].forEach(function (f) { try { f(); } catch (erro) { console.error(f.name, erro); } });
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    if (location.hash.length > 1) { var alvo = document.getElementById(location.hash.slice(1)); if (alvo) setTimeout(function () { var y = alvo.getBoundingClientRect().top + scrollY - (alvo.matches(".loja") ? 110 : 0); if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y); }, 60); }
  });
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
