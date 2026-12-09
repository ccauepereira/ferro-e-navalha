# Engenharia de Software e Padrões Aplicados — Ferro & Navalha

Este documento registra a fundamentação teórica e pragmática das decisões arquiteturais adotadas na refatoração incremental de `src/` (com artefatos gerados em `dist/`), inspiradas em **Ian Sommerville** (*Engenharia de Software*), **Martin Fowler** (*Refactoring*), **Robert C. Martin** (*Clean Code* e princípios *SOLID*) e **Gamma et al.** (*Design Patterns — GoF*).

---

## 1. Aplicação dos princípios SOLID e de qualidade

| Princípio | Como foi aplicado concretamente no projeto |
| :--- | :--- |
| **SRP (Single Responsibility)** | Cada seção/módulo possui um único motivo de mudança: `CalculadoraDominio` apenas calcula, `ValidadorDominio` apenas valida, `FabricaEntidades` apenas constrói entidades válidas, `AdaptadorApi*` apenas persiste/comunica, `Views` apenas renderizam DOM e `ControladorAplicacao` apenas coordena eventos. |
| **OCP (Open/Closed)** | Novas estratégias de ordenação podem ser adicionadas em `ESTRATEGIAS_ORDENACAO` sem modificar `filtrarEOrdenarAgendamentos()`; novos adaptadores de persistência podem ser plugados sem modificar `FachadaBarbearia` ou as `Views`. |
| **LSP (Liskov Substitution)** | `AdaptadorApiLocal` e `AdaptadorApiHttp` expõem exatamente o mesmo contrato assíncrono (`listar*`, `criar*`, `atualizar*`, `excluir*`, `atualizarStatusAgendamento`, `obterResumoFinanceiro`), sendo substituíveis entre si na `FachadaBarbearia`. |
| **ISP (Interface Segregation)** | `RepositorioPreferencias` (tema síncrono do navegador) foi mantido separado do contrato de dados de negócio (`AdaptadorApi*`), evitando obrigar a API REST a implementar preferência visual local. |
| **DIP (Dependency Inversion)** | `FachadaBarbearia` e `ControladorAplicacao` dependem das abstrações recebidas por injeção no construtor (`iniciarAplicacao()`), nunca de `localStorage` ou `fetch` diretamente. |
| **DRY / KISS / YAGNI** | Reutilização de `criarElemento`, `criarBotaoAcao`, `exibirErrosFormulario`, `preencherOpcoesSelect`, `preencherListaSimples` e `ViewModalConfirmacao`; ausência de frameworks, abstrações vazias ou módulos não solicitados (estoque, comandas, gateway real). |
| **Programação Defensiva e por Contrato** | Validações explícitas em `ValidadorDominio`, uso de centavos inteiros, proteção contra `localStorage` bloqueado/corrompido, proteção contra injeção de fórmulas em CSV e escape seguro via `textContent`. |

---

## 2. Distinção entre padrões GoF e padrões arquiteturais/de implementação

Uma distinção conceitual importante em Engenharia de Software é não confundir **padrões de projeto do catálogo GoF (1994)** com **padrões arquiteturais**, **idiomas de UI** ou **padrões empresariais** (Fowler / POSA).

### 2.1. Padrões GoF efetivamente utilizados

| Padrão GoF | Classificação | Onde é usado | Justificativa concreta |
| :--- | :--- | :--- | :--- |
| **Adapter** | Estrutural | `AdaptadorApiLocal` e `AdaptadorApiHttp` | Adapta duas origens incompatíveis (`localStorage` síncrono e `fetch` HTTP REST) a uma única interface assíncrona uniforme consumida pela camada de serviço. |
| **Facade** | Estrutural | `FachadaBarbearia` | Oferece interface simplificada e coesa para os controllers executarem casos de uso que envolvem múltiplas entidades, validações e atualizações de estado. |
| **Strategy** | Comportamental | `ESTRATEGIAS_ORDENACAO` | Permite alternar em tempo de execução o algoritmo de ordenação da agenda (`horario`, `recente`, `valor`, `nome`, `prioridade`) sem cadeias rígidas de `if/else`. |

*(Nota: **Simple Factory**, aplicada em `FabricaEntidades`, é um idioma de criação frequentemente ensinado junto aos padrões criacionais, mas distinto de Factory Method e Abstract Factory do GoF.)*

### 2.2. Padrões arquiteturais e de implementação utilizados

| Padrão | Categoria | Onde é usado | Justificativa concreta |
| :--- | :--- | :--- | :--- |
| **MVC (separação lógica)** | Arquitetural | Domínio (`Calculadora`/`Validador`/`Fabrica`), `View*`, `ControladorAplicacao` | Separa dados e regras de negócio da manipulação de DOM e da coordenação de eventos. |
| **Repository** | Arquitetural (Fowler) | `RepositorioArmazenamentoLocal`, `RepositorioPreferencias` | Encapsula leitura, escrita, serialização JSON e tratamento de erros de armazenamento. |
| **Service Layer** | Arquitetural (Fowler) | `FachadaBarbearia` | Centraliza coordenação transacional de regras cross-entity (integridade referencial, bloqueio de edição de agendamento pago). |
| **Dependency Injection** | Arquitetural / IoC | `iniciarAplicacao()` (Composition Root) | Injeta o adaptador de API e o repositório de preferências nos componentes superiores, facilitando troca de implementação e testabilidade. |
| **Hash Router (SPA)** | Padrão Web / Navegação | `RoteadorHash` | Controla visibilidade de páginas, histórico do navegador e rotas inválidas sem recarregar o documento. |
| **Event Delegation** | Padrão DOM | Listeners únicos em `#lista-reservas`, `#lista-clientes`, `#lista-servicos`, `#lista-extras`, `#lista-equipe`, `#lista-financeiro`, `#grade-horarios-lista`, `#proximos` | Evita anexar múltiplos listeners a cada re-renderização, reduzindo custo de memória e simplificando manutenção. |

---

## 3. Padrões deliberadamente NÃO utilizados (YAGNI)

Conforme boa prática de Engenharia de Software, padrões não foram adicionados apenas para constar em relatório:

- **Singleton:** desnecessário — o Composition Root (`iniciarAplicacao`) já instancia e injeta uma única instância da fachada e do controlador, evitando estado global oculto e preservando testabilidade.
- **Observer / Pub-Sub:** desnecessário no estágio atual — o fluxo de atualização é unidirecional e explícito após cada operação assíncrona no controlador; um barramento de eventos adicionaria indireção sem ganho real.
- **Abstract Factory:** existe apenas uma família simples de adaptadores criada em `criarAdaptadorApi()`; uma fábrica abstrata criaria hierarquia ociosa.
- **Bridge:** não há duas dimensões ortogonais independentes de variação que justifiquem desacoplar abstração e implementação via Bridge.
