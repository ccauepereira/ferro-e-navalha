# Glossário técnico do projeto

| Termo em português / inglês | Definição | Exemplo no repositório | Diferença relevante |
| :--- | :--- | :--- | :--- |
| Interface de usuário / User interface (UI) | Parte interativa acessível à pessoa | `src/html/`, `src/css/`, `src/js/` | Não contém autoridade do domínio financeiro no modo HTTP |
| DOM / Document Object Model | Árvore de nós HTML que JS lê ou altera | `ViewFormularioAgendamento`, `ViewAgenda` | Não é o HTML fonte nem a string do response HTTP |
| Seletor / Selector | Consulta elementos pelo documento ou nó | `querySelectorAll` em `formulario.js` | Resultado é uma coleção DOM, não uma `List` Java |
| Atributo de dados / `data-*` | Metadado textual no elemento HTML, exposto como `dataset` | `dataset.preco`, `dataset.subtotalCentavos` | É entrada de prévia/UI; não confere autoridade ao valor do browser |
| Conteúdo textual / `textContent` | Texto literal de um nó, não analisado como markup | `criarElemento` em `utilitarios.js` | Mais seguro que `innerHTML` com conteúdo de API/usuário |
| Delegação de evento / Event delegation | Um listener no pai trata eventos de filhos atuais/futuros | `#lista-reservas` em `principal.js` | Não precisa registrar listener a cada artigo criado |
| Promessa / Promise | Objeto JS que representa resultado futuro | `fetch` do adapter HTTP | `async/await` é sintaxe para consumir Promise, não thread nova |
| `async`/`await` | Sintaxe que organiza sequência assíncrona | `AdaptadorApiHttp.requisitar` | Não torna rede síncrona nem bloqueia a página inteira |
| Requisição / Request | Mensagem HTTP enviada ao servidor | `AgendamentoRequest` + `POST /api/agendamentos` | Request é payload, não comando do domínio nem entidade |
| JSON | Formato textual de objetos e listas | `JSON.stringify`/`JSON.parse` | Não é tipo JavaScript/Java em trânsito; ambos fazem conversão |
| HTTP | Protocolo request/response que transporta a API | adapter ↔ Controllers Spring | REST é estilo de interface que usa recursos/verbos HTTP; não são sinônimos totais |
| GET/POST/PUT/PATCH/DELETE | Verbos de consulta/criação/substituição parcial/atualização parcial/remoção | Controllers por módulo | `PUT` e `PATCH` não representam necessariamente mesma semântica |
| Status HTTP 201/204/400/404/409 | Resultado protocolar de criação/sem corpo/validação/ausência/conflito | Controllers e `TratadorGlobalExcecoes` | Status não substitui detalhes de domínio no JSON |
| `input` vs `change` | Eventos de entrada contínua e confirmação/mudança do controle | Preview do formulário | Cada browser pode variar a cadência; teste UI observa comportamento, não só listener |
| `localStorage` | armazenamento chave-valor persistente por navegador/origem | preferência de tema; adapter local de dev | Não é armazenamento do servidor; agendamentos no backend são voláteis |
| Classe / Class | Definição de estado/comportamento que instancia objetos | `Agendamento` | Classe não é objeto; a instância contém estado concreto |
| Objeto / Object | Instância ou valor composto em runtime | entidade criada por `FabricaAgendamento` | No Java, objeto é instância; em JS, object literal também é objeto |
| Record / Record | Tipo de dados Java conciso com componentes/accessors | `ComandoAgendamento`, `AgendamentoResponse` | Record não é automaticamente entidade ou imutável profundamente |
| Entidade / Entity | Objeto de domínio com identidade e ciclo de vida | `Agendamento`, `Cliente` | Difere de Value Object, que é definido pelo valor |
| Value Object | Tipo que encapsula significado/regras e normalmente compara por valor | `Dinheiro`, `Duracao`, `Telefone`, `IntervaloHorario` | Não carrega identidade persistente como `Agendamento` |
| Enum / Enumeration | Conjunto fechado de constantes tipadas | `StatusAgendamento` | Mais restrito/seguro que string livre, mas serialização tem contrato |
| Interface / Interface | Contrato de métodos sem fixar implementação | `ClienteRepository` | Não armazena dados por si; comportamento vem da classe concreta |
| Implementação / Implementation | Classe que efetua um contrato | `ClienteRepositoryMemoria` | Pode trocar sem alterar consumidor se preservar semântica do contrato |
| Lista / `List` | Coleção ordenada, permite duplicatas | `List<Agendamento>` | Adequada a sequências; lookup por ID costuma exigir busca |
| Mapa / `Map` | Pares chave/valor com chaves únicas | `Map<String, Cliente>` repository | Busca pela chave; substituição/duplicata depende do método |
| Conjunto / `Set` | Coleção de valores distintos | deduplicação de adicionais | Evita duplicata, não é lista ordenada por valor automaticamente |
| Stream / Stream | Pipeline lazy/de operações sobre elementos | filtrar agendamentos e projetar response | Não é coleção armazenada; terminal operation consome o pipeline |
| Lambda / Lambda expression | Função curta passada como valor/comportamento | `.filter(item -> ...)` | Método nomeado pode ser melhor legibilidade para lógica complexa |
| Referência a método / Method reference | Forma abreviada que referencia método compatível | `AgendamentoResponse::de` | Não é outro tipo de função; satisfaz interface funcional compatível |
| `Optional<T>` | Valor presente/ausente encapsulado | `buscarPorId` dos repositories | Não deve ser usado para todo campo nem substituir validação semântica |
| Exceção / Exception | Fluxo não normal de erro/violação | exceções domínio e `ErroAplicacao` | Não confundir com `ErroResponse`, payload HTTP |
| Controller | Fronteira que converte HTTP para chamada de aplicação | `AgendamentoController` | Não é Service; deve evitar fórmula e regra extensa |
| Service / Application service | Coordena caso de uso/colaboradores | `AgendamentoService` | Não é Spring obrigatório por nome; sua responsabilidade é a aplicação |
| DTO / Data Transfer Object | Forma de entrada/saída da fronteira de transporte | `AgendamentoRequest/Response` | Não é entidade; pode ter validações e campos diferentes |
| Bean | Objeto criado/gerenciado pelo container Spring | Services/Controller/configuração | É um objeto Java com ciclo de vida administrado, não anotação específica |
| Inversão de Controle / IoC | Framework controla construção e composição do grafo | Contexto Spring | Conceito mais amplo que DI |
| Injeção de dependências / DI | Colaboradores fornecidos a uma classe, aqui por construtor | `AgendamentoService` construtor | Técnica para IoC; não significa “buscar bean globalmente” |
| Repository | Contrato para operações de acesso a agregados/dados | `AgendamentoRepository` | Adapter HTTP não é Repository; ambos adaptam fronteiras diferentes |
| Adapter | Traduz interface/protocolo entre consumidor e colaborador | `VerificadorPagamentoAdapter`, `AdaptadorApiHttp` | Repository define operações de persistência, Adapter pode traduzir integração |
| Factory / Fábrica | Centraliza instância válida/complexa | `FabricaAgendamento` | Factory Method GoF normalmente usa subclasses/hook; não alegar se não existir |
| Strategy | Política intercambiável atrás de contrato comum | `PoliticaCalculoAgendamento` | Não é somente `if`; deve haver substituição comportamental no ponto de uso |
| Specification | Regra/critério nomeado que avalia candidato | `EspecificacaoSemSobreposicao` | Difere de Bean Validation de formato do request |
| Validação de entrada | Restrição de forma/campo em DTO ou formulário | `@NotBlank`, `@Min`, RF03 | Não garante regra relacional como ausência de horário conflitante |
| Invariante de domínio | Verdade que deve se manter para entidade válida | transição de status, dinheiro não negativo, horário | Não pertence só à tela ou Controller |
| `ReadWriteLock`/`ReentrantLock` | Exclusão/múltiplos leitores para estado compartilhado em threads | repositories e sincronizador | Lock de processo não é transação distribuída |
| Teste unitário | Verifica unidade/regra isolada | testes Value Objects/domínio | Não atravessa necessariamente Spring/HTTP |
| Teste de integração HTTP | Percorre servidor e camadas reais pela rede local | `ApiHttpIntegrationTest` | Mais amplo/lento que unitário; não é deploy |
| JaCoCo coverage | Mede código executado durante teste | relatório Maven | Cobertura não prova asserção correta nem todos os resultados |
| Build | Conjunto de passos para gerar/validar artefatos | Node build + `mvnw verify` | Não equivale à publicação/deploy |
| Merge commit | Commit com mais de um parent que une históricos | integração da main com `13fd8c0` | Não equivale a squash/rebase nem apaga autoria original |
