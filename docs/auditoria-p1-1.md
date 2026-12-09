# Relatório de Auditoria de Engenharia de Software (P1.1) — Ferro & Navalha

- **Repositório:** `ccauepereira/byte-burger`
- **Branch auditada:** `refactor/frontend-v3` (base: commit `fb3eb5c`)
- **Escopo:** Auditoria técnica independente pré-backend Java (Clean Code, Design Patterns, Preservação do trabalho do Ariel, Contrato HTTP/OpenAPI 3.1, Separação Front-end/Backend, Modelo de Domínio/ER, Testes e Segurança Básica)
- **Veredito final pós-correções:** **PASS**

---

## 1. Inventário de problemas encontrados (por severidade)

| ID | Severidade | Arquivo / Local | Problema identificado | Ação executada |
| :-: | :---: | :--- | :--- | :--- |
| **AUD-01** | **CRÍTICA** | `src/js/api.js` (L204–L228) e `src/js/servicos.js` (L99–L100) | `AdaptadorApiHttp` enviava objetos completos com `id`, `valorCentavos`, `duracaoMinutos` e `status` em `POST`/`PUT` (permitindo manipulação de preço pelo cliente) e `FachadaBarbearia.salvarAgendamento` ignorava o `id` retornado por `POST /api/clientes`. | Criado `SerializadorDtoHttp` em `src/js/api.js` enviando exclusivamente DTOs de requisição (sem campos calculados pelo servidor); `salvarAgendamento` passou a usar `clienteSalvo.id`. |
| **AUD-02** | **ALTA** | `src/js/api.js` (L180–L196) | `AdaptadorApiHttp.requisitar` executava `JSON.parse(texto)` sem proteção: respostas não-JSON de proxy/servidor (ex.: `502 Bad Gateway` HTML) eram mascaradas como `REDE (503)`. | Tratamento isolado de `JSON.parse`, preservando status HTTP real (`ERRO_HTTP`) em falhas não-JSON e lançando `RESPOSTA_INVALIDA` em `2xx` malformado. |
| **AUD-03** | **ALTA** | `src/js/principal.js` (L195–L610) | **God Function / Long Method**: `configurarEventos()` concentrava 416 linhas e Complexidade Ciclomática (CC) `71` misturando listeners de todas as 7 páginas. | Decomposto em 8 métodos coesos por módulo (`configurarEventosGlobais`, `Inicio`, `Agendar`, `Agenda`, `Clientes`, `Servicos`, `Equipe`, `Financeiro`) + `tratarAcaoAgenda`. |
| **AUD-04** | **MÉDIA** | `src/js/validacao.js` (L15–L100) | **Long Method**: `validarAgendamento()` possuía 86 linhas e CC `42`. | Decomposto em 3 funções auxiliares (`validarDadosClienteAgendamento`, `validarServicoEProfissionalAgendamento`, `validarHorarioEModalidadeAgendamento`). |
| **AUD-05** | **MÉDIA** | `src/js/formulario.js` (L27–L104) e `src/js/pedidos.js` (L59–L72) | **Duplicated Code + Long Method**: laço de reconstrução de `<select>` repetido 4 vezes; `sincronizarOpcoes()` tinha 78 linhas e CC `27`. | Extraído `preencherOpcoesSelect()` em `src/js/utilitarios.js` e separado `sincronizarAdicionais()` em `formulario.js`. |
| **AUD-06** | **MÉDIA** | `src/js/api.js` (L13–L41) | `RepositorioArmazenamentoLocal.listar()` validava apenas `Array.isArray(dados)`, sem validar estrutura dos itens — arrays corrompidos (`[null, {}]`) causariam crash nas views. | Adicionado `validadorItem` estrutural por repositório, convertendo dados inválidos em `ErroAplicacao('ARMAZENAMENTO', ...)`. |
| **AUD-07** | **MÉDIA** | `src/js/api.js` (L111, L144, L203, L231) | **Dead Code parcial / paridade incompleta**: `buscarAgendamento` e `obterResumoFinanceiro` não eram expostos na `FachadaBarbearia` nem exercitados, e filtros query string faltavam nos demais `listar*`. | Expostos `buscarAgendamento(id)` e `obterResumoFinanceiro(filtros)` em `FachadaBarbearia`, adicionada paridade de filtros nos dois adaptadores e validação contra servidor HTTP mock. |
| **AUD-08** | **BAIXA** | `src/js/modulos.js` (L74–L150) | `ViewServicos.renderizar()` misturava renderização da tabela de serviços e lista de adicionais (77L, CC `16`). | Dividido em `renderizarServicos()` e `renderizarAdicionais()`. |
| **AUD-09** | **BAIXA** | `calculos.js`, `validacao.js`, `pedidos.js`, `resumo.js`, `utilitarios.js` | **Magic Numbers**: `30` (duração padrão), `6` (limite de próximos), `1000` (revogação de blob), `100`/`500` em mensagens. | Centralizados em `CONFIGURACAO` (`duracaoPadraoMinutos`, `proximosInicioMax`, `atrasoRevogacaoBlobMs`, `limites.*`). |

### Violações justificáveis de SOLID / observações registradas (sem refatoração artificial)
- **Primitive Obsession em JS (`data`, `horario`, `disponibilidade`):** mantidos como `string` no front-end por KISS/YAGNI; no backend Java 21 são formalizados como Value Objects (`DinheiroCentavos`, `IntervaloHorario`) e entidade `Disponibilidade` (ver [modelo-dominio.md](modelo-dominio.md)).
- **`ControladorAplicacao` (`principal.js`, ~670L):** concentra coordenação das 7 telas em uma classe sem herança; dividi-la em 7 controllers separados neste estágio de Vanilla JS sem bundler adicionaria boilerplate sem ganho real antes da migração para módulos ES.
- **`exibirErrosFormulario` em `validacao.js`:** preserva a organização original do Ariel (`validarPedido` + `exibirErros` no mesmo arquivo) mantendo `ValidadorDominio` 100% puro e testável em Node.js sem DOM.

---

## 2. Métricas antes e depois das correções

| Arquivo (`src/js/`) | Antes (maior função / CC) | Depois (maior função / CC) | Observação |
| :--- | :--- | :--- | :--- |
| `principal.js` | `configurarEventos` — **416L / CC=71** | `configurarEventosServicos` — **88L / CC=17** | Redução de 78% no tamanho e 76% na CC máxima |
| `validacao.js` | `validarAgendamento` — **86L / CC=42** | `validarHorarioEModalidadeAgendamento` — **33L / CC=20** | Redução de 62% no tamanho e 52% na CC máxima |
| `formulario.js` | `sincronizarOpcoes` — **78L / CC=27** | `lerFormulario` — **19L / CC=12** | 4× duplicação de `<select>` eliminada |
| `modulos.js` | `ViewServicos.renderizar` — **77L / CC=16** | `renderizarServicos` — **58L / CC=13** | Serviços e adicionais separados |
| `api.js` | `requisitar` — **36L / CC=12** (sem DTO/JSON guard) | `requisitar` — **53L / CC=18** (com DTOs + erro não-JSON) | Aumento justificado por segurança de contrato |
| `servicos.js` | `filtrarEOrdenarAgendamentos` — **29L / CC=12** | `filtrarEOrdenarAgendamentos` — **29L / CC=12** | Corrigido uso de `clienteSalvo.id` |
| `calculos.js` | `calcularSubtotal` — **15L / CC=9** | `calcularSubtotal` — **15L / CC=9** | Removido magic number `30` |

---

## 3. Auditoria crítica dos Design Patterns

| Padrão | Problema que resolve | Participantes | Benefício concreto | Custo introduzido | Alternativa mais simples | Veredito |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Adapter** *(GoF)* | Unificar `localStorage` síncrono e API REST `fetch` atrás do mesmo contrato assíncrono e serializar DTOs autoritativos | `AdaptadorApiLocal`, `AdaptadorApiHttp`, `SerializadorDtoHttp` | Troca local↔HTTP em 1 flag sem reescrever telas; blindagem de DTOs | Manter 2 implementações sincronizadas | `fetch` direto nos controllers (acoplaria UI ao backend) | **MANTER** |
| **Facade + Service Layer** *(GoF / Fowler)* | Coordenar regras cross-entity (ex.: auto-cadastro de cliente + validação de conflito + bloqueio em agendamento pago) | `FachadaBarbearia` | Controller não duplica regras de integridade | Camada extra entre Controller e Adapter | Chamar repositórios direto no Controller (espalharia regras) | **MANTER** |
| **Strategy** *(GoF)* | Trocar critério de ordenação da agenda dinamicamente | `ESTRATEGIAS_ORDENACAO` + `filtrarEOrdenarAgendamentos` | Mapa de 5 funções puras sem `switch` extenso | Quase zero (objeto `Object.freeze` de 7 linhas) | `if/else` por critério | **MANTER** |
| **Repository** *(Fowler)* | Encapsular serialização JSON, seed inicial e tratamento de corrupção/falha de `localStorage` | `RepositorioArmazenamentoLocal`, `RepositorioPreferencias` | Isola falhas de quota/JSON corrompido em 1 ponto | Uma classe simples de ~70 linhas | `localStorage` direto em cada método do Adapter (duplicaria `try/catch`) | **MANTER** |
| **Simple Factory** *(Idioma)* | Construir entidades válidas com defaults, UUID e snapshots de valor/duração | `FabricaEntidades` | Impede criação de objetos em estado inválido | Baixo (objeto literal congelado) | Montar objetos literais nos serviços | **MANTER** |

*Observação crítica:* `RoteadorHash` e Event Delegation **não** são padrões GoF; são corretamente classificados como mecanismos de navegação SPA e manipulação eficiente de eventos DOM.

---

## 4. Auditoria honesta de preservação do trabalho do Ariel (`fb3eb5c`)

Sem confundir manutenção de nome de arquivo com preservação de código:

- **Efetivamente reaproveitado (estrutura, convenções e lógica preservada):**
  - Arquitetura modular em 3 camadas (`src/html/componentes/`, `src/css/{base,layout,componentes}/`, `src/js/`) e distribuição em `dist/`.
  - Convenção de placeholders HTML `{{cabecalho}}`, `{{formulario}}`, `{{resumo}}`, `{{pedidos}}`, `{{modal}}`.
  - Os 10 campos acadêmicos de agendamento com `id`/`name`/`data-preco`/`min`/`max`, os 6 serviços e 6 adicionais do catálogo inicial, além dos hooks `#valor-tempo-real`, `#btn-tema`, `#busca-cliente`, `#filtro-modalidade`, `#ordenar-lista` e `#modal-confirmacao`.
  - Conceitos originais de `utilitarios.js` (`formatarMoeda`, `criarElemento` com `textContent`), `calculos.js` (`calcularSubtotal` puro) e `validacao.js` (retorno de lista `{ campo, mensagem }`, marcação ARIA e foco automático).
- **Adaptado:** `src/html/index.html`, `cabecalho.html`, `formulario.html`, `resumo.html`, `pedidos.html`, `src/css/layout/responsividade.css`, `src/css/componentes/comandas.css`, `README.md`, `.gitignore`.
- **Reescrito com justificativa objetiva:**
  - `src/css/base/tokens.css`, `reset.css`, `tipografia.css`, `layout/cabecalho.css`, `layout/principal.css`, `componentes/{marca,campos,seletores,botoes,mensagens,resumo,modal}.css`: reescritos para remover degradês, `backdrop-filter` (glassmorphism), tema escuro padrão e paleta âmbar, alinhando integralmente à identidade comercial V3.
  - `src/js/formulario.js`, `pedidos.js`, `resumo.js`, `principal.js`: no commit `fb3eb5c`, esses arquivos ainda continham **100% código legado da Byte Burger** (`#lanche`, `#pimenta`, `#formulario-pedido`, `.card-pedido`), incompatível com o próprio HTML do Ariel; a reescrita foi indispensável para corrigir a quebra funcional.
  - `src/html/componentes/modal.html`: migrado de `<div>` para `<dialog>` nativo acessível.
- **Funcionalidades novas (arquivos criados):** `inicio.html`, `clientes.html`, `servicos.html`, `equipe.html`, `financeiro.html`, `configuracao.js`, `fabricas.js`, `api.js`, `servicos.js`, `roteador.js`, `modulos.js`, `scripts/build.mjs`, `docs/*`, `testes/*`.

---

## 5. Auditoria de segurança básica

- **XSS:** **Aprovado.** Varredura estática comprovou 0 ocorrências de `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` ou `eval`; toda renderização usa `document.createElement` + `textContent`.
- **Injeção de fórmulas CSV:** **Aprovado.** `escaparCampoCsv()` neutraliza prefixos `=`, `+`, `-`, `@`, `\t`, `\r` (mesmo precedidos por espaços) e escapa aspas duplas; validado em teste unitário.
- **Manipulação de preços:** **Mitigado no contrato HTTP.** `SerializadorDtoHttp` não envia `valorCentavos`/`duracaoMinutos` em `POST`/`PUT /api/agendamentos` nem `valorCentavos` em `POST /api/pagamentos`. *Ressalva obrigatória:* no modo `local`, `localStorage` é controlável pelo usuário via DevTools e **não oferece segurança equivalente a um backend real**.
- **Armazenamento local corrompido/bloqueado:** **Aprovado.** Validação estrutural em `RepositorioArmazenamentoLocal.listar()` + tratamento defensivo em `obterArmazenamentoSeguro()`.
- **Exposição de dados pessoais e credenciais:** **Aprovado.** Nenhuma credencial, token ou dado pessoal real encontrado no repositório ou no histórico Git; aviso explícito na interface orienta uso de dados fictícios em modo local.
