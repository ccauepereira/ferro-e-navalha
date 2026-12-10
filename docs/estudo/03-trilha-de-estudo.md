# Trilha de estudo dependente do código

Distribua cada sessão em aproximadamente 30% de teoria/leitura e 70% de prática. Nas trilhas curtas, pratique apenas um fluxo principal em vez de tentar decorar o repositório inteiro.

## Pré-requisitos em ordem

`HTML/DOM e funções JS → eventos → Promise/fetch/JSON → Java/POO/collections → Generics/Optional → Streams/Lambdas → Value Objects/invariantes → camadas/DI → Spring MVC/Validation → testes/concorrência/ferramentas`.

## Emergencial — 2 horas

| Etapa/tempo | Estudar e por quê | Abrir/trecho | Pré-requisito | Exercício e verificação |
| :--- | :--- | :--- | :--- | :--- |
| 0–20 min (teoria) | Esqueleto DOM/evento antes do backend | `src/html/componentes/formulario.html`; `src/js/formulario.js:100–181` | HTML e função JS | Desenhe os dez valores lidos. Verifique com breakpoint/log temporário em clone local e remova-o. |
| 20–35 min | Eventos e async antes de seguir request | `src/js/principal.js:232–305`; `src/js/api.js:350–409` | DOM, Promise | Conte o caminho submit → `fetch`; confirme no Network do navegador o JSON sem preço calculado. |
| 35–55 min | Java classes/records/collections | `AgendamentoRequest`, `ComandoAgendamento`, `Agendamento` | POO | Escreva a diferença entre os três em 3 frases e aponte o arquivo. |
| 55–75 min | Service, Factory e preço | `AgendamentoService.criar`; `FabricaAgendamento.criar`; `PoliticaCalculoPadraoBarbearia` | Collections, métodos | Faça no papel `(serviço + categoria + extras) × quantidade`; confirme onde a política executa. |
| 75–95 min | Disponibilidade e concorrência | `EspecificacaoSemSobreposicao`; `SincronizadorOperacoesCriticas` | Datas/horas, exceção | Rode teste de conflito. Explique por que lock deve cobrir validar + inserir. |
| 95–110 min | Erros e dados voláteis | `TratadorGlobalExcecoes`; `*RepositoryMemoria` | HTTP, interfaces | Identifique status 400/404/409 e explique o que some ao reiniciar. |
| 110–120 min | Recall sem consulta | `02-mapa-do-codigo.md`; E2E 07/08 | Etapas anteriores | Responda oralmente: onde formulário, preço, conflito, memória e resposta HTTP ficam? |

## Essencial — 5 horas

| Etapa/tempo | Teoria (30%) | Prática (70%) | Arquivos/resultado |
| :--- | :--- | :--- | :--- |
| 0–40 min — frontend DOM | formulário, eventos, `dataset`, HTML semântico | seguir leitura, preço da prévia, erro, reset e article | `formulario.js`, `validacao.js`, `pedidos.js`; explique RF02–RF08 |
| 40–75 min — JS assíncrono | Promise, async/await, JSON, HTTP | Network trace e respostas 400/409/503 | `api.js`, `servicos.js`; desenhe retorno de erro até a notificação |
| 75–125 min — Java essencial | classes, records, enums, `List/Map/Set`, Generics | consulte cliente e agendamento no Repository; examine cópia/Optional | domínio e `*RepositoryMemoria`; diferencie contrato da implementação |
| 125–175 min — API Java | Controller, DTO, Jakarta Validation, Service | rode o fluxo de POST e compare request/response | Controller/request/response/service; explique 201 e validação |
| 175–220 min — domínio | dinheiro/tempo, fábrica, Strategy, Specification | altere somente em clone local uma regra de exercício e rode teste | `FabricaAgendamento`, políticas e Specifications; exponha invariantes |
| 220–260 min — pagamento/financeiro | estado, lock, serviço e agregação | acompanhe concluir → pagar → resumo | `PagamentoService`, `FinanceiroService`, `CalculadoraFinanceira` |
| 260–285 min — testes/ferramentas | unidade vs integração, arquitetura, coverage | rode uma unidade e leia um teste HTTP/ArchUnit | `backend/src/test/java`; traduza falha para comportamento |
| 285–300 min — defesa | custo/limitações | simule cinco perguntas progressivas e uma alteração | `10-perguntas...`, `11-exercicios...` |

## Completa — 10 horas

Faça as sessões abaixo em duas jornadas de cinco horas. A prática deve ocupar cerca de sete horas no total.

| Sessão | Conteúdo e arquivo | Exercício verificável |
| :--- | :--- | :--- |
| 1 (45 min) | HTML, CSS, artigo e responsividade; `src/html`, `src/css` | Navegue a 375 e 1366 px; explique a grade e os media queries. |
| 2 (45 min) | DOM, evento, seletor, texto seguro; `formulario.js`, `validacao.js`, `pedidos.js` | Rastreie checkbox, preço e `article.dataset.subtotalCentavos`. |
| 3 (45 min) | Async/await, adapter, serializador; `api.js`, `servicos.js` | Observe request real e prove que browser não transmite valor calculado. |
| 4 (45 min) | Erros de rede e HTTP; `AdaptadorApiHttp.requisitar` | Use teste de contrato que simula timeout e JSON inválido; explique códigos. |
| 5 (45 min) | Java/POO, records, enum, encapsulamento | Modifique um teste de domínio em clone sem tocar regra de produção. |
| 6 (45 min) | Collections, Map/List/Set, cópia, lock | Compare `LinkedHashMap`, lista ordenada e `LinkedHashSet` nas implementações. |
| 7 (45 min) | Streams, lambda, método ref, Optional | Reescreva no papel um `filter/map`; diga qual `Optional` representa. |
| 8 (45 min) | Value Objects, exceptions, invariantes | Leia `Dinheiro`, `IntervaloHorario`, `Agendamento`; formule casos inválidos. |
| 9 (45 min) | Controller, DTO, validação e Jackson | Compare record Request e Response e uma resposta de erro OpenAPI. |
| 10 (45 min) | Services, repositories, DI e inversão | Desenhe grafo de dependências de `AgendamentoService`. |
| 11 (45 min) | Factory, Specification, Strategy e Adapter | Defenda benefício e custo de cada padrão; identifique um sem uso de GoF. |
| 12 (45 min) | Concorrência e atomicidade | Execute o teste concorrente duas vezes; explique limite de uma JVM. |
| 13 (45 min) | JUnit, TestRestTemplate, ArchUnit; Mockito está no starter, mas não é usado | Associe cada teste a risco que cobre e um que não cobre. |
| 14 (45 min) | Maven, JaCoCo, Checkstyle, PMD, SpotBugs e OpenAPI | Rode `./mvnw clean verify`; localize relatório e regra de cobertura. |
| 15 (45 min) | Git, histórico e autoria | Confira `git log --graph`; explique merge commit do Ariel depois da integração. |
| 16 (45 min) | Fluxos/limitações e apresentação simulada | Apresente um POST, conflito e pagamento em 10 min sem notas. |

## Como comprovar domínio

Sem consultar o gabarito, o estudante consegue: explicar origem e destino dos dados, apontar ao vivo os dois pontos onde valor é calculado (prévia vs backend), diagnosticar erro 409, distinguir contrato repository de Map, explicar a limitação do lock e alterar uma regra pequena em branch de exercício. Se só consegue recitar o nome da anotação/padrão, volte à trilha dependente.
