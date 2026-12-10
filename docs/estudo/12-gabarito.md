# Gabarito: respostas técnicas e complementares

Use depois de tentar [`10-perguntas-tecnicas.md`](10-perguntas-tecnicas.md) e [`11-exercicios-praticos.md`](11-exercicios-praticos.md). As respostas são sínteses: em apresentação, abra o trecho e explique o fluxo real.

## Respostas às cadeias de perguntas

### 1 — Armazenamento de cliente

`ClienteRepositoryMemoria` guarda entidade em `Map<String, Cliente>`, indexada pelo ID, e protege acesso com lock. Nome não é uma boa chave: pode repetir e ser alterado. Busca por ID é direta; busca por nome percorre valores. Uma duplicação de ID deve ser recusada/substituída segundo o método específico; veja `inserir` em vez de inferir do `Map`. Reiniciar processo perde tudo: repositório é memória volátil, não banco.

### 2 — Preço

A prévia consulta `dataset.preco` de option, radio e checkbox e multiplica pelos lugares usando centavos. O serializador HTTP envia IDs e dados de formulário, sem `valorCentavos`. `PoliticaCalculoPadraoBarbearia` calcula no servidor. Alterar DOM pode falsificar prévia, mas o backend busca preços por IDs e recalcula. Não chame prévia de regra autoritativa nem preço recebido de preço confiável.

### 3 — Conflito

`EspecificacaoSemSobreposicao` compara intervalos de mesma data/profissional; intervalos adjacentes não se sobrepõem. Violação vira exceção de conflito e response 409. `SincronizadorOperacoesCriticas` mantém o lock durante montagem/validação e insert/update. Ele é da JVM; várias instâncias não compartilham esse lock.

### 4 — Controller/Service/DTO

Spring converte JSON em request via Jackson. `@Valid` executa constraints do DTO. Controller traduz protocolo a comando e resposta; não contém fórmula. Request converte para `ComandoAgendamento`; Response evita expor entidade, métodos internos e estrutura de persistência.

### 5 — DTO/Jackson

`@RequestBody`/Jackson monta record. Constraints rejeitam formato/tamanho declarado. Enums convertem valores por mapeadores da linguagem/configuração específica (`CategoriaServico` customiza rótulo). Controller/response factory fazem projeção. Teste de contrato confirma que body de criação não leva preço calculado; alteração da API é protegida pelo OpenAPI/integration test.

### 6 — Conclusão/pagamento

`PATCH /api/agendamentos/{id}/status` altera estado. A entidade `Agendamento.alterarStatus` aplica transição; Service verifica pagamento e, ao reativar, disponibilidade. Adapter/Service consultam pagamento. Request envia ID e forma, não valor; Service obtém valor do agendamento concluído. Estorno remove registro de pagamento; resumo recalcula recebido/pendente. Item pago não deve ser editado, excluído ou reaberto sem estorno.

### 7 — Article DOM

`ViewAgenda.criarCartaoAgendamento` cria `article` e células; helper `criarElemento` atribui `textContent`. Blocos condicionais só acrescentam dados opcionais preenchidos. `dataset.subtotalCentavos` contém valor em centavos vindo da API. `atualizarResumoDom` consulta articles após render, soma e atualiza contador/total; exclusão, filtro ou status chama renderização novamente.

### 8 — Stream/Optional

Optional comunica possível ausência; Service o desembrulha ou lança `RecursoNaoEncontradoException`, depois handler faz 404. `filter` conserva elementos que atendem predicado; `map` transforma tipo/valor; `AgendamentoResponse::de` aponta para o mapeador estático. Loop é melhor quando há efeitos, validações sequenciais ou break que seriam menos claros em pipeline.

### 9 — Repository/Adapter

Repository define operações sobre persistência. Implementação `Memoria` guarda por Map. Adapter satisfaz uma necessidade em uma fronteira entre módulos ou protocolos. Não são sinônimos: uma classe pode implementar Repository; um adapter traduz contratos. Para SQL, implementação infra poderia mudar e configuração; Services/entidades não deveriam importar SQL nem driver.

### 10 — Spring/DI

`FerroENavalhaApplication.main` chama `SpringApplication.run`; component scan identifica beans sob pacote raiz, por anotações ou `@Bean`. Service recebe interfaces e colaboradores no construtor. IoC transfere controle de composição/lifecycle ao container; DI é um mecanismo concreto para fornecer dependências. Os conceitos se relacionam, não são equivalentes exatos.

### 11 — erros

`TratadorGlobalExcecoes` tem handler de `MethodArgumentNotValidException`, exceções de domínio, JSON e outras falhas. Erro comum usa `ErroResponse`. Conflito é pedido compreendido mas incompatível com estado atual (409); 500 indica falha inesperada do servidor. Adapter traduz `REDE` 503 e `TIMEOUT` 504 para UI. Handler não devolve stack trace/dados internos ao consumidor.

### 12 — testes

`ApiHttpIntegrationTest` sobe Spring local/porta aleatória; `ArquiteturaModularTest` valida fronteiras. Teste concorrente comprova exclusão mútua para o cenário/instância da JVM testada; não prova distribuição. JaCoCo diz que instruções/linhas/branches passaram pelos testes, não correção total. `clean verify` ainda compila, checa estilo, executa PMD/SpotBugs e verifica limiar.

### 13 — Git

A conclusão só é válida após `git merge-base --is-ancestor 13fd8c0 origin/main` ou hash de `main` final. Merge commit tem ambos os pais; `git log --graph --all` permite ver autoria e integração. Semelhança no conteúdo não substitui ancestry. Conflitos resolvem conteúdo preservando contribuição por adaptação; conclua merge normal depois de inspecionar diff e rodar testes, sem rebase/squash/force.

### 14 — acessibilidade

`label for` aponta para `id`; `fieldset/legend` nomeiam grupos. Erro usa `aria-invalid`, `aria-describedby` e região de mensagem. Article tem label acessível para o item. Playwright cobre navegação/foco automatizável, não substitui teste com leitor de tela/navegador assistivo.

## Esboços de soluções dos exercícios

1. Expediente deve ter uma fonte configurada e testes de fronteira, e a UI precisa refletir limites; não mude apenas `max` do input.
2. Limite vive em mais de uma fronteira: DTO evita request ruim, domínio protege invariant se chamado por outra via; sincronize formulário e testes.
3. A taxa precisa estar no backend e na prévia em centavos. Request não deve confiar em cálculo client-side; teste compara os dois resultados com exemplo derivado.
4. Telefone pode ser um Value Object, e request pode validar formato. Escolha normalização do país e extenso; não aplique regex arbitrário sem especificação.
5. Implemente comparação explícita e empate determinístico; atualize UI/strategy e teste de ordem.
6. Aplique filtro a coleção adequada antes de resumir; defina se totais respeitam filtro e documente o contrato.
7. Mantenha tipo de erro/status; ajuste mensagem no local de regra/response, sem teste de texto excessivamente frágil.
8. Elemento e classe em `article`, texto via `textContent`, estilos em CSS; teste nível baixo/alto e viewport móvel.
9. Reativar deve manter máquina de estados e validar horário outra vez. Não basta adicionar botão frontend.
10. Atualize status endpoint e OpenAPI/integration test no mesmo commit; ResponseEntity determina o código.
11. Sem `@Valid`, constraints do DTO param de rodar naquela entrada; testar domínio diretamente não recria validação HTTP. Reverter annotation em clone.
12. Se for formato, VO/DTO; se regra de preço ou validade de negócio, domínio/service. Prefira invariant independente do controller.
13. Copie/normalize objetos mutáveis ao sair do repositório e mantenha contrato; teste mutação de retorno não altera estado armazenado.
14. Bloqueie toda validação e mutação que precisa ser atômica, não apenas `Map.put`.
15. Não serializar `ex.getMessage()` inesperado indiscriminadamente; resposta genérica com ID/código seguro e log interno protegido.

Gabarito não substitui execução: em alteração prática, escreva regressão e rode suite afetada em branch descartável.
