// Configuração compartilhada por todas as páginas.
window.API_BASE = window.API_BASE || "http://localhost:3000";

/** Monta a URL completa de um recurso da API. */
function apiUrl(caminho) {
  return `${window.API_BASE}${caminho}`;
}

/** Lê o usuário logado da sessionStorage. */
function getUsuarioCorrente() {
  try {
    return JSON.parse(sessionStorage.getItem("usuarioCorrente")) || null;
  } catch (erro) {
    sessionStorage.removeItem("usuarioCorrente");
    return null;
  }
}

/** Salva o usuário logado na sessionStorage. */
function salvarUsuarioCorrente(usuario) {
  sessionStorage.setItem("usuarioCorrente", JSON.stringify(usuario));
}

/** Encerra a sessão e volta para a home. */
function logout() {
  sessionStorage.removeItem("usuarioCorrente");
  window.location.href = "index.html";
}

/** Exibe uma mensagem em um elemento de alerta Bootstrap. */
function mostrarAlerta(elemento, mensagem, tipo = "danger") {
  if (!elemento) return;
  elemento.className = `alert alert-${tipo}`;
  elemento.textContent = mensagem;
  elemento.classList.remove("d-none");
}

/** Atualiza o menu conforme visitante, usuário comum ou admin. */
function atualizarMenu() {
  const usuario = getUsuarioCorrente();

  document.querySelectorAll("[data-menu]").forEach((item) => {
    const tipo = item.dataset.menu;
    let visivel = false;

    if (tipo === "favoritos") visivel = Boolean(usuario);
    if (tipo === "cadastro") visivel = Boolean(usuario && usuario.admin);
    if (tipo === "login") visivel = !usuario;
    if (tipo === "logout") visivel = Boolean(usuario);
    if (tipo === "usuario") visivel = Boolean(usuario);

    item.classList.toggle("d-none", !visivel);
  });

  const nomeUsuario = document.getElementById("nomeUsuario");
  if (nomeUsuario && usuario) {
    nomeUsuario.textContent = `Olá, ${usuario.nome || usuario.login}`;
  }

  // Destaca o link da página atual.
  const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar .nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === paginaAtual);
  });
}

/** Garante que existe um usuário logado; caso contrário, vai para o login. */
function exigirLogin() {
  const usuario = getUsuarioCorrente();
  if (!usuario) {
    window.location.href = "login.html";
    return null;
  }
  return usuario;
}

/** Garante que o usuário logado é admin; caso contrário, vai para a home. */
function exigirAdmin() {
  const usuario = getUsuarioCorrente();
  if (!usuario) {
    window.location.href = "login.html";
    return null;
  }
  if (!usuario.admin) {
    window.location.href = "index.html";
    return null;
  }
  return usuario;
}

/** Liga os botões de logout presentes na página. */
function ligarLogout() {
  document.querySelectorAll("#btnLogout, [data-action='logout']").forEach((botao) => {
    botao.addEventListener("click", (evento) => {
      evento.preventDefault();
      logout();
    });
  });
}

/** Formulário de login. */
function iniciarLogin() {
  const form = document.getElementById("formLogin");
  if (!form) return;

  const mensagem = document.getElementById("mensagemLogin");
  const botao = document.getElementById("btnEntrar");

  if (new URLSearchParams(window.location.search).get("cadastro") === "ok") {
    mostrarAlerta(mensagem, "Cadastro realizado com sucesso! Faça login para continuar.", "success");
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const login = document.getElementById("login").value.trim();
    const senha = document.getElementById("senha").value;

    if (!login || !senha) {
      mostrarAlerta(mensagem, "Preencha o login e a senha.", "warning");
      return;
    }

    botao.disabled = true;
    botao.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Entrando...';

    try {
      const resposta = await fetch(
        apiUrl(`/usuarios?login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`)
      );

      if (!resposta.ok) throw new Error("Falha na consulta");

      const usuarios = await resposta.json();

      if (usuarios.length === 0) {
        mostrarAlerta(mensagem, "Login ou senha inválidos. Tente novamente.", "danger");
        return;
      }

      salvarUsuarioCorrente(usuarios[0]);
      window.location.href = "index.html";
    } catch (erro) {
      mostrarAlerta(
        mensagem,
        "Não foi possível conectar ao servidor. Verifique se o JSON Server está rodando com npm start.",
        "danger"
      );
    } finally {
      botao.disabled = false;
      botao.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Entrar';
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  atualizarMenu();
  ligarLogout();
  iniciarLogin();
});
