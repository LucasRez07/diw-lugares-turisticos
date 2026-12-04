# Lugares MG

Guia de lugares turísticos de Belo Horizonte e Minas Gerais desenvolvido como Trabalho Prático de **Desenvolvimento de Interfaces Web (DIW)**.

O projeto utiliza **HTML5, CSS3, JavaScript, Bootstrap 5, Bootstrap Icons e Leaflet**, com dados persistidos em um **JSON Server**. Não há uso de framework de front-end.

## Autor

- **Lucas Rezende Silva**
- Ciência da Computação — PUC Minas
- Turma T2
- GitHub: [LucasRez07](https://github.com/LucasRez07)

## Funcionalidades

### Home
- Carrossel com os lugares marcados como destaque.
- Cards de todos os lugares com busca por nome ou cidade.
- Favoritar/desfavoritar lugares sem recarregar a página.
- Mapa Leaflet com marcador, foto e link para cada lugar.
- Seção “Sobre o autor” carregada a partir da API.
- Layout responsivo com menu dinâmico.

### Detalhes do lugar
- Página acessada por `detalhes.html?id=1`.
- Imagem principal, descrição e texto completo.
- Galeria com três fotos adicionais e modal de ampliação.
- Seis campos de informação: cidade, categoria, melhor época, destaque, latitude e longitude.
- Botão de favorito com estado sincronizado com a API.
- Link para visualizar as coordenadas no OpenStreetMap.
- Mensagem amigável para links inválidos ou lugares inexistentes.

### Favoritos
- Página restrita a usuários autenticados.
- Lista apenas os favoritos do usuário logado.
- Contador de favoritos e cards com link para os detalhes.
- Remoção de favoritos sem recarregar a página.
- Estado vazio quando o usuário ainda não salvou nenhum lugar.

### Área administrativa
- Página restrita ao usuário administrador.
- Cadastro, edição e exclusão de lugares.
- Formulário com todos os campos do lugar, incluindo galeria em uma URL por linha.
- ID somente leitura e gerado automaticamente no cadastro.
- Clique em uma linha da tabela para carregar o lugar no formulário.
- Validação de campos obrigatórios, coordenadas e quantidade mínima de fotos.
- Exclusão de favoritos relacionados ao remover um lugar.
- Recarregamento automático da tabela após cada operação.
- Mensagens de sucesso, aviso e erro com Bootstrap Alerts.

### Autenticação e permissões
- Login e cadastro de usuário comum.
- Sessão mantida em `sessionStorage` na chave `usuarioCorrente`.
- Menu atualizado dinamicamente conforme o perfil:
  - visitante: Login;
  - usuário comum: Favoritos e Logout;
  - administrador: Cadastro, Favoritos e Logout.
- Logout limpa a sessão e retorna para a home.
- `favoritos.html` exige login.
- `cadastro_itens.html` exige perfil de administrador.

## Usuários de teste

| Perfil | Login | Senha |
| --- | --- | --- |
| Administrador | `admin` | `123` |
| Usuário comum | `user` | `123` |

> As senhas são armazenadas em texto puro apenas para fins acadêmicos. Este projeto não deve ser usado em produção sem um sistema de autenticação adequado.

## Como executar

### Requisitos
- Node.js 18 ou superior
- npm

### Instalação

```bash
npm install
```

### Execução

```bash
npm start
```

O JSON Server inicia em:

```text
http://localhost:3000
```

A página inicial é servida a partir de:

```text
http://localhost:3000/index.html
```

Para encerrar o servidor, use `Ctrl+C`.

## Páginas

| Página | Descrição | Acesso |
| --- | --- | --- |
| `index.html` | Home com carrossel, cards, busca, mapa e autor | Público |
| `detalhes.html?id=1` | Detalhes completos de um lugar | Público |
| `login.html` | Login de usuário | Público |
| `cadastro_usuario.html` | Cadastro de usuário comum | Público |
| `favoritos.html` | Favoritos do usuário logado | Usuário autenticado |
| `cadastro_itens.html` | CRUD de lugares | Administrador |

## Estrutura do projeto

```text
diw-lugares-turisticos/
├── db/
│   └── db.json
├── public/
│   ├── assets/
│   │   ├── css/
│   │   │   └── styles.css
│   │   ├── img/
│   │   │   ├── autor.jpg
│   │   │   ├── favicon.svg
│   │   │   └── ... (fotos dos lugares)
│   │   └── scripts/
│   │       ├── app.js
│   │       ├── cadastro.js
│   │       ├── cadastro_itens.js
│   │       ├── detalhes.js
│   │       ├── favoritos.js
│   │       └── login.js
│   ├── cadastro_itens.html
│   ├── cadastro_usuario.html
│   ├── detalhes.html
│   ├── favoritos.html
│   ├── index.html
│   └── login.html
├── .gitignore
├── package.json
└── README.md
```

## API e coleções

O arquivo `db/db.json` contém:

- `usuarios` — usuários do sistema (`admin` e `user` como dados iniciais).
- `lugares` — 10 lugares turísticos reais de Belo Horizonte e Minas Gerais.
- `favoritos` — relação entre usuário e lugar (`{ id, usuarioId, lugarId }`).
- `autor` — dados do autor exibidos na home.

### Principais endpoints

```text
GET    /lugares
GET    /lugares/:id
POST   /lugares
PUT    /lugares/:id
DELETE /lugares/:id

GET    /usuarios
GET    /usuarios?login=admin&senha=123
POST   /usuarios

GET    /favoritos?usuarioId=2
GET    /favoritos?usuarioId=2&lugarId=1
POST   /favoritos
DELETE /favoritos/:id

GET    /autor/1
```

O JSON Server reescreve `db/db.json` após operações de escrita. Para restaurar os dados iniciais, use:

```bash
git checkout -- db/db.json
```

## Dados e imagens

Os 10 lugares possuem coordenadas reais, imagem principal, três fotos adicionais e informações completas. As imagens estão armazenadas localmente em `public/assets/img` e foram obtidas no Wikimedia Commons.

O mapa utiliza tiles do OpenStreetMap via Leaflet. Bootstrap, Bootstrap Icons e Leaflet são carregados por CDN, portanto é necessário acesso à internet para os estilos, ícones, scripts e tiles do mapa.

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6+)
- Bootstrap 5.3.3
- Bootstrap Icons 1.11.3
- Leaflet 1.9.4
- JSON Server 0.17.4
- Node.js / npm

## Repositório

[github.com/LucasRez07/diw-lugares-turisticos](https://github.com/LucasRez07/diw-lugares-turisticos)
