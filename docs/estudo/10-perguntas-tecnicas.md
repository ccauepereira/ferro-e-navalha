# Perguntas de professor: sem gabarito

Treine em voz alta. Abra o app ou terminal, localize o código antes de responder. As respostas estão separadas em [`12-gabarito.md`](12-gabarito.md).

## Cadeia 1 — armazenamento de cliente

Aluno: “Os clientes ficam em memória.”

1. Em qual arquivo/classe ficam?
2. Por que a chave é o ID e não o nome?
3. O que acontece se o ID duplicado for inserido?
4. Map ou List seria melhor para busca por nome? Quais tradeoffs?
5. O que acontece ao reiniciar Spring?

## Cadeia 2 — preço e confiança

Aluno: “O formulário mostra o preço.”

1. Onde a prévia lê preço e que tipo de dado tem `dataset.preco`?
2. O que vai no JSON do POST: preço de prévia ou IDs/quantidade?
3. Onde o backend calcula o preço final?
4. E se alguém adulterar o DOM no navegador?
5. Qual diferença entre preço exibido antes do submit e autoridade da API?

## Cadeia 3 — horário ocupado

Aluno: “A reserva não pode sobrepor.”

1. Qual Specification detecta colisão?
2. Como calcula interseção entre horários adjacentes?
3. Qual exceção resulta e qual status HTTP?
4. Como o lock impede uma corrida com duas requisições?
5. O mesmo lock funciona com duas instâncias/JVMs?

## Cadeia 4 — Request, Controller e Service

1. O que `@RequestBody` converte?
2. O que `@Valid` valida e em qual etapa?
3. O Controller contém cálculo de negócio?
4. Qual record o Controller transforma em comando?
5. Por que Response não é a entidade `Agendamento`?

## Cadeia 5 — DTO e Jackson

1. Onde JSON vira `AgendamentoRequest`?
2. Qual campo inválido é recusado antes do Service?
3. Como enum String vira enum Java?
4. Onde Request é mapeada para Response?
5. Como teste garante que request não manda `valorCentavos`?

## Cadeia 6 — conclusão e pagamento

1. Que endpoint altera status?
2. Quem valida máquina de estados?
3. Quem verifica pagamento ativo antes de reabrir/editar/excluir?
4. O cliente escolhe valor do pagamento?
5. Como estorno afeta financeiro e estado do agendamento?

## Cadeia 7 — artigo DOM e segurança

1. Onde um agendamento é construído como `article`?
2. Como texto do nome chega ao DOM sem ser interpretado como HTML?
3. Como adicionais e observações vazias são omitidos?
4. Onde o subtotal fica armazenado no cartão?
5. Como o contador/total percorre os cartões e se atualiza após exclusão?

## Cadeia 8 — Stream e Optional

1. O que `Optional<Agendamento>` quer dizer no Repository?
2. Onde ausência vira 404?
3. O que o `filter` faz no Stream de `AgendamentoService.listar`?
4. O que o `map(AgendamentoResponse::de)` transforma?
5. Quando um loop explícito seria mais legível que Stream?

## Cadeia 9 — Repository vs Adapter

1. O que o contrato `AgendamentoRepository` expõe?
2. Qual é a responsabilidade de `AgendamentoRepositoryMemoria`?
3. Qual problema um adapter de verificação de pagamento resolve?
4. Por que esses nomes não são intercambiáveis?
5. Se adicionar banco, quais peças seriam candidatas a mudar e quais não deveriam conhecer SQL?

## Cadeia 10 — Spring e DI

1. O que chama `SpringApplication.run`?
2. Como o Spring encontra os Controllers?
3. O que faz um objeto virar bean?
4. Qual dependência `AgendamentoService` recebe no construtor?
5. Explique IoC e DI sem dizer que são sinônimos perfeitos.

## Cadeia 11 — exceções HTTP

1. Qual handler trata uma validação Bean Validation?
2. Qual classe gera o JSON de erro comum?
3. Por que um conflito de horário é 409, não 500?
4. Como o frontend interpreta 503 e 504?
5. Que informação interna o handler evita expor em falha inesperada?

## Cadeia 12 — teste/confiabilidade

1. Qual teste inicia servidor Spring real?
2. Qual verifica contrato de pacotes?
3. O que o teste concorrente prova exatamente?
4. O que a cobertura JaCoCo não demonstra?
5. O que `clean verify` executa além dos testes?

## Cadeia 13 — merge e contribuição

1. O commit `13fd8c0` é ancestral da `main` final?
2. Como se verifica com `git merge-base --is-ancestor`?
3. O que demonstra que houve merge sem apagar a autoria?
4. Conteúdo semelhante no frontend substitui preservar commit no histórico?
5. Como resolver conflito preservando identidade e histórico sem rebase/squash?

## Cadeia 14 — acessibilidade e apresentação

1. Como label está associada ao campo?
2. Como erro indica estado inválido a leitor de tela?
3. Por que a lista usa artigos com nome acessível?
4. O que o teste E2E de teclado cobre e não cobre?
5. Se você não lembra uma API, como localiza e explica o trecho com honestidade?
