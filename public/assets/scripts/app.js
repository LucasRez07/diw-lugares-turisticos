// Home: carrossel, cards, pesquisa, favoritos, mapa e seção do autor.

const esc = (valor) =>
  String(valor ?? "").replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[caractere]));

const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const estadoHome = {
  lugares: [],
  favoritos: [],
  usuario: null,
  filtro: "",
};

const AUTOR_FALLBACK = {
  nome: "Lucas Rezende Silva",
  curso: "Ciência da Computação — PUC Minas",
  minibio:
    "Sou estudante de Ciência da Computação na PUC Minas e tenho interesse por lógica de programação, algoritmos, estruturas de dados e desenvolvimento de software. Gosto de criar programas que resolvem problemas e exigem raciocínio lógico. Este projeto reúne alguns dos lugares que mais representam Belo Horizonte e Minas Gerais.",
  foto: "assets/img/autor.jpg",
  github: "https://github.com/LucasRez07",
  linkedin: "",
  instagram: "",
};

/** Busca um recurso da API e devolve o JSON. */
async function buscarJson(caminho, opcoes = {}) {
  const resposta = await fetch(apiUrl(caminho), opcoes);
  if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao acessar ${caminho}`);
  return resposta.json();
}

/** Verifica se um lugar está nos favoritos do usuário logado. */
function favoritoDoLugar(lugarId) {
  return estadoHome.favoritos.find((favorito) => String(favorito.lugarId) === String(lugarId));
}

/** Atualiza o ícone de coração de um botão. */
function atualizarCoracao(botao, favorito) {
  const icone = botao.querySelector("i");
  if (!icone) return;

  icone.classList.toggle("bi-heart-fill", favorito);
  icone.classList.toggle("bi-heart", !favorito);
  botao.classList.toggle("favoritado", favorito);
  botao.setAttribute("aria-pressed", String(favorito));
  botao.setAttribute(
    "aria-label",
    favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"
  );
  botao.title = favorito ? "Remover dos favoritos" : "Adicionar aos favoritos";
}

/** Monta o carrossel apenas com os lugares em destaque. */
function renderCarrossel() {
  const slides = document.getElementById("slides");
  const indicadores = document.getElementById("indicadores");
  const carrossel = document.getElementById("carrossel");
  if (!slides || !indicadores || !carrossel) return;

  const destaques = estadoHome.lugares.filter((lugar) => lugar.destaque);

  if (destaques.length === 0) {
    slides.innerHTML =
      '<div class="carousel-item active"><div class="alert alert-info m-0">Nenhum lugar em destaque cadastrado.</div></div>';
    indicadores.innerHTML = "";
    return;
  }

  indicadores.innerHTML = destaques
    .map(
      (lugar, indice) => `
      <button type="button" data-bs-target="#carrossel" data-bs-slide-to="${indice}"
        class="${indice === 0 ? "active" : ""}" aria-current="${indice === 0 ? "true" : "false"}"
        aria-label="Slide ${indice + 1}"></button>`
    )
    .join("");

  slides.innerHTML = destaques
    .map(
      (lugar, indice) => `
      <div class="carousel-item ${indice === 0 ? "active" : ""}">
        <a href="detalhes.html?id=${encodeURIComponent(lugar.id)}" class="carousel-link d-block">
          <img src="${esc(lugar.imagem)}" class="d-block w-100" alt="${esc(lugar.nome)}">
          <div class="carousel-caption text-start">
            <span class="badge bg-warning text-dark mb-2">${esc(lugar.categoria)}</span>
            <h2 class="h3 mb-1">${esc(lugar.nome)}</h2>
            <p class="mb-2 d-none d-sm-block">${esc(lugar.descricao)}</p>
            <span class="btn btn-sm btn-light">
              Ver detalhes <i class="bi bi-arrow-right ms-1"></i>
            </span>
          </div>
        </a>
      </div>`
    )
    .join("");

  const mostrarControles = destaques.length > 1;
  carrossel.querySelector(".carousel-control-prev")?.classList.toggle("d-none", !mostrarControles);
  carrossel.querySelector(".carousel-control-next")?.classList.toggle("d-none", !mostrarControles);
  indicadores.classList.toggle("d-none", !mostrarControles);

  // O Bootstrap inicializa o carrossel antes de os slides serem carregados.
  // Recriamos a instância para que o autoplay e os controles usem os itens certos.
  if (window.bootstrap && mostrarControles) {
    bootstrap.Carousel.getInstance(carrossel)?.dispose();
    bootstrap.Carousel.getOrCreateInstance(carrossel, { interval: 6000 }).cycle();
  }
}

/** Monta o grid de cards, respeitando o filtro de pesquisa. */
function renderCards() {
  const container = document.getElementById("cards");
  const semResultados = document.getElementById("semResultados");
  if (!container) return;

  const termo = normalizar(estadoHome.filtro);
  const lugares = estadoHome.lugares.filter((lugar) => {
    if (!termo) return true;
    return normalizar(`${lugar.nome} ${lugar.cidade}`).includes(termo);
  });

  container.innerHTML = lugares
    .map((lugar) => {
      const favorito = Boolean(favoritoDoLugar(lugar.id));
      return `
        <div class="col-12 col-sm-6 col-lg-4 col-xl-3">
          <article class="card card-lugar h-100 border-0 shadow-sm" data-id="${esc(lugar.id)}"
            role="button" tabindex="0" aria-label="Ver detalhes de ${esc(lugar.nome)}">
            <div class="position-relative">
              <img src="${esc(lugar.imagem)}" class="card-img-top" alt="${esc(lugar.nome)}" loading="lazy">
              ${lugar.destaque ? '<span class="badge bg-warning text-dark badge-destaque">Destaque</span>' : ""}
              <button type="button" class="btn-favorito ${favorito ? "favoritado" : ""}" data-id="${esc(lugar.id)}"
                aria-pressed="${favorito}" aria-label="${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
                title="${favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}">
                <i class="bi ${favorito ? "bi-heart-fill" : "bi-heart"}"></i>
              </button>
            </div>
            <div class="card-body">
              <h3 class="h6 card-title mb-1">${esc(lugar.nome)}</h3>
              <p class="card-text small text-muted mb-3">${esc(lugar.descricao)}</p>
              <div class="d-flex justify-content-between align-items-center gap-2">
                <span class="badge text-bg-light border">
                  <i class="bi bi-geo-alt me-1"></i>${esc(lugar.cidade)}
                </span>
                <span class="small text-verde fw-semibold">${esc(lugar.categoria)}</span>
              </div>
            </div>
          </article>
        </div>`;
    })
    .join("");

  if (semResultados) semResultados.classList.toggle("d-none", lugares.length > 0);
}

/** Alterna o favorito de um lugar sem recarregar a página. */
async function alternarFavorito(lugarId, botao) {
  if (!estadoHome.usuario) {
    alert("Faça login para favoritar este lugar.");
    window.location.href = "login.html";
    return;
  }

  const lugar = estadoHome.lugares.find((item) => String(item.id) === String(lugarId));
  if (!lugar) return;

  const favorito = favoritoDoLugar(lugar.id);
  botao.disabled = true;

  try {
    if (favorito) {
      const resposta = await fetch(apiUrl(`/favoritos/${favorito.id}`), { method: "DELETE" });
      if (!resposta.ok) throw new Error("Falha ao remover favorito");
      estadoHome.favoritos = estadoHome.favoritos.filter(
        (item) => String(item.id) !== String(favorito.id)
      );
    } else {
      const novoFavorito = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        usuarioId: estadoHome.usuario.id,
        lugarId: lugar.id,
      };

      const resposta = await fetch(apiUrl("/favoritos"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoFavorito),
      });

      if (!resposta.ok) throw new Error("Falha ao adicionar favorito");
      estadoHome.favoritos.push(await resposta.json());
    }

    const agoraFavorito = Boolean(favoritoDoLugar(lugar.id));
    document
      .querySelectorAll(".btn-favorito")
      .forEach((outroBotao) => {
        if (String(outroBotao.dataset.id) === String(lugar.id)) {
          atualizarCoracao(outroBotao, agoraFavorito);
        }
      });
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemHome"),
      "Não foi possível atualizar o favorito. Verifique se o JSON Server está rodando.",
      "danger"
    );
  } finally {
    botao.disabled = false;
  }
}

/** Liga os eventos de clique e teclado dos cards. */
function configurarEventosCards() {
  const container = document.getElementById("cards");
  if (!container) return;

  container.addEventListener("click", (evento) => {
    const botaoFavorito = evento.target.closest(".btn-favorito");
    if (botaoFavorito) {
      evento.stopPropagation();
      alternarFavorito(botaoFavorito.dataset.id, botaoFavorito);
      return;
    }

    const card = evento.target.closest(".card-lugar");
    if (card) window.location.href = `detalhes.html?id=${encodeURIComponent(card.dataset.id)}`;
  });

  container.addEventListener("keydown", (evento) => {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    if (evento.target.closest(".btn-favorito")) return;

    const card = evento.target.closest(".card-lugar");
    if (card) {
      evento.preventDefault();
      window.location.href = `detalhes.html?id=${encodeURIComponent(card.dataset.id)}`;
    }
  });
}

/** Configura o campo de pesquisa por nome ou cidade. */
function configurarPesquisa() {
  const campo = document.getElementById("pesquisaLugares");
  if (!campo) return;

  campo.addEventListener("input", () => {
    estadoHome.filtro = campo.value;
    renderCards();
  });
}

/** Monta o mapa Leaflet com um marcador por lugar. */
function renderMapa() {
  const container = document.getElementById("mapa");
  if (!container) return;

  if (typeof L === "undefined") {
    container.innerHTML =
      '<div class="alert alert-warning m-3">Não foi possível carregar o mapa. Verifique sua conexão.</div>';
    return;
  }

  const mapa = L.map(container).setView([-19.9, -43.9], 7);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  }).addTo(mapa);

  const grupo = L.featureGroup().addTo(mapa);

  estadoHome.lugares.forEach((lugar) => {
    const latitude = Number(lugar.latitude);
    const longitude = Number(lugar.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    L.marker([latitude, longitude])
      .addTo(grupo)
      .bindPopup(`
        <div class="popup-lugar">
          <img src="${esc(lugar.imagem)}" alt="${esc(lugar.nome)}">
          <strong>${esc(lugar.nome)}</strong>
          <div class="small text-muted">${esc(lugar.cidade)}</div>
          <a href="detalhes.html?id=${encodeURIComponent(lugar.id)}" class="btn btn-sm btn-verde mt-2 w-100">
            Ver detalhes
          </a>
        </div>
      `);
  });

  if (estadoHome.lugares.length > 0) {
    mapa.fitBounds(grupo.getBounds(), { padding: [30, 30] });
  }
}

/** Monta a seção do autor. */
function renderAutor(autor) {
  const container = document.getElementById("autorConteudo");
  if (!container) return;

  const dados = autor || AUTOR_FALLBACK;
  const redes = [
    dados.github
      ? `<a href="${esc(dados.github)}" target="_blank" rel="noopener" class="btn btn-outline-verde btn-sm"><i class="bi bi-github me-1"></i>GitHub</a>`
      : "",
    dados.linkedin
      ? `<a href="${esc(dados.linkedin)}" target="_blank" rel="noopener" class="btn btn-outline-verde btn-sm"><i class="bi bi-linkedin me-1"></i>LinkedIn</a>`
      : "",
    dados.instagram
      ? `<a href="${esc(dados.instagram)}" target="_blank" rel="noopener" class="btn btn-outline-verde btn-sm"><i class="bi bi-instagram me-1"></i>Instagram</a>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  container.innerHTML = `
    <div class="card border-0 shadow-sm">
      <div class="card-body p-4">
        <div class="row align-items-center g-4">
          <div class="col-12 col-md-3 text-center">
            <img src="${esc(dados.foto)}" alt="Foto de ${esc(dados.nome)}" class="rounded-circle autor-foto">
          </div>
          <div class="col-12 col-md-9">
            <h3 class="h5 mb-1">${esc(dados.nome)}</h3>
            <p class="text-verde fw-semibold mb-1">${esc(dados.curso)}</p>
            <p class="mb-3">${esc(dados.minibio)}</p>
            <div class="d-flex flex-wrap gap-2">${redes}</div>
          </div>
        </div>
      </div>
    </div>`;
}

/** Carrega os dados da home e monta todas as seções. */
async function iniciarHome() {
  estadoHome.usuario = getUsuarioCorrente();

  try {
    const [lugares, autor] = await Promise.all([
      buscarJson("/lugares"),
      buscarJson("/autor/1").catch(() => AUTOR_FALLBACK),
    ]);

    estadoHome.lugares = lugares;

    if (estadoHome.usuario) {
      estadoHome.favoritos = await buscarJson(
        `/favoritos?usuarioId=${encodeURIComponent(estadoHome.usuario.id)}`
      ).catch(() => []);
    }

    renderCarrossel();
    renderCards();
    renderMapa();
    renderAutor(autor);
    configurarEventosCards();
    configurarPesquisa();
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemHome"),
      "Não foi possível carregar os lugares. Verifique se o JSON Server está rodando com npm start.",
      "danger"
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("carrossel")) iniciarHome();
});
