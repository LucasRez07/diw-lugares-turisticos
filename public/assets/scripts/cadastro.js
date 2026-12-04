// Cadastro de usuário comum.

/** Formulário de cadastro de usuário comum. */
function iniciarCadastroUsuario() {
  const form = document.getElementById("formCadastroUsuario");
  if (!form) return;

  const mensagem = document.getElementById("mensagemCadastro");
  const botao = document.getElementById("btnCadastrar");

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const login = document.getElementById("login").value.trim();
    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;
    const confirmarSenha = document.getElementById("confirmarSenha").value;

    if (!login || !nome || !email || !senha || !confirmarSenha) {
      mostrarAlerta(mensagem, "Preencha todos os campos.", "warning");
      return;
    }

    if (login.length < 3) {
      mostrarAlerta(mensagem, "O login deve ter pelo menos 3 caracteres.", "warning");
      return;
    }

    if (senha.length < 3) {
      mostrarAlerta(mensagem, "A senha deve ter pelo menos 3 caracteres.", "warning");
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarAlerta(mensagem, "As senhas não conferem.", "warning");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      mostrarAlerta(mensagem, "Informe um e-mail válido.", "warning");
      return;
    }

    botao.disabled = true;
    botao.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Cadastrando...';

    try {
      const respostaLogin = await fetch(apiUrl(`/usuarios?login=${encodeURIComponent(login)}`));
      if (!respostaLogin.ok) throw new Error("Falha na consulta");

      const existentes = await respostaLogin.json();
      if (existentes.length > 0) {
        mostrarAlerta(mensagem, "Este login já está em uso. Escolha outro.", "danger");
        return;
      }

      const novoUsuario = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        login,
        senha,
        nome,
        email,
        admin: false,
      };

      const respostaCadastro = await fetch(apiUrl("/usuarios"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoUsuario),
      });

      if (!respostaCadastro.ok) throw new Error("Falha ao cadastrar");

      mostrarAlerta(mensagem, "Cadastro realizado com sucesso! Redirecionando para o login...", "success");
      form.reset();
      setTimeout(() => {
        window.location.href = "login.html?cadastro=ok";
      }, 1200);
    } catch (erro) {
      mostrarAlerta(
        mensagem,
        "Não foi possível concluir o cadastro. Verifique se o JSON Server está rodando.",
        "danger"
      );
    } finally {
      botao.disabled = false;
      botao.innerHTML = '<i class="bi bi-person-plus me-1"></i> Cadastrar';
    }
  });
}

document.addEventListener("DOMContentLoaded", iniciarCadastroUsuario);
