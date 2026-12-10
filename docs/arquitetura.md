# Arquitetura do Sistema — Ferro & Navalha

## 1. Visão geral

O front-end do **Ferro & Navalha** preserva a arquitetura modular iniciada em `src/` no commit `fb3eb5c` (ATT1), evoluída por refatoração incremental para uma **Single Page Application (SPA)** de 7 rotas em JavaScript Vanilla. Ela está integrada ao backend **Java 21 + Spring Boot**, que guarda os dados em memória durante a execução do processo.

- **Fonte única de verdade:** diretório `src/` (`src/html/`, `src/css/`, `src/js/`).
- **Artefatos gerados:** diretório `dist/` (`dist/index.html`, `dist/style.css`, `dist/script.js` e `dist/autocontido.html`), sempre produzidos deterministicamente por `node scripts/build.mjs`.

---

## 2. Organização dos módulos em `src/`

### 2.1. Templates HTML (`src/html/`)

`src/html/index.html` utiliza placeholders `{{componente}}` (convenção introduzida pelo Ariel) expandidos por `scripts/build.mjs`:

| Arquivo | Responsabilidade |
| :--- | :--- |
| `src/html/index.html` | Casca HTML5, link `.pular`, cabeçalho de página, `#notificacao`, rodapé e placeholders das páginas. |
| `src/html/componentes/cabecalho.html` | Marca SVG, menu horizontal das 7 rotas SPA, indicador de carregamento e botão `#btn-tema`. |
| `src/html/componentes/inicio.html` | Painel inicial com 5 métricas operacionais e próximos atendimentos (`#/inicio`). |
| `src/html/componentes/pedidos.html` | Tabela da Agenda, busca, filtros, ordenação, exportação CSV e grade de horários (`#/agenda`). |
| `src/html/componentes/formulario.html` | Formulário de agendamento preservando os 10 campos acadêmicos + `{{resumo}}` (`#/agendar`). |
| `src/html/componentes/resumo.html` | Prévia de valor em tempo real (`#valor-tempo-real`). |
| `src/html/componentes/clientes.html` | Cadastro, busca, edição, histórico inline e exclusão protegida (`#/clientes`). |
| `src/html/componentes/servicos.html` | Catálogo editável de serviços principais e cuidados extras (`#/servicos`). |
| `src/html/componentes/equipe.html` | Cadastro de profissionais, especialidade, categoria, disponibilidade e atendimentos (`#/equipe`). |
| `src/html/componentes/financeiro.html` | Indicadores financeiros, registro/estorno de pagamentos, filtro por período e CSV (`#/financeiro`). |
| `src/html/componentes/modal.html` | `<dialog id="modal-confirmacao">` nativo para todas as confirmações destrutivas. |

### 2.2. Folhas de estilo (`src/css/`)

Mantém os 14 módulos originais organizados em `base/` (`tokens.css`, `reset.css`, `tipografia.css`), `layout/` (`cabecalho.css`, `principal.css`, `responsividade.css`) e `componentes/` (`marca.css`, `campos.css`, `seletores.css`, `botoes.css`, `mensagens.css`, `resumo.css`, `comandas.css`, `modal.css`), consolidados em `dist/style.css` na ordem correta de cascata (com `responsividade.css` ao final).

### 2.3. Módulos JavaScript (`src/js/`)

| Ordem | Arquivo | Camada | Responsabilidade |
| :-: | :--- | :--- | :--- |
| 1 | `configuracao.js` | Configuração / Domínio | `CONFIGURACAO`, enums, catálogos iniciais em centavos e `ErroAplicacao`. |
| 2 | `utilitarios.js` | Utilitários | Formatação de moeda/datas, `criarElemento` seguro (`textContent`), CSV com proteção de fórmula. |
| 3 | `calculos.js` | Domínio | `calcularSubtotal` e `CalculadoraDominio` (funções puras em centavos e minutos). |
| 4 | `validacao.js` | Domínio / UI | `ValidadorDominio` (campos, expediente, conflitos) e exibição acessível com ARIA. |
| 5 | `fabricas.js` | Domínio | `FabricaEntidades` (Simple Factory com invariantes e snapshots históricos). |
| 6 | `api.js` | Infraestrutura / API | `RepositorioArmazenamentoLocal`, `RepositorioPreferencias`, `AdaptadorApiLocal`, `AdaptadorApiHttp`. |
| 7 | `servicos.js` | Aplicação | `ESTRATEGIAS_ORDENACAO` (Strategy), filtragem e `FachadaBarbearia` (Service Layer + Facade). |
| 8 | `roteador.js` | Apresentação | `RoteadorHash` SPA em 7 rotas com Voltar/Avançar e tratamento de rotas inválidas. |
| 9 | `formulario.js` | Apresentação (View) | `ViewFormularioAgendamento` (catálogo dinâmico com `data-preco` e prévia ao vivo). |
| 10 | `pedidos.js` | Apresentação (View) | `ViewAgenda` (tabela, filtros, grade de horários) e `ViewModalConfirmacao`. |
| 11 | `resumo.js` | Apresentação (View) | `ViewInicio` (KPIs operacionais e próximos atendimentos). |
| 12 | `modulos.js` | Apresentação (View) | `ViewClientes`, `ViewServicos`, `ViewEquipe` e `ViewFinanceiro`. |
| 13 | `principal.js` | Controller / Bootstrap | `ControladorAplicacao` (Event Delegation, loading, bloqueio de duplicidade) e `iniciarAplicacao()` (DI). |

---

## 3. Diagrama de componentes (Mermaid)

```mermaid
flowchart TD
    Build["scripts/build.mjs"] -. "gera dist/ a partir de src/" .-> Dist["dist/ (index.html, style.css, script.js, autocontido.html)"]

    Usuario["Usuário / Navegador"] --> Roteador["src/js/roteador.js (RoteadorHash)"]
    Usuario --> Controller["src/js/principal.js (ControladorAplicacao)"]
    Controller --> Views["Views (formulario.js, pedidos.js, resumo.js, modulos.js)"]
    Controller --> Roteador
    Controller --> Prefs["RepositorioPreferencias (Tema)"]
    Controller --> Fachada["src/js/servicos.js (FachadaBarbearia)"]

    Fachada --> Fabrica["src/js/fabricas.js (FabricaEntidades)"]
    Fachada --> Validador["src/js/validacao.js (ValidadorDominio)"]
    Fachada --> Calculadora["src/js/calculos.js (CalculadoraDominio)"]
    Views --> Estrategias["ESTRATEGIAS_ORDENACAO (Strategy)"]
    Views --> Calculadora

    Fachada --> ContratoApi["Interface Assíncrona da API (src/js/api.js)"]
    ContratoApi --> LocalAdapter["AdaptadorApiLocal (Desenvolvimento)"]
    ContratoApi --> HttpAdapter["AdaptadorApiHttp (integração ativa)"]

    LocalAdapter --> ReposLocal["RepositorioArmazenamentoLocal"]
    ReposLocal --> Storage["localStorage"]
    HttpAdapter --> BackendJava["Backend atual (Java 21 / Spring Boot)"]
```

---

## 4. Diagrama de sequência — Registro de agendamento (Mermaid)

```mermaid
sequenceDiagram
    actor U as Recepcionista
    participant V as ViewFormularioAgendamento
    participant C as ControladorAplicacao
    participant F as FachadaBarbearia
    participant D as FabricaEntidades / ValidadorDominio
    participant A as AdaptadorApi (Local ou HTTP)
    participant R as RoteadorHash

    U->>V: Preenche formulário e envia
    V->>C: Evento submit (preventDefault)
    C->>C: Verifica emExecucao e ativa estado de carregamento
    C->>F: salvarAgendamento(dadosFormulario, idEdicao)
    F->>D: criarAgendamento(dados, estado) + validarDisponibilidade()
    alt Erro de validação ou conflito de horário
        D-->>F: Lança ErroAplicacao (VALIDACAO / CONFLITO_HORARIO / FORA_EXPEDIENTE)
        F-->>C: Propaga ErroAplicacao
        C->>V: exibirErrosFormulario() em #mensagens + foco no 1º campo inválido
    else Dados válidos e horário livre
        F->>A: criarAgendamento(agendamento) [assíncrono]
        A-->>F: Retorna agendamento persistido
        F->>A: carregarTudo() para sincronizar estado
        A-->>F: Estado atualizado
        F-->>C: Concluído com sucesso
        C->>V: Limpa formulário e re-renderiza telas
        C->>R: navegar('agenda')
        C->>U: Exibe notificação em #notificacao
    end
    C->>C: Finaliza estado de carregamento
```

---

## 5. Integração com o backend Java

`src/js/configuracao.js` define `modoApi: 'http'` e `apiBaseUrl: '/api'`. O build gera `dist/`; o Maven inclui esses arquivos como recursos estáticos Spring e `scripts/servir-local.sh` inicia um servidor único para interface e endpoints. As requisições usam a mesma origem, portanto não há configuração CORS no backend. Quando a API fica indisponível, a interface informa o erro e não usa `localStorage` como fallback. `localStorage` guarda somente a preferência visual do tema.
