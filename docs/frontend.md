# Guia de Front-end e Identidade Visual V3 — Ferro & Navalha

## 1. Filosofia visual preservada da V3

A interface do **Ferro & Navalha** segue rigorosamente a identidade aprovada no arquivo de referência `ferro-e-navalha-v3.html`: um **software comercial de gestão administrativa de barbearia**, compacto, objetivo, legível e livre de adornos típicos de dashboards genéricos.

### Elementos obrigatórios preservados
- **Navegação horizontal superior** (`.topo` em carvão `#252522` com indicador inferior sutil `#d38976` na rota ativa).
- **Paleta oficial:**
  - Tema claro (padrão): fundo `#f5f5f3`, superfície `#ffffff`, texto `#242422`, texto secundário `#666660`, bordas `#deded9`, ação principal vermelho queimado `#92372f`, seleção `#f7eeeb`.
  - Tema escuro (opcional via `:root[data-tema="escuro"]`): fundo `#222220`, superfície `#292927`, texto `#f0efeb`, texto secundário `#b8b6af`, bordas `#454541`, ação `#e4a097`, barra `#171716`.
- **Tipografia discreta:** `Arial, Helvetica, sans-serif` em `14px` para leitura operacional, `Georgia, serif` apenas na marca nominal `Ferro & Navalha`, e `font-variant-numeric: tabular-nums` em horários, contadores e valores monetários.
- **Hierarquia limpa:** indicadores em barra horizontal dividida por linhas `1px`, tabelas comerciais com cabeçalho neutro, formulários organizados em `<fieldset>`, modais nativos `<dialog>` sem excesso de sombras.

### Elementos explicitamente proibidos
- Degradês decorativos e glassmorphism.
- Sombras pesadas e excesso de cards flutuantes.
- Emojis ou ícones meramente decorativos na interface.
- Textos promocionais, títulos gigantes e animações exageradas.
- Menu lateral (sidebar).

---

## 2. Roteamento SPA (Hash Router)

| Rota | Página | Responsabilidade |
| :--- | :--- | :--- |
| `#/inicio` | Início | KPIs operacionais (hoje, pendentes, concluídos, faturamento, ticket médio) e próximos atendimentos. |
| `#/agenda` | Agenda | Tabela de atendimentos, busca, filtros, ordenação, grade de horários disponíveis e exportação CSV. |
| `#/agendar` | Agendar | Formulário completo de criação/edição de agendamento com cálculo em tempo real. |
| `#/clientes` | Clientes | Cadastro, busca, edição, exclusão segura e histórico inline de atendimentos. |
| `#/servicos` | Serviços | Catálogo editável de serviços principais e cuidados extras com ativação/desativação. |
| `#/equipe` | Equipe | Gestão de profissionais, especialidade, categoria, disponibilidade e filtro rápido na Agenda. |
| `#/financeiro` | Financeiro | Indicadores do período, registro de pagamentos, estorno controlado e relatório CSV. |

**Comportamento de navegação:**
- Exibe exatamente uma `.pagina` por vez (as demais recebem atributo `hidden`).
- Atualiza `document.title`, `#titulo-pagina` e `aria-current="page"` no link ativo.
- Rotas desconhecidas (ex.: `#/qualquer-coisa`) redirecionam para `#/inicio` via `history.replaceState` e notificam o usuário em `#notificacao`.
- Totalmente compatível com botões Voltar/Avançar do navegador e hospedagem estática no GitHub Pages.

---

## 3. Acessibilidade e responsividade

- **Teclado:** link `.pular` para ir direto ao `<main id="conteudo">`, `:focus-visible` de alto contraste, foco automático no primeiro campo inválido em caso de erro e retorno de foco ao fechar o `<dialog>`.
- **Semântica e ARIA:** `<header>`, `<nav aria-label>`, `<main>`, `<footer>`, `<fieldset>`/`<legend>`, `<dl>` para métricas, `role="status"` em `#notificacao`, `role="alert"` nos blocos de erro, `aria-pressed` no alternador de tema e `aria-busy` durante operações assíncronas.
- **Breakpoints testados:**
  - `1920 × 1080` (desktop amplo)
  - `1366 × 768` (notebook padrão)
  - `768 × 1024` (tablet retrato)
  - `375 × 812` (smartphone compacto, sem overflow horizontal da janela; tabelas extensas rolam apenas dentro de `.tabela-wrap`)
