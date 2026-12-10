# Ferro & Navalha — Sistema de Gestão de Barbearia

![Java 21](https://img.shields.io/badge/Java-21-b07219)
![Spring Boot 3.4.5](https://img.shields.io/badge/Spring%20Boot-3.4.5-6DB33F)
![JavaScript Vanilla](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E)
![OpenAPI 3.1](https://img.shields.io/badge/OpenAPI-3.1-85EA2D)
![Docker](https://img.shields.io/badge/Docker-Deploy-2496ED)

Sistema administrativo web para uma barbearia fictícia, desenvolvido como projeto final da disciplina **Programação Web I — IFCE, Campus Maracanaú (2026.2)**, ministrada pelo professor Daniel Ferreira.

A aplicação evolui a base modular da atividade ATT1 (`fb3eb5c`) para uma SPA de sete telas, integrada a um backend REST em **Java 21 e Spring Boot**, organizado como monólito modular.

**[Abrir aplicação](https://ferro-e-navalha.onrender.com/#/inicio) · [Swagger UI oficial](https://ferro-e-navalha.onrender.com/swagger-ui/index.html) · [OpenAPI 3.1](docs/openapi.yaml) · [Matriz AP04](docs/conformidade-ap04.md)**

> Ambiente acadêmico demonstrativo, sem autenticação e sem banco de dados. Utilize somente dados fictícios. Os registros ficam na memória do processo e são perdidos em reinicializações, inclusive após suspensão da instância gratuita.

## Sumário

1. [Equipe e autoria técnica](#1-equipe-e-autoria-técnica)
2. [Funcionalidades e tecnologias](#2-funcionalidades-e-tecnologias)
3. [Arquitetura e fluxogramas](#3-arquitetura-e-fluxogramas)
4. [Engenharia de software](#4-engenharia-de-software)
5. [API REST e Swagger](#5-api-rest-e-swagger)
6. [Estrutura do repositório](#6-estrutura-do-repositório)
7. [Execução, deploy e qualidade](#7-execução-deploy-e-qualidade)
8. [Requisitos acadêmicos](#requisitos-acadêmicos-programação-web-i)
9. [Uso de inteligência artificial](#9-uso-de-inteligência-artificial--declaração-acadêmica)
10. [Documentação técnica](#10-documentação-técnica)

## 1. Equipe e autoria técnica

| Integrante | Responsabilidade principal | Contribuição |
| --- | --- | --- |
| **[Cauê Cavalcante Pereira](https://github.com/ccauepereira)** | Backend e arquitetura | Condução do backend Java, contrato REST, definição de regras de negócio, organização em camadas, integração com o front-end e orientação das ferramentas de IA. |
| **[Ariel](https://github.com/Arieltek)** | Front-end e experiência do usuário | Estruturação modular HTML/CSS, identidade visual, acessibilidade, interações e contribuição JavaScript, incluindo o indicador de prioridade integrado a partir do commit `13fd8c0`. |

### Relato de autoria técnica — Cauê

> Fiquei responsável pelo desenvolvimento do backend do Ferro & Navalha e pela direção técnica da sua arquitetura. Escolhi Java por ser a linguagem de programação que mais domino e por querer aproveitar este trabalho para aplicar e aprofundar meus conhecimentos em Engenharia de Software.
>
> Durante o desenvolvimento, utilizei inteligência artificial como ferramenta de implementação assistida, revisão e apoio técnico. Orientei a IA quanto à organização do sistema, aos padrões de projeto, à separação de responsabilidades, à estrutura da API, às regras de negócio e às restrições acadêmicas. A proposta não foi simplesmente solicitar um sistema pronto, mas conduzir sua evolução por etapas, com instruções, critérios de aceitação e auditorias.
>
> A escolha por Java 21, Spring Boot, uma arquitetura modular e armazenamento em memória foi feita dentro do escopo do trabalho. Meu objetivo é compreender e conseguir explicar as decisões e o código resultante, inclusive os trechos desenvolvidos com auxílio de IA.

O relato acima identifica a responsabilidade e as decisões declaradas por Cauê; não implica autoria manual exclusiva de cada linha. O desenvolvimento foi colaborativo e assistido por IA, conforme a declaração da seção 9. O histórico de Ariel foi preservado na integração por merge normal e fast-forward, sem reescrita de commits.

Governança: [AGENTS.md](AGENTS.md).

## 2. Funcionalidades e tecnologias

| Tela | Funcionalidade |
| --- | --- |
| Início | Indicadores operacionais e próximos atendimentos |
| Agenda | Consulta, busca, filtros, ordenação e ciclo de atendimento |
| Agendar | Formulário, prévia de preço, validação e edição |
| Clientes | Cadastro, atualização, busca e histórico |
| Serviços | Catálogo de serviços e cuidados adicionais |
| Equipe | Profissionais, categorias e disponibilidade |
| Financeiro | Registro e estorno demonstrativo de pagamentos e indicadores |

| Camada | Tecnologia |
| --- | --- |
| Apresentação | HTML5, CSS3 e JavaScript puro; DOM e hash router |
| Backend | Java 21, Spring Boot 3.4.5, Spring MVC, Jakarta Validation e Jackson |
| Armazenamento | Repositórios em memória; sem MySQL ou outro SGBD |
| Contrato | HTTP, JSON, OpenAPI 3.1 e Swagger UI 5.35.1 |
| Build | Node.js (script de geração), Maven e Maven Wrapper |
| Qualidade | JUnit, ArchUnit, JaCoCo, Checkstyle, PMD, SpotBugs e Playwright |
| Implantação | Docker multi-stage, Render e HTTPS |
| Versionamento | Git e GitHub |

## 3. Arquitetura e fluxogramas

### 3.1 Visão geral

A interface e a API são servidas pela mesma aplicação Spring Boot. O front-end cuida da interação e da prévia de valores; o backend é a autoridade para validação, preços, durações, identificadores e integridade dos dados.

```mermaid
graph TD
    U[Usuário] --> F[Front-end HTML CSS JS]
    W[Swagger UI] -->|HTTP e JSON| C
    F -->|HTTP e JSON| C[Controller REST]
    C --> S[Service]
    S --> D[Domínio e regras de negócio]
    S --> R[Interface Repository]
    R --> M[Repository em memória]
```

As setas indicam a direção das chamadas. O Controller devolve as respostas HTTP em JSON ao front-end ou ao Swagger. O Service coordena o domínio e os repositórios; o domínio não depende da interface web.

### 3.2 Comunicação no front-end

O ponto de composição é `iniciarAplicacao()`, em `principal.js`. Os módulos são concatenados em ordem determinada pelo build, não constituem uma árvore de imports ES no navegador.

```mermaid
flowchart TD
    U["Usuário / eventos DOM"] --> C["principal.js: ControladorAplicacao"]
    C --> R["roteador.js: RoteadorHash"]
    C --> V["Views: formulario, pedidos, resumo, modulos"]
    C --> F["servicos.js: FachadaBarbearia"]
    V --> P["calculos.js / validacao.js"]
    V --> D["DOM: cartões, mensagens, indicadores"]
    F --> A["api.js: AdaptadorApiHttp"]
    F --> O["Strategy: ordenação"]
    A <-->|"fetch / JSON"| B["Backend Java"]
    C --> T["RepositorioPreferencias: tema"]
```

A implementação local da API permanece para execução e testes isolados; no modo HTTP ativo não há fallback silencioso para armazenamento local de dados de negócio.

### 3.3 Backend: pacote por funcionalidade e separação de camadas

```mermaid
flowchart TD
    H["Requisição HTTP"] --> C["AgendamentoController"]
    C --> A["AgendamentoService"]
    A --> F["FabricaAgendamento"]
    A --> S["Specifications: expediente e disponibilidade"]
    F --> D["Agendamento / snapshots"]
    F --> P["PoliticaCalculoAgendamento"]
    A --> R["AgendamentoRepository"]
    R -. "implementado por" .-> M["AgendamentoRepositoryMemoria"]
    A --> X["SincronizadorOperacoes"]
    C --> DTO["AgendamentoResponse"]
    DTO --> J["Resposta JSON"]
    A -. "exceção" .-> E["TratadorGlobalExcecoes"]
    E --> J
```

O diagrama representa as responsabilidades principais de forma conceitual, não uma lista exaustiva de chamadas. A camada de aplicação coordena domínio e repositórios. As interfaces são separadas das implementações de infraestrutura.

### 3.4 Exemplo: criar um agendamento

```mermaid
sequenceDiagram
    actor U as Recepcionista
    participant F as Front-end
    participant C as Controller
    participant S as Service
    participant D as Domínio
    participant R as Repositório
    U->>F: Preenche e envia formulário
    F->>C: POST /api/agendamentos (JSON)
    C->>S: Executa caso de uso
    S->>R: Consulta dados necessários
    S->>D: Valida regras e calcula dados oficiais
    alt Dados válidos
        S->>R: Grava agendamento
        R-->>S: Registro criado
        S-->>C: Resultado
        C-->>F: 201 Created + JSON
        F-->>U: Atualiza interface
    else Dados inválidos ou conflito
        S-->>C: Exceção de negócio
        C-->>F: Erro HTTP padronizado
        F-->>U: Exibe mensagem
    end
```

### 3.5 Regras e invariantes

- Valores monetários são representados em centavos inteiros.
- O servidor gera IDs e recalcula preço e duração a partir do catálogo.
- Agendamentos devem respeitar expediente de 09h a 21h e disponibilidade do profissional.
- Estados: `AGENDADO`, `ATENDIDO` e `CANCELADO`.
- Pagamento exige atendimento concluído; duplicidade é bloqueada.
- Agendamentos pagos têm operações de edição/exclusão protegidas.
- Vínculos entre entidades e snapshots históricos são preservados conforme o contrato.

## 4. Engenharia de software

| Conceito | Aplicação no projeto |
| --- | --- |
| SRP / coesão | Views renderizam, controllers recebem requisições, services coordenam casos de uso, domínio concentra regras. |
| DIP / injeção de dependências | Services dependem de interfaces de repositório; o Spring resolve as implementações. O front-end injeta adaptadores no ponto de composição. |
| OCP | Estratégias de ordenação e políticas de cálculo separam algoritmos de seus consumidores. |
| Adapter | `AdaptadorApiHttp` e `AdaptadorApiLocal` uniformizam interfaces de comunicação. |
| Facade | `FachadaBarbearia` simplifica os casos de uso consumidos pelo controlador JavaScript. |
| Strategy (GoF) | `ESTRATEGIAS_ORDENACAO` e `PoliticaCalculoAgendamento`. |
| Simple Factory | `FabricaEntidades` e `FabricaAgendamento` centralizam criação de entidades; não se confunde com Factory Method. |
| Specification | `EspecificacaoDentroDoExpediente` e `EspecificacaoSemSobreposicao` encapsulam regras. |
| Repository | `ClienteRepository` e `ClienteRepositoryMemoria` separam contrato e armazenamento. |
| DTO / Service Layer | Objetos de entrada/saída e casos de uso desacoplam transporte HTTP das regras de negócio. |
| DRY, KISS e YAGNI | Reuso de utilitários e ausência de serviços ou infraestrutura não necessários ao escopo acadêmico. |
| Programação defensiva | Validação de entrada, erros padronizados, integridade referencial e sincronização de operações críticas. |

SOLID e padrões são critérios de organização e análise, não garantias automáticas de qualidade. A escolha foi por um monólito modular, evitando o custo operacional de microsserviços para este escopo.

## 5. API REST e Swagger

**Base pública:** [https://ferro-e-navalha.onrender.com/api](https://ferro-e-navalha.onrender.com/api/servicos)

**Swagger UI oficial:** [abrir documentação interativa](https://ferro-e-navalha.onrender.com/swagger-ui/index.html)

**Contrato:** [OpenAPI YAML publicado](https://ferro-e-navalha.onrender.com/openapi.yaml) · [arquivo versionado](docs/openapi.yaml) · [contrato detalhado](docs/contrato-api.md).

A API possui **14 caminhos e 24 operações** documentados. O prefixo de todas as rotas abaixo é `/api`.

| Caminho | Métodos |
| --- | --- |
| `/agendamentos` | GET, POST |
| `/agendamentos/{id}` | GET, PUT, DELETE |
| `/agendamentos/{id}/status` | PATCH |
| `/clientes` | GET, POST |
| `/clientes/{id}` | PUT, DELETE |
| `/servicos` | GET, POST |
| `/servicos/{id}` | PUT |
| `/adicionais` | GET, POST |
| `/adicionais/{id}` | PUT |
| `/profissionais` | GET, POST |
| `/profissionais/{id}` | PUT, DELETE |
| `/pagamentos` | GET, POST |
| `/pagamentos/{id}` | DELETE |
| `/financeiro/resumo` | GET |

**Códigos HTTP principais:** 200 (consulta/atualização), 201 (criação), 204 (exclusão), 400 (validação), 404 (recurso ausente), 409 (conflito de negócio) e 500 (erro interno).

### Teste rápido sem o front-end

```bash
curl -i https://ferro-e-navalha.onrender.com/api/servicos
```

No Swagger, selecione `GET /servicos`, clique em **Try it out** e depois em **Execute**. Para demonstrar integração, cadastre um cliente fictício via `POST /clientes` e consulte a lista na interface da aplicação. O YAML também pode ser importado no Postman.

O Swagger é uma ferramenta separada de documentação da API; o front-end acadêmico permanece em HTML, CSS e JavaScript sem frameworks externos.

## 6. Estrutura do repositório

```text
ferro-e-navalha/
├── src/
│   ├── html/                 # Página base e componentes
│   ├── css/                  # Base, layout e componentes
│   └── js/                   # 13 módulos JavaScript
├── dist/                     # Artefatos gerados, não editar manualmente
├── backend/
│   ├── pom.xml
│   ├── mvnw
│   ├── config/               # Checkstyle, PMD e SpotBugs
│   └── src/
│       ├── main/
│       │   ├── java/br/com/ferroenavalha/
│       │   │   ├── agendamento/
│       │   │   ├── cliente/
│       │   │   ├── profissional/
│       │   │   ├── servico/
│       │   │   ├── pagamento/
│       │   │   ├── financeiro/
│       │   │   ├── compartilhado/
│       │   │   └── configuracao/
│       │   └── resources/    # Configuração e Swagger
│       └── test/java/
├── scripts/                  # Build e execução local
├── testes/                   # Testes JavaScript e E2E
├── docs/                     # Contrato, requisitos e material de estudo
├── Dockerfile
├── .dockerignore
└── README.md
```

A organização interna de cada funcionalidade utiliza, conforme necessário, `controller/`, `application/`, `domain/`, `repository/` e `infrastructure/`. Veja a [árvore completa do backend](backend/ARVORE.md) e o [mapa de classes e funções](docs/estudo/02-mapa-do-codigo.md).

## 7. Execução, deploy e qualidade

### Localmente

Pré-requisitos: Git, Node.js e JDK 21. O Maven Wrapper permite executar o Maven sem instalação global.

```bash
git clone https://github.com/ccauepereira/ferro-e-navalha.git
cd ferro-e-navalha
node scripts/build.mjs
./scripts/servir-local.sh
```

- Aplicação: [http://localhost:8080/#/inicio](http://localhost:8080/#/inicio)
- Swagger: [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
- API: [http://localhost:8080/api/servicos](http://localhost:8080/api/servicos)

O arquivo `dist/autocontido.html` é uma versão demonstrativa separada. Para provar a integração com Java, utilize o servidor Spring Boot.

### Deploy no Render

O Dockerfile possui três estágios: build do front-end, empacotamento Maven e execução do JAR com Java 21. O Render hospeda um único serviço web no plano gratuito, com HTTPS e deploy automático a partir da `main`. A porta é definida pela variável `PORT` (padrão do contêiner: 10000).

```mermaid
flowchart LR
    G["GitHub: main"] --> N["Node: build.mjs"]
    N --> D["dist/"]
    D --> M["Maven: JAR"]
    Y["docs/openapi.yaml"] --> M
    M --> J["Java 21: Spring Boot"]
    J --> H["Render: HTTPS"]
    H --> U["SPA e Swagger"]
```

```bash
docker build -t ferro-e-navalha .
docker run --rm -p 8080:10000 ferro-e-navalha
```

A hospedagem gratuita pode suspender o serviço por inatividade; a primeira requisição pode demorar. Sem persistência, registros não sobrevivem à reinicialização.

### Evidências de qualidade

Resultados informados pela auditoria acadêmica P4.4 (commit `3e24bdcf6f0a350baa3e220b9706ac3973b85a8f`):

| Verificação | Resultado |
| --- | --- |
| Java / Maven | 29 testes aprovados |
| JavaScript: domínio | 8/8 grupos |
| Contrato HTTP | 9/9 grupos |
| Playwright E2E | 17/17 grupos |
| JaCoCo | 86,0% linhas; 82,8% instruções; 50,7% branches |
| Análise estática | Checkstyle 0 violações; PMD aprovado; SpotBugs 0 achados |
| Extensões acadêmicas | 20 pontos comprovados (teto da nota preservado) |

Esses resultados correspondem à revisão acadêmica, não a uma nova execução completa após cada alteração de implantação. O Dockerfile de deploy empacota com testes desativados; execute a suíte abaixo para reproduzir a verificação. O deploy da versão com Swagger foi confirmado como `live` no Render em 10/12/2026; o status do serviço por si só não comprova todos os testes funcionais.

## Requisitos acadêmicos (Programação Web I)

### a) Nome e tema do sistema

- **Nome fictício:** Ferro & Navalha — Barbearia Clássica.
- **Tema:** Sistema administrativo de recepção, agendamentos, clientes, catálogo de serviços, equipe de barbeiros e controle financeiro demonstrativo para barbearia.

### b) Tabela de adaptação dos campos (Byte Burger → Ferro & Navalha)

| Byte Burger | Elemento HTML | Regra preservada | Ferro & Navalha (`#/agendar`) | Identificador / `name` |
| :--- | :--- | :--- | :--- | :--- |
| Nome do cliente | `input type="text"` | Obrigatório | Nome do cliente | `id="nome"` / `name="nome"` |
| Telefone | `input type="tel"` | Opcional | Telefone / WhatsApp | `id="telefone"` / `name="telefone"` |
| Lanche | `select` | Obrigatório; ≥ 4 opções com `data-preco` | Serviço principal (6 serviços iniciais com `data-preco`) | `id="servico"` / `name="servico"` |
| Tamanho | `radio` | Obrigatório; `data-preco` | Categoria do profissional (Júnior, Sênior, Master) | `name="profissional"` |
| Quantidade | `input type="number"` | `min="1"`, `max="5"`, `value="1"` | Quantidade de vagas | `id="quantidade"` / `name="quantidade"` |
| Adicionais | `checkbox` | ≥ 5 opções com `data-preco` | Cuidados extras (6 adicionais iniciais com `data-preco`) | `name="adicional"` |
| Nível de pimenta | `input type="range"` | Valor exibido ao vivo (`0` a `5`) | Nível de prioridade (`0` a `5`) | `id="prioridade"` (`#valor-prioridade`) |
| Entrega | `radio` | Obrigatório | Modalidade (Na barbearia / Em domicílio) | `name="modalidade"` |
| Horário | `input type="time"` | Obrigatório | Horário desejado (`09:00` às `20:59`, acompanhado de `#data`) | `id="horario"` / `name="horario"` |
| Observações | `textarea` | Opcional | Observações de atendimento | `id="observacoes"` / `name="observacoes"` |

### c) Recursos de extensão implementados e pontuação

A contagem inclui apenas funcionalidades observáveis e testadas, usando os valores da seção 4 do enunciado.

| Recurso | Nível e pontos | Evidência | Como testar |
| :--- | :---: | :--- | :--- |
| Prévia do valor durante o preenchimento | Nível 1 — 1 | `dataset.preco` em `src/js/formulario.js` | E2E 07: selecionar serviço, categoria, adicional e quantidade; conferir total ao vivo |
| Marcar item como concluído | Nível 1 — 1 | A ação aplica `classList.toggle()` após resposta da API | E2E 12: clicar Concluir e Reabrir; conferir classe/status |
| Indicador visual variável para range | Nível 1 — 1 | `obterRotuloPrioridade()` apresenta Flexível/Padrão/Urgente; prioridade alta recebe estilo destacado no cartão | E2E 07/08: confirmar nível 0 e 5, rótulo e classe visual |
| Layout responsivo com `@media` | Nível 1 — 1 | `src/css/layout/responsividade.css` | E2E 14: conferir overflow em 1920, 1366, 768 e 375 px |
| Novos campos com novas regras de cálculo | Nível 1 — 0 | Não há regra comprovada de taxa/desconto/combo/cupom | Não há recurso a testar |
| Filtro por categoria/atributo | Nível 2 — 2 | Filtros da Agenda e Financeiro | E2E 09 e 11: escolher filtros e conferir itens exibidos |
| Busca por nome durante digitação | Nível 2 — 2 | Busca nas telas Agenda, Clientes e Serviços | E2E 04 e 09: digitar nome e conferir filtragem imediata |
| Ordenação de lista | Nível 2 — 2 | Data/hora, recentes, valor, nome e prioridade | E2E 09: ordenar por valor e nome e conferir primeiro item |
| Validações extras (telefone, expediente e data) | Nível 2 — 0 | Expediente e data futura funcionam, mas telefone não valida formato; recurso parcial não pontuado | E2E 07/08 verifica horário; teste de data passada não está automatizado |
| Tema claro/escuro persistido em `localStorage` | Nível 2 — 2 | `RepositorioPreferencias` e `aplicarTema()` | E2E 12: alternar tema, recarregar e conferir persistência |
| Painel de resumo | Nível 2 — 2 | Indicadores de operação e finanças | Abrir Início e Financeiro; E2E 11 confere métricas financeiras |
| Edição de item existente | Nível 3 — 3 | Formulário é repopulado e alterações são salvas | E2E 08: editar agendamento e conferir observações atualizadas |
| Persistência de itens em `localStorage` | Nível 3 — 0 | Não implementado; backend armazena em memória | Não há persistência após reiniciar servidor |
| Modal próprio antes de remover | Nível 3 — 3 | `<dialog id="modal-confirmacao">` | E2E 04, 11 e 12: cancelar e confirmar exclusões/estornos |

**Total comprovado: 20 pontos de extensão.** O indicador de prioridade de Ariel foi integrado ao cartão sem alterar a regra de negócio; os demais itens zerados não entram na soma. Pontos acima de 6 não elevam o teto de nota.

### d) Instruções para testar

```bash
node scripts/build.mjs
node testes/unidade-dominio.mjs
node testes/contrato-api-http.mjs
PLAYWRIGHT_PATH=/caminho/para/node_modules/playwright node testes/e2e-playwright.mjs
cd backend && ./mvnw clean verify
```

Os E2E usam um adaptador local isolado e não iniciam MySQL. O Maven inicia Spring apenas nos testes de integração; isso não é deploy.

### Autorização acadêmica: Spring Boot

O P4.4 registra a autorização do professor para Spring Boot no backend. O frontend continua em HTML, CSS e JavaScript puros, sem frameworks ou bibliotecas externas.

## 9. Uso de inteligência artificial — declaração acadêmica

- **Ferramentas registradas:** Gemini via Antigravity, conforme relato anterior da equipe sobre a integração inicial; ChatGPT/Codex nas solicitações desta conversa e nesta auditoria. A menção a Gemini é um relato da equipe, não uma verificação independente do histórico da ferramenta.
- **Finalidade:** apoio a implementação e revisão incremental, leitura de requisitos, formatação, diagnóstico de testes, integração frontend/API, Git e documentação. Os alunos continuam responsáveis pelo código e pela apresentação.
- **Arquivos/trechos documentados nesta entrega:** `src/js/formulario.js` (`lerFormulario()` e `atualizarPrevia()`), `src/js/pedidos.js` (`obterRotuloPrioridade()`, `criarCartaoAgendamento()`, `atualizarResumoDom()` e `renderizar()`), `src/js/principal.js` (submit, eventos e foco), `src/html/componentes/pedidos.html`, `src/css/componentes/comandas.css`, `testes/e2e-playwright.mjs`, `README.md`, `docs/conformidade-ap04.md` e `docs/estudo/00-roteiro.md` a `13-glossario.md`; também foram atualizados `docs/apresentacao/09-git-e-automacao.md` e `10-perguntas-do-professor.md`. A contribuição de prioridade de Ariel do commit `13fd8c0` foi adaptada ao cartão atual e testada. Os arquivos `dist/` foram regenerados pelo build e não editados como fonte. O histórico de P1/P2/P3 permanece preservado; não atribuímos automaticamente cada alteração histórica a uma ferramenta ou pessoa.
- **Exemplos de prompts/instruções fornecidos ao Codex:** pedido para estabelecer formatação Java compacta e configurar/documentar Checkstyle; pedido para continuar P2, implementar requisitos e verificar Maven/testes; pedido de auditoria AP04 baseada no PDF, incluindo RF04/RF07, README, matriz e declaração de IA; pedido P4.4 com autorização do Spring Boot, correção RF05, estudo de código, preservação do Ariel e integração Git. Os textos integrais permanecem no histórico da conversa/anexos; o PDF é fonte dos critérios, não uma instrução atribuída ao professor além da autorização registrada em P4.4.
- **Alterações e aprendizado individual:** Cauê declara ter conduzido as decisões de backend e orientado a IA conforme o relato de autoria técnica acima. O Git preserva as contribuições de ambos, mas não permite identificar quais linhas foram digitadas manualmente. O domínio individual dos conceitos deve ser demonstrado na apresentação; não se afirma que todo o código assistido foi escrito à mão nem que todos os conceitos já foram assimilados por ambos.

A [matriz de conformidade AP04](docs/conformidade-ap04.md) relaciona cada requisito, evidência, teste e status. A trilha para explicar e alterar o código está em [docs/estudo](docs/estudo/00-roteiro.md). O PDF fornece os critérios acadêmicos; decisões posteriores, como autorização para Spring Boot, estão identificadas como decisões do P4.4.

### Complemento da declaração: implantação e documentação

ChatGPT também auxiliou diretamente na criação do Dockerfile, configuração do Render, integração/correção do Swagger UI e atualização deste README, a partir das solicitações de Cauê. As alterações foram versionadas no GitHub. Os diagramas resumem a arquitetura documentada e não substituem a leitura do código.

## 10. Documentação técnica

| Documento | Conteúdo |
| --- | --- |
| [Arquitetura](docs/arquitetura.md) | Módulos, responsabilidades e diagramas |
| [Contrato REST](docs/contrato-api.md) e [OpenAPI](docs/openapi.yaml) | Rotas, DTOs, regras e respostas |
| [Modelo de domínio](docs/modelo-dominio.md) | Entidades e relações |
| [Requisitos](docs/requisitos.md) | Casos de uso e regras de negócio |
| [Engenharia de software](docs/engenharia-software.md) | Princípios e padrões |
| [Front-end](docs/frontend.md) | Interface e organização visual |
| [Testes](docs/testes.md) | Plano e evidências |
| [Auditoria P1.1](docs/auditoria-p1-1.md) | Revisão inicial |
| [Conformidade AP04](docs/conformidade-ap04.md) | Requisitos, evidências e pontuação |
| [Roteiro de estudo](docs/estudo/00-roteiro.md) | Trilha pedagógica e exercícios |
| [Mapa de código](docs/estudo/02-mapa-do-codigo.md) | Classes, funções e linhas |
| [Ferramentas de qualidade](docs/estudo/09-ferramentas.md) | Testes e cobertura |

---

**Ferro & Navalha — Projeto acadêmico de Programação Web I, IFCE Maracanaú, 2026.2.**
