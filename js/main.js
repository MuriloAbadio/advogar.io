/* main.js — cabeçalho, rodapé, aviso de conformidade e formulário.
 * EDITE APENAS O BLOCO "DADOS": ele alimenta todas as páginas.
 * Conformidade: Provimento 205/2021 do CFOAB e Código de Ética e Disciplina da OAB.
 * Sem pop-ups, contagem regressiva, depoimentos ou ofertas — de propósito. */
(function () {
  "use strict";

  // ===== DADOS (preencha com informações reais e verificáveis) =====
  var DADOS = {
    escritorio: "Sobrenome & Associados",
    registroSociedade: "OAB/UF nº 00.000",
    advogado: "Nome do Advogado(a)",
    oab: "OAB/UF nº 000.000",
    endereco: "Rua Exemplo, 000 — Sala 00, Cidade/UF",
    telefone: "(00) 0000-0000",
    email: "contato@exemplo.com.br",
    horario: "Segunda a sexta, das 9h às 18h",
    idiomas: "Português",
    endpointForm: "" // ex.: URL do Formspree. Vazio = abre o e-mail do visitante
  };

  var base = document.body.getAttribute("data-base") || "";
  var pagina = document.body.getAttribute("data-pagina") || "";
  var links = [
    ["index.html", "Início", "inicio"],
    ["pages/escritorio.html", "O Escritório", "escritorio"],
    ["pages/areas-de-atuacao.html", "Áreas de Atuação", "areas"],
    ["pages/contato.html", "Contato", "contato"],
    ["pages/aviso-legal.html", "Informações Legais", "legal"]
  ];

  var menu = links.map(function (l) {
    return '<li><a href="' + base + l[0] + '"' + (l[2] === pagina ? ' class="ativo"' : "") + ">" + l[1] + "</a></li>";
  }).join("");

  var topo = document.createElement("header");
  topo.className = "topo";
  topo.innerHTML = '<div class="container"><a class="logo" href="' + base + 'index.html">' +
    DADOS.escritorio.replace("&", "<span>&amp;</span>") + "</a>" +
    '<button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>' +
    '<nav aria-label="Menu principal"><ul class="menu" id="menu">' + menu + "</ul></nav></div>";
  document.body.insertBefore(topo, document.body.firstChild);

  var btn = topo.querySelector(".menu-btn"), ul = topo.querySelector(".menu");
  btn.addEventListener("click", function () {
    var aberto = ul.classList.toggle("aberto");
    btn.setAttribute("aria-expanded", aberto);
  });

  var rodape = document.createElement("footer");
  rodape.className = "rodape";
  rodape.innerHTML = '<div class="container">' +
    "<p><strong>" + DADOS.escritorio + "</strong> — " + DADOS.registroSociedade + "</p>" +
    "<p>" + DADOS.advogado + " — " + DADOS.oab + "</p>" +
    "<p>" + DADOS.endereco + " · " + DADOS.telefone + " · " + DADOS.email + "</p>" +
    "<p>Atendimento: " + DADOS.horario + " · Idiomas: " + DADOS.idiomas + "</p>" +
    '<p class="aviso">Este site tem caráter exclusivamente informativo, em conformidade com o Código de Ética e Disciplina da OAB e o Provimento 205/2021 do CFOAB. ' +
    "Seu conteúdo não constitui oferta de serviços, aconselhamento jurídico, nem promessa ou garantia de resultados. " +
    '<a href="' + base + 'pages/aviso-legal.html">Informações legais e privacidade</a>. © <span id="ano"></span> ' + DADOS.escritorio + ".</p></div>";
  document.body.appendChild(rodape);
  document.getElementById("ano").textContent = new Date().getFullYear();

  Array.prototype.forEach.call(document.querySelectorAll("[data-dado]"), function (el) {
    var v = DADOS[el.getAttribute("data-dado")];
    if (v) el.textContent = v;
  });

  // ===== Carrossel da faixa de áreas (troca a cada 4 segundos) =====
  var trilho = document.getElementById("faixa-trilho");
  if (trilho) {
    var itens = trilho.querySelectorAll("span");
    var pontosBox = document.getElementById("faixa-pontos");
    var faixa = trilho.closest(".faixa");
    var atual = 0;
    var timer = null;

    Array.prototype.forEach.call(itens, function (_, idx) {
      var dot = document.createElement("button");
      dot.type = "button";
      if (idx === 0) dot.className = "ativo";
      dot.addEventListener("click", function () {
        irPara(idx);
        reiniciar();
      });
      pontosBox.appendChild(dot);
    });

    var pontos = pontosBox.querySelectorAll("button");

    function irPara(indice) {
      atual = (indice + itens.length) % itens.length;
      trilho.style.transform = "translateX(-" + (atual * 100) + "%)";
      Array.prototype.forEach.call(pontos, function (p, i) {
        p.classList.toggle("ativo", i === atual);
      });
    }

    function iniciar() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(function () {
        irPara(atual + 1);
      }, 4000);
    }

    function reiniciar() {
      clearInterval(timer);
      iniciar();
    }

    Array.prototype.forEach.call(faixa.querySelectorAll(".faixa-seta"), function (seta) {
      seta.addEventListener("click", function () {
        irPara(atual + Number(seta.getAttribute("data-dir")));
        reiniciar();
      });
    });

    faixa.addEventListener("mouseenter", function () { clearInterval(timer); });
    faixa.addEventListener("mouseleave", iniciar);

    iniciar();
  }

  // ===== Formulário de contato (sem pop-up, com consentimento LGPD) =====
  var form = document.getElementById("form-contato");
  if (form) {
    var msg = form.querySelector(".msg");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nome = form.nome.value.trim(), email = form.email.value.trim(), texto = form.mensagem.value.trim();
      if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !texto) {
        msg.className = "msg erro"; msg.textContent = "Preencha nome, e-mail válido e mensagem."; return;
      }
      if (!form.lgpd.checked) {
        msg.className = "msg erro"; msg.textContent = "É necessário concordar com o tratamento dos dados para enviar."; return;
      }
      var tel = form.telefone.value.trim();
      if (DADOS.endpointForm) {
        fetch(DADOS.endpointForm, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ nome: nome, email: email, telefone: tel, mensagem: texto }) })
          .then(function () { msg.className = "msg ok"; msg.textContent = "Mensagem enviada. Retornaremos em horário de atendimento."; form.reset(); })
          .catch(function () { msg.className = "msg erro"; msg.textContent = "Não foi possível enviar. Use o e-mail ou telefone indicados."; });
      } else {
        var corpo = "Nome: " + nome + "\nE-mail: " + email + "\nTelefone: " + tel + "\n\n" + texto;
        location.href = "mailto:" + DADOS.email + "?subject=" + encodeURIComponent("Contato pelo site") + "&body=" + encodeURIComponent(corpo);
        msg.className = "msg ok"; msg.textContent = "Abrindo seu programa de e-mail para concluir o envio.";
      }
    });
  }
})();