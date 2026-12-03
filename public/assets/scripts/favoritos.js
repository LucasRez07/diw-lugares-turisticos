// Página de favoritos: lista os lugares salvos pelo usuário logado.

const escFavoritos = (valor) =>
  String(valor ?? "").replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[caractere]));

const estadoFavoritos = {
  usuario: null,
  favoritos: [],
  lugares: [],
};

/** Busca um recurso da API e devolve o JSON. */
async function buscarJsonFavoritos(caminho, opcoes = {}) {
  const resposta = await fetch(apiUrl(caminho), opcoes);
  if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao acessar ${caminho}`);
  return resposta.json();
}

/** Atualiza o texto com a quantidade de favoritos. */
function atualizarContadorFavoritos(total) {
  const contador = document.getElementById("contadorFavoritos");
  if (!contador) return;

  if (total === 0) {
    contador.textContent = "Nenhum lugar favoritado";
  } else if (total === 1) {
    contador.textContent = "1 lugar favoritado";
  } else {
    contador.textContent = `${total} lugares favoritados`;
  }
}

/** Junta cada favorito com os dados do lugar correspondente. */
function obterFavoritosComLugares() {
  const lugaresPorId = new Map(
    estadoFavoritos.lugares.map((lugar) => [String(lugar.id), lugar])
  );

  return estadoFavoritos.favoritos
    .map((favorito) => ({
      favorito,
      lugar: lugaresPorId.get(String(favorito.lugarId)),
    }))
    .filter((item) => item.lugar);
}

/** Exibe o estado vazio quando o usuário ainda não salvou lugares. */
function renderizarFavoritosVazios() {
  const conteudo = document.getElementById("conteudoFavoritos");
  if (!conteudo) return;

  atualizarContadorFavoritos(0);
  conteudo.innerHTML = `
    <div class="estado-vazio card border-0 shadow-sm text-center">
      <div class="card-body p-4 p-md-5">
        <div class="estado-vazio-icone mb-3">
          <i class="bi bi-heart"></i>
        </div>
        <h2 class="h3 mb-2">Nenhum favorito ainda</h2>
        <p class="text-muted mb-4">
          Explore os lugares e clique no coração para salvar suas próximas paradas aqui.
        </p>
        <a href="index.html" class="btn btn-verde">
          <i class="bi bi-compass me-1"></i> Explorar lugares
        </a>
      </div>
    </div>`;
}

/** Exibe um erro de conexão com opção de tentar novamente. */
function renderizarErroFavoritos() {
  const conteudo = document.getElementById("conteudoFavoritos");
  if (!conteudo) return;

  const contador = document.getElementById("contadorFavoritos");
  if (contador) contador.textContent = "";

  conteudo.innerHTML = `
    <div class="estado-vazio card border-0 shadow-sm text-center">
      <div class="card-body p-4 p-md-5">
        <div class="estado-vazio-icone mb-3">
          <i class="bi bi-wifi-off"></i>
        </div>
        <h2 class="h3 mb-2">Não foi possível carregar seus favoritos</h2>
        <p class="text-muted mb-4">
          Verifique se o JSON Server está rodando com <code>npm start</code> e tente novamente.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <button type="button" class="btn btn-verde" id="btnTentarNovamenteFavoritos">
            <i class="bi bi-arrow-clockwise me-1"></i> Tentar novamente
          </button>
          <a href="index.html" class="btn btn-outline-verde">Voltar para a home</a>
        </div>
      </div>
    </div>`;

  document.getElementById("btnTentarNovamenteFavoritos")?.addEventListener("click", () => {
    window.location.reload();
  });
}

/** Monta o grid de cards dos favoritos. */
function renderizarFavoritos() {
  const conteudo = document.getElementById("conteudoFavoritos");
  if (!conteudo) return;

  const itens = obterFavoritosComLugares();
  atualizarContadorFavoritos(itens.length);

  if (itens.length === 0) {
    renderizarFavoritosVazios();
    return;
  }

  conteudo.innerHTML = `
    <div class="row g-4">
      ${itens
        .map(({ favorito, lugar }) => {
          const linkDetalhes = `detalhes.html?id=${encodeURIComponent(lugar.id)}`;
          return `
            <div class="col-12 col-sm-6 col-lg-4" data-card-favorito="${escFavoritos(favorito.id)}">
              <article class="card card-favorito h-100 border-0 shadow-sm">
                <a href="${linkDetalhes}" class="card-favorito-imagem" aria-label="Ver detalhes de ${escFavoritos(lugar.nome)}">
                  <img src="${escFavoritos(lugar.imagem)}" alt="${escFavoritos(lugar.nome)}" loading="lazy">
                  ${
                    lugar.destaque
                      ? '<span class="badge bg-warning text-dark badge-destaque"><i class="bi bi-star-fill me-1"></i>Destaque</span>'
                      : ""
                  }
                </a>
                <div class="card-body d-flex flex-column">
                  <span class="badge text-bg-light border align-self-start mb-2">
                    <i class="bi bi-tag me-1"></i>${escFavoritos(lugar.categoria)}
                  </span>
                  <h2 class="h5 card-title mb-2">
                    <a href="${linkDetalhes}" class="card-favorito-titulo">${escFavoritos(lugar.nome)}</a>
                  </h2>
                  <p class="card-text small text-muted mb-2">${escFavoritos(lugar.descricao)}</p>
                  <p class="small text-verde fw-semibold mb-3">
                    <i class="bi bi-geo-alt me-1"></i>${escFavoritos(lugar.cidade)}
                  </p>
                  <div class="d-flex gap-2 mt-auto">
                    <a href="${linkDetalhes}" class="btn btn-sm btn-verde flex-grow-1">
                      Ver detalhes
                    </a>
                    <button type="button" class="btn btn-sm btn-outline-danger"
                      data-remover-favorito="${escFavoritos(favorito.id)}"
                      aria-label="Remover ${escFavoritos(lugar.nome)} dos favoritos"
                      title="Remover dos favoritos">
                      <i class="bi bi-trash3"></i>
                      <span class="d-none d-sm-inline ms-1">Remover</span>
                    </button>
                  </div>
                </div>
              </article>
            </div>`;
        })
        .join("")}
    </div>`;
}

/** Remove um favorito e atualiza a lista sem recarregar a página. */
async function removerFavorito(id, botao) {
  if (!id || !botao) return;

  botao.disabled = true;

  try {
    const resposta = await fetch(apiUrl(`/favoritos/${encodeURIComponent(id)}`), {
      method: "DELETE",
    });

    if (!resposta.ok) throw new Error("Falha ao remover favorito");

    estadoFavoritos.favoritos = estadoFavoritos.favoritos.filter(
      (favorito) => String(favorito.id) !== String(id)
    );

    renderizarFavoritos();
    mostrarAlerta(
      document.getElementById("mensagemFavoritos"),
      "Lugar removido dos seus favoritos.",
      "success"
    );
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemFavoritos"),
      "Não foi possível remover o favorito. Verifique se o JSON Server está rodando.",
      "danger"
    );
    botao.disabled = false;
  }
}

/** Liga os cliques dos botões de remoção. */
function configurarEventosFavoritos() {
  const conteudo = document.getElementById("conteudoFavoritos");
  if (!conteudo) return;

  conteudo.addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-remover-favorito]");
    if (!botao) return;
    removerFavorito(botao.dataset.removerFavorito, botao);
  });
}

/** Carrega os favoritos do usuário e monta a página. */
async function iniciarFavoritos() {
  const usuario = exigirLogin();
  if (!usuario) return;

  estadoFavoritos.usuario = usuario;
  configurarEventosFavoritos();

  try {
    const [favoritos, lugares] = await Promise.all([
      buscarJsonFavoritos(`/favoritos?usuarioId=${encodeURIComponent(usuario.id)}`),
      buscarJsonFavoritos("/lugares"),
    ]);

    estadoFavoritos.favoritos = favoritos;
    estadoFavoritos.lugares = lugares;
    renderizarFavoritos();
  } catch (erro) {
    renderizarErroFavoritos();
  }
}

document.addEventListener("DOMContentLoaded", iniciarFavoritos);
