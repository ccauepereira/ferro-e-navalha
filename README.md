# Ferro & Navalha — Barbearia Clássica

Sistema de agendamento e controle de comandas para barbearia fictícia, evoluído a partir da base da Byte Burger para o **Projeto Final (Avaliação Parcial 04)** de **Programação Web I** (IFCE — Campus Maracanaú, Prof. Daniel Ferreira).

## Estrutura do projeto

```text
byte-burger/
├── src/
│   ├── html/
│   │   ├── index.html
│   │   └── componentes/
│   │       ├── cabecalho.html
│   │       ├── formulario.html
│   │       ├── resumo.html
│   │       ├── pedidos.html
│   │       └── modal.html
│   ├── css/
│   │   ├── base/ (tokens.css, reset.css, tipografia.css)
│   │   ├── layout/ (cabecalho.css, principal.css, responsividade.css)
│   │   └── componentes/ (marca, campos, seletores, botoes, mensagens, resumo, comandas, modal)
│   └── js/ (módulos JavaScript para adaptação e integração da equipe)
├── dist/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

---

## a) Nome e tema do sistema

- **Nome fictício:** Ferro & Navalha — Barbearia Clássica
- **Tema:** Reservas e agendamentos de barbearia (cadastro de clientes, escolha de serviço, categoria do barbeiro, cuidados extras, prioridade, modalidade e horário).

---

## b) Tabela de adaptação dos campos (Byte Burger → Ferro & Navalha)

| Byte Burger | Elemento | Regra mantida | Ferro & Navalha (Sistema Atual) | `id` / `name` no HTML |
| :--- | :--- | :--- | :--- | :--- |
| Nome do cliente | `input type="text"` | Obrigatório | Nome do cliente | `id="nome"` / `name="nome"` |
| Telefone | `input type="tel"` | Opcional | Telefone / WhatsApp | `id="telefone"` / `name="telefone"` |
| Lanche | `select` | Obrigatório; ≥ 4 opções com `data-preco` | Serviço principal (6 opções com `data-preco`) | `id="servico"` / `name="servico"` |
| Tamanho | `radio` | Obrigatório; `data-preco` | Categoria do profissional (Júnior, Sênior, Master) | `name="profissional"` |
| Quantidade | `input type="number"` | Mínimo (`1`), máximo (`5`) e valor inicial (`1`) | Quantidade de vagas | `id="quantidade"` / `name="quantidade"` |
| Adicionais | `checkbox` | ≥ 5 opções com `data-preco` | Cuidados extras (6 opções com `data-preco`) | `name="adicional"` |
| Nível de pimenta | `input type="range"` | Valor exibido ao vivo (`0` a `5`) | Nível de prioridade / pontualidade (`0` a `5`) | `id="prioridade"` (`#valor-prioridade`) |
| Entrega | `radio` | Obrigatório | Local do atendimento (Na Barbearia / Em Domicílio) | `name="modalidade"` |
| Horário | `input type="time"` | Obrigatório | Horário desejado | `id="horario"` / `name="horario"` |
| Observações | `textarea` | Opcional | Observações do estilo | `id="observacoes"` / `name="observacoes"` |

---

## c) Recursos novos e pontuação de extensão

> **Nota para a equipe:** Todo o front-end (`src/html`, `src/css`, `dist/index.html` e `dist/style.css`) já está estruturado e estilizado para os recursos abaixo. O JavaScript em `src/js/` e `dist/script.js` deve ser adaptado para conectar os eventos e regras aos novos seletores.

| Recurso | Nível | Pontos | Hooks no Front-end (`dist/index.html` / `dist/style.css`) |
| :--- | :---: | :---: | :--- |
| Valor do item exibido em tempo real enquanto o formulário é preenchido | Nível 1 | 1 | `#valor-tempo-real` dentro de `.previa-valor` |
| Layout responsivo (funciona bem em celular) com `@media` | Nível 1 | 1 | `@media (max-width: 1040px)` e `@media (max-width: 640px)` |
| Botão que marca o item como concluído/atendido (`classList.toggle()`) | Nível 1 | 1 | `.btn-concluir` + classe `.concluido` no `.card-reserva` |
| Alternância entre tema claro e escuro, guardando escolha em `localStorage` | Nível 2 | 2 | `#btn-tema`, `#texto-tema` + classe `body.tema-claro` |
| Busca por nome enquanto o usuário digita (evento `input`) | Nível 2 | 2 | `#busca-cliente` |
| Filtro da lista por uma categoria | Nível 2 | 2 | `#filtro-modalidade` (`todos`, `Na Barbearia`, `Em Domicílio`) |
| Ordenação da lista (horário, valor ou nome) | Nível 2 | 2 | `#ordenar-lista` (`recente`, `horario`, `valor-desc`, `nome`) |
| Painel de resumo (reservas, atendidos, ticket médio, total geral) | Nível 2 | 2 | `#resumo-qtd`, `#resumo-concluidos`, `#ticket-medio`, `#total-geral` |
| Janela de confirmação própria (modal) antes de remover | Nível 3 | 3 | `#modal-confirmacao`, `#btn-cancelar-remocao`, `#btn-confirmar-remocao` |

**Pontuação planejada:** Mínimo de **6 pontos** com os recursos iniciais (`Tema claro/escuro [2]` + `Layout responsivo [1]` + `Valor em tempo real [1]` + `Busca por nome [2]`) e margem extra de até **16 pontos** com os demais módulos já preparados na interface.

---

## d) Instruções para testar cada recurso novo

1. **Tema claro/escuro:** Clique em `#btn-tema` no cabeçalho para alternar `body.tema-claro`, recarregue a página e valide a persistência via `localStorage`.
2. **Valor em tempo real:** Altere `#servico`, `input[name="profissional"]`, `input[name="adicional"]` e `#quantidade`; verifique `#valor-tempo-real` atualizar ao vivo.
3. **Layout responsivo:** Teste em largura móvel (ex.: `375px` no DevTools) para confirmar o empilhamento do formulário, KPIs (`2x2`), filtros e botões sem overflow horizontal.
4. **Busca por nome e filtro:** Digite em `#busca-cliente` e selecione opções em `#filtro-modalidade` para filtrar os cartões exibidos em `#lista-reservas`.
5. **Marcar como concluído:** Clique no botão `.btn-concluir` de um cartão para alternar `.concluido` e atualizar `#resumo-concluidos`.
6. **Painel de resumo:** Adicione, conclua e remova agendamentos para conferir `#resumo-qtd`, `#resumo-concluidos`, `#ticket-medio` e `#total-geral`.
7. **Modal de confirmação:** Clique em `.btn-remover` em um cartão e valide abertura de `#modal-confirmacao` sem `confirm()`, testando cancelar e confirmar.

---

## Guia rápido de integração para o JavaScript (`src/js/` e `dist/script.js`)

Os arquivos em `src/js/` e `dist/script.js` foram preservados com o código original da Byte Burger para adaptação da equipe aos novos seletores:

- **Formulário (`#form-reserva`):** interceptar `submit` com `event.preventDefault()`; usar `#btn-limpar` e `#btn-cancelar-edicao` (classe `.oculto`).
- **Range (RF01):** `#prioridade` atualiza `#valor-prioridade`.
- **Cálculo (RF04):** `(servico.dataset.preco + profissionalMarcado.dataset.preco + somaAdicionais) * Number(quantidade.value)`.
- **Validação (RF03):** adicionar `<p class="erro-mensagem">` em `#mensagens` via `createElement()` e aplicar `.erro` nos campos inválidos.
- **Cartões (RF05, RF06):** inserir `<article class="card-reserva">` em `#lista-reservas` com `dataset.subtotal`, `.card-topo` (`.card-titulo`, `.card-badges` com `.badge`), `.card-detalhes`, `.card-lista-extras` (só se houver extras), `.card-obs` (só se houver observações) e `.card-rodape` (`.subtotal` + `.card-acoes` com `.btn-acao.btn-concluir`, `.btn-acao.btn-editar`, `.btn-acao.btn-remover`). Quando vazio, exibir `.lista-vazia`.

---

## e) Uso de IA

> **Importante:** Revise e complemente esta seção após finalizar o JavaScript em `src/js/` e `dist/script.js`.

- **a) Ferramentas utilizadas:** Antigravity (modelo Gemini).
- **b) Para que foram utilizadas:** Reestruturação semântica do HTML para o tema de barbearia, criação do sistema de design CSS com suporte a tema escuro e claro (`body.tema-claro`), organização modular em `src/` e geração dos artefatos em `dist/`.
- **c) Partes geradas/modificadas com ajuda da IA:**
  - `src/html/index.html` e `src/html/componentes/*.html`: novos campos equivalentes aos da Byte Burger, prévia em tempo real, painel de resumo, controles de busca/filtro/ordenação e modal de confirmação.
  - `src/css/base/*`, `src/css/layout/*` e `src/css/componentes/*`: tokens de cores para os dois temas, cards interativos, layout responsivo e estilos de comandas/modal.
  - `dist/index.html` e `dist/style.css`: compilação direta dos módulos de `src/`.
  - `README.md`: tabela de adaptação de campos, pontuação de extensão e guia de integração do DOM.
- **d) Exemplos dos principais prompts utilizados:**
  - *"Adapte o projeto da Byte Burger em `src/` e `dist/` para o tema de barbearia mantendo todos os tipos de campos obrigatórios e criando um front-end responsivo com tema claro e escuro, busca, painel de resumo e modal de confirmação prontos para integração no JavaScript."*
- **e) O que foi alterado, corrigido ou aprendido:** A equipe validou os 10 campos exigidos pela disciplina, conferiu os atributos `data-preco` nos elementos `<option>` e `<input>`, e assumiu a implementação e explicação integral da lógica DOM em `src/js/` e `dist/script.js`.
