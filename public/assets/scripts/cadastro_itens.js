// Área administrativa: cadastro, edição e exclusão de lugares.

const escAdmin = (valor) =>
  String(valor ?? "").replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[caractere]));

const estadoAdmin = {
  usuario: null,
  lugares: [],
  modo: "criar",
  lugarSelecionadoId: null,
};

/** Busca um recurso da API e devolve o JSON. */
async function buscarJsonAdmin(caminho, opcoes = {}) {
  const resposta = await fetch(apiUrl(caminho), opcoes);
  if (!resposta.ok) throw new Error(`Erro ${resposta.status} ao acessar ${caminho}`);
  return resposta.json();
}

/** Mantém ids numéricos como números ao enviar para a API. */
function normalizarId(id) {
  const numero = Number(id);
  return Number.isFinite(numero) && String(numero) === String(id).trim() ? numero : id;
}

/** Atualiza o cabeçalho do formulário e os botões conforme o modo. */
function atualizarModoFormulario() {
  const editando = estadoAdmin.modo === "edicao";
  const modo = document.getElementById("modoFormulario");
  const btnSalvar = document.getElementById("btnSalvar");
  const btnExcluir = document.getElementById("btnExcluir");

  if (modo) {
    modo.textContent = editando
      ? `Editando lugar #${estadoAdmin.lugarSelecionadoId}`
      : "Novo lugar";
    modo.className = editando ? "badge text-bg-warning" : "badge text-bg-light border";
  }

  if (btnSalvar) {
    btnSalvar.disabled = false;
    btnSalvar.innerHTML = editando
      ? '<i class="bi bi-check-lg me-1"></i> Atualizar'
      : '<i class="bi bi-plus-lg me-1"></i> Cadastrar';
  }

  if (btnExcluir) btnExcluir.disabled = !editando;
}

/** Destaca a linha do lugar selecionado na tabela. */
function destacarLinha(id) {
  document.querySelectorAll("#corpoTabela tr[data-id]").forEach((linha) => {
    linha.classList.toggle("table-active", String(linha.dataset.id) === String(id));
  });
}

/** Limpa o formulário e volta ao modo de cadastro. */
function limparFormulario() {
  const form = document.getElementById("formLugar");
  if (!form) return;

  form.reset();
  form.classList.remove("was-validated");

  estadoAdmin.modo = "criar";
  estadoAdmin.lugarSelecionadoId = null;

  const id = document.getElementById("id");
  if (id) id.value = "";

  document.querySelectorAll("#corpoTabela tr[data-id]").forEach((linha) => {
    linha.classList.remove("table-active");
  });

  atualizarModoFormulario();
}

/** Preenche o formulário com os dados de um lugar existente. */
function preencherFormulario(lugar) {
  const form = document.getElementById("formLugar");
  if (!form || !lugar) return;

  estadoAdmin.modo = "edicao";
  estadoAdmin.lugarSelecionadoId = lugar.id;
  form.classList.remove("was-validated");

  const valores = {
    id: lugar.id,
    nome: lugar.nome,
    descricao: lugar.descricao,
    detalhes: lugar.detalhes,
    imagem: lugar.imagem,
    categoria: lugar.categoria,
    cidade: lugar.cidade,
    melhorEpoca: lugar.melhorEpoca,
    latitude: lugar.latitude,
    longitude: lugar.longitude,
    galeria: Array.isArray(lugar.galeria) ? lugar.galeria.join("\n") : "",
  };

  Object.entries(valores).forEach(([campo, valor]) => {
    const elemento = document.getElementById(campo);
    if (elemento) elemento.value = valor ?? "";
  });

  const destaque = document.getElementById("destaque");
  if (destaque) destaque.checked = Boolean(lugar.destaque);

  atualizarModoFormulario();
  destacarLinha(lugar.id);
}

/** Lê e normaliza os valores digitados no formulário. */
function lerDadosFormulario() {
  const valor = (id) => document.getElementById(id)?.value.trim() || "";
  const numero = (id) => {
    const texto = valor(id);
    return texto === "" ? NaN : Number(texto);
  };
  const galeria = valor("galeria")
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean);

  return {
    nome: valor("nome"),
    descricao: valor("descricao"),
    detalhes: valor("detalhes"),
    imagem: valor("imagem"),
    galeria,
    categoria: valor("categoria"),
    cidade: valor("cidade"),
    latitude: numero("latitude"),
    longitude: numero("longitude"),
    melhorEpoca: valor("melhorEpoca"),
    destaque: Boolean(document.getElementById("destaque")?.checked),
  };
}

/** Valida os dados antes de enviar para a API. */
function validarDados(dados) {
  const erros = [];

  if (!dados.nome) erros.push("Informe o nome do lugar.");
  if (!dados.descricao) erros.push("Informe a descrição curta.");
  if (!dados.detalhes) erros.push("Informe o texto completo.");
  if (!dados.imagem) erros.push("Informe a imagem principal.");
  if (!dados.categoria) erros.push("Informe a categoria.");
  if (!dados.cidade) erros.push("Informe a cidade.");
  if (!dados.melhorEpoca) erros.push("Informe a melhor época para visitar.");

  if (dados.galeria.length < 3) {
    erros.push("Informe pelo menos 3 fotos na galeria, uma URL por linha.");
  }

  if (!Number.isFinite(dados.latitude) || dados.latitude < -90 || dados.latitude > 90) {
    erros.push("Informe uma latitude válida entre -90 e 90.");
  }

  if (!Number.isFinite(dados.longitude) || dados.longitude < -180 || dados.longitude > 180) {
    erros.push("Informe uma longitude válida entre -180 e 180.");
  }

  return erros;
}

/** Atualiza o contador de lugares da tabela. */
function atualizarContadorLugares() {
  const contador = document.getElementById("contadorLugares");
  if (!contador) return;

  const total = estadoAdmin.lugares.length;
  if (total === 0) {
    contador.textContent = "Nenhum lugar cadastrado";
  } else if (total === 1) {
    contador.textContent = "1 lugar cadastrado";
  } else {
    contador.textContent = `${total} lugares cadastrados`;
  }
}

/** Monta as linhas da tabela de lugares. */
function renderizarTabela() {
  const corpo = document.getElementById("corpoTabela");
  if (!corpo) return;

  atualizarContadorLugares();

  if (estadoAdmin.lugares.length === 0) {
    corpo.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-4 text-muted">
          Nenhum lugar cadastrado. Use o formulário para adicionar o primeiro.
        </td>
      </tr>`;
    return;
  }

  corpo.innerHTML = estadoAdmin.lugares
    .map(
      (lugar) => `
      <tr data-id="${escAdmin(lugar.id)}" tabindex="0" role="button"
        aria-label="Editar ${escAdmin(lugar.nome)}"
        class="${String(lugar.id) === String(estadoAdmin.lugarSelecionadoId) ? "table-active" : ""}">
        <td class="text-muted">${escAdmin(lugar.id)}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${escAdmin(lugar.imagem)}" alt="" class="tabela-thumb" loading="lazy">
            <div>
              <div class="fw-semibold">${escAdmin(lugar.nome)}</div>
              <div class="small text-muted">${escAdmin(lugar.cidade)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge text-bg-light border">${escAdmin(lugar.categoria)}</span></td>
        <td>
          ${
            lugar.destaque
              ? '<span class="badge bg-warning text-dark">Sim</span>'
              : '<span class="badge text-bg-light border">Não</span>'
          }
        </td>
        <td class="text-end">
          <button type="button" class="btn btn-sm btn-outline-verde" data-editar="${escAdmin(lugar.id)}">
            <i class="bi bi-pencil"></i><span class="d-none d-md-inline ms-1">Editar</span>
          </button>
        </td>
      </tr>`
    )
    .join("");
}

/** Exibe uma falha ao carregar a tabela. */
function renderizarErroTabela() {
  const corpo = document.getElementById("corpoTabela");
  const contador = document.getElementById("contadorLugares");
  if (contador) contador.textContent = "Erro ao carregar";
  if (!corpo) return;

  corpo.innerHTML = `
    <tr>
      <td colspan="5" class="text-center py-4 text-muted">
        Não foi possível carregar os lugares. Verifique se o JSON Server está rodando.
      </td>
    </tr>`;
}

/** Carrega a lista de lugares da API. */
async function carregarLugares() {
  try {
    estadoAdmin.lugares = await buscarJsonAdmin("/lugares");
    renderizarTabela();
    return true;
  } catch (erro) {
    renderizarErroTabela();
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Não foi possível carregar os lugares. Verifique se o JSON Server está rodando com npm start.",
      "danger"
    );
    return false;
  }
}

/** Coloca o botão de salvar em estado de carregamento. */
function definirSalvando(ativo) {
  const botao = document.getElementById("btnSalvar");
  if (!botao) return;

  botao.disabled = ativo;
  if (ativo) {
    botao.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Salvando...';
  } else {
    atualizarModoFormulario();
  }
}

/** Cadastra um novo lugar. */
async function cadastrarLugar(dados) {
  definirSalvando(true);

  try {
    const novoLugar = await buscarJsonAdmin("/lugares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    await carregarLugares();
    limparFormulario();
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      `Lugar "${novoLugar.nome}" cadastrado com sucesso.`,
      "success"
    );
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Não foi possível cadastrar o lugar. Verifique se o JSON Server está rodando.",
      "danger"
    );
  } finally {
    definirSalvando(false);
  }
}

/** Atualiza o lugar atualmente selecionado. */
async function atualizarLugar(dados) {
  const id = estadoAdmin.lugarSelecionadoId;
  if (!id) {
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Selecione um lugar na tabela antes de atualizar.",
      "warning"
    );
    return;
  }

  definirSalvando(true);

  try {
    const lugarAtualizado = await buscarJsonAdmin(`/lugares/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dados, id: normalizarId(id) }),
    });

    await carregarLugares();
    preencherFormulario(lugarAtualizado);
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      `Lugar "${lugarAtualizado.nome}" atualizado com sucesso.`,
      "success"
    );
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Não foi possível atualizar o lugar. Verifique se o JSON Server está rodando.",
      "danger"
    );
  } finally {
    definirSalvando(false);
  }
}

/** Remove o lugar selecionado e os favoritos relacionados. */
async function excluirLugar() {
  const id = estadoAdmin.lugarSelecionadoId;
  if (!id) return;

  const lugar = estadoAdmin.lugares.find((item) => String(item.id) === String(id));
  const nome = lugar?.nome || `#${id}`;

  if (!window.confirm(`Excluir "${nome}"? Os favoritos relacionados também serão removidos.`)) {
    return;
  }

  const botao = document.getElementById("btnExcluir");
  if (botao) botao.disabled = true;

  try {
    const resposta = await fetch(apiUrl(`/lugares/${encodeURIComponent(id)}`), {
      method: "DELETE",
    });

    if (!resposta.ok) throw new Error("Falha ao excluir lugar");

    // O JSON Server já remove dependentes, mas garantimos a limpeza de
    // qualquer favorito remanescente relacionado ao lugar excluído.
    try {
      const favoritos = await buscarJsonAdmin(`/favoritos?lugarId=${encodeURIComponent(id)}`);
      await Promise.all(
        favoritos.map((favorito) =>
          fetch(apiUrl(`/favoritos/${encodeURIComponent(favorito.id)}`), { method: "DELETE" })
        )
      );
    } catch (erro) {
      // A exclusão do lugar já foi concluída; a limpeza extra é best-effort.
    }

    await carregarLugares();
    limparFormulario();
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      `Lugar "${nome}" excluído com sucesso.`,
      "success"
    );
  } catch (erro) {
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Não foi possível excluir o lugar. Verifique se o JSON Server está rodando.",
      "danger"
    );
    if (botao) botao.disabled = false;
  }
}

/** Liga os eventos do formulário e da tabela. */
function configurarEventosAdmin() {
  const form = document.getElementById("formLugar");
  const corpo = document.getElementById("corpoTabela");
  const btnExcluir = document.getElementById("btnExcluir");
  const btnLimpar = document.getElementById("btnLimpar");

  form?.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      mostrarAlerta(
        document.getElementById("mensagemAdmin"),
        "Preencha todos os campos obrigatórios corretamente.",
        "warning"
      );
      return;
    }

    const dados = lerDadosFormulario();
    const erros = validarDados(dados);

    if (erros.length > 0) {
      form.classList.add("was-validated");
      mostrarAlerta(document.getElementById("mensagemAdmin"), erros[0], "warning");
      return;
    }

    form.classList.remove("was-validated");

    if (estadoAdmin.modo === "edicao") {
      await atualizarLugar(dados);
    } else {
      await cadastrarLugar(dados);
    }
  });

  corpo?.addEventListener("click", (evento) => {
    const linha = evento.target.closest("tr[data-id]");
    if (!linha) return;

    const lugar = estadoAdmin.lugares.find(
      (item) => String(item.id) === String(linha.dataset.id)
    );
    if (lugar) preencherFormulario(lugar);
  });

  corpo?.addEventListener("keydown", (evento) => {
    if (evento.key !== "Enter" && evento.key !== " ") return;
    if (evento.target.closest("button")) return;

    const linha = evento.target.closest("tr[data-id]");
    if (!linha) return;

    evento.preventDefault();
    const lugar = estadoAdmin.lugares.find(
      (item) => String(item.id) === String(linha.dataset.id)
    );
    if (lugar) preencherFormulario(lugar);
  });

  btnExcluir?.addEventListener("click", excluirLugar);

  btnLimpar?.addEventListener("click", () => {
    limparFormulario();
    mostrarAlerta(
      document.getElementById("mensagemAdmin"),
      "Formulário limpo. Preencha os dados para cadastrar um novo lugar.",
      "info"
    );
  });
}

/** Inicia a área administrativa. */
async function iniciarAdmin() {
  const usuario = exigirAdmin();
  if (!usuario) return;

  estadoAdmin.usuario = usuario;
  configurarEventosAdmin();
  limparFormulario();
  await carregarLugares();
}

document.addEventListener("DOMContentLoaded", iniciarAdmin);
