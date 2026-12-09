# Relatório de Auditoria de Engenharia de Software (P1.1) — Ferro & Navalha

- **Repositório:** `ccauepereira/byte-burger`
- **Branch auditada:** `refactor/frontend-v3` (base original: commit `fb3eb5c`)
- **Escopo:** Auditoria técnica sênior e independente pré-backend Java (Clean Code, Design Patterns, Preservação do trabalho do Ariel, Contrato HTTP/OpenAPI 3.1, Separação Front-end/Backend, Modelo de Domínio/ER, Testes e Segurança Básica)
- **Veredito final pós-correções:** **PASS**

---

## 1. Inventário consolidado de problemas encontrados e corrigidos (por severidade)

### 1.1. Problemas encontrados e corrigidos nesta auditoria independente (sobre o estado `bbad520`)

| ID | Severidade | Arquivo / Local | Problema comprovado | Correção aplicada |
| :-: | :---: | :--- | :--- | :--- |
| **AUD-10** | **CRÍTICA** | `docs/openapi.yaml` (L757–L895) | 7 schemas (`ClienteResponse`, `ServicoUpdateRequest`, `ServicoResponse`, `AdicionalUpdateRequest`, `AdicionalResponse`, `ProfissionalUpdateRequest`, `ProfissionalResponse`) usavam `allOf` sobre um schema pai com `additionalProperties: false`, tornando-os **matematicamente insatisfatíveis** em OpenAPI 3.1 / JSON Schema 2020-12. | Reescritos os 7 schemas com propriedades explícitas sem `allOf` contraditório; adicionados exemplos válidos e inválidos e respostas de erro consistentes em todos os endpoints; validado sintaticamente e estruturalmente. |
| **AUD-11** | **ALTA** | `src/js/servicos.js` (L92–L118) | **Efeito colateral antes da validação:** `FachadaBarbearia.salvarAgendamento` persistia novo cliente (`api.criarCliente`) quando `salvarNovoCliente: true` **antes** de validar o agendamento e a disponibilidade, criando clientes órfãos em falhas `400`/`409`. | Reordenada a execução para validar agendamento e disponibilidade antes de criar novo cliente. |
| **AUD-12** | **ALTA** | `src/js/servicos.js` (L120–L127, L156–L280) | Os métodos `salvar*` e `registrarPagamento` descartavam a entidade autoritativa retornada pela API (`AdaptadorApiHttp`) e devolviam o objeto local (com UUID e cálculo locais). | Capturado e retornado o objeto devolvido pelo adaptador (`return salvo || entidade`). |
| **AUD-13** | **ALTA** | `src/js/api.js` (L156–L216) e `src/js/servicos.js` (L87–L217) | **Quebra de paridade / LSP entre `AdaptadorApiLocal` e `AdaptadorApiHttp`:** `buscarAgendamento` local retornava `null` em vez de `404`; `atualizar*` local fazia upsert silencioso; `excluir*` local ignorava ID inexistente; `atualizarStatusAgendamento` não validava enum; `listar*({ ativo: '' \| null })` filtrava tudo no local mas era ignorado no HTTP; `salvar*(dados, idInexistente)` criava novo registro silenciosamente. | Adicionados `atualizar()` e validação de existência em `excluir()` com `ErroAplicacao('NAO_ENCONTRADO', ..., 404)`; validação de `STATUS_AGENDAMENTO` + bloqueio de `CANCELADO → ATENDIDO` (`409`); paridade de filtros `ativo` e `busca` verificada por testes. |
| **AUD-14** | **ALTA** | `src/js/utilitarios.js` (L89–L94) | `horaParaMinutos('09:75')` retornava `615` (`10:15`), aceitando horários impossíveis (`horas > 23` ou `minutos > 59`) na validação de expediente. | Adicionada validação explícita `horas <= 23 && minutos <= 59` retornando `NaN` para horários inválidos. |
| **AUD-15** | **ALTA** | `src/js/validacao.js` (L6–L223) e `src/js/fabricas.js` (L7–L43) | `clienteId` não era validado contra `contexto.clientes`; `criarAgendamento` não normalizava strings (aceitando nome só de espaços e lançando `TypeError` com opcionais `undefined`); `validarCliente` não aplicava `observacoesClienteMax: 200` (presente no HTML e no OpenAPI); `exibirErrosFormulario` não verificava `if (!container)`. | Normalização em `criarAgendamento`, validação de `clienteId` em `contexto.clientes`, limite `observacoesClienteMax: 200` em `CONFIGURACAO`/`validarCliente`, guarda de strings nulas e guarda de container em `exibirErrosFormulario`. |
| **AUD-16** | **MÉDIA** | `src/js/calculos.js` (L6–L20) e `src/js/utilitarios.js` (L55–L57) | `calcularSubtotal` aceitava centavos em ponto flutuante (`4000.5`); `centavosParaInput(NaN)` retornava `'NaN'`. | `calcularSubtotal` passou a exigir `Number.isInteger` em todos os 4 argumentos; `centavosParaInput` ganhou guarda `Number.isFinite`. |
| **AUD-17** | **MÉDIA** | `src/js/modulos.js` (L223–L234) e `src/js/principal.js` (L169–L176, L429–L516) | **Duplicated Code** no filtro financeiro entre tela e exportação CSV; `configurarEventosServicos()` (88L, CC=17) misturava serviços e adicionais; `validarHorarioEModalidadeAgendamento` tinha 5 parâmetros; `iniciar()` exibia "Armazenamento indisponível" mesmo em modo `http`. | Extraído `ViewFinanceiro.filtrarAtendimentos()`; separado `configurarEventosAdicionais()`; reduzido `validarHorarioEModalidadeAgendamento` para 4 parâmetros; prefixo dinâmico `API indisponível` no modo `http`. |
| **AUD-18** | **BAIXA** | `src/js/api.js` (L241, L370) e `docs/*` | `SerializadorDtoHttp.agendamento` não deduplicava `adicionaisIds` (`uniqueItems: true`); `requisitar` não tratava `TimeoutError`; `docs/contrato-api.md` citava "20 métodos" (são **24**); `docs/engenharia-software.md` citava nomes inexistentes (`criarNo`, `exibirErrosContainer`); `docs/auditoria-p1-1.md` classificava `responsividade.css`/`comandas.css` como "adaptados" quando o diff comprova reescrita. | Deduplicação em `SerializadorDtoHttp`, tratamento de `TimeoutError`, e correção factual de toda a documentação. |

### 1.2. Problemas já tratados no commit anterior (`bbad520`) e revalidados

- **AUD-01 (CRÍTICA):** criação de `SerializadorDtoHttp` para impedir envio de `id`, `valorCentavos`, `duracaoMinutos` e `status` pelo cliente.
- **AUD-02 (ALTA):** proteção de `JSON.parse` em `AdaptadorApiHttp.requisitar` para respostas `502` HTML e `2xx` não-JSON.
- **AUD-03 a AUD-09 (ALTA/MÉDIA/BAIXA):** decomposição inicial da antiga `configurarEventos` (416L/CC=71), decomposição de `validarAgendamento` (86L/CC=42), extração de `preencherOpcoesSelect`, validação estrutural em `RepositorioArmazenamentoLocal.listar()`, exposição de `buscarAgendamento`/`obterResumoFinanceiro` na fachada e centralização de magic numbers em `CONFIGURACAO`.

### Violações justificáveis de SOLID / observações (sem refatoração artificial)
- **Primitive Obsession em JS (`data`, `horario`, `disponibilidade`):** mantidos como `string` no front-end por KISS/YAGNI; no backend Java 21 são formalizados como Value Objects (`DinheiroCentavos`, `IntervaloHorario`) e entidade `Disponibilidade` ([modelo-dominio.md](modelo-dominio.md)).
- **`ControladorAplicacao` (`src/js/principal.js`, 667L):** concentra coordenação das 7 telas em uma classe sem herança; fragmentá-la em 7 controllers separados em Vanilla JS sem bundler adicionaria indireção sem ganho real antes do backend.
- **`exibirErrosFormulario` em `src/js/validacao.js`:** preserva a organização original do Ariel mantendo `ValidadorDominio` 100% puro e testável em Node.js sem DOM.

---

## 2. Métricas medidas antes e depois das correções (por arquivo JS)

*(Medições reais extraídas por análise estática sobre todos os arquivos em `src/js/` — considerando `bbad520` como "Antes" desta revisão e o estado atual como "Depois".)*

| Arquivo (`src/js/`) | Linhas (Antes → Depois) | Maior função — Antes (LOC / CC) | Maior função — Depois (LOC / CC) | Observação |
| :--- | :---: | :--- | :--- | :--- |
| `principal.js` | 670 → 667 | `configurarEventosServicos` (88L / CC=17) | `configurarEventosEquipe` (70L / CC=13) | Serviços (47L/CC=9) e Adicionais (42L/CC=9) separados; duplicação CSV eliminada |
| `modulos.js` | 275 → 279 | `ViewFinanceiro.renderizar` (63L / CC=7) / `renderizarServicos` (58L / CC=13) | `renderizarServicos` (58L / CC=13) / `ViewFinanceiro.renderizar` (52L / CC=4) | Extraído `filtrarAtendimentos()` reutilizado por tela e CSV |
| `servicos.js` | 288 → 316 | `salvarAgendamento` (43L / CC=12) | `salvarAgendamento` (48L / CC=15) | Aumento justificado: validação prévia anti-órfão + `404` em `idEdicao` inválido + retorno autoritativo |
| `api.js` | 430 → 462 | `requisitar` (53L / CC=18) | `requisitar` (53L / CC=19) | Paridade `404`, validação de status e deduplicação em DTO |
| `validacao.js` | 292 → 316 | `validarServicoEProfissionalAgendamento` (43L / CC=19) / `validarHorarioEModalidadeAgendamento` (33L / CC=20, 5 params) | `validarServicoEProfissionalAgendamento` (45L / CC=22) / `validarHorarioEModalidadeAgendamento` (35L / CC=21, 4 params) | Redução de 5 → 4 parâmetros + guarda de `clienteId`, `observacoesClienteMax` e entradas nulas |
| `calculos.js` | 120 → 120 | `calcularResumoFinanceiro` (24L / CC=3) / `calcularSubtotal` (15L / CC=9) | `calcularResumoFinanceiro` (24L / CC=3) / `calcularSubtotal` (15L / CC=8) | Exigência estrita de `Number.isInteger` em centavos |
| `fabricas.js` | 115 → 125 | `criarAgendamento` (37L / CC=8) | `criarAgendamento` (47L / CC=13) | Normalização de strings antes de validar |
| `utilitarios.js` | 163 → 170 | `preencherOpcoesSelect` (17L / CC=6) | `preencherOpcoesSelect` (17L / CC=6) | `horaParaMinutos` rejeita `09:75`/`25:00`; `centavosParaInput` seguro |
| `formulario.js` | 194 → 194 | `sincronizarOpcoes` (45L / CC=8) / `lerFormulario` (19L / CC=12) | Inalterado | Sem problemas comprovados |
| `pedidos.js` | 181 → 181 | `criarLinhaTabela` (62L / CC=13) | Inalterado | Renderização coesa de 6 colunas da tabela V3 |
| `roteador.js` | 85 → 85 | `aplicarRota` (23L / CC=5) | Inalterado | Limpo e coeso |
| `resumo.js` | 48 → 48 | `ViewInicio.renderizar` (40L / CC=6) | Inalterado | Limpo e coeso |
| `configuracao.js` | 101 → 102 | `ErroAplicacao.constructor` (7L / CC=1) | Inalterado | Adicionado `observacoesClienteMax: 200` |

---

## 3. Auditoria crítica dos Design Patterns

| Padrão | Problema que resolve | Participantes | Benefício concreto | Custo introduzido | Alternativa mais simples | Veredito |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Adapter** *(GoF)* | Unificar `localStorage` síncrono e API REST `fetch` atrás do mesmo contrato de 24 métodos assíncronos e serializar DTOs autoritativos | `AdaptadorApiLocal`, `AdaptadorApiHttp`, `SerializadorDtoHttp` | Troca `local ↔ http` em 1 flag sem reescrever telas; blindagem de DTOs | Manter paridade entre 2 implementações (mitigado por teste automatizado de paridade) | `fetch` direto nos controllers (acoplaria UI ao backend) | **MANTER** |
| **Facade + Service Layer** *(GoF / Fowler)* | Coordenar regras cross-entity (auto-cadastro atômico de cliente, conflito de horário, bloqueio em agendamento pago, máquina de estados) | `FachadaBarbearia` | Controller não duplica regras de integridade nem gerencia sincronização de estado | Camada extra entre Controller e Adapter | Chamar repositórios direto no Controller (espalharia regras) | **MANTER** |
| **Strategy** *(GoF)* | Trocar critério de ordenação da agenda dinamicamente | `ESTRATEGIAS_ORDENACAO` + `filtrarEOrdenarAgendamentos` | Mapa imutável de 5 comparadores puros sem `switch` extenso | Praticamente zero (objeto congelado de 7 linhas) | `if/else` por critério | **MANTER** |
| **Repository** *(Fowler)* | Encapsular serialização JSON, seed inicial, erros `404` e detecção de corrupção/quota de `localStorage` | `RepositorioArmazenamentoLocal`, `RepositorioPreferencias` | Isola falhas de quota/JSON corrompido e existência de registro em 1 ponto | Uma classe enxuta (~90 linhas) | `localStorage` direto em cada método do Adapter (duplicaria `try/catch`) | **MANTER** |
| **Simple Factory** *(Idioma)* | Construir entidades válidas com normalização, defaults, UUID e snapshots de valor/duração | `FabricaEntidades` | Impede criação de entidades em estado inválido | Baixo (objeto literal congelado) | Montar objetos literais nos serviços | **MANTER** |

*Observação crítica:* `RoteadorHash` e Event Delegation **não** são padrões GoF; são mecanismos de navegação SPA e delegação DOM.

---

## 4. Auditoria honesta de preservação do trabalho do Ariel (`fb3eb5c`)

Diferenciação rigorosa baseada no `git diff fb3eb5c..HEAD` (sem confundir manutenção de nome de arquivo com preservação de código):

- **Efetivamente reaproveitado:**
  - Arquitetura modular em 3 camadas (`src/html/componentes/`, `src/css/{base,layout,componentes}/`, `src/js/`) e bundle IIFE `'use strict'` em `dist/`.
  - Convenção de placeholders `{{cabecalho}}`, `{{formulario}}`, `{{resumo}}`, `{{pedidos}}`, `{{modal}}` em `src/html/index.html`.
  - Domínio `Ferro & Navalha`, catálogo inicial (6 serviços com preços `40/55/45/85/120/180`, 3 categorias `Júnior +0 / Sênior +10 / Master +25`, 6 adicionais) e os 10 campos acadêmicos de agendamento com seus contratos (`#form-reserva`, `#valor-tempo-real`, `#btn-tema`, `#busca-cliente`, `#filtro-modalidade`, `#ordenar-lista`, `#modal-confirmacao`).
  - Lógica central de `formatarMoeda` e `criarElemento` (`textContent`) em `src/js/utilitarios.js`, estrutura de `calcularSubtotal` puro em `src/js/calculos.js` e padrão de lista `{ campo, mensagem }` + atributos ARIA + foco automático em `src/js/validacao.js`.
- **Adaptado:**
  - `src/html/index.html`, `cabecalho.html`, `formulario.html`, `resumo.html`, `pedidos.html` (evoluídos de página única para 7 telas SPA preservando IDs/campos do Ariel).
  - `src/js/utilitarios.js`, `src/js/calculos.js`, `src/js/validacao.js`.
  - `README.md`, `.gitignore`.
- **Reescrito (com justificativa objetiva):**
  - Todos os **14 arquivos em `src/css/`** (incluindo `responsividade.css` e `comandas.css`): nomes e papéis modulares preservados, mas regras CSS reescritas para eliminar tema escuro padrão âmbar, `radial-gradient` e `backdrop-filter`, alinhando integralmente à identidade comercial V3.
  - `src/js/formulario.js`, `src/js/pedidos.js`, `src/js/resumo.js`, `src/js/principal.js`: em `fb3eb5c` continham **100% código legado da Byte Burger** (`#lanche`, `#pimenta`, `#formulario-pedido`, `.card-pedido`), incompatível com o próprio HTML do Ariel — reescrita tecnicamente indispensável.
  - `src/html/componentes/modal.html`: migrado de `<div>` para `<dialog>` nativo acessível.
- **Funcionalidades novas (arquivos criados):**
  - `src/html/componentes/{inicio,clientes,servicos,equipe,financeiro}.html`
  - `src/js/{configuracao,fabricas,api,servicos,roteador,modulos}.js`
  - `scripts/{build.mjs,servir-local.sh}`, `AGENTS.md`, `docs/*`, `testes/*`.

---

## 5. Auditoria de segurança básica

- **XSS:** **Aprovado.** 0 ocorrências de `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` ou `eval`; toda renderização dinâmica usa `document.createElement` + `textContent`.
- **Injeção de fórmulas CSV:** **Aprovado.** `escaparCampoCsv()` neutraliza prefixos `=`, `+`, `-`, `@`, `\t`, `\r` (mesmo precedidos por espaços/quebras) e escapa aspas duplas; validado em teste unitário.
- **Manipulação de preços:** **Mitigado no contrato HTTP.** `SerializadorDtoHttp` não envia `valorCentavos`/`duracaoMinutos` em `POST`/`PUT /api/agendamentos` nem `valorCentavos` em `POST /api/pagamentos`. **Ressalva explícita:** o modo `local` (`localStorage`) é integralmente manipulável pelo usuário via DevTools e **não equivale em hipótese alguma à segurança de um backend real** — apenas o backend Java/Spring Boot com validação server-side e banco MySQL é autoridade de segurança.
- **Dados inconsistentes / corrompidos no armazenamento local:** **Aprovado.** Validação estrutural item-a-item em `RepositorioArmazenamentoLocal.listar()` + tratamento defensivo em `obterArmazenamentoSeguro()`.
- **Entradas inválidas:** **Aprovado.** Corrigidos horários impossíveis (`09:75`), nomes só de espaços, campos `undefined`, `clienteId` inexistente, centavos não inteiros e `observacoes` > 200 caracteres em clientes.
- **Exposição de informações pessoais e credenciais:** **Aprovado.** Varredura no repositório e no histórico Git (`git log --all`) confirmou 0 credenciais, segredos, tokens ou dados pessoais reais versionados; interface exibe aviso de uso de dados fictícios em modo local.
