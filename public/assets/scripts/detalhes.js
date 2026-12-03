// Página de detalhes: ficha do lugar, galeria e favorito.

const escDetalhes = (valor) =>
  String(valor ?? "").replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[caractere]));

const estadoDetalhes = {
  lugar: null,
  favorito: null,
  usuario: null,
};

/** Formata coordenadas para exibição. */
function formatarCoordenada(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero.toFixed(5) : "Não informado";
}

/** Exibe a mensagem amigável de lugar não encontrado. */
function renderizarNaoEncontrado() {
  const conteudo = document.getElementById("conteudoDetalhes");
  if (!conteudo) return;

  document.title = "Lugar não encontrado | Lugares MG";
  conteudo.innerHTML = `
    <div class="nao-encontrado card border-0 shadow-sm text-center">
      <div class="card-body p-4 p-md-5">
        <div class="nao-encontrado-icone mb-3">
          <i class="bi bi-compass"></i>
        </div>
        <h1 class="h3 mb-2">Lugar não encontrado</h1>
        <p class="text-muted mb-4">
          Não encontramos um lugar com o identificador informado. Ele pode ter sido removido
          ou o link pode estar incorreto.
        </p>
        <a href="index.html" class="btn btn-verde">
          <i class="bi bi-arrow-left me-1"></i> Voltar para a home
        </a>
      </div>
    </div>`;
}

/** Exibe um erro de conexão com opção de tentar novamente. */
function renderizarErroCarregamento() {
  const conteudo = document.getElementById("conteudoDetalhes");
  if (!conteudo) return;

  document.title = "Erro ao carregar | Lugares MG";
  conteudo.innerHTML = `
    <div class="nao-encontrado card border-0 shadow-sm text-center">
      <div class="card-body p-4 p-md-5">
        <div class="nao-encontrado-icone mb-3">
          <i class="bi bi-wifi-off"></i>
        </div>
        <h1 class="h3 mb-2">Não foi possível carregar o lugar</h1>
        <p class="text-muted mb-4">
          Verifique se o JSON Server está rodando com <code>npm start</code> e tente novamente.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <button type="button" class="btn btn-verde" id="btnTentarNovamente">
            <i class="bi bi-arrow-clockwise me-1"></i> Tentar novamente
          </button>
          <a href="index.html" class="btn btn-outline-verde">Voltar para a home</a>
        </div>
      </div>
    </div>`;

  document.getElementById("btnTentarNovamente")?.addEventListener("click", () => {
    window.location.reload();
  });
}

/** Atualiza o botão de favorito conforme o estado atual. */
function atualizarBotaoFavorito() {
  const botao = document.getElementById("btnFavorito");
  if (!botao) return;

  const favorito = Boolean(estadoDetalhes.favorito);
  const rotulo = favorito ? "Favoritado" : "Favoritar";

  botao.classList.toggle("favoritado", favorito);
  botao.setAttribute("aria-pressed", String(favorito));
  botao.setAttribute("aria-label", favorito ? "Remover dos favoritos" : "Adicionar aos favoritos");
  botao.title = favorito ? "Remover dos favoritos" : "Adicionar aos favoritos";
  botao.innerHTML = `<i class="bi ${favorito ? "bi-heart-fill" : "bi-heart"} me-2"></i>${rotulo}`;
}

/** Consulta se o lugar já está nos favoritos do usuário logado. */
async function buscarFavoritoDoUsuario(lugarId) {
  if (!estadoDetalhes.usuario) return null;

  const resposta = await fetch(
    apiUrl(
      `/favoritos?usuarioId=${encodeURIComponent(estadoDetalhes.usuario.id)}&lugarId=${encodeURIComponent(lugarId)}`
    )
  );

  if (!resposta.ok) throw new Error("Falha ao consultar favoritos");
  const favoritos = await resposta.json();
  return favoritos[0] || null;
}

/** Alterna o favorito do lugar atual. */
async function alternarFavorito() {
  const botao = document.getElementById("btnFavorito");
  if (!botao || !estadoDetalhes.lugar) return;

  if (!estadoDetalhes.usuario) {
    alert("Faça login para favoritar este lugar.");
    window.location.href = "login.html";
    return;
  }

  botao.disabled = true;

  try {
    if (estadoDetalhes.favorito) {
      const resposta = await fetch(apiUrl(`/favoritos/${estadoDetalhes.favorito.id}`), {
        method: "DELETE",
      });
      if (!resposta.ok) throw new Error("Falha ao remover favorito");
      estadoDetalhes.favorito = null;
    } else {
      const novoFavorito = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        usuarioId: estadoDetalhes.usuario.id,
        lugarId: estadoDetalhes.lugar.id,
      };

      const resposta = await fetch(apiUrl("/favoritos"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoFavorito),
      });

      if (!resposta.ok) throw new Error("Falha ao adicionar favorito");
      estadoDetalhes.favorito = await resposta.json();
    }

    atualizarBotaoFavorito();
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemDetalhes"),
      "Não foi possível atualizar o favorito. Verifique se o JSON Server está rodando.",
      "danger"
    );
  } finally {
    botao.disabled = false;
  }
}

/** Prepara o botão de favorito e o estado inicial. */
async function configurarFavorito(lugar) {
  const botao = document.getElementById("btnFavorito");
  if (!botao) return;

  if (estadoDetalhes.usuario) {
    try {
      estadoDetalhes.favorito = await buscarFavoritoDoUsuario(lugar.id);
    } catch (erro) {
      estadoDetalhes.favorito = null;
    }
  }

  atualizarBotaoFavorito();
  botao.addEventListener("click", alternarFavorito);
  botao.dataset.pronto = "true";
}

/** Abre uma foto da galeria em tamanho maior. */
function abrirFotoAmpliada(botao) {
  const modalElemento = document.getElementById("modalFoto");
  const imagem = document.getElementById("fotoAmpliada");
  const titulo = document.getElementById("tituloModalFoto");
  if (!modalElemento || !imagem || !titulo || !window.bootstrap) return;

  imagem.src = botao.dataset.src || "";
  imagem.alt = botao.dataset.alt || "";
  titulo.textContent = botao.dataset.alt || "Foto do lugar";

  bootstrap.Modal.getOrCreateInstance(modalElemento).show();
}

/** Liga os cliques das miniaturas da galeria. */
function configurarGaleria() {
  document.querySelectorAll(".galeria-item").forEach((botao) => {
    botao.addEventListener("click", () => abrirFotoAmpliada(botao));
  });
}

/** Monta a ficha completa do lugar. */
function renderizarDetalhes(lugar) {
  const conteudo = document.getElementById("conteudoDetalhes");
  if (!conteudo) return;

  document.title = `${lugar.nome} | Lugares MG`;

  const galeria = Array.isArray(lugar.galeria) ? lugar.galeria.filter(Boolean) : [];
  const latitude = Number(lugar.latitude);
  const longitude = Number(lugar.longitude);
  const linkMapa =
    Number.isFinite(latitude) && Number.isFinite(longitude)
      ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`
      : "";

  const informacoes = [
    { icone: "geo-alt", rotulo: "Cidade", valor: lugar.cidade },
    { icone: "tag", rotulo: "Categoria", valor: lugar.categoria },
    { icone: "calendar3", rotulo: "Melhor época", valor: lugar.melhorEpoca },
    { icone: "star", rotulo: "Destaque", valor: lugar.destaque ? "Sim" : "Não" },
    { icone: "geo", rotulo: "Latitude", valor: formatarCoordenada(lugar.latitude) },
    { icone: "geo", rotulo: "Longitude", valor: formatarCoordenada(lugar.longitude) },
  ];

  conteudo.innerHTML = `
    <nav aria-label="breadcrumb" class="mb-3">
      <ol class="breadcrumb mb-0">
        <li class="breadcrumb-item"><a href="index.html" class="link-verde">Início</a></li>
        <li class="breadcrumb-item active" aria-current="page">${escDetalhes(lugar.nome)}</li>
      </ol>
    </nav>

    <article>
      <div class="row g-4 align-items-stretch mb-4">
        <div class="col-12 col-lg-7">
          <img src="${escDetalhes(lugar.imagem)}" class="detalhe-imagem" alt="${escDetalhes(lugar.nome)}">
        </div>
        <div class="col-12 col-lg-5">
          <div class="detalhe-resumo h-100 d-flex flex-column">
            <div class="d-flex flex-wrap gap-2 mb-3">
              <span class="badge text-bg-light border">
                <i class="bi bi-tag me-1"></i>${escDetalhes(lugar.categoria)}
              </span>
              ${
                lugar.destaque
                  ? '<span class="badge bg-warning text-dark"><i class="bi bi-star-fill me-1"></i>Destaque</span>'
                  : ""
              }
            </div>

            <h1 class="h2 mb-2">${escDetalhes(lugar.nome)}</h1>
            <p class="lead fs-6 text-muted mb-3">${escDetalhes(lugar.descricao)}</p>
            <p class="detalhe-local mb-4">
              <i class="bi bi-geo-alt-fill me-1"></i>${escDetalhes(lugar.cidade)}
            </p>

            <div class="d-flex flex-wrap gap-2 mt-auto">
              <button type="button" class="btn btn-favorito-detalhe" id="btnFavorito" aria-pressed="false">
                <i class="bi bi-heart me-2"></i>Favoritar
              </button>
              ${
                linkMapa
                  ? `<a href="${escDetalhes(linkMapa)}" class="btn btn-outline-verde" target="_blank" rel="noopener">
                       <i class="bi bi-map me-1"></i> Abrir no mapa
                     </a>`
                  : ""
              }
            </div>
          </div>
        </div>
      </div>

      <section class="mb-5">
        <h2 class="secao">Sobre o lugar</h2>
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <p class="mb-0">${escDetalhes(lugar.detalhes)}</p>
          </div>
        </div>
      </section>

      <section class="mb-5">
        <h2 class="secao">Informações</h2>
        <div class="row g-3">
          ${informacoes
            .map(
              (info) => `
              <div class="col-6 col-md-4 col-xl-2">
                <div class="ficha-detalhe h-100">
                  <i class="bi bi-${info.icone}"></i>
                  <span class="ficha-rotulo">${escDetalhes(info.rotulo)}</span>
                  <span class="ficha-valor">${escDetalhes(info.valor || "Não informado")}</span>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="mb-4">
        <h2 class="secao">Galeria</h2>
        ${
          galeria.length > 0
            ? `<div class="row g-3">
                ${galeria
                  .map(
                    (foto, indice) => `
                    <div class="col-12 col-sm-6 col-lg-4">
                      <button type="button" class="galeria-item"
                        data-src="${escDetalhes(foto)}"
                        data-alt="${escDetalhes(lugar.nome)} — foto ${indice + 2}"
                        aria-label="Ampliar foto ${indice + 2} de ${escDetalhes(lugar.nome)}">
                        <img src="${escDetalhes(foto)}" alt="${escDetalhes(lugar.nome)} — foto ${indice + 2}" loading="lazy">
                        <span class="galeria-zoom"><i class="bi bi-zoom-in"></i></span>
                      </button>
                    </div>`
                  )
                  .join("")}
              </div>`
            : '<p class="text-muted mb-0">Nenhuma foto adicional cadastrada para este lugar.</p>'
        }
      </section>
    </article>`;

  configurarGaleria();
  configurarFavorito(lugar);
}

/** Carrega o lugar indicado na URL e monta a página. */
async function iniciarDetalhes() {
  const id = new URLSearchParams(window.location.search).get("id");
  const conteudo = document.getElementById("conteudoDetalhes");
  if (!conteudo) return;

  if (!id) {
    renderizarNaoEncontrado();
    return;
  }

  estadoDetalhes.usuario = getUsuarioCorrente();

  try {
    const resposta = await fetch(apiUrl(`/lugares/${encodeURIComponent(id)}`));

    if (resposta.status === 404) {
      renderizarNaoEncontrado();
      return;
    }

    if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao carregar o lugar`);

    const lugar = await resposta.json();
    estadoDetalhes.lugar = lugar;
    renderizarDetalhes(lugar);
  } catch (erro) {
    renderizarErroCarregamento();
  }
}

document.addEventListener("DOMContentLoaded", iniciarDetalhes);
