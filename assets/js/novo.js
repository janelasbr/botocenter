/* Botocenter Fortaleza — desenho novo */
(function () {
  "use strict";

  // ===== CONFIGURAÇÃO =====
  var WHATSAPP = "5585996643522"; // só dígitos, com 55 + DDD. Provisório.
  var LEAD_ENDPOINT = "https://script.google.com/macros/s/AKfycbzU4tBeCc1l-3qTYRnmYs2fqvLyYZggWnATH2oCJYHHnR1YtwKqpZML-gaTaGfJQVRzaQ/exec"; // Google Apps Script. Vazio = não grava o contato.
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

  // ---------- Menu do celular ----------
  var hamb = $(".hamb"), nav = $("#menu");
  function menu(abrir) { nav.classList.toggle("aberto", abrir); hamb.setAttribute("aria-expanded", abrir); }
  hamb.addEventListener("click", function () { menu(hamb.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("aberto")) { menu(false); hamb.focus(); } });
  document.addEventListener("click", function (e) { if (nav.classList.contains("aberto") && !e.target.closest(".topo")) menu(false); });

  // ---------- Mapa do rosto ----------
  var mapa = $(".mapa"), fila = $(".rotulos"), atual = "inicio";
  function pinta(regiao, classe, liga) {
    $$('.zona[data-regiao="' + regiao + '"],.fio[data-regiao="' + regiao + '"]', mapa).forEach(function (g) { g.classList.toggle(classe, liga); });
  }
  function escolher(regiao) {
    if (regiao === atual) regiao = "inicio"; // tocar de novo desfaz
    pinta(atual, "ativa", false); pinta(regiao, "ativa", true);
    if ("todas" in mapa.dataset) mapa.classList.toggle("todas", regiao === "inicio");
    $$(".rotulo", mapa).forEach(function (b) {
      var sim = b.dataset.regiao === regiao;
      b.setAttribute("aria-pressed", sim);
      if (sim && fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: b.offsetLeft - fila.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2, behavior: pouco.matches ? "auto" : "smooth" });
    });
    $$("[data-painel]").forEach(function (p) {
      p.hidden = p.dataset.painel !== regiao;
      if (!p.hidden && p.animate) p.animate(pouco.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.23,1,.32,1)" });
    });
    atual = regiao;
    // no celular, o botão da barra acompanha a escolha e a explicação sobe para a tela
    var b = $("[data-painel='" + regiao + "'] .btn"), fixo = $(".barra .btn");
    ["regiaoNome", "procedimento"].forEach(function (k) { if (b.dataset[k]) fixo.dataset[k] = b.dataset[k]; else delete fixo.dataset[k]; });
    if (regiao !== "inicio" && innerWidth <= 1023) {
      // sobe só o que falta para ler, sem esconder a região marcada
      var topo = Math.min.apply(null, $$('.zona[data-regiao="' + regiao + '"] path', mapa).map(function (z) { return z.getBoundingClientRect().top; }));
      var falta = Math.min(b.getBoundingClientRect().bottom + 24 - innerHeight, topo - $(".topo").offsetHeight - 20);
      if (falta > 0) scrollBy({ top: falta, behavior: pouco.matches ? "auto" : "smooth" });
    }
  }
  if (mapa) mapa.addEventListener("click", function (e) { var a = e.target.closest(".rotulo,.alvo"); if (a) escolher(a.dataset.regiao); });
  if (mapa) ["mouseover", "mouseout"].forEach(function (t) {
    mapa.addEventListener(t, function (e) { var a = e.target.closest(".rotulo,.alvo"); if (a) pinta(a.dataset.regiao, "passa", t === "mouseover"); });
  });

  // ---------- Listas que abrem ----------
  function abrir(b, sim) { b.setAttribute("aria-expanded", sim); }
  $$(".abre").forEach(function (b) { b.addEventListener("click", function () { abrir(b, b.getAttribute("aria-expanded") !== "true"); }); });
  function pelaAncora() { var u = /^#unidade-[\w-]+$/.test(location.hash) && $(location.hash); if (u) abrir($(".abre", u), true); }
  addEventListener("hashchange", pelaAncora); pelaAncora();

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
  var unidades = $$(".unidade"), filtro = "todas";
  function filtrar() {
    var n = 0;
    unidades.forEach(function (u) {
      u.hidden = !(filtro === "todas" || (filtro === "agora" ? u.dataset.aberta === "1" : (" " + u.dataset.grupo + " ").indexOf(" " + filtro + " ") > -1));
      if (!u.hidden) n++;
    });
    var vazio = $(".vazio"); if (vazio) vazio.hidden = n > 0;
  }
  function atualizar() {
    var t = agora();
    unidades.forEach(function (u) {
      var s = situacao(JSON.parse(u.dataset.horas), t), e = $(".u-agora", u);
      u.dataset.aberta = s.aberta ? "1" : "0"; e.textContent = s.texto; e.classList.toggle("aberta", s.aberta);
    });
    filtrar();
    var e = $(".entrada .u-agora"); // página da unidade
    if (e) {
      var s = situacao(JSON.parse(e.dataset.horas), t), dia = t.especial ? "" : t.dia === 0 ? "domingo" : t.dia === 6 ? "sabado" : "util";
      e.textContent = s.texto; e.classList.toggle("aberta", s.aberta);
      $$(".entrada .u-horas div").forEach(function (l) { l.classList.toggle("hoje", l.dataset.dia === dia); });
    }
  }
  atualizar(); setInterval(atualizar, 60000);
  $$(".filtro .escolha").forEach(function (b, _, todos) {
    b.addEventListener("click", function () {
      filtro = b.dataset.filtro; todos.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); filtrar();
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
      janela.showModal(); janela.scrollTop = 0;
      if (matchMedia("(pointer: fine)").matches) form.nome.focus();
    });
  });
  $(".fechar", janela).addEventListener("click", function () { janela.close(); });
  janela.addEventListener("click", function (e) { if (e.target === janela) { var r = janela.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) janela.close(); } });

  // ---------- Formulário ----------
  // Guarda o contato na planilha sem atrasar o WhatsApp. Se a rede falhar, tenta mais uma vez; o id evita linha repetida.
  function gravar(d, segunda) {
    if (!LEAD_ENDPOINT) return;
    fetch(LEAD_ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(d) })
      .catch(function () { if (!segunda) setTimeout(function () { gravar(d, true); }, 4000); });
  }
  $$("form.form-agendar").forEach(function (form) {
    $(".regiao-escolhida button", form).addEventListener("click", function () { regiaoNoForm(form, ""); form.nome.focus(); });
    form.telefone.addEventListener("input", function () {
      var d = form.telefone.value.replace(/\D/g, "").slice(0, 11), r = d;
      if (d.length > 2) r = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 7) r = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length === 11 ? 7 : 6) + "-" + d.slice(d.length === 11 ? 7 : 6);
      form.telefone.value = r;
    });
    function erro(campo, texto) {
      var p = document.getElementById(campo.getAttribute("aria-describedby"));
      p.hidden = !texto; p.textContent = texto || ""; campo.setAttribute("aria-invalid", texto ? "true" : "false");
    }
    var regras = [
      [form.nome, function () { return form.nome.value.trim().length < 2 && "Escreva o seu nome."; }],
      [form.telefone, function () { return form.telefone.value.replace(/\D/g, "").length < 10 && "Escreva o número com DDD, por exemplo (85) 99999-9999."; }],
      [form.unidade, function () { return !form.unidade.value && "Escolha uma unidade ou “Tanto faz”."; }],
      [form.consentimento, function () { return !form.consentimento.checked && "Marque a autorização para continuarmos no WhatsApp."; }]
    ];
    regras.forEach(function (r) { ["input", "change"].forEach(function (ev) { r[0].addEventListener(ev, function () { if (r[0].getAttribute("aria-invalid") === "true" && !r[1]()) erro(r[0], ""); }); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.site.value) return; // robô
      var primeiro = null;
      regras.forEach(function (r) { var t = r[1](); erro(r[0], t); if (t && !primeiro) primeiro = r[0]; });
      if (primeiro) { primeiro.focus(); return; }
      var marcada = form.querySelector("[name=experiencia]:checked");
      var d = { nome: form.nome.value.trim(), telefone: form.telefone.value.replace(/\D/g, ""), unidade: form.unidade.value, procedimento: form.procedimento.value, regiao: form.regiao.value, experiencia: marcada ? marcada.value : "", pagina: location.pathname, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10) };
      gravar(d);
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

  // ---------- Barra do celular: sai quando já há um botão de agendar na tela ----------
  if ("IntersectionObserver" in window) {
    var barra = $(".barra"), vistos = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { vistos[x.isIntersecting ? "add" : "delete"](x.target); });
      barra.classList.toggle("some", vistos.size > 0 && innerWidth <= 1023);
    }, { rootMargin: "0px 0px -20px 0px" });
    $$(".painel .btn, .entrada .btn, .form-area").forEach(function (e) { io.observe(e); });

    var insta = $(".insta"), io2 = new IntersectionObserver(function (es) {
      if (!es.some(function (x) { return x.isIntersecting; })) return;
      io2.disconnect(); var s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.appendChild(s);
    }, { rootMargin: "600px" });
    if (insta) io2.observe(insta);
  }
})();
