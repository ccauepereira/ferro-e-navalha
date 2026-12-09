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
│   └── js/
│       ├── utilitarios.js
│       ├── calculos.js
│       ├── validacao.js
│       ├── formulario.js
│       ├── resumo.js
│       ├── pedidos.js
│       └── principal.js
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

## c) Recursos novos implementados e pontuação de extensão

| Recurso | Nível | Pontos | Implementação |
| :--- | :---: | :---: | :--- |
| Valor do item exibido em tempo real enquanto o formulário é preenchido | Nível 1 | 1 | `atualizarPreviaTempoReal()` atualizando `#valor-tempo-real` |
| Botão que marca o item como concluído/atendido (`classList.toggle()`) | Nível 1 | 1 | `alternarConclusaoCartao()` alternando `.concluido` no cartão |
| Indicadores visuais no cartão de acordo com o valor do `range` | Nível 1 | 1 | Badge `Flexível` / `Padrão` / `Urgente` (`.badge-alerta` quando `>= 4`) |
| Layout responsivo (funciona bem em celular) com `@media` | Nível 1 | 1 | `@media (max-width: 1040px)` e `@media (max-width: 640px)` |
| Alternância entre tema claro e escuro, guardando escolha em `localStorage` | Nível 2 | 2 | `alternarTema()` e `inicializarTema()` usando `ferroNavalhaTema` |
| Busca por nome enquanto o usuário digita (evento `input`) | Nível 2 | 2 | `#busca-cliente` chamando `aplicarFiltrosEOrdenacao()` |
| Filtro da lista por uma categoria | Nível 2 | 2 | `#filtro-modalidade` filtrando por `Na Barbearia` ou `Em Domicílio` |
| Ordenação da lista (horário, valor ou nome) | Nível 2 | 2 | `#ordenar-lista` reordenando os cartões no DOM |
| Painel de resumo (reservas, atendidos, ticket médio, total geral) | Nível 2 | 2 | `atualizarResumo()` atualizando `#resumo-qtd`, `#resumo-concluidos`, `#ticket-medio`, `#total-geral` |
| Edição de um item já criado (os dados voltam ao formulário e o cartão é atualizado) | Nível 3 | 3 | `iniciarEdicaoCartao()`, `preencherFormularioParaEdicao()` e atualização no envio |
| Janela de confirmação própria (modal) antes de remover | Nível 3 | 3 | `#modal-confirmacao` controlada via DOM sem `confirm()` |
| **Total implementado** | — | **20 pts** | *(Mínimo exigido: 6 pontos, com pelo menos 1 de nível 2 ou 3)* |

---

## d) Instruções para testar cada recurso novo

1. **Tema claro/escuro:** Clique no botão `#btn-tema` no cabeçalho (`Tema Claro` / `Tema Escuro`), confira a mudança imediata de cores e recarregue a página (`F5`) para validar a persistência no `localStorage`.
2. **Valor em tempo real:** Selecione um serviço, escolha o profissional, marque cuidados extras e mude a quantidade; confirme que `#valor-tempo-real` atualiza imediatamente antes de confirmar.
3. **Indicador de prioridade e botão concluir:** Crie reservas com prioridade `0` (`Flexível`) e `5` (`Urgente`); clique em **Concluir** no cartão para alternar o estado atendido e atualizar `#resumo-concluidos`.
4. **Layout responsivo:** No DevTools (`F12`), ative o modo celular (`375px` de largura) e confira que formulário, KPIs (`2x2`), controles e botões empilham sem rolagem horizontal.
5. **Busca, filtro e ordenação:** Cadastre ao menos 3 reservas (misturando `Na Barbearia` e `Em Domicílio`, horários e valores diferentes) e teste digitar em `#busca-cliente`, filtrar em `#filtro-modalidade` e reordenar em `#ordenar-lista`.
6. **Painel de resumo:** Observe `#resumo-qtd`, `#resumo-concluidos`, `#ticket-medio` e `#total-geral` recalcularem a cada inclusão, conclusão, edição ou remoção.
7. **Edição de reserva:** Clique em **Editar** em um cartão, altere serviço/extras nos campos preenchidos automaticamente e clique em **Salvar Alterações** (ou **Cancelar Edição**).
8. **Modal de confirmação:** Clique em **Remover** em um cartão e teste **Manter na fila**, **Sim, remover**, clique fora da caixa e tecla `Esc`.

---

## e) Uso de IA

- **a) Ferramentas utilizadas:** Antigravity (modelo Gemini).
- **b) Para que foram utilizadas:** Adaptação do HTML e CSS para o tema de barbearia, criação do sistema de temas claro/escuro, organização modular do JavaScript (validação, cálculos, busca/filtro/ordenação, edição e modal) e revisão dos requisitos da entrega.
- **c) Partes geradas/modificadas com ajuda da IA:**
  - `src/html/index.html` e `src/html/componentes/*.html`: adaptação dos 10 campos equivalentes, prévia em tempo real, painel de resumo, filtros e modal.
  - `src/css/base/*`, `src/css/layout/*` e `src/css/componentes/*`: tokens para tema escuro e claro (`body.tema-claro`), cards interativos, layout responsivo e estilos das comandas/modal.
  - `src/js/*.js`: lógica completa em JavaScript Vanilla para RF01–RF08 e recursos de extensão.
  - `dist/index.html`, `dist/style.css` e `dist/script.js`: arquivos compilados a partir de `src/`.
- **d) Exemplos dos principais prompts utilizados:**
  - *"Adapte o projeto da Byte Burger em `src/` e `dist/` para o tema de barbearia mantendo todos os tipos de campos obrigatórios e criando um front-end responsivo com tema claro e escuro, busca, painel de resumo e modal de confirmação."*
  - *"Implemente o JavaScript modular em `src/js/` e compile em `dist/script.js` respeitando as restrições (sem innerHTML, sem alert/confirm/prompt, sem bibliotecas)."*
- **e) O que foi alterado, corrigido ou aprendido:** A equipe revisou o mapeamento dos 10 campos da Byte Burger, conferiu o cálculo com `dataset.preco` e validou o funcionamento de cada módulo DOM para explicação na apresentação.
